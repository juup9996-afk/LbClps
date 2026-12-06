#!/usr/bin/env python3
"""Der Plan als Warteschlange: Tage und Slots der offenen Einträge aus ihrer Reihenfolge neu berechnen.

- Fertige Einträge (es gibt ein Video mit der ID) bekommen den echten Produktionstag (`createdAt`), Status `produced`.
- Offene Einträge kommen der Reihe nach auf die nächsten Produktions-Slots ab jetzt. Wurde etwas früher gebaut
  (Test, „Jetzt erstellen“), rückt der Rest einfach nach – im Plan steht nie „heute“ für ein Video von gestern.
- Reihenfolge vom Besitzer (`state.planOrder`, Webseite → Plan → Verschieben) wird übernommen, danach `orderAt` gesetzt.
- Vom Besitzer entfernte Einträge (`state.planRemoved`) fliegen raus, ihr Thema kommt in den Ideen-Pool.
- Selbst eingeplante Wünsche (`requests[].place`) behalten ihren Slot, solange er noch kommt.
- Neue Einträge ohne `id` bekommen eine (`<datum>-<slot>`, bei Bedarf `b`, `c`, …). Neue Einträge also einfach mit
  gewünschtem `date`/`slot` einfügen – bei gleichem Slot zählt die Position in der Liste (weiter oben = früher).

Aufruf:
  python3 generator/replan.py --state /tmp/state.json          # Plan neu berechnen + speichern, Übersicht ausgeben
  python3 generator/replan.py --state /tmp/state.json --next   # nur die ID ausgeben, die dieser Lauf bauen soll
"""
import argparse
import datetime as dt
import json
import sys
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
PLAN = ROOT / "docs/data/plan.json"
VIDEOS = ROOT / "docs/data/videos.json"


def load(path, default):
    try:
        return json.loads(Path(path).read_text())
    except FileNotFoundError:
        return default


def parse(ts):
    return dt.datetime.fromisoformat(ts.replace("Z", "+00:00"))


def merge_order(base, order):
    """Plätze der Einträge, die der Besitzer sortiert hat, in seiner Reihenfolge neu füllen; alle anderen bleiben stehen."""
    have = set(base)
    known = list(dict.fromkeys(i for i in order if i in have))
    ks, it = set(known), iter(known)
    return [next(it) if i in ks else i for i in base]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--state", default="/tmp/state.json")
    ap.add_argument("--now", help="ISO-Zeit statt jetzt (Tests)")
    ap.add_argument("--next", action="store_true", help="nur die nächste zu bauende ID ausgeben, nichts speichern")
    ap.add_argument("--dry", action="store_true", help="nichts speichern")
    args = ap.parse_args()

    st = load(args.state, {})
    prod = (st.get("settings") or {}).get("production") or {}
    times = prod.get("times") or ["08:00", "17:00"]
    tz = ZoneInfo(prod.get("tz") or "Europe/Berlin")
    plan = load(PLAN, {"items": [], "ideas": []})
    vids = {v["id"]: v for v in load(VIDEOS, {"videos": []})["videos"]}
    now = parse(args.now) if args.now else dt.datetime.now(dt.timezone.utc)
    # ein Slot ist noch frei, wenn sein Lauf noch nicht begonnen hat; --next: der gerade laufende Slot zählt noch
    ref = now - dt.timedelta(minutes=20) if args.next else now + dt.timedelta(minutes=15)

    removed = [r["id"] for r in st.get("planRemoved") or [] if r.get("id")]
    ideas = plan.setdefault("ideas", [])
    items = []
    for p in plan["items"]:
        if p.get("id") in removed and p["id"] not in vids:
            topic = p["topic"]["de"]
            texts = {i if isinstance(i, str) else (i.get("de") or "") for i in ideas}  # Text oder Objekt {de, en, why, …}
            if topic not in texts:
                ideas.append(topic)
            print(f"entfernt (vom Besitzer): {p['id']} – {topic} → Ideen-Pool", file=sys.stderr)
            continue
        items.append(p)

    def nearest_slot(local):
        mins = local.hour * 60 + local.minute
        return min(range(len(times)), key=lambda i: abs(int(times[i][:2]) * 60 + int(times[i][3:]) - mins)) + 1

    done, open_ = [], []
    for i, p in enumerate(items):
        v = vids.get(p.get("id"))
        if v and v.get("createdAt"):
            c = parse(v["createdAt"]).astimezone(tz)
            p.update(status="produced", date=c.date().isoformat(), slot=nearest_slot(c), time=c.strftime("%H:%M"))
            done.append((c, i, p))
        elif v:
            p["status"] = "produced"
            done.append((dt.datetime.min.replace(tzinfo=dt.timezone.utc), i, p))
        else:
            open_.append((p.get("date", ""), p.get("slot", 1), i, p))
    open_ = [p for *_, p in sorted(open_, key=lambda x: x[:3])]

    # Reihenfolge vom Besitzer (Webseite) übernehmen
    keys = [p.get("id") or f"_neu{n}" for n, p in enumerate(open_)]
    by_key = dict(zip(keys, open_))
    po = st.get("planOrder") or {}
    if po.get("at") and (plan.get("orderAt") or "") < po["at"]:
        keys = merge_order(keys, po.get("ids") or [])
        plan["orderAt"] = po["at"]
        print(f"Reihenfolge vom Besitzer übernommen ({po['at']})", file=sys.stderr)
    open_ = [by_key[k] for k in keys]

    # kommende Produktions-Slots
    slots = []
    day0 = now.astimezone(tz).date()
    for d in range(120):
        day = day0 + dt.timedelta(days=d)
        for n, tm in enumerate(times, 1):
            h, m = map(int, tm.split(":"))
            if dt.datetime(day.year, day.month, day.day, h, m, tzinfo=tz) > ref:
                slots.append((day.isoformat(), n))
    free = set(slots)

    # selbst eingeplante Wünsche behalten ihren Slot
    places = {r["at"]: r["place"] for r in st.get("requests") or [] if r.get("place")}
    pinned, queue = {}, []
    for p in open_:
        pl = places.get(p.get("requestAt"))
        key = (pl["date"], pl["slot"]) if pl else None
        if key in free and key not in pinned:
            pinned[key] = p
        else:
            queue.append(p)

    q = iter(queue)
    left = len(queue) + len(pinned)
    placed = []
    for key in slots:
        if not left:
            break
        p = pinned.get(key) or next(q, None)
        if p is None:
            continue
        p.update(date=key[0], slot=key[1], time=times[key[1] - 1], status="planned")
        placed.append(p)
        left -= 1

    if args.next:
        print(placed[0]["id"] if placed else "")
        return

    used = set(vids) | set(removed) | {p["id"] for p in items if p.get("id")} | {d.name for d in (ROOT / "content").iterdir()}
    for p in placed:
        if not p.get("id"):
            base, n = f"{p['date']}-{p['slot']}", 0
            while (pid := base + ("" if n == 0 else chr(ord("a") + n))) in used:
                n += 1
            p["id"] = pid
            used.add(pid)

    plan["items"] = [p for *_, p in sorted(done, key=lambda x: (x[2]["date"], x[0], x[1]))] + placed
    # IDs neuer Einträge nach vorne holen (lesbarer)
    plan["items"] = [{"id": p["id"], **{k: v for k, v in p.items() if k != "id"}} for p in plan["items"]]
    plan["updatedAt"] = now.strftime("%Y-%m-%dT%H:%M:%SZ")
    if not args.dry:
        PLAN.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + "\n")

    pinned_ids = {p["id"] for p in pinned.values()}
    prev = None
    for p in plan["items"]:
        if p["status"] == "produced" and p["date"] < day0.isoformat():
            continue
        cat = p["category"]["de"]
        flags = [f for f in ("trend" if p.get("trend") else "", "Wunsch" if p.get("requestAt") else "",
                             "fest" if p["id"] in pinned_ids else "",
                             "!! gleiche Kategorie" if p["status"] != "produced" and cat == prev else "") if f]
        print(f"{p['date']} {p['time']:>5} {p['status']:<8} {p['id']:<14} {cat:<12} {p['topic']['de'][:55]}"
              + (f"  [{', '.join(flags)}]" if flags else ""))
        if p["status"] != "produced":
            prev = cat
    print(f"{len(placed)} offene Einträge, bis {placed[-1]['date'] if placed else '–'}")


if __name__ == "__main__":
    main()

# Fact Drop – Arbeitsanweisung für Claude

Dieses Repo produziert täglich **2 kurze Lern-TikToks** („Did you know?“-Fakten).
**Englisch zuerst** – welche Sprachen gerendert werden, stellt der Besitzer auf der Webseite ein
(⚙️ → Produktion → Video-Sprachen; später evtl. Deutsch für ein zweites Konto).
Der Besitzer bewertet die Videos auf der Webseite (`docs/`, GitHub Pages) per Swipe:
rechts = posten (läuft automatisch über `.github/workflows/publish.yml`), links = „verbessern“.

## Einstellungen von der Webseite (immer beachten)

Die Webseite speichert sie im Branch `app-state` in `state.json` → `settings`:

| Feld | Bedeutung | Standard |
|---|---|---|
| `production.times`, `production.tz` | Uhrzeiten, zu denen die Videos fertig sein sollen (Slot 1 = morgens, 2 = abends) | `08:00`, `17:00`, `Europe/Berlin` |
| `production.length` | Video-Länge: `short` = kurz (25–35 s), `long` = **über 1 Minute** (62–80 s, für TikToks Creator-Rewards-Programm), `mix` = Slot 1 kurz, Slot 2 lang. Gilt für neue Videos und Revisionen – siehe „Lange Videos“ im Stil-Leitfaden | `short` |
| `languages` | Sprachen, die gerendert werden | `["en"]` |
| `brand.name`, `brand.handle` | wird klein im Video gezeigt (Handle hat Vorrang) | `Fact Drop` |
| `music` | Hintergrundmusik `none`/`calm`/`keys`/`pulse` | `calm` (Ruhig) |
| `voices.en`, `voices.de` | gewählte Stimme | Bella (`af_bella`) / Kerstin |
| `speed`, `musicLevel` | Sprechtempo (1.0 = normal) und Musik-Lautstärke in dB unter der Stimme – `make_video.py` übernimmt beides | `1.0`, `-13` |
| `pauses` | Sprechpausen zwischen Sätzen/Szenen: `short` (0,22/0,4 s), `medium` (0,45/0,85 s), `long` (0,7/1,3 s) – in den Pausen kommt die Musik hoch (Wunsch des Besitzers: „damit man die Musik hört und entspannen kann“). `make_video.py` übernimmt es; längere Pausen = **weniger Wörter** fürs gleiche Längen-Ziel (siehe Stil-Leitfaden) | `short` |
| `posting.mode`, `posting.times`, `posting.privacy`, `posting.upload` | Post = Swipe / Post = Zeit (Autopilot: postet zu jeder Zeit das älteste unbewertete Video – erledigt `publish.yml`, nichts zu tun) | `swipe` |
| `planOrder`, `planRemoved` (oberste Ebene) | Plan → ↕ „Verschieben“: neue Reihenfolge `{ids, at}` bzw. aus dem Plan genommene Einträge `[{id, at}]` – übernimmt `generator/replan.py` automatisch (Reihenfolge, Thema zurück in den Ideen-Pool). Die Reihenfolge des Besitzers nicht wieder umwerfen | – |
| `postAt` (oberste Ebene, nicht in `settings`) | Eigene Posting-Zeit pro Video `{id: ISO-Zeit}` aus dem Plan – `publish.py` postet das Video dann (bis 12 Std. danach), nichts zu tun. Gleiches gilt für `requests[].postAt` (Zeit an einem Wunsch) – darum beim Einplanen immer `requestAt` setzen | – |

`make_video.py --state /tmp/state.json` übernimmt Sprachen, Name, Musik, Musik-Lautstärke, Stimme und Sprechtempo automatisch
und prüft die Länge (Ausgabe `Länge … – Ziel kurz/lang`; bei `!! AUSSERHALB` das Skript kürzen bzw. ausbauen).
Vorschau-Clips für den Reiter „Test-Video“: `python3 generator/make_previews.py` (nur nötig, wenn neue Stimmen dazukommen).

## Tagesroutine (jeder geplante Lauf)

Arbeite die Schritte der Reihe nach ab. Sprache in Commits/Notizen: Deutsch.

0. **Zeitplan abgleichen** (nur in geplanten Sitzungen)
   - Nach Schritt 1 (State gelesen): `settings.production.times` = `[morgens, abends]`, `tz` (Standard `Europe/Berlin`).
   - `list_triggers` → die geplanten Aufgaben **„Fact Drop – Video morgens“** und **„Fact Drop – Video abends“** suchen.
   - Soll-Startzeit = eingestellte Zeit **minus 12 Minuten** (damit das Video zur eingestellten Zeit fertig ist),
     Cron: `CRON_TZ=<tz> <min> <std> * * *` (z. B. 08:00 → `CRON_TZ=Europe/Berlin 48 7 * * *`).
   - Weicht `cron_expression` ab → `update_trigger` mit dem neuen Cron. Sonst nichts ändern.
     Im Commit/Abschluss kurz erwähnen, wenn du eine Zeit angepasst hast.
   - Posten-Zeitgeber **„Fact Drop – Posten morgens“** / **„… abends“** (stoßen `publish.yml` an, weil GitHubs eigener
     Zeitplan unzuverlässig ist): Soll = `settings.posting.times[0]` bzw. `[1]` **plus 1 Minute**
     (08:00 → `CRON_TZ=Europe/Berlin 1 8 * * *`). Abweichung → `update_trigger`. Ist `posting.mode` = `swipe`,
     beide mit `enabled: false` pausieren (bei `time` wieder einschalten).

1. **Vorbereiten**
   - `bash generator/setup.sh` (installiert Stimmen/Abhängigkeiten, idempotent)
   - `git pull --rebase`
   - App-Status lesen: `git fetch origin app-state && git show origin/app-state:state.json > /tmp/state.json`
     (Falls der Branch fehlt: noch niemand hat geswiped – weiter mit den Standardwerten.)
   - `memory/learnings.md` lesen – das sind die gesammelten Vorlieben des Besitzers. **Immer befolgen.**

2. **Feedback zuerst** – in `/tmp/state.json` alle `items` mit `status: "rejected"`, **die Feedback haben**
   (`feedback.text` nicht leer **oder** mindestens ein `feedback.tags`-Eintrag) und für die es noch **keine** Revision gibt
   (kein Video in `docs/data/videos.json` mit `revisionOf` = diese ID):
   - **Ohne Feedback abgelehnte Videos werden NICHT überarbeitet** – nur abgelegt (Wunsch des Besitzers).
   - Skript nach `content/<id>-r<N>/script.json` kopieren, `id`, `version` (+1) und `revisionOf` setzen,
     das Feedback konkret umsetzen, rendern (Schritt 4).
   - Verallgemeinerbare Erkenntnisse (z. B. „Zahlen im Einstieg größer zeigen“) als kurze Regel in
     `memory/learnings.md` eintragen (mit Datum). Einmal-Wünsche nicht verallgemeinern.
   - `status: "discarded"` = nicht überarbeiten.
   - Höchstens 2 Revisionen pro Lauf; danach weiter mit Schritt 3.

2b. **Statistik auswerten** (Wunsch des Besitzers: „immer die Views studieren“)
   - `git show origin/app-state:stats.json > /tmp/stats.json` – holt der Workflow „TikTok posten“ stündlich
     (`scripts/stats.py`). Fehlt die Datei oder steht `"error": "scope"` → überspringen und im Abschluss kurz erwähnen,
     dass die Statistik-Berechtigung (TikTok `video.list`/`user.info.stats`) noch fehlt.
   - `videos[]`: `id` (unsere Video-ID, `null` = nicht zugeordnet), `views`, `likes`, `comments`, `shares`, `postedAt`,
     `history` (ein Wert pro Tag); `account.followers`. Mit `docs/data/videos.json` + Skript verknüpfen: Kategorie,
     Thema, Länge (kurz/lang), Hook-Titel, Hook-Art („Did you know“ ja/nein), Szenen-Typen (Bühne ja/nein), Trend ja/nein,
     Posting-Uhrzeit.
   - Fair vergleichen: nur Videos, die **≥ 48 h** online sind; Kennzahlen Aufrufe nach 2 bzw. 7 Tagen (aus `history`),
     Like-Rate (likes/views), Kommentar- und Share-Rate.
   - Ergebnis in `memory/stats.md` pflegen (Top/Flop-Tabelle, Beobachtungen mit Datum; nur wenn sich `stats.at` seit dem
     letzten Eintrag geändert hat). Ein Muster erst ab **≥ 6 vergleichbaren Videos** und deutlichem Unterschied
     (≈ 2× über mehrere Videos) als Regel in `memory/learnings.md` übernehmen („Statistik: …“).
   - Anwenden: Hook und Visualisierung des neuen Videos nach dem Muster der stärksten Videos bauen; beim Planen neue
     Einträge/Ideen in Richtung der starken Themen schieben (Abwechslung bleibt, Reihenfolge des Besitzers nicht umwerfen).
   - Im Abschluss 1–2 Sätze: bestes Video der letzten Tage + was daraus folgt.
   - **Für den Besitzer sichtbar machen** – Reiter „Analyse“ der Webseite liest `docs/data/analysis.json`:
     `{"updatedAt": ISO, "summary": {de, en}, "insights": [{"at": "JJJJ-MM-TT", "text": {de, en}}], "next": [{de, en}]}`.
     `summary` = 1–2 Sätze zum Stand (bestes Video, Trend); `insights` = Beobachtungen, **neueste zuerst**, höchstens 12
     (ältere zusammenfassen oder streichen); `next` = 1–3 konkrete Konsequenzen („mehr Tier-Themen am Abend“).
     Auch ohne TikTok-Zahlen pflegen: Erkenntnisse aus Swipes und Feedback. Nur ändern, wenn es Neues gibt;
     mit dem Video-Commit zusammen speichern. Zahlen/Grafiken (Top-Liste, Kategorien, Längen, Bewertungen) rechnet die
     Webseite selbst aus `stats.json` – nicht in analysis.json kopieren.

3. **Neues Video** (genau eins pro Lauf) – den nächsten Eintrag der Warteschlange nehmen:
   `python3 generator/replan.py --state /tmp/state.json --next` gibt seine ID aus (berücksichtigt Reihenfolge,
   Entfernungen und fest eingeplante Wünsche von der Webseite). **Der Plan ist eine Warteschlange:** die Tage der offenen
   Einträge ergeben sich aus ihrer Reihenfolge (nächster Produktions-Slot ab jetzt usw.). Wird etwas früher gebaut
   (Test, „Jetzt erstellen“), rückt der Rest nach – die Webseite rechnet genauso. Die ID bleibt immer gleich, auch wenn
   sich das Datum verschiebt (sie ist nur ein Name).
   - **Sofort-Aufträge zuerst:** `createRequests` in `/tmp/state.json` (Button „Jetzt erstellen“ im Plan der Webseite),
     Einträge `{id, at}` = Plan-ID. Alle, für die es noch kein Video gibt, haben Vorrang vor dem nächsten Plan-Eintrag.
     Höchstens **2 neue Videos pro Lauf** (Aufträge + regulär zusammen). Erledigte Aufträge nicht aus `app-state` löschen –
     die Webseite erkennt sie am fertigen Video.
   - **Wunsch sofort als Video** (`createRequests`-Eintrag mit `requestAt` + `text`, ID `req-…`; Knopf „Jetzt als Video“
     bei Themen-Wunsch oder Ideen-Pool): Thema recherchieren, Plan-Eintrag für **heute** anlegen (Slot = nächster
     Produktions-Slot ab jetzt, sonst Abend) mit `"requestAt": "<requestAt>"` und ID `<heute>-<slot>` (belegt → `b`, `c`, …),
     Video sofort erstellen. Erledigt, wenn ein
     Plan-Eintrag mit diesem `requestAt` ein fertiges Video hat.
   - **Test-Video-Auftrag** (`createRequests`-Eintrag mit `id: "test"`, Reiter „Test-Video“): erledigt, wenn
     `docs/data/test.json` → `createdAt` neuer ist als `at`. Sonst zuerst (geht schnell, zählt nicht als neues Video):
     `python3 generator/make_video.py <Skript des neuesten Videos aus docs/data/videos.json> --state /tmp/state.json --test`
     → schreibt `docs/media/test/` + `docs/data/test.json` (Katalog bleibt unverändert), committen.
   - **„Neue Idee“-Auftrag** (`ideaRequests` in `/tmp/state.json`: `[{at}]`, Knopf im Ideen-Pool der Webseite; offen = `at`
     größer als `ideasDoneAt` in `docs/data/plan.json`). Geht schnell, zählt nicht als Video – **pro offenem Auftrag genau
     eine** neue Idee:
     - Suchen, was **gerade** gut ankommen könnte: Trend-Screenshots/-Text (`trends`, wenn jünger als 10 Tage – Bilder
       ansehen), aktuelle Weltthemen per WebSearch (anstehende Ereignisse, Jahreszeit/Feiertage, Himmelsereignisse,
       große Releases/Filme/Spiele, Wissenschafts-News), `memory/stats.md` (was bei uns gut lief).
     - Daraus einen **zeitlosen, belegbaren Lern-Fakt** machen (kurz mit 1–2 seriösen Quellen prüfen; die gründliche
       Recherche kommt erst beim Video). Keine Promi-Gerüchte, Politik, Privatpersonen, Unglücke als Aufhänger.
       Nichts doppelt zu Plan, fertigen Videos oder vorhandenen Ideen; Kategorien abwechseln.
     - **Ganz oben** in `plan.json` → `ideas` einfügen:
       `{"de": "…", "en": "…", "why": {"de": "…", "en": "…"}, "src": "trend"|"world"|"season"|"stats", "at": "<jetzt ISO>"}` –
       Titel ≤ 70 Zeichen, `why` = ein kurzer Satz, warum es gerade passt („Geminiden am 13./14.12. – alle schauen hoch“).
     - `ideasDoneAt` = größtes erledigtes `at` aus `ideaRequests` (exakt den String übernehmen), committen
       („Neue Idee: …“) und pushen. Aufträge nicht aus `app-state` löschen.
   - Themenwünsche des Besitzers (`requests` in `/tmp/state.json`) haben Vorrang: in den Plan einbauen
     (Plan-Eintrag bekommt `"requestAt": "<at des Wunsches>"`). Erledigt ist ein Wunsch, sobald ein Plan-Eintrag dieses `requestAt` hat.
     - Hat der Wunsch `place: {date, slot}`, hat der Besitzer ihn selbst eingeplant → Eintrag mit genau diesem
       `date`/`slot` einfügen. `replan.py` hält ihn dort fest, solange der Slot noch kommt; der Rest rückt einen Platz nach hinten.
     - Ohne `place`: selbst sinnvoll einplanen (bald, Kategorien-Abwechslung beachten) – Eintrag mit dem gewünschten
       `date`/`slot` **vor** dem Eintrag einfügen, der dort gerade steht.
     - Kam der Wunsch aus dem Ideen-Pool (gleicher Text – bei Ideen-Objekten zählt `de` **oder** `en`), die Idee aus
       `ideas` entfernen.
     - Neue Einträge **ohne `id`** einfügen – `replan.py` vergibt sie (`<datum>-<slot>`, bei Bedarf `b`, `c`, …).
       Danach `python3 generator/replan.py --state /tmp/state.json` laufen lassen und die Übersicht prüfen.
     - Wünsche mit Marken/Produkten (z. B. ein Automodell) sind erlaubt, weil der Besitzer sie ausdrücklich will –
       sachlich bleiben, keine Werbesprache.
   - **Trends** (`trends` in `/tmp/state.json`: `text` + `images` = Screenshots aus TikTok Studio → Inspiration bzw. der
     Sound-Auswahl, liegen auf dem Branch `app-state`: `git show origin/app-state:<pfad> > /tmp/<datei>.jpg`, dann ansehen).
     Nur nutzen, wenn `trends.at` jünger als 10 Tage ist. Danach in `plan.json` `"trendsAt": "<trends.at>"` setzen.
     - **Trend-Fakten:** Hat ein Trend-Thema einen soliden, zeitlosen Lern-Fakt (z. B. GTA VI → Verkaufsrekord von GTA V,
       Hunger Games → echtes historisches Vorbild), ihn bevorzugt in den nächsten noch nicht produzierten Slot einbauen
       (höchstens 1 Trend-Video pro Tag), Plan-Eintrag bekommt `"trend": "<Trend-Name>"`. Keine Promi-Gerüchte,
       keine Nachrichten-Berichterstattung, keine Politik, nichts über Privatpersonen. Passt nichts → kein Trend-Video.
     - **Hashtags:** bis zu 2 Trend-Hashtags zusätzlich, aber nur, wenn sie wirklich zum Video passen.
     - **Trend-Sound:** passt ein Sound aus der Liste/den Screenshots zur ruhigen Stimmung (oder ist neutral), in
       `post.<lang>.sound = {"title": "…", "artist": "…", "volume": "stumm" | "leise", "note": "optional"}` eintragen.
       Der Besitzer fügt ihn beim Fertigstellen in der TikTok-App hinzu (die Schnittstelle kann keine Sounds anhängen).
       **Niemals** Trend-Musik selbst ins MP4 mischen (Urheberrecht) – unsere Hintergrundmusik bleibt `music.py`.
   - **Recherche mit WebSearch**: Fakt mit mindestens 2 seriösen Quellen prüfen (Behörden, Unis, Fachmedien,
     große Zeitungen; keine Content-Farmen). Zahlen vorsichtig runden, Unsicherheiten ehrlich formulieren
     („about“, „probably“). Wenn sich der Fakt als Mythos herausstellt: Thema tauschen oder als Mythos-Video umbauen.
   - Skript schreiben (Format unten), Ordner `content/<datum>-<slot>/script.json`.
     Texte für alle Sprachen aus `settings.languages` (Standard nur `en`).

4. **Rendern & prüfen**
   - Schnellcheck: `python3 generator/make_video.py content/<id>/script.json --state /tmp/state.json --snap /tmp/check.jpg`
     → `/tmp/check-en.jpg` (bzw. `-de`) **ansehen** (Read-Tool). Text abgeschnitten? Überlappungen?
     Zu viel Text? Dann Skript anpassen und erneut prüfen.
   - Vollständig: `python3 generator/make_video.py content/<id>/script.json --state /tmp/state.json` (≈ 2 Min. pro Sprache,
     schreibt `docs/media/<id>/` und `docs/data/videos.json`).
   - **Länge laut `production.length`**: kurz 25–35 s (Ziel ≈ 30 s), lang 62–80 s (Ziel ≈ 65–70 s, **nie ≤ 60 s** –
     sonst zählt es nicht fürs Creator-Rewards-Programm). Steht beim Schnellcheck `!! AUSSERHALB`, Skript anpassen. Datei < 10 MB.

5. **Plan pflegen** – `docs/data/plan.json`:
   - `python3 generator/replan.py --state /tmp/state.json` – setzt fertige Einträge auf `produced` mit echtem Tag/Uhrzeit,
     verteilt die offenen Einträge der Reihe nach auf die nächsten Slots, übernimmt Reihenfolge/Entfernungen von der
     Webseite und gibt eine Übersicht aus (`!! gleiche Kategorie` = zwei gleiche hintereinander → umstellen, außer der
     Besitzer hat es selbst so sortiert). Daten/Slots nie von Hand „nachziehen“ – immer das Skript.
   - Immer mindestens **7 Tage (14 Slots)** im Voraus geplant halten (neue Einträge ans Ende, ohne `id`, aber mit `date`/`slot`
     **hinter** dem letzten Eintrag – ohne Datum sortiert `replan.py` sie ganz nach vorn –, danach erneut
     `replan.py`); Abwechslung bei Kategorien
     (Tiere, Weltall, Körper, Geschichte, Physik, Natur, Technik, Essen, Mathe, Psychologie, Erde/Geografie).
     Nicht zwei gleiche Kategorien direkt hintereinander. `topic`/`category` immer mit `de` + `en`
     (die Webseite zeigt dem Besitzer Deutsch).
   - `ideas` als Ideen-Pool ergänzen (8–15 Einträge). Einträge sind Text (DE) oder Objekte wie bei „Neue Idee“ (oben);
     **vom Besitzer angefragte Ideen (Objekte mit `at`) nicht wegkürzen** – nur ältere Text-Einträge zählen zur Obergrenze.
   - `sources` im Plan = **Liste von URL-Strings** (nicht `{title, url}` wie im Skript) – die Webseite zeigt die Domains.
   - `updatedAt` setzen.

6. **Aufräumen** – Für Videos, die laut `origin/app-state:publish-log.json` seit > 14 Tagen veröffentlicht sind
   oder seit > 14 Tagen `discarded`/durch eine Revision ersetzt wurden: `docs/media/<id>/*.mp4` löschen
   (Cover und Katalogeintrag bleiben; im Katalog `"archived": true` setzen).
   **Gepostete Videos vorher archivieren** (der Besitzer lädt sie auf der Webseite herunter):
   `gh release view archiv >/dev/null 2>&1 || gh release create archiv --title "Video-Archiv" --notes "Gepostete Fact-Drop-Videos"`,
   dann je Sprache `cp docs/media/<id>/<lang>.mp4 /tmp/<id>-<lang>.mp4 && gh release upload archiv /tmp/<id>-<lang>.mp4 --clobber`
   und im Katalog `langs.<lang>.archiveUrl = "https://github.com/<owner>/<repo>/releases/download/archiv/<id>-<lang>.mp4"` setzen.
   Klappt der Upload nicht, die MP4 **nicht** löschen.

7. **Speichern** – `git add -A && git commit -m "Video <id>: <Thema>"` und `git push` (bei Konflikt `git pull --rebase`, erneut pushen).
   **Niemals** auf den Branch `app-state` schreiben – der gehört der Webseite und den Actions.

## Stil-Leitfaden

- Zielgruppe: Neugierige 14–40. Ton: ruhig, freundlich, staunend – keine Clickbait-Übertreibung.
- **Länge 25–35 s** – kurze Lern-Videos haben um 21–34 s die beste Durchschau-Rate (außer `production.length` = `long`/`mix`, siehe unten).
- Aufbau: **Hook in den ersten 1–2 Sekunden** (die überraschende Aussage selbst, nicht „Heute erkläre ich…“)
  → 2–4 Erklär-Szenen (je **eine** Idee) → Outro mit Frage an die Zuschauer + kurzer Follow-Aufforderung.
- **„Did you know …?“ als Einstieg – meistens, nicht immer** (Wunsch des Besitzers, 06.12.: „das catcht einen“):
  in etwa **3 von 4 Videos** beginnt der gesprochene Hook mit „Did you know that …?“ (DE: „Wusstest du, dass …?“) und
  enthält direkt die überraschende Aussage („Did you know that cows have best friends?“) – kurz, in 1–2 s.
  Beim restlichen Viertel ein anderer starker Einstieg (Aussage, Zahl, Frage wie „What if …?“), v. a. wenn die
  Aussage allein stärker wirkt oder die letzten 3 Videos schon alle mit „Did you know“ anfingen.
- **Outro-Formel (fest):** gesprochen endet es mit „Follow for new facts every day.“ (DE: „Folge für neue Fakten – jeden Tag.“),
  `sub` = „New facts every day“ / „Jeden Tag neue Fakten“. **Nie eine Anzahl pro Tag versprechen** („two facts“ o. Ä.).
- Kurz: 4–6 Szenen, ≈ 70–90 gesprochene Wörter, max. ~2 Sätze pro Szene. Kurze Sätze (gut für TTS und Untertitel).
  Wortzahl an `pauses` anpassen (gemessen 09.12. mit Tempo 1.2): `short` ≈ 80 Wörter → 31 s; `medium` ≈ 80 Wörter → 34 s,
  also kurz ≈ 70–75 und lang ≈ 150–165 Wörter; `long` ≈ 80 Wörter → 38 s, also kurz ≈ 65 und lang ≈ 140–150 Wörter.
  **Aktuell (Bella, Tempo 1.1 + `medium`, gemessen 13.12.): kurz ≈ 65–75 Wörter → 29–32 s, lang ≈ 140–150 Wörter → 66–69 s**
  (55 Wörter → 26 s, 109 Wörter → 54 s). Die Werte hängen an der Stimme: Nicole spricht ≈ 25 % langsamer als Bella
  (mit Nicole gaben 110 Wörter 70 s) – bei einer anderen Stimme neu messen. Die Länge prüft der Schnellcheck (`!! AUSSERHALB`).
  Gesprochene Zahlen („seventeen percent“, „450 million“) und lange Sätze
  ohne Komma brauchen spürbar länger (gemessen 11./12.12.: bis ≈ +40 %) – dann weniger Wörter einplanen, Sätze teilen.
- **Lange Videos** (`production.length` = `long`, bzw. `mix` im Abend-Slot): **62–80 s**, 8–11 Szenen, ≈ 150–185 Wörter (bei Bella, Tempo 1.1 + `medium` ≈ 140–150 – siehe oben).
  Die Länge kommt aus **mehr Inhalt**, nie aus langsamerem Sprechen, Pausen oder Füllsätzen. Aufbau:
  Hook (1–2 s) → Kern-Fakt erklären (2–3 Szenen) → **Re-Hook bei ≈ 25–30 s** („But it gets even stranger…“,
  „Here's the twist…“) → zweiter, verwandter Aha-Fakt oder „Wie hat man das herausgefunden?“ (2–3 Szenen) →
  kurze Zusammenfassung in einem Satz → Outro mit Frage. Alle 5–7 s ein Szenenwechsel, damit es nicht zäh wird.
  Für den zweiten Fakt gelten dieselben Recherche-Regeln (2 seriöse Quellen).
- Name/Handle (`settings.brand`) setzt der Renderer automatisch klein ins Bild – nicht ins Skript schreiben.
- Deutsch (falls aktiv) ist **keine** Wort-für-Wort-Übersetzung, sondern natürlich formuliert.
- Visualisierung schlicht, dunkelblau, „Erklär-Grafik“: Zahlen, Vergleiche, Zeitstrahlen, Icons.
- **2D-Animation in jedem Video** (Wunsch des Besitzers, 06.12.: „bombe – immer anwenden“): mindestens **eine**
  Bühnen-Szene (`stage`, siehe unten), bei langen Videos 2–3. Die Figuren **zeigen den Fakt** (Kühe kuscheln → Puls
  wird ruhig, Merkur kreist und dreht sich, ein Signal flitzt durch die Nerven) – keine reine Deko. Am besten im Hook
  oder beim Kern-Fakt. Reihenfolge: passende Figur aus `actors.js` → fehlt sie und das Thema hat einen „Körper“
  (Tier, Mensch, Gerät, Bauwerk), **neue Figur bauen** → sonst Icon/Emoji als Figur mit Bewegung + Effekten.
  Keine Marken-/Spielfiguren, Logos oder echten Personen.
- **Echte Fotos** (Szene `photo`) bei Themen mit echten Dingen – Autos, Maschinen, Bauwerke, Geräte, Orte: das Ding zeigen
  und mit `focus` markieren, wo das Teil sitzt (Wunsch des Besitzers). Regeln:
  - Nur frei lizenzierte Bilder von **Wikimedia Commons** (CC0, Public Domain, CC BY, CC BY-SA; CC BY bevorzugt).
    Suche: `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=<Begriff>&srnamespace=6&format=json`,
    Lizenz/Autor: `prop=imageinfo&iiprop=url|extmetadata`. Download als Vorschaubild
    `https://upload.wikimedia.org/wikipedia/commons/thumb/<a>/<ab>/<Datei>/1280px-<Datei>` (nur Standardbreiten wie 1280),
    neutraler User-Agent, **wenige Anfragen mit Pausen** (sonst sperrt Wikimedia mit 429).
  - Keine erkennbaren Privatpersonen, Kennzeichen/Namen/Handles unkenntlich machen (PIL-Weichzeichner), zuschneiden.
    Keine Logos/Screenshots aus Spielen, Filmen, Apps (Urheberrecht) – dann Icons.
  - In `content/<id>/img/` speichern, `credit` im Bild („Photo: <Autor> · <Lizenz>“), Datei-Seite zusätzlich in `sources`.
  - Gilt nicht für Tiere/Natur/Weltall, solange Icons das gut erklären – dort nur, wenn ein Foto den Fakt wirklich zeigt.
- Hervorhebung im Bild mit `*Wort*` (blau). Pro Titel höchstens 1–2 Hervorhebungen.
- Caption: 1 Satz + 1–2 Emojis + Frage. 4–6 Hashtags (EN: `#didyouknow #facts #learnontiktok …`, DE: `#wusstestdu #fakten …`).
- Kein medizinischer Rat, keine Politik, nichts Verletzendes, keine Marken (außer bei Wünschen/Trends des Besitzers – dann sachlich).

## Skript-Format (`content/<id>/script.json`)

Text-Felder sind `{ "en": "...", "de": "..." }` – `de` nur nötig, wenn Deutsch in `settings.languages` aktiv ist. Zahlen/Icons sind sprachneutral.
`topic`, `category` und `summary` trotzdem immer mit `de` + `en` (die Webseite zeigt sie dem Besitzer auf Deutsch).

```jsonc
{
  "id": "2026-12-06-1", "date": "2026-12-06", "slot": 1,          // slot 1 = morgens, 2 = abends
  "version": 1, "revisionOf": null,                                 // bei Überarbeitung: Original-ID
  "topic": {...}, "category": {...}, "summary": {...},
  "sources": [{ "title": "NASA – …", "url": "https://…" }],
  "coverAt": 1.6,                                                   // Sekunde fürs Cover
  "post": { "en": { "title": "…", "caption": "…", "hashtags": ["#…"] }, "de": {...} },
  "scenes": [ { "type": "hook", "visual": "orbit", "title": {...}, "say": {...} }, ... ]
}
```

### Bühne (`stage`) – 2D-Figuren

Bühne = 1000 × `height` px; `x`/`y` sind Anteile 0–1. Zeiten: Sekunden ab Szenenbeginn **oder** `{"sentence": k, "plus": 0.3}`
(Satz k der Szene). Beispiele: `content/probe-kuh-2d/script.json` (Kühe, Herzchen, Puls),
`content/probe-2d-set/script.json` (Sonne + kreisender Merkur, Personen winken/zeigen, Signal, Schnee, Icon-Figuren).

- **Figuren** (`generator/player/actors.js`): `cow` (`holstein`, `brown`), `person` (`a`–`e`, verschiedene Haut-/Haarfarben),
  `planet` (`mercury`, `moon`, `earth`, `mars`, `venus`, `jupiter`, `neptune`), `sun`,
  `bird` (`blue`, `teal`, `red`, `eagle`; fliegt mit `motion: "float"` + `moves`, sitzt mit `flap: 0`, `flapSpeed` = Flügeltempo),
  `maze` (Labyrinth von oben, Mitte frei für ein Icon wie `emoji:🐂`; `trail: {at, dur}` zeichnet einen goldenen Faden
  vom Eingang bis zur Mitte – Beispiel `content/2026-12-09-1`).
  `jar` (Vakuum-Glasglocke mit Wasserglas + Pumpe; `pump: {at, dur}` = Luftpunkte verschwinden, Zeiger fällt,
  `boil: <Zeit> | {at, until}` = Blasen steigen, `freeze: {at, dur}` = Eisschicht erscheint – Beispiel `content/2026-12-09-2`).
  `pterosaur` (Flugsaurier von der Seite, `teal`/`blue`/`sand`; fliegt mit `motion: "float"` + `from`/`moves`, `flap`/`flapSpeed`
  wie beim Vogel, `finger: <Zeit>` lässt den langen Flügelfinger golden leuchten; in der Luft `shadow: false` – Beispiel `content/2026-12-10-2`).
  `reindeer` (Rentier von der Seite wie die Kuh, `brown`/`grey`; läuft mit `from`/`moves`; `eyes: "gold"|"blue"` oder
  `{from, to, at, dur}` = Augen-Leuchten wechselt die Farbe, `shed: <Zeit>` = Geweih fällt ab – Beispiel `content/2026-12-09-2c`).
  `mountain` (verschneiter Gipfel mit Gesteinsschichten + gelbem Band, `everest`/`dusk`; `marker: true` = Gipfelfahne;
  wächst mit `moves: [{scale}]` oder steigt mit `behind: true` + `land` hinter dem Horizont auf),
  `plate` (Erdplatte im Querschnitt, `india` türkis / `asia` blau; mit `moves` gegeneinander schieben – Beispiel `content/2026-12-10-2b`).
  `penguin` (Adeliepinguin von der Seite, `adelie`/`blue`; watschelt mit `from`/`moves`, Flossen = Arme (`wave` = empört flattern),
  `carry: <Zeit> | {at, until}` = Kieselstein im Schnabel), `nest` (Steinhaufen-Nest; `count` = Steine am Anfang, `stones: [{at, n}]` =
  Steine kommen dazu/verschwinden, `{at, take: i}` = Stein i wird geklaut, `eggs: true`, `melt: {at}` = Schmelzwasser fließt –
  Beispiel `content/2026-12-11-1b`).
  `shark` (Hai von der Seite, `blue`/`grey`/`ancient` (türkis = Ur-Hai); schwimmt mit `from`/`moves`, Schwanzflosse schlägt von selbst,
  mit `motion: "float"` + `shadow: false` im Wasser), `tree` (`fern` = einer der ersten Bäume, Farnbaum ~385 Mio. J.; `leafy` = runder
  Laubbaum; wachsen lassen mit kleinem `scale` + `moves: [{at, scale}]`) – Beispiel `content/2026-12-12-1`.
  `bee` (Honigbiene von der Seite, `honey`/`teal`; schwebt mit `motion: "float"` + `shadow: false`, `flapSpeed` 30–45 = Summen,
  `from`/`moves` zum Hereinfliegen, sitzt mit `flap: 0`), `honey` (Honigglas mit blauem Deckel und Waben-Etikett, `highlight` = leuchtet),
  `comb` (Honigwabe, offene + verdeckelte Zellen; Tropfen/Dampf mit `fx particles`) – Beispiel `content/2026-12-12-2`.
  `globe` (Erde von der Seite mit **geneigter Achse** (23,4°, oben nach rechts), Äquator und goldenem „N“ am Nordpol; Variante =
  Schattenseite `nightright`/`nightleft`/`day` – rechts der Sonne `nightright` = Nordwinter, links `nightleft` = Nordsommer) – Beispiel `content/2026-12-12-2b`.
  `skin` (Haut-Querschnitt, Mitte-Anker: 3 Haare mit Haarwurzel, winzigem Haarmuskel (koralle) und goldenen Nerven) und
  `cat` (Katze von der Seite wie die Kuh, `orange`/`grey`, läuft mit `from`/`moves`) – beide mit **`bristle: <Zeit> | {at, dur, until}`**:
  Haut = Muskeln ziehen sich zusammen, Haare stellen sich auf, Gänsehaut-Hügel wachsen; Katze = plustert sich auf (Fell-Stacheln,
  buschiger Schwanz, Halskrause, große Pupillen) – Beispiel `content/2026-12-13-1b`. Neue Figuren können `bristle` nutzen: in der
  Figur `bristle: [{part, pivot, rot: [von, bis], scale: [[sx, sy], [sx, sy]], shift: [[dx, dy], [dx, dy]], op: [von, bis]}]` angeben.
  `rocket` (Mondrakete, weiß mit dunklen Bändern; **`fire: <Zeit> | {at, until}`** = Triebwerksflamme, abheben mit `moves: [{at, y, dur}]`,
  `shadow: false`), `phone` (Smartphone von vorn, Mitte-Anker, leuchtender Rahmen + Blitz), `lander` (Mondfähre, goldene Abstiegsstufe;
  `fire` wie die Rakete, **`alarm: {at, until}`** = rotes Warnlicht blinkt + Fähre wackelt; landet mit `moves` auf `land: true`) und
  `rope` (Seilspeicher-Schema, Mitte-Anker, 800 × 300: Kupferdraht **durch** Ring 1 + 3, **um** Ring 2 herum; `trail: {at, dur}` zeichnet
  den Draht) – Beispiel `content/2026-12-13-2b`.
  `wombat` (Wombat von der Seite wie Kuh/Katze, `brown`/`grey`, läuft mit `from`/`moves`), `scat` (Kot-Würfel, 70 × 70, erscheint mit
  `enter` – in Reihe oder gestapelt), `rock` (Fels mit flacher Oberseite, 280 × 140; bei `scale` 1.5 liegt die Oberseite ≈ 0.23 über `ground`)
  und `gut` (Darm-Querschnitt, Mitte-Anker, 420 × 420: 2 steife (blau, links/rechts) + 2 dehnbare (türkis, oben/unten) Wandstücke um einen
  Kot-Klumpen; **`squeeze: {at, dur}`** = Wand drückt in Pulsen, Klumpen wird von rund zu eckig) – Beispiel `content/2026-12-13-1`.
  `tower` (Gitterturm wie der Eiffelturm, `iron` = Eisen-braun / `blue`, 300 × 640, `shadow: false`): **`heat: {at, dur, until, side}`**
  (auch als Liste; `side` `"left"`/`"right"`, ohne = ganz) = Eisen glüht warm, **`grow: [{at, k, dur}]`** = streckt sich nach oben
  (k 1.07 = 7 % – übertreiben und „(exaggerated)“ dazuschreiben), **`lean: [{at, deg, dur}]`** = neigt sich um den Fuß (+ = nach rechts),
  `antenna: false | {at, dur}` = Antenne weg bzw. wächst – Beispiel `content/2026-12-13-2`.
  `balance` (Balkenwaage, `blue`/`teal`, 720 × 440, `shadow: false`): **`tilt: [{at, deg, dur}]`** kippt den Balken (+ = rechts runter),
  `tiltFrom` = Startwinkel; die Schalen hängen immer waagerecht. Das Gewogene sind eigene Figuren auf den Schalen, die mit `moves`
  (gleiches `at`/`dur` wie `tilt`) mitfahren: Schalenoberfläche = 170·scale px über `ground`, Schalen-Mitte = x ± 270·scale px,
  ein Ende hebt/senkt sich um 270·scale·sin(deg) px – Beispiel `content/2026-12-14-1` (Zuckerwürfel ↔ Berg, Sonne ↔ Neutronenstern).
  `tree` Variante `bare` (Winterbaum ohne Laub, 520 × 600) + `mistletoe` (Mistelkugel mit weißen Beeren, 240 × 240, Mitte-Anker):
  Astgabeln des Winterbaums in SVG-Koordinaten (Fuß-Mitte = 260/600): A 170/252, B 352/248, C 264/210, D 122/220, E 410/206, F 266/160 –
  Bühnen-Position bei Baum `x`, `scale` s: x·1000 + (fx − 260)·s px bzw. Boden − (600 − fy)·s px. `berry` (weiße Beere, 60 × 60, Mitte-Anker;
  `seed` = klebriger Samen mit goldenen Leimfäden, mit `moves` fallen lassen). `branch` (aufgeschnittener Ast mit Mistel, 860 × 440,
  Mitte-Anker: Rinde, Holz mit 3 Wasserleitungen; **`sink: {at, dur}`** = Senker wächst ins Holz, **`flow: {at, until?, speed?}`** =
  Wassertropfen laufen durch die Leitungen und den Senker hoch in die Mistel) – Beispiel `content/2026-12-15-2c`.
  `storm` (Gewitterwolke mit Blitz, 560 × 820, Fuß = Blitzspitze auf `ground`; bei `scale` 0.78 passt sie auf die Standard-Bühne):
  **`strike: <Zeit> | {at, hold} | [...]`** = Blitz zuckt (≈ 0,45 s, `hold` = bleibt so lange an), Wolke leuchtet auf, danach laufen
  gestrichelte Druckwellen-Ringe nach außen (Donner; `boom: false` = ohne Ringe) – Beispiel `content/2026-12-14-2`.
  `college` (altes Uni-Gebäude wie ein Oxford-College, `stone` honigfarben / `blue`, 640 × 520: Flügel mit Zinnen, Torturm mit Spitzbogen-Tor,
  Türmchen, leuchtende Fenster), `temple` (Stufenpyramide mit Doppeltreppe und zwei Schreinen oben wie der Templo Mayor der Azteken,
  `stone`/`teal`, 560 × 470) – beide mit **`build: {at, dur}`** = entsteht Schicht für Schicht von unten (geht für jede Figur mit Teilen
  `b0`, `b1`, …); `cactus` (Feigenkaktus, 240 × 300; Oberkante ≈ 262·scale px über dem Fuß = Sitzplatz) + `bird` Variante `eagle`
  (braun, mit `flap: 0` sitzend). Insel im See: `land: "earth"` + `water` + `rock` mit `z: 1` (liegt dann hinter dem Wasser) –
  Beispiel `content/2026-12-15-1`.
  `pineapple` (Ananas-Pflanze, 360 × 420: Blattrosette `b0`/`b1`, Blütenstiel mit lila Blüten `b2`, reife Frucht mit Krone `b3` –
  mit `build` wächst sie im Zeitraffer; **`build.upto: 3`** = nur bis zur Blüte, gilt für jede `build`-Figur), Varianten `fruit`
  (Frucht-Nahaufnahme mit Rauten, 300 × 420) und `bloom` (dieselbe mit einer Blüte in jeder Raute – `bloom` über `fruit` legen und
  mit `exit` ausblenden = die Blüten „verwachsen“) – Beispiel `content/2026-12-17-1b`.
  `sloth` (Dreifinger-Faultier mit Gesichtsmaske): Variante `swim` (von der Seite, 440 × 220, Vorderarm + Hinterbein paddeln
  abwechselnd – `motion: "float"`, `shadow: false`, `flapSpeed` 4–6; ganz unter Wasser mit `water.level` hoch oder an der
  Oberfläche) und `hang` (hängt bäuchlings unter seinem eigenen Ast, 480 × 330, **Mitte-Anker**, gut mit `motion: "sway"`).
  `torso` (Körper-Schema kopfüber, Mitte-Anker, 320 × 400: oben Magen + Leber, Zwerchfell, unten die Lunge, die atmet –
  `breathe` = Stärke): Variante `loose` = mit **`bristle: <Zeit>`** sacken die Organe auf die Lunge und quetschen sie (Warnzeichen),
  `anchored` = mit `bristle` erscheinen goldene Gewebebänder, die die Organe an den Rippen halten – Beispiel `content/2026-12-15-2`.
  `starship` (Riesenrakete aus Edelstahl): Variante `stack` (Ship mit Hitzeschild-Kacheln + Booster mit Gitterflossen, 110 × 560 –
  passt maßstäblich neben `rocket` bei gleicher `scale`) und `booster` (nur der Booster, 110 × 300); `fire` + `moves` wie bei `rocket`.
  `launchtower` (Start- und Fangturm, 300 × 700, Gitter-Säule links, zwei Fang-Arme nach rechts): **`catch: {at, dur}`** = die Arme
  („Stäbchen“) schwenken von offen (`catchFrom`, Standard 38°) zu und halten die Rakete. Booster bei gleicher `scale` mit Mitte bei
  Turm-x + 50·scale px; er hängt mit den Gitterflossen auf dem oberen Arm, wenn sein Fuß 197·scale px über dem Turm-Fuß steht
  (Booster höheres `z`) – Beispiel `content/2026-12-15-1b`.
  `pairs` (23 Personen-Marken im Kreis, Mitte-Anker, 700 × 700 – Geburtstagsparadox, Netzwerke, „jeder mit jedem“):
  **`pop: {at, dur}`** = Personen erscheinen nacheinander, **`link: {at, dur}`** = alle 253 Paar-Linien zeichnen sich nacheinander
  (erst alle von Person 1, dann Person 2 …), **`match: <Zeit>`** = zwei Personen + ihre Linie leuchten golden. Variante `you` = Person 1
  (oben) ist golden „du“: nur ihre 22 Linien zeichnen sich (gold), die übrigen 231 Paare bleiben blass – Beispiel `content/2026-12-15-2b`.
  `eyeview` (Blick durch die eigenen Augen, Mitte-Anker, 800 × 640: oben zwei Augen, darunter das Blickfeld als Augen-Fenster mit
  Himmel, Sonne, Hügeln, Bäumen und der eigenen Nase unten in der Mitte – Wahrnehmung, Sehen, optische Täuschungen; bei `scale` 1.12
  füllt es die Bühne): **`hide: {at, dur}`** = gestrichelter Auswahlrahmen um die Nase, die Nase verblasst („rausgeschnitten“),
  `noseFrom` = Start-Deckkraft der Nase (0.06 = schon ausgeblendet), **`mark: {at, until?}`** = nur der Rahmen, **`wink: {at, dur, until?}`**
  = linkes Auge schließt sich, die Nase taucht groß und deutlich auf, **`blink: [Zeiten]`** = beide Augen blinzeln, **`fly: {at, dur}`** =
  Vogel fliegt durchs Blickfeld, **`spot: {at, fill}`** = schwarzer blinder Fleck erscheint und wird ab `fill` übermalt –
  Beispiel `content/2026-12-16-1`.
  `flamingo` (Flamingo von der Seite, 320 × 540, lange Beine; **`pink`** = Farbe 0–1 (0 = grau-weiß, 1 = voll rosa) als Zahl oder
  `{at, to, dur, from?}` bzw. Liste davon (läuft der Reihe nach, Startwert `pinkFrom`, Standard 1) – Farbe aus dem Futter, Verblassen,
  Mauser; **`feed: {at, until?, deg?}`** = Hals runter, frisst kopfüber (`deg` 150–165 bis ins Wasser bei `water.level` ≈ 0.72, ≈ 95 = zu
  einem Küken davor), **`milk: {at, until?}`** = rote Kropfmilch tropft aus dem Schnabel, **`preen: {at, until?}`** = Hals nach hinten zur
  Bürzeldrüse am Schwanz (Gefieder pflegen/„Make-up“); Variante `chick` = graues Flaum-Küken, 170 × 180. Küken (Skala 1, `face: "left"`)
  bekommt die Milch, wenn es bei Flamingo-x + 0.23 steht) und `shrimp` (Salinenkrebschen, 140 × 80, Mitte-Anker, korallenrot; schwimmt mit
  `motion: "float"`, `shadow: false`, `moves` mit `walk: false`, `flapSpeed` ≈ 14 = Beinchen paddeln) – Beispiel `content/2026-12-16-2`.
  `onion` (rote Zwiebel): Variante `half` (Standard, 420 × 300) = halbierte Zwiebel mit Ringen auf einem Schneidebrett + Kochmesser;
  **`cut: {at, until?, speed?}`** = Messer hackt, bei jedem Schnitt sprüht ein Fächer feiner Tröpfchen hoch (`spray: false` = ohne,
  `speed` 1.7 = hektisch, 0.55 = langsam), `knife: false` = ohne Messer; Variante `whole` (240 × 260) = ganze Zwiebel mit Schale.
  `eye` (ein großes Auge in Nahaufnahme, Mitte-Anker, 360 × 250, Tränendrüse oben außen): **`sting: {at, until?}`** = Auge kneift zu,
  rote Äderchen, zittert; **`alarm: <Zeit>`** = goldenes Nervensignal zur Tränendrüse, die leuchtet, danach rollen Tränen;
  `tear: {at, until?}` = Tränen auch ohne Alarm, `blink: [Zeiten]`. Reizgas mit `fx particles` + `visual: "cloud"` (size ≈ 1.2) vom
  Ding zum Auge aufsteigen lassen – Beispiel `content/2026-12-17-1`.
  `planet` hat zusätzlich `pluto` (beige mit hellem „Herz“) und `charon`. `plutomap` (Plutos ganze Oberfläche flächentreu als
  Karte „ausgerollt“, Ellipse 544 × 286, Mitte-Anker; bei `scale` 1 gleicher Maßstab wie `countrymap` = ≈ 17,7 Mio. km², `scale` 0.969 =
  alte Schätzung) und `countrymap` (Länder-Umriss flächentreu, Mitte-Anker: `russia` blau 616 × 364, `texas` gold 108 × 104 – bei
  gleicher `scale` echte Flächenverhältnisse; Umrisse aus Natural Earth, neue Länder mit `python3 generator/countrymap.py <geo.json> <lon> <lat>` erzeugen) – für
  Flächenvergleiche. `probe` (Raumsonde mit Schüssel-Antenne, 320 × 220, Mitte-Anker, schaut nach links; mit `motion: "float"`,
  `shadow: false`, `moves` mit `walk: false` vorbeifliegen, Messung = `fx beam`) – Beispiel `content/2026-12-20-2`.
  `spine` (Wirbelsäule von der Seite, Mitte-Anker, 300 × 600: 6 Wirbel + 5 türkise Bandscheiben mit Wassertropfen;
  **`bristle: <Zeit> | {at, dur, until}`** = Bandscheiben werden flach (halb so dick, übertrieben), Wasser verblasst, der Stapel sinkt,
  goldene Strichlinie `ref` zeigt die alte Höhe; `until` = saugen sich wieder voll; schon flach starten mit `{at: -3, dur: 2.2, until: …}`) und
  `heightboard` (Messlatte, 160 × 640, `shadow: false`, goldener Kopf-Schieber nach links): passt zu `person` mit `scale` 1.6 bei
  Brett-x + 0.2 links davon (Brett `scale` 1, gleicher Boden); `bristle: {at, dur}` senkt den Schieber genau so weit, wie die Person mit
  `moves: [{at, scale: 0.93, dur}]` (gleiches at/dur) schrumpft – „(exaggerated)“ dazuschreiben – Beispiel `content/2026-12-21-1`.
  `elephant` (Afrikanischer Elefant von der Seite wie die Kuh, `grey`/`blue`, 430 × 310; läuft mit `from`/`moves`, Ohr wedelt,
  Rüssel + Stoßzahn) und `cloud` (Schäfchenwolke, Mitte-Anker, 520 × 300, `white`/`rain` (grau); **`bristle: <Zeit>`** = blaue
  Wassertröpfchen erscheinen in der ganzen Wolke; Variante `measure` = stattdessen goldene Maßpfeile für Breite + Höhe („1 km“ dazuschreiben)).
  Wolke gegen Elefant auf der `balance`: Wolke `scale` 0.4 sitzt mit der Mitte 0.055 (Bühnenhöhe 760) über der Schalenoberfläche,
  Elefant `scale` 0.48 steht auf der Schale – Beispiel `content/2026-12-21-2`.
  `peanut` (Erdnuss = Hülsenfrucht): Standard-Variante `plant` (600 × 520) = niedrige Erdnusspflanze mit gelben Blüten über einem
  Erd-Querschnitt (Erdoberfläche bei 300 von 520, ganze Figur bei `y` ≈ 0.99, `scale` 1.42, `groundLine: false`): **`trail: {at, dur}`** =
  Blütenstiele bohren sich in die Erde, **`bristle: {at, dur}`** = an ihren Spitzen wachsen Hülsen; Varianten `shell` (geöffnete Schale mit
  zwei Kernen, 320 × 180) und `pea` (geöffnete Erbsenschote, 340 × 160), beide Mitte-Anker – Beispiel `content/2026-12-22-1`.
  `snow` (Schnee = klares Eis, das weiß wirkt): Standard-Variante `flake` (große gläserne Schneeflocke, Mitte-Anker, 400 × 400, mit `spin`
  drehen), `pane` (klare Fensterscheibe, Mitte-Anker, 360 × 440; **`bristle`** = zersplittert, die Scherben werden weiß), `pile`
  (Schnee im Zoom, 760 × 440: winzige Kristalle mit Luft dazwischen; **`trail`** = Lichtstrahl springt im Zickzack von Kristall zu Kristall
  und wieder hinaus, **`bristle`** = Kristalle hellen weiß auf, rote/grüne/blaue Strahlen treffen sich oben zu Weiß), `hole` (tiefes Loch
  im Schnee im Querschnitt, 600 × 560, Schneeoberfläche bei 120 – Person bei `scale` 1 darauf: `y` = Boden − 440 px; **`trail`** = Licht
  läuft hinab und färbt sich von Weiß zu Blau, **`bristle`** = das Loch leuchtet blau) und `berg` (Eisberg, 560 × 520, Wasserlinie bei 200 –
  mit Bühnen-`water` kombinieren, `level` = (Boden − 320·scale px) / Höhe; **`bristle`** = dickes Eis leuchtet tiefblau) –
  Beispiel `content/2026-12-22-2`.
  `otter` (Seeotter, schläft auf dem Rücken treibend, **von oben** gesehen, Kopf oben, Augen zu): Standard-Variante `solo` (Mitte-Anker,
  240 × 440; treiben lassen mit `moves` + `walk: false`, leicht drehen mit `spin` ±5), `pair` (zwei Otter nebeneinander, Mitte-Anker,
  560 × 460; **`bristle`** = die inneren Pfoten greifen sich, ein Herz erscheint; schon haltend starten mit `{at: -3, dur: 0.2}`),
  `kelp` (Otter mit Seetang-Blättern, 360 × 460; **`trail`** = ein Seetang-Band legt sich quer über den Bauch wie ein Gurt) und
  `sea` (Wasser von oben als Hintergrund, Mitte-Anker, 1000 × 760 – mit `enter: -1`, `z: 0` dahinterlegen; **`flow`** = Strömungslinien
  ziehen vorbei). Schlaf-„💤“ mit `fx particles` – Beispiel `content/2026-12-23-1`.
  `reflector` (Apollo-Laser-Spiegel: Platte aus Glas-Tripelspiegeln auf kleinem Ständer, 300 × 190 – auf den Mond (`land: true`) neben
  die `lander`, Laser = zwei `fx beam` hin und zurück), `tides` (Erde **von oben** über dem Nordpol): Variante `earth` (Mitte-Anker,
  340 × 340, mit `spin: -16` gegen den Uhrzeigersinn drehen) + Variante `bulge` (Flutberg = durchsichtige Wasser-Ellipse, Mitte-Anker,
  600 × 420, gleiche x/y, niedrigeres `z`; **`bristle`** = die Erddrehung zieht den Flutberg ≈ 28° voraus) und `shell` (fossile
  Rudisten-Muschel aufgeschnitten, Kegel mit Tages-Wachstumsschichten, 300 × 440; **`build: {at, dur}`** = Schichten wachsen von der
  Spitze nach oben, zuletzt der Deckel) – Beispiel `content/2026-12-23-2`.
  `xmastree` (Christbaum auf blauem Ständer, 360 × 520): Variante `candles` (Standard) = echte Kerzen mit flackernden Flammen
  (jedes Element mit `data-flick="x y"` flackert – auch für neue Figuren), **`bristle`** = ein Zweig in der Mitte fängt Feuer;
  Variante `lights` = Lichterkette rot/weiß/blau: **`trail: {at, dur}`** zeichnet den Draht, **`glow: {at, dur}`** = Birnen gehen
  nacheinander an (schon an: beides `{at: -3, dur: 0.1}`; `glow` geht für jede Figur mit Teil `glow`) – Beispiel `content/2026-12-24-1`.
  Ohne Ständer/Schmuck (Baum auf dem Feld, Stamm bis zum Boden): Variante `field` = sauber geschnittener, dichter Kegel (klein = Setzling,
  z. B. `scale` 0.12; wachsen lassen mit `moves: [{at, scale, dur}]`; bei `scale` 1.1 ≈ 2 m neben `person` mit `scale` 1.3) und `wild` =
  ungeschnitten (Zweige stehen weit heraus, lange Spitze, Lücken); **`bristle: {at, dur}`** = wird in Kegelform geschnitten (Zweige
  verschwinden, Lücken füllen sich, wird dicht) – Messer als `visual: "emoji:🔪"` mit `moves`, Schnittgut mit `fx particles` +
  `fall: true` – Beispiel `content/2026-12-24-2`.
  `ant` (Ameise, rostrot): Variante `worker` (Standard, 240 × 130) = große Ameise von der Seite, läuft mit `from`/`moves` im echten
  Dreifuß-Gang (6 Beine), Fühler zucken; `column` (1100 × 60) = lange Reihe kleiner Ameisen, die nach rechts marschieren
  (**`march: {at?, until?, speed?}`**, Standard: läuft ab Start, Tempo 70; an den Enden blenden sie ein/aus) – mit `x: 0.5` über die ganze
  Bühne, mehrere Reihen mit verschiedenem `y`/`scale`/`speed` = wimmelnder Boden (geht für jede Figur mit Teil `march`, Kinder mit
  `data-x`, Beine mit `data-leg`); `heap` (260 × 120) = Haufen aus Ameisen (z. B. auf der `balance`, `scale` 0.8); `nest` (800 × 560) =
  Ameisennest im Erd-Querschnitt (Oberfläche bei 110, Hügel mit Eingang, Gänge, Kammern; oben Ameisen); **`bristle: {at, dur}`** = die
  tiefen Kammern füllen sich mit Ameisen – Beispiel `content/2026-12-25-1`.
  `bust` (Person von vorn, Kopf + Schultern, 360 × 420): Variante `dark` (Standard) = kaum sichtbar im Dunkeln, darauf ein weiches
  Leuchten (Stirn, Wangen, Hals am hellsten) und funkelnde Lichtpünktchen (Photonen); **`shine: 0..1 | {at, to, dur, from?} | [...]`** =
  Helligkeit (läuft der Reihe nach, Start `shineFrom`, Standard 1; geht für jede Figur mit Teil `aura` + `sparks`); `thermal` = dieselbe
  Person im Wärmebild (gelb = warmes Gesicht, lila = kühlere Schultern); `camera` (260 × 300) = hochempfindliche Kamera auf Stativ,
  Objektiv rechts (bei `scale` 1.15 und x 0.2 sitzt die Linse bei ≈ 0.32/0.63); `room` (1000 × 760, Mitte-Anker) = stockdunkler Raum als
  Hintergrund (`x`/`y` 0.5, `enter: -1`, `z: 0`, `groundLine: false`) – Beispiel `content/2026-12-25-2`.
  `geoid` (Erde mit Äquator-Wulst, übertrieben, Mitte-Anker, 700 × 700, Erdmittelpunkt = 350/350): Variante `round` (Standard) = runde
  Kugel, dreht sich mit `rotate` (Sekunden pro Umdrehung), gestrichelter Umriss „perfekte Kugel“; **`bristle: {at, dur}`** = wird zur
  dicken Ellipse gequetscht (breiter am Äquator, flacher an den Polen), goldene Pfeile drücken nach außen. Variante `peaks` = schon
  gequetscht, mit zwei Gipfeln rechts: Everest (≈ 28° N, größer) und Chimborazo (am Äquator, kleiner); **`trail`** = Linien vom
  Erdmittelpunkt zu beiden Gipfeln, **`glow`** = goldener gestrichelter Kreis durch den Everest-Gipfel (gleicher Abstand zum Mittelpunkt),
  danach die Klammer, wo der Chimborazo darüber hinausragt. Gipfel in SVG-Koordinaten: Everest ≈ 626/220, Chimborazo ≈ 666/356 –
  zum Heranzoomen `moves: [{at, x, y, scale: 3, walk: false}]` (Bühnen-Position = x·1000 + (sx − 350)·scale) – Beispiel `content/2026-12-26-2`.
  `sky` (Licht & Himmelsfarben, alle Mitte-Anker): Standard-Variante `scatter` (900 × 640) = Sonne links, Sonnenlicht als
  Regenbogen-Strahl trifft auf Luftmoleküle in der Mitte (Blau/Violett werden dahinter schwächer); **`trail`** zeichnet den Strahl,
  **`glow`** = blaue Wellen fliegen in alle Richtungen, **`bristle`** = noch kürzere violette Wellen schießen weiter hinaus.
  `eye` (900 × 560) = blaue + violette Lichtwellen laufen in ein großes Auge (**`trail`**), **`bristle`** = Violett verblasst, Blau
  leuchtet, das Auge bekommt einen himmelblauen Schein. `path` (900 × 640) = gekrümmte Erde mit Lufthülle (übertrieben), Beobachter
  oben in der Mitte: kurzer Mittags-Strahl von oben, langer Abend-Strahl von links (weiß → orange); **`trail`** zeichnet beide,
  **`glow`** = blaue Wellen werden unterwegs aus dem Abend-Strahl gestreut. Himmels-Fenster (400 × 500): `earth` (blauer Tag;
  **`bristle`** = Sonnenuntergang: Sonne sinkt und wird orange, Himmel rot-orange), `mars` (staubig-rötlicher Tag; **`bristle`** =
  Sonne sinkt, blauer Schein um die Sonne), `violet` (**`bristle`** = Himmel wird violett, mit `until` wieder blau) –
  Beispiel `content/2026-12-26-2b`.
  `waggle` (Schwänzeltanz der Honigbiene, alle Mitte-Anker): Standard-Variante `comb` (640 × 640) = dunkle Wabe von vorn, eine
  Biene (von oben) tanzt eine Acht, der gerade Schwänzellauf zeigt 40° rechts von „oben“; **`dance: <Zeit> | {at, until?, speed?}`**
  = sie läuft die Acht ab und wackelt auf dem geraden Stück, **`trail`** zeichnet die Acht golden, **`glow`** = Nachfolgerinnen
  erscheinen nacheinander, **`bristle`** = „oben“-Linie mit Sonne, Tanz-Richtung und Winkelbogen „40°“ blenden ein. `long` = gleiche
  Wabe mit viel längerem Schwänzellauf (= Futter weit weg). `map` (900 × 640) = Wiese von oben: Stock unten, Sonne oben, Blumen 40°
  rechts davon; **`bristle`** = Linie Stock→Sonne + Winkelbogen „40°“, **`trail`** = goldene Fluglinie, `dance: {at, once: true,
  speed: 140}` = Biene fliegt einmal zu den Blumen – Beispiel `content/2026-12-27-1`. `dance` geht für jede Figur mit Teil `dancer`
  (um 0/0 gezeichnet, Blick nach oben) und einem Pfad `[data-route]` in derselben Gruppe (`data-waggle="f0 f1 …"` = Wackel-Abschnitte
  als Anteile des Pfads).
  `earworm` (Ohrwurm/Musik im Kopf, alle Mitte-Anker): Standard-Variante `head` (600 × 560) = Kopf im Profil (Blick nach rechts) mit
  Gehirn, darin eine gestrichelte Schleife mit Noten, die im Kreis laufen (**`raySpeed`** = Grad/s, z. B. 80); **`bristle`** = Hörzentrum
  leuchtet golden mit Schallbögen. `listen` = gleich, aber die Noten erscheinen erst mit `bristle` (Gehirn spielt die Musik selbst),
  `chew` = **`chew: <Zeit> | {at, until}`** Kiefer kaut, **`bristle`** = Noten verblassen. `song` (900 × 290) = Lied als Blöcke
  (verse/chorus/bridge), **`bristle`** = alles außer einem Refrain wird blass, **`trail`** = Schleife um den Refrain, **`glow`** = Pfeilspitze.
  `gap` (900 × 300) = Musik-Wellenform mit stiller Lücke (Lautsprecher durchgestrichen), **`trail`** = goldene Abspiel-Linie,
  **`bristle`** = die Lücke füllt sich mit goldenen „eingebildeten“ Balken. `gum` (300 × 150) = Kaugummi-Streifen – Beispiel
  `content/2026-12-27-2`. Allgemein: Teil `rays` dreht sich um seinen Drehpunkt; Kinder mit `data-upright="x y"` bleiben dabei aufrecht;
  Teil `jaw` + Drehpunkt `jaw` kaut mit `chew`.
  `statue` (Freiheitsstatue auf ihrem Sockel, 320 × 720, Fuß = Sockel-Unterkante; bei `scale` 0.98 und Bühnenhöhe 800 mit `ground` 0.95
  füllt sie die Bühne): **`tint: 0..1 | {at, to, dur, from?} | [...]`** = Kupferhaut färbt sich von glänzendem Kupfer (0) zu grüner Patina (1)
  (läuft der Reihe nach, Start `tintFrom`, Standard 0); solange sie kupfern ist, funkeln Glanz-Sternchen (Teil `shine`). Regen mit
  `fx particles` + `visual: "emoji:💧"` + `fall: true` – Beispiel `content/2026-12-28-2`. `tint` geht für jede Figur mit `tint: true` in der
  Definition und Elementen mit `data-c0`/`data-c1` (Farbe von/bis; `data-tint="stroke"` = Linienfarbe).
  `cards` (Spielkarten – Mischen, Wahrscheinlichkeit, Kombinatorik): Standard-Variante `deck` (Stapel aus 16 Rückseiten mit einem
  Herz-Ass, 560 × 330, `shadow: false`): **`shuffle: <Zeit> | {at, until?, speed?}`** = Riffle-Shuffle in Schleife (Stapel teilt sich in
  zwei Hälften, die Karten fliegen abwechselnd in kleinen Klumpen zurück in die Mitte; 1 Durchgang = 1,7 s / `speed`, ein begonnener
  Durchgang wird nach `until` fertig) – klein (`scale` 0.42, `y` ≈ 0.83, höheres `z`) vor einer `person` (`scale` 0.92) = Person mischt.
  `fan` (7 Karten als Fächer, 560 × 330) und `row` (5 Kartenplätze, darüber „52 × 51 × 50 × 49 × 48 × …“, 880 × 300) – beide mit
  `build` austeilen; `traces` (10 Karten nebeneinander, 900 × 260, die Herzen A–6 liegen noch in Reihenfolge; **`glow`** = goldene
  Rahmen um sie, nacheinander) – Beispiel `content/2026-12-28-2b`. `shuffle` geht für jede Figur mit Teil `shuffle` (Karten um 0/0
  gezeichnet) und `shuffle: {cx, cy, dx, gap}` in der Definition. Allgemein: **`build.times: [t0, t1, …]`** = eigene Startzeit je Teil
  `b0`, `b1`, … (z. B. `{sentence: 0, plus: 2.7}` genau beim gesprochenen Wort) statt gleichmäßig über `dur`.
  `bridge` (Hängebrücke wie die Golden Gate Bridge, 900 × 420, Fuß = Unterkante der Pfeiler, Fahrbahn 128·scale px über dem Fuß;
  mit Bühnen-`water` `level` ≈ 0.8 bei `scale` 1): Standard-Variante `orange` (International Orange), `grey` (Stahlgrau – mit
  `tint` wird sie orange), `navy` (schwarz-gelb gestreift); Teile b0 = Pfeiler + Türme, b1 = Tragseil, b2 = Fahrbahn + Hänger → `build`.
  `fog` (1400 × 300, Mitte-Anker) = durchsichtige Nebelbank (mit `moves` hereinziehen, hohes `z`), `haze` = fast deckende Nebelwand
  hinter die Brücken (niedriges `z`): graue Brücke verschwindet, orange bleibt sichtbar. Schiffe als `visual: "emoji:🚢"` mit `moves`
  – Beispiel `content/2026-12-29-1`.
  `greatwall` (Chinesische Mauer): Standard-Variante `hills` (1000 × 460, Fuß = Unterkante, bei `scale` 1 mit `ground` 0.97 füllt sie die
  Bühnenbreite) = Mauer mit Wachtürmen schlängelt sich über drei Hügelketten; Teile b0 = Hügel, b1 = Mauer, b2 = Türme → `build`;
  **`tint: {at, to: 1, dur}`** = die helle Steinmauer nimmt die Farbe der Hügel an (Tarnung). `section` (Querschnitt von vorn, 600 × 420:
  Wehrgang zwischen zwei Brüstungen, 228 px breit = ≈ 6 m; Wehrgang-Oberfläche 314·scale px über dem Fuß; **`glow`** = goldener
  Breiten-Pfeil) – `person` mit `scale` ≈ 0.18 × Mauer-`scale` steht maßstäblich darauf. `orbit` (rundes Raumstations-Fenster, Mitte-Anker,
  700 × 700) = Blick hinunter auf khakifarbenes Land mit Fluss, die Mauer ist eine haarfeine Linie in fast derselben Farbe (Suchbild);
  **`trail`** = goldene Linie zeigt, wo sie verläuft, **`bristle: {at, dur}`** = Zoom-Objektiv (Land im Fenster vergrößert sich ×2,6 auf
  ein Mauerstück, das Fenster bleibt). `iss` (Raumstation mit goldenen Solarflügeln, Mitte-Anker, 480 × 230; mit `motion: "float"`,
  `shadow: false`, `moves` + `walk: false` vorbeiziehen; Erde als Horizont = `planet` `earth` mit `scale` ≈ 4.4 bei `y` ≈ 1.6) –
  Beispiel `content/2026-12-29-2`.
  `seahorse` (Seepferdchen von der Seite, aufrecht, Blick nach rechts, eingerollter Schwanz, Mitte-Anker, 220 × 400; Rückenflosse flattert
  mit `flap` ≈ 0.35 + `flapSpeed` ≈ 18, mit `motion: "float"`): Standard-Variante `dad` (türkis, Bruttasche am Bauch; **`bristle: {at, dur,
  until?}`** = Tasche schwillt an und die Eier darin werden sichtbar, `until` = sie schrumpft und die Eier sind weg = Geburt; schon schwanger
  starten mit `bristle: {at: -3, dur: 0.2}` + `glow: {at: -3, dur: 0.1}`; **`glow: {at, dur}`** = Eier erscheinen nacheinander), `mom`
  (koralle, ohne Tasche), `baby` (klein und hell, `scale` ≈ 0.15–0.2 – Geburt = mehrere Babys mit gestaffeltem `enter` an der Taschenöffnung
  starten und mit `moves` + `walk: false` ausschwärmen lassen). Taschenöffnung beim Papa (Blick rechts, `scale` s): x + 45·s, y + 38·s px von der
  Figurenmitte (mit `face: "left"` gespiegelt). **`tint: {at, to: 1, dur}`** = färbt sich golden (Balz/Morgentanz). Eier-Übergabe =
  `fx beam` von der Mama zur Tasche – Beispiel `content/2026-12-30-1`.
  `microbe` (Mikroben & Zellen mit freundlichem Gesicht, alle Mitte-Anker, blinzeln von selbst): Standard-Variante `rod` (stäbchenförmiges
  Bakterium, türkis, 220 × 120, Geißel wedelt, Blick nach rechts), `coccus` (rundes Bakterium, lila, 130 × 130), `cell` (menschliche
  Körperzelle mit Zellkern, hellblau, 170 × 170), `rbc` (rotes Blutkörperchen, 160 × 160 – mit `spin` + `moves` vorbeitreiben lassen) und
  `colon` (Dickdarm von vorn, 560 × 500: **`glow: {at, dur}`** = winzige Bakterien füllen ihn nacheinander, **`flow: {at, speed?}`** =
  Nahrungs-Krümel wandern hindurch). Kleine Figuren (`scale` 0.35–0.6) mit `motion: "float"` und gestaffeltem `enter` = wimmeln am
  Körper einer `person`; auf der `balance` gestapelt (Figur-Mitte = Schalenoberfläche − halbe Figurhöhe·scale; Stäbchen ≈ 36·scale, Kugel 50·scale,
  Zelle ≈ 71·scale px) = Mengenvergleich – Beispiel `content/2026-12-30-2`.
  `firework` (Feuerwerk, Mitte-Anker = Explosions-Mitte, 600 × 600, `shadow: false`): Variante = Farbe `red` (Strontium), `green`
  (Barium), `yellow` (Natrium), `blue` (Kupfer), `orange`, `purple`, `white`, `gold`; **`burst: <Zeit> | {at, rise?, life?} | [...]`** =
  die Kugel steigt `rise` SVG-px (Standard 420) mit Leuchtspur hoch (0,8 s), dann fliegen die Funken heraus, sinken leicht, funkeln und
  verblassen nach `life` s (Standard 2,4; lang = bleibt stehen für Labels). Die Explosion fällt also 0,8 s nach `at` – für ein gesprochenes
  Wort `{sentence: k, plus: -0.55}`. **`tint: {at, to, dur}`** = Funken werden weiß (Blau wird zu heiß). Nachthimmel: `land: "earth"`,
  `groundLine: false`, Zuschauer = `person` mit `point`/`wave`. Variante `atom` (Mitte-Anker, 460 × 460): freundlicher Atomkern mit
  Gesicht, zwei gestrichelte Elektronen-Schalen; **`bristle: {at, dur, until}`** = das Elektron oben rechts springt auf die äußere Schale
  (Kern glüht), bei `until` fällt es zurück – das ausgesandte Licht = `fx beam` ab der inneren Position (Atom-x + 85·scale, y − 85·scale px)
  – Beispiel `content/2026-12-31-1`.
  `calendar` (Kalender & Zeitrechnung, Mitte-Anker): Standard = Abreißkalender (360 × 420) – Variante `<mon><tag>-<mon><tag>`
  (z. B. `dec31-jan1`, `mar1-jan1`, Monate als englische 3-Buchstaben-Kürzel) = vorderes Blatt / Blatt darunter; **`bristle: {at, dur}`** =
  das vordere Blatt wird abgerissen und fällt weg. Variante `row` (960 × 200) = die Monate als Kacheln in der alten römischen Reihenfolge
  (MÄR grün = Frühling, SEP–DEZ türkis, darüber goldene Nummern 1–10); **`bristle`** = JAN + FEB (gold) rutschen vorn hinein, die Reihe
  rückt zwei Plätze weiter, die Nummern werden 1–12 (SEP–DEZ jetzt rot 9–12). Auf einer niedrigen Bühne (`height` 560, `y` 0.42) wirkt sie am größten.
  `janus` (zweigesichtiger römischer Gott der Türen und Anfänge, 440 × 560, Fuß = Unterkante): freundlicher Kopf mit Lorbeerkranz auf einem
  Marmor-Torbogen, links altes Gesicht mit grauem Bart (schaut zurück), rechts junges (schaut nach vorn), blinzelt; **`bristle: {at, dur}`** =
  die Holztüren gehen auf, goldenes Licht strahlt heraus (Neuanfang, neues Jahr) – Beispiel `content/2026-12-31-2`.
  `bubbly` (Druck, Gas, Knall): Standard-Variante `bottle` (Sektflasche, 220 × 620, grünes Glas mit blassgoldenem Wein, Goldfolie, Korken,
  freundliches Gesicht auf dem Etikett) und `chilled` (dieselbe im Eiskübel); **`flow: {at: -1, speed?}`** = Bläschen steigen,
  **`glow: {at, dur}`** = rote Druckpfeile drücken nacheinander nach außen, **`bristle: {at, dur}`** = der Korken schießt aus dem Bild,
  Schaum spritzt (kurze `dur` 0,3 = schneller Korken, 0,75 = langsamer; Knall beim Wort ≈ `plus` 0,1 früher). `tyre` (Autoreifen von der
  Seite mit Gesicht auf der Felge, 340 × 340; `glow` = kleine Druckpfeile im Gummi). `gauge<v>` (z. B. `gauge2`, `gauge6`; Manometer 0–8 bar,
  Mitte-Anker, 300 × 300; **`bristle`** = Zeiger schwenkt von 0 auf v) – Beispiel `content/2027-01-01-1`.
  `cosmos` (freundliche Weltall-Figuren mit Gesicht, blinzeln, alle Mitte-Anker): Standard-Variante `sun` (lächelnde Sonne, 380 × 380,
  Strahlen drehen sich mit `raySpeed`), `earth` (lächelnde Erde, 300 × 300) und `earthparty` (dieselbe mit Partyhut) – kreisen lassen mit
  `orbit` wie `planet`, vorbeiziehen mit `moves` + `walk: false`; als großer Boden unten `scale` ≈ 2.1 bei `y` 0.86, Person darauf bei
  `y` ≈ 0.535 (Oberkante = Mitte − 120·scale px). `galaxy` (Milchstraße von oben, 900 × 900): die Spiralarme drehen sich mit `raySpeed`
  (10–40), die kleine Sonne mit Gesicht fährt auf halbem Radius mit; **`trail`** = ihre Umlaufbahn zeichnet sich golden,
  **`glow`** = gestrichelter Ring markiert sie. `dino` (kleiner früher Dinosaurier wie Eoraptor, ≈ 230 Mio. Jahre, 320 × 250,
  `teal`/`sand`): läuft auf zwei Beinen mit `from`/`moves`, Schwanz wedelt – passt zu `tree` `fern` – Beispiel `content/2027-01-01-2`.
  `tickle` (Kitzeln, Gefühle, Vorhersage im Gehirn): Personen im `person`-Stil (200 × 352, Farbbuchstabe als Anhang, z. B. `self-b`,
  `giggle-d`, `friend-c`) – `self` = kitzelt sich mit einer Feder selbst am Bauch, gelangweiltes Gesicht; `giggle` = ohne Feder (kann mit
  `point` zeigen); `friend` = hält eine Feder nach rechts (Federspitze bei `scale` s ≈ 240·s px rechts der Figur, auf Bauchhöhe – Gegenüber
  bei x + 0.38 mit gleicher `scale`). Feder wackelt mit `flap` ≈ 0.38 + `flapSpeed` ≈ 16. Alle drei: **`bristle: {at, dur}`** = lacht los
  (^ ^-Augen, offener Mund, Tränchen, Lach-Striche); Wechsel lachend ↔ gelangweilt = eine Figur mit `exit`, die andere mit `enter` an
  derselben Stelle. `robot` (Roboterarm mit Bildschirm-Gesicht, 260 × 330, schaut nach links, Unterarm schwingt, Feder am Greifer;
  **`bristle`** = goldene Stoppuhr erscheint = Verzögerung; bei `scale` 1.35 an x 0.73 kitzelt er die zeigende Hand einer Person an x 0.3).
  `brain` (Gehirn von der Seite mit Gesicht, Mitte-Anker, 640 × 420, Kleinhirn türkis hinten unten, rechts eine 5-Balken-„Gefühl“-Anzeige):
  **`bristle`** = Kleinhirn leuchtet golden, die oberen 3 Balken verblassen (Gefühl gedämpft) – Beispiel `content/2027-01-02-1`.
  `crow` (Amerikanerkrähe von der Seite, Blick nach rechts, 260 × 210, Teile wie `bird`: `flap: 0` = sitzt, fliegt mit `motion: "float"`,
  `shadow: false`, `moves` + `walk: false`, `flapSpeed` ≈ 9–12): Standard-Variante `perch`; **`bristle: {at, dur}`** = schimpft (Schnabel auf,
  böse Braue, gesträubte Kopffedern, goldene Schrei-Striche – mit `restless: true` zuckt der Kopf, Label „CAW! CAW!“ dazu). `band` = mit
  goldenem Fußring (= gefangen/beringt), `young` = Jungkrähe (heller, flauschig, hellblaue Augen, rosa Schnabelwinkel), `tilt` =
  **`bristle`** legt den Kopf schief (≈ 50°) + goldenes „?“ (danach per `exit`/`enter` gegen eine schimpfende `perch` tauschen).
  `brain` (Mitte-Anker, 480 × 360) = großer Krähenkopf mit Gehirn; **`bristle`** = Angst-Zentrum glüht mit Ringen, Blick wird böse
  (Auge bei Figur-x + 72·scale px, y − 60·scale px – Ziel für `fx beam`). Mehrere Krähen: Abstand ≥ 0.27 bei `scale` 1.2, sonst in
  zwei Reihen (hintere `y` ≈ 0.72, kleineres `z`). `masked` (Person mit Gummimaske, Personen-Stil 200 × 352, Variante `<maske>-<farbe>`,
  z. B. `danger-e`): `danger` = zottelige Höhlenmensch-Maske („gefährliches“ Gesicht), `neutral` = ruhige helle Maske, `flip` =
  Höhlenmensch-Maske verkehrt herum, `net` = mit Kescher an einer Stange nach oben rechts; `face-danger`/`face-neutral` = nur die
  Maske (Mitte-Anker, 140 × 160) – Beispiel `content/2027-01-02-2`.
  `flow` funktioniert für jede Figur mit einem Teil `flow` (gestrichelte Pfade = Fluss: Wasser, Strom, Blut …), `sink` für Teil `sinker`.
  Oder **`visual`** (Lucide-Icon/Emoji wie sonst) + `size` (px, Standard 200) – Notlösung, wenn keine Figur passt.
- **Actor-Felder:** `actor` + `variant` | `visual` + `size`, `x`, `y` (Standfläche; bei Planet/Sonne/Icon die Mitte),
  `scale`, `face: "left"`, `from: "left"|"right"` + `enter` + `walk` (Sekunden) = läuft herein,
  `moves: [{at, x?, y?, scale?, dur?, face?}]` = später woandershin laufen/fliegen/wachsen (`scale` = Faktor zur Startgröße, 2 = doppelt so groß),
  `orbit: {cx, cy, r, ry?, period, start?, dir?, kepler?}` = kreisen (Grad, `dir` −1 = gegen den Uhrzeigersinn; `kepler: e` (z. B. 0.45) =
  echte Bahngeschwindigkeit – schnell am rechten Ende, die Sonne dann bei `cx + r·e/1000` setzen, Übertreibung als Label nennen),
  `motion: "float"|"hop"|"pulse"|"shake"|"sway"` (auch als Liste), `spin` (Grad/s, ganze Figur),
  `rotate` (Sekunden pro Umdrehung der Planeten-Oberfläche) + `marker: true` (Fähnchen macht die Drehung sichtbar),
  `wave: {at, dur?}` / `point: {at, side: "left"|"right", dur?}` (Person), `nuzzle: {at, dx, tilt}` + `restless` (Tiere),
  `highlight: <Zeit>` (Leuchtring), `exit: <Zeit>` (ausblenden), `z` (Ebene), `phase` (Versatz der Leerlauf-Bewegung).
- **Wasser (`water`):** `true` oder `{level, x0, x1, bottom, at}` (Anteile 0–1) = halbdurchsichtiges Meer mit wandernden Wellen,
  liegt hinter den Figuren; mit `land` und `x1` < 1 = Küste (links Meer, rechts Land) – Beispiel `content/2026-12-12-1`.
- **Horizont (`land`):** gefüllter Boden unter `ground` (`true` = Krater, `"earth"` = glatt, `"snow"` = Schnee); Figuren mit `behind: true` verschwinden dahinter – z. B. Sonne
  geht auf/unter (`y` unterhalb des Bodens starten, mit `moves` hoch/runter; Beispiel `content/2026-12-08-2`, Szene 3).
- **Effekte (`fx`):** `particles` `{visual?, x, y, at, until?, every, life, spread, size, rise, fall: true}` (ohne `visual`
  = Herzchen; Schnee, Funken, Blasen …), `beam` `{x1, y1, x2, y2, at, dur, repeat (Pause), tone: "sun"|"hot"}`
  (Licht, Nervensignal, Schall …), `ring` `{cx, cy, r, ry?, at, tone?}` (gestrichelte Umlaufbahn/Umriss, liegt hinten),
  `ecg` `{x, y, w, h, bpm, tone: "hot", at, speed}` (Puls-Kurve).
- **Prüfen:** Schnellcheck mit `--snap … --keep`, dann Bewegung an mehreren Zeitpunkten ansehen:
  `node generator/frames.mjs .work/<id>/timeline-en.json /tmp/f 1 2.5 4` → `/tmp/f-1.jpg` … (Read-Tool). Figuren dürfen
  sich nicht mit Titel/Labels überdecken; Labels mit `until` wieder ausblenden, wenn es eng wird.
- **Neue Figur bauen** (wenn ein Thema einen Körper braucht, den es noch nicht gibt – z. B. Hai, Biene, Flugsaurier):
  in `actors.js` eine Funktion nach dem Muster der vorhandenen: flache SVG-Formen, Umriss `#0a1838` (4–6 px), freundlich,
  Kanal-Farben (Blau/Türkis + 1 Akzent), viewBox ≈ 200–450 px. Bewegliche Teile als `<g data-part="…">` mit Drehpunkt in
  `pivots` (SVG-Koordinaten) – Teilnamen stehen oben in `actors.js` (z. B. `legL/legR`, `wingL/wingR`, `tail`, `head`,
  `lid`). In `return { … }` aufnehmen, hier in der Figurenliste ergänzen, mit Probe-Skript prüfen. Einmal gebaut, für
  künftige Videos wiederverwenden.

`say` = gesprochener Text der Szene (wird auch Untertitel). Aussprache abweichend vom Untertitel:
`{Anzeige|Aussprache}`, z. B. `{10^80|ten to the power of eighty}`.

`visual`: Lucide-Iconname (https://lucide.dev, z. B. `heart`, `sun`, `rocket`, `brain`, `globe`, `zap`)
oder Emoji als `"emoji:🐙"` (wird automatisch blau eingefärbt).

| type | Felder | Wofür |
|---|---|---|
| `hook` | `visual`, `title`, `subtitle?`, `titleSize?` (`md`/`sm`) | Einstieg mit großem Icon im Ring |
| `text` | `text`, `visual?`, `sub?`, `size?` | Aussage-Karte |
| `counter` | `value`, `from?`, `decimals?`, `prefix?`, `suffix?`, `label`, `visual?`, `sub?`, `numSize?` (px) | hochzählende Zahl (lange Zahlen wie 1,000,000,000 werden automatisch kleiner) |
| `icons` | `visual`/`visuals[]`, `count`, `cols?` (Icons pro Reihe), `steps:[{highlight:[i], label, sentence?}]` | Icon-Raster, Schritt für Schritt hervorheben |
| `compare` | `title?`, `items:[{label, value, visual?, unit?, display?, dim?}]`, `sync?` | Balkenvergleich |
| `scale` | `title?`, `items:[{label, value, visual?, sub?}]`, `mode?` (`area`/`diameter`) | Größenvergleich mit Kreisen |
| `timeline` | `title?`, `items:[{label, sub?, value?}]`, `spans:[{from, to, label, sentence?}]`, `sync?` | Zeitstrahl (mit `value` proportional) |
| `split` | `left/right:{visual, title, sub}`, `verdict?` (`left`/`right`), `verdictSentence?`, `vs?` | Gegenüberstellung |
| `list` | `title?`, `items:[{visual?, text}]`, `sync?` | Aufzählung |
| `photo` | `image` (Pfad relativ zum Skript, z. B. `img/auto.jpg`), `credit`, `title?`, `sub?`, `height?` (Bildhöhe px, Standard 620, max. ≈ 680 mit Titel), `pos?` (CSS `object-position`), `zoom?` (Standard 0.08), `focus?: {x, y, r, label?, sentence?, labelAbove?}` (x/y = Anteil 0–1 im Bild, r = Radius px) | Echtes Foto mit Markierung + Bildnachweis |
| `stage` | `title?`, `titleSize?`, `height?` (px, Standard 760), `ground?` (0–1, Bodenlinie, Standard 0.9), `groundLine?`, `land?` (`true` = Kraterboden, `"earth"` = glatt), `actors:[…]`, `labels?:[{x, y, text, at?, until?}]`, `fx?:[…]` | 2D-Bühne mit animierten Figuren – Details unten |
| `outro` | `title`, `sub?`, `cta`, `visual?` | Abschluss mit Folgen-Button |

`sync: true` / `sentence: n` = Element erscheint genau, wenn Satz n der Szene gesprochen wird.
Jede Szene darf `minDuration` (Sekunden) haben.

## Wichtige Dateien

- `generator/` – Renderer (`make_video.py`, `tts.py`, `music.py`, `player/`, `capture.mjs`, `config.json` = Standardwerte)
- `docs/` – Webseite + `data/videos.json` (Katalog), `data/plan.json` (Plan), `media/` (Videos)
- `scripts/publish.py`, `scripts/tiktok.py` – Upload zu TikTok (läuft in GitHub Actions)
- `memory/learnings.md` – Vorlieben/Feedback-Regeln des Besitzers

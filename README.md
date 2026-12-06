# Fact Drop 🎬

Claude erstellt täglich **2 kurze Lern-TikToks** („Did you know?“) – **Englisch zuerst**, Deutsch später optional –
du bewertest sie auf dieser Webseite wie bei Tinder:

| Geste | Was passiert |
|---|---|
| **→ rechts / ♥** | Posting-Fenster im TikTok-Stil (Text, Hashtags, Cover, Sichtbarkeit …) → **Posten** → wird automatisch auf TikTok hochgeladen – sofort (**Post = Swipe**) oder zur nächsten festen Uhrzeit (**Post = Zeit**) |
| **Reiter „Test-Video“** | Live-Vorschau: Stimme, Sprechtempo, Musik, Musik-Lautstärke und Name einstellen und sofort hören/sehen – gilt für alle neuen Videos. „Echtes Test-Video erstellen“ lässt Claude das neueste Video mit diesen Einstellungen komplett neu rendern. |
| **Plan → „Jetzt erstellen“** | Auftrag an Claude, dieses Thema sofort zu produzieren (läuft eine Claude-Sitzung, sonst beim nächsten geplanten Lauf). |
| **Plan → „Zeit festlegen“** | Eigene Posting-Zeit für genau dieses Video (z. B. „in 5 Min“ zum Testen) – geht dann ohne Swipe raus, in beiden Modi. Ist die Webseite zu der Zeit offen, startet sie den Upload selbst; sonst braucht es den Zeitgeber. |
| **Plan → ↕ Verschieben** | Der Plan ist eine Reihenfolge: Die Tage rechnen sich aus den Produktionszeiten. Wird ein Video früher fertig (Test, „Jetzt erstellen“), rückt der Rest nach. Mit ↕ setzt du ein Thema auf einen anderen Platz oder nimmst es aus dem Plan (es landet im Ideen-Pool). |
| **Plan → Themen-Wunsch / Ideen-Pool** | Wunsch eintippen oder Idee antippen → **„In den Plan“** (Tag + Morgens/Abends wählen, erscheint sofort als gestrichelter Block) oder **„Jetzt als Video“** (Claude recherchiert und erstellt es sofort bzw. beim nächsten Lauf). |
| **Herunterladen** | Reiter „Gepostet“ (jede Zeile) und ⓘ auf der Swipe-Karte. Am Handy öffnet sich das Teilen-Menü → „Video sichern“ legt es in die Fotos. Ältere gepostete Videos liegen im GitHub-Release „archiv“. |
| **⚙️ → Produktion → Video-Länge** | Kurz (~30 s), Lang (über 1 Minute – nur solche Videos zählen für TikToks Creator-Rewards-Programm) oder Gemischt (morgens kurz, abends lang). Gilt für alle neuen Videos; der Plan zeigt pro Eintrag die Länge. |
| **Plan → Trends** | Trends aus TikTok Studio → Inspiration (Themen, Hashtags) und Trend-Sounds reinkopieren oder als Screenshot hochladen. Claude plant passende Trend-Fakten (🔥-Chip), nimmt passende Hashtags und schlägt pro Video einen Trend-Sound vor – den fügst du beim Fertigstellen des Entwurfs in der TikTok-App hinzu (Lautstärke 0 %). |
| **Autopilot** (Post = Zeit) | Zu jeder Posting-Zeit geht automatisch das älteste noch nicht bewertete Video raus – **ganz ohne Swipe**. Nach links swipen = wird nicht gepostet. Die Swipe-Karte zeigt, wann das Video drankommt. |
| **← links / ✕** | Landet unter **„Verbessern“**. Mit Feedback baut Claude eine neue Version und merkt sich, was dir nicht gefällt; ohne Feedback wird es nur abgelegt |

Dazu: **Plan** (was in den nächsten 7 Tagen kommt + Themen-Wünsche), **Gepostet** (Upload-Status),
und oben rechts ⚙️ **Design** (Hell/Dunkel, Akzentfarbe, Rundung), **Anordnung** (Kartenstapel/Raster, Navigation oben/unten),
**Sprache**, **Produktion** (Uhrzeiten für Claude, Video-Sprachen, Name im Video, Musik), **Veröffentlichen**
(Post = Swipe / Post = Zeit mit Autopilot, Posting-Zeiten, Sichtbarkeit und Upload-Art – gelten auch für den Autopilot), **Stimme** (11 englische Stimmen mit Hörprobe), **Verbindung**.
Alles unter *Produktion* und *Veröffentlichen* wird über GitHub synchronisiert – Claude liest es bei jedem Lauf.

```
 Claude (08:00 + 17:00)              GitHub (öffentliches Repo)                 Du (PC / Handy)
 ───────────────────                 ───────────────────────────                ────────────────
 Recherche → Skript → Video  ──push──▶ main: docs/ = Webseite + Videos ──Pages──▶ Swipen
                                       app-state: Swipes, Feedback,  ◀──API──── (Token im Browser)
                                                  Einstellungen
                                       Actions: publish.yml ─────────────────────▶ TikTok-API
```

---

## 1. Lokal starten (Local Host)

```bash
python3 server/serve.py            # → http://localhost:8080
```
Das Terminal zeigt auch eine Adresse fürs **Handy im selben WLAN** (z. B. `http://192.168.0.23:8080`).
Ohne GitHub-Verbindung speichert der lokale Server deine Swipes in `.local-state/`.

Videos selbst erzeugen (braucht Python 3.11+, Node 18+, ffmpeg, Chromium/Playwright):
```bash
bash generator/setup.sh                                          # einmalig: Stimmen + Pakete
python3 generator/make_video.py content/2026-12-05-1/script.json  # rendert die Sprachen aus generator/config.json (Standard: EN)
```

## 2. Auf GitHub – damit PC und Handy synchron sind

1. **Repo:** [`juup9996-afk/LbClps`](https://github.com/juup9996-afk/LbClps) (öffentlich).
2. **Code hochladen** (macht Claude für dich, sobald das Repo existiert – oder selbst: `git remote add origin … && git push -u origin main`).
3. **GitHub Pages einschalten:** Repo → *Settings* → *Pages* → *Source: Deploy from a branch* → Branch **main**, Ordner **/docs** → *Save*.
   Nach ~1 Minute läuft die Seite unter **https://juup9996-afk.github.io/LbClps/**.
4. **Token für die Webseite** (damit Swipes gespeichert werden):
   github.com → *Settings* → *Developer settings* → *Personal access tokens* → **Fine-grained tokens** → *Generate new token*
   - *Repository access:* **Only select repositories** → `LbClps`
   - *Permissions → Repository:* **Contents: Read and write**, **Actions: Read and write** (Metadata: Read ist automatisch)
   - Ablaufdatum nach Wunsch (max. 1 Jahr)
5. Seite öffnen → ⚙️ → *Verbindung* → Token einfügen → **Speichern**.
   Fürs Handy: **„Link für anderes Gerät kopieren“** und dir selbst schicken (enthält den Token – nicht weitergeben!).

> Der Token liegt nur im Browser deines Geräts. Das Repo ist öffentlich (Videos und Skripte sind also sichtbar),
> schreiben kann aber nur, wer den Token hat. Die TikTok-Zugangsdaten liegen verschlüsselt bzw. als GitHub-Secret.

## 3. TikTok verbinden (automatisches Posten)

TikTok erlaubt automatisches Posten nur über eine eigene **Developer-App** (kostenlos):

1. <https://developers.tiktok.com> → mit deinem TikTok-Konto anmelden → *Manage apps* → **Connect an app**.
2. App-Details: Name, Icon (`docs/icon-512.png`), Kategorie *Education*, Beschreibung,
   - **Terms of Service URL:** `https://juup9996-afk.github.io/LbClps/legal/terms.html`
   - **Privacy Policy URL:** `https://juup9996-afk.github.io/LbClps/legal/privacy.html`
   - Plattform: **Web**, Website-URL = deine Pages-Adresse.
3. **Products** hinzufügen: **Login Kit** und **Content Posting API** (dort **Direct Post** aktivieren).
   - Redirect URI (Login Kit → Web): `https://juup9996-afk.github.io/LbClps/callback.html`
   - Scopes: `user.info.basic`, `video.publish`, `video.upload`
4. **Secrets im GitHub-Repo** (*Settings → Secrets and variables → Actions → New repository secret*):
   | Name | Wert |
   |---|---|
   | `TIKTOK_CLIENT_KEY` | Client Key der App |
   | `TIKTOK_CLIENT_SECRET` | Client Secret der App |
   | `TIKTOK_TOKEN_KEY` | ein beliebiges langes Passwort (verschlüsselt deinen TikTok-Zugang) |
5. In `docs/config.json` bei `"clientKey"` den **Client Key** eintragen (der ist öffentlich, das Secret nicht!).
6. Webseite → ⚙️ → **TikTok verbinden** → bei TikTok erlauben → fertig.

**Wichtig – App-Prüfung durch TikTok:** Solange TikTok deine App nicht geprüft hat („unaudited“), werden alle Posts
nur **privat („Nur ich“)** veröffentlicht, und dein Konto muss beim Posten auf *privat* stehen. Für öffentliche Posts
die App bei TikTok zur Prüfung einreichen (*Submit for review*, mit kurzem Bildschirmvideo vom Posting-Fenster).
Bis dahin ist **„Entwürfe“** praktisch: Das Video landet in deiner TikTok-App im Posteingang und du tippst dort nur noch auf *Posten*.

**Statistik (Aufrufe, Likes, Kommentare, Shares, Follower):**
1. developers.tiktok.com → deine App → **Add Scopes** (bzw. *Add products* → Display API): `user.info.stats` und `video.list`
   hinzufügen. **Sandbox-App** (Client Key beginnt mit `sb`): dort in der Sandbox eintragen und speichern – fürs eigene
   Konto (Target User) braucht es meist keine Prüfung. Sonst: Begründung fürs Formular: *„Shows the creator the view, like, comment and share counts of their own videos
   in a private dashboard, so they can see which educational topics work best. Data is only shown to the account owner.“*
   → **Submit for review** und abwarten, bis TikTok die Änderung freigibt.
2. Erst danach: Webseite → ⚙️ → **Statistik abrufen** einschalten → **TikTok verbinden** (einmal neu erlauben).
3. Der Workflow „TikTok posten“ holt die Zahlen höchstens 1× pro Stunde nach `app-state:stats.json`. Sie stehen unter
   **Gepostet** und im Reiter **Analyse** (Kennzahlen, Videos nach Aufrufen, Ø nach Kategorie/Länge, deine Bewertungen).
   Claude wertet sie bei jedem Lauf aus und schreibt seine Erkenntnisse in den Reiter Analyse (`docs/data/analysis.json`).

## 4. Stimmen

Standard (kostenlos, läuft lokal): **Kokoro** für Englisch (11 Frauenstimmen, Standard *Nr. 2 Bella*), **Piper** für Deutsch (Kerstin/Ramona/Eva).
Auswahl mit Hörprobe in der App unter ⚙️ → *Stimme* (Nummern wie im Stimmen-Beispielvideo).

**Musik:** Standard *Ruhig* (oder aus). Unter ⚙️ → *Produktion* → *Hintergrundmusik* gibt es drei selbst erzeugte, lizenzfreie Varianten
(*Ruhig*, *Keys*, *Puls*), leise unter der Stimme und automatisch abgesenkt, sobald gesprochen wird (`generator/music.py`).

Für deutlich natürlichere, ruhige Frauenstimmen (Anbieter in `generator/config.json` → `voices` eintragen, Schlüssel als Umgebungsvariable):

| Anbieter | Beispiel | Kosten (ca.) |
|---|---|---|
| Microsoft Azure Speech | `{"provider":"azure","voice":"de-DE-SeraphinaMultilingualNeural"}` | Gratis-Kontingent 0,5 Mio. Zeichen/Monat reicht locker |
| ElevenLabs | `{"provider":"elevenlabs","voice_id":"…"}` | ab ~5–22 $/Monat |
| OpenAI | `{"provider":"openai","voice":"sage"}` | wenige Cent pro Video |

## 5. Wie Claude täglich arbeitet

Zwei geplante Claude-Sitzungen pro Tag („Fact Drop – Video morgens/abends“) folgen der Routine in [`CLAUDE.md`](CLAUDE.md):
Zeitplan mit deinen Einstellungen abgleichen → Feedback umsetzen → Thema aus dem Plan recherchieren (mind. 2 Quellen) →
Skript → Video rendern und prüfen → Plan auf 7 Tage auffüllen (`generator/replan.py` rechnet die Tage) → committen.
Sie starten ein paar Minuten vor der eingestellten Zeit, damit das Video pünktlich fertig ist. Änderst du die Zeiten auf der Webseite,
übernimmt Claude sie beim nächsten Lauf. Deine Vorlieben sammeln sich in [`memory/learnings.md`](memory/learnings.md).

## Ordner

| Pfad | Inhalt |
|---|---|
| `docs/` | Webseite (GitHub Pages), `data/videos.json` (Katalog), `data/plan.json` (Plan), `media/` (Videos) |
| `content/<id>/script.json` | Skript jedes Videos (Text DE/EN, Szenen, Quellen, Caption) |
| `generator/` | Video-Renderer: TTS → Szenen-Animation (HTML) → Frames → MP4 (+ optional Musik) |
| `scripts/` | TikTok-Upload (`publish.py`) und Verbindung (`tiktok_connect.py`) |
| `server/serve.py` | lokaler Server |
| `.github/workflows/` | `publish.yml` (Posten: sofort nach Swipe + alle 15 Min. für geplante Posts), `tiktok-connect.yml` |
| Branch `app-state` | Swipes, Feedback, Einstellungen, Upload-Status (schreibt nur die Webseite / Actions) |

## Hinweise

- **Speicherplatz:** pro Video ~3 MB pro Sprache. Veröffentlichte Videos werden nach 14 Tagen aus `docs/media` gelöscht (Cover bleibt).
- **Fakten-Check:** Jede Aussage wird mit mindestens zwei Quellen geprüft; die Quellen stehen in der App unter ⓘ.
- **KI-Kennzeichnung:** Standardmäßig an (TikTok verlangt das für KI-generierte Inhalte).

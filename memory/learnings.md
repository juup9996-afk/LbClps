# Vorlieben & Lernregeln

Diese Regeln stammen aus dem Feedback des Besitzers. Bei jedem neuen Video befolgen.
Neue Regeln unten anhängen: `- (Datum) Regel – Anlass`.

## Grundauftrag (05.12.2026)
- Thema: „Random Facts“ / Dinge, die man nicht weiß, aber spannend sind – zur Weiterbildung.
- Animationen einfach, nicht aufwendig – nur zum Verständnis und zur schönen bildlichen Veranschaulichung.
- Look: dunkel, blau.
- Stimme: ruhig, weiblich.
- 2 Videos pro Tag; Plan für die nächsten Tage sichtbar halten.

## Antworten des Besitzers (05.12.2026)
- **Englisch zuerst.** Deutsch kommt evtl. später als eigenes, zweites Konto (Einstellung „Video-Sprachen“ auf der Webseite).
- Name: englisch und „nicht komisch“ → Arbeitsname **Fact Drop** (auf der Webseite änderbar); klein ins Video.
- Länge wie erfolgreiche kurze Lern-TikToks: 25–35 s, Hook in den ersten 1–2 s.
- Stimme: **Nr. 2 – Bella** (`af_bella`), Musik: **Ruhig** (`calm`) – vom Besitzer nach den Beispielen gewählt (05.12.2026). Beides auf der Webseite änderbar.
- Themenmix wie im Plan ist gut.
- Abgelehnte Videos **nur überarbeiten, wenn Feedback geschrieben wurde.**
- Produktionszeiten 08:00 und 17:00 (Europe/Berlin), auf der Webseite änderbar.
- Posten standardmäßig direkt nach dem Swipe; alternativ „Post = Zeit“ (feste Posting-Zeiten).

## Aus Feedback gelernt
- (05.12.2026) Besitzer will monetarisieren (TikTok Creator Rewards: nur Videos über 1 Minute) → Länge ist auf der Webseite einstellbar (`production.length`). Bei „Lang“ immer über 60 s, ohne die Videos künstlich zu strecken.
- (06.12.2026) Bei Themen mit echten Dingen (Autos, Maschinen, Bauwerke, Geräte …) **echte Fotos** zeigen: das Ding selbst
  und **wo** das Teil sitzt (Szene `photo` mit Markierung). Nur Icons wirken da langweilig. – Anlass: Feedback BMW-Video.
- (06.12.2026) Ein korrekter Fakt reicht nicht: der Einstieg muss den spannendsten Kontrast zeigen
  (z. B. „500-PS-Motor ↔ Sand aus dem 3D-Drucker“), nicht nur die Info. – Anlass: Feedback BMW-Video („eher langweilig“).
- (06.12.2026) Outro ohne Mengenangabe: „Follow for new facts every day“ statt „two new facts every day“ –
  zwei Videos pro Tag klappen nicht immer. Nur für neue Videos – fertige nicht neu rendern. – Anlass: Wunsch des Besitzers.
- (06.12.2026) 2D-Figuren-Animationen (Szene `stage`, Probe mit den Kühen) findet der Besitzer „bombe“ →
  **in jedes Video** mindestens eine Bühnen-Szene einbauen, die den Fakt zeigt. Fehlende Figuren selbst bauen.
- (06.12.2026) Gesprochener Einstieg **meistens** mit „Did you know that …?“ (≈ 3 von 4 Videos) – „das catcht einen“.
  Nicht stur immer: ab und zu ein anderer starker Hook. Sobald Statistik da ist, vergleichen, was besser läuft.
- (06.12.2026) Videos aus lauter Zahlen + Balken wirken langweilig (Feedback GTA-Video: „Fakt langweilig“, „Animation“):
  den stärksten Vergleich **zeigen** statt nur nennen (Menschenmenge mit Controllern über den Köpfen, Geldregen,
  startende Rakete) – Balken/Zähler nur dazwischen.
- (09.12.2026) Besitzer will ausdrücklich, dass die Videos **aktiv nach der Statistik angepasst** werden („sollst du gerne
  machen“): bei jedem Lauf Themenwahl, Hook und Visualisierung an den stärksten Videos ausrichten, Tendenzen sofort beim
  Planen nutzen (feste Regel erst ab ≥ 6 vergleichbaren Videos, s. CLAUDE.md 2b) und im Reiter „Analyse“ zeigen, was sich ändert.
- (09.12.2026) Feedback „slow“ beim Rentier-Video (Pausen „lang“, 77 s): **zügig bleiben** – kurze Sätze, alle 5–7 s ein
  neuer Szenen- oder Bewegungswechsel, schon im Einstieg Bewegung (Figur läuft ins Bild). Der Besitzer hat die Pausen danach auf
  „mittel“ gestellt; lange Videos eher Richtung 62–68 s statt 75–80 s.
- (13.12.2026) **Stimme = Bella** (`af_bella`). Vom 11.12. 12:14 bis 13.12. stand in den Einstellungen „Nicole“ – offenbar
  ungewollt (im Reiter „Test-Video“ speichert schon das Antippen einer Stimme). Feedback zum Honig-Video: „falsche stimme“.
  Darum bei jedem Lauf `voices.en` prüfen: weicht die Stimme von Bella ab oder hat sie sich seit dem letzten Lauf geändert,
  im Abschluss **deutlich melden**, statt still damit zu rendern.
- (18.12.2026) **TikTok-Entwürfe nie selbst erneut hochladen.** Liegen im TikTok-Posteingang des Besitzers noch unfertige Entwürfe,
  hält TikTok neue zurück (Status bleibt `PROCESSING_UPLOAD`) und liefert später alle auf einmal – das Wombat-Video kam so ≈ 12× an.
  Nach dem Aufräumen des Posteingangs kamen neue Uploads in Sekunden an. Bei Upload-Problemen: Besitzer bitten, alte Entwürfe zu
  posten/löschen, erst dann „Erneut versuchen“.

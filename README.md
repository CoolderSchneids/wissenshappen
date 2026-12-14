# Wissenshappen

Lern-Feed statt Doomscrolling: News, Börse, Fakten, Quiz, Witze, Knobeleien und Spiele. Dunkel, werbefrei.

**App:** https://coolderschneids.github.io/wissenshappen/

## Aufs iPhone
Link in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

## Automatik
`.github/workflows/update.yml` läuft morgens und abends: News (tagesschau, DW, heise, Golem, Spektrum),
Kurse (Yahoo Finance), neue Karten aus Wikipedia (CC BY-SA). Texte fasst ein Modell bei Groq zusammen.
Der Schlüssel liegt als Actions-Secret `GROQ_API_KEY`, nie im Code.

Von Hand starten: *Actions → Aktualisieren und veröffentlichen → Run workflow*.
Ob alles klappt, steht in `site/data/status.json`.

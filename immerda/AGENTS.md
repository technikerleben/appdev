# Haus Immerda: Hinweise für alle, die hier arbeiten

**Seit dem 28.12.2026 gilt: Für dieses Spiel wird nur noch im Deployment https://immerda.vercel.app gearbeitet.**

- Prüfen, verlinken und weitergeben nur noch diese Adresse.
- Dahinter steht das Vercel-Projekt `immerda` mit dem Stammordner `immerda/`. Seine Einstellungen (Kopfzeilen, CSP) stehen in `immerda/vercel.json`, nicht in der `vercel.json` im Hauptordner.
- Das Spiel ist auch unter der alten Adresse `appdev-pi.vercel.app/immerda` noch erreichbar, weil das Projekt `appdev` das ganze Repo ausliefert. Diese Adresse nicht mehr verwenden.
- `index.html` setzt `<base href="/immerda/">`. Auf der neuen Adresse leitet `immerda/vercel.json` diese Pfade um. Beides gehört zusammen.
- Die Regel gilt nur für dieses Spiel, nicht für die anderen Apps im Repo.

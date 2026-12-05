# Passe SEO / GEO

- [x] Source unique des données SEO (`src/seo/data.ts`) + rendu (`src/seo/render.ts`)
- [x] Head (title/meta/OG/Twitter/JSON-LD) généré au build pour home, villes, legal
- [x] Contenu statique crawlable dans `#root` (home + chaque ville, FAQ, maillage interne)
- [x] JSON-LD `@graph` : WebSite + WebApplication + FAQPage (+ BreadcrumbList par ville)
- [x] `/legal` en noindex, canonical propre
- [x] Suppression des hreflang identiques ; og/twitter image alt ; theme-color
- [x] Favicon SVG + apple-touch-icon ; suppression `public/vite.svg`
- [x] `sitemap.xml` et `llms.txt` générés au build
- [x] `document.title` mis à jour à la navigation client
- [x] README
- [x] Vérification : build, lint, inspection dist, preview + Playwright

## Review

- `npm run build` OK. `npm run lint` : 5 erreurs, identiques à `main` (aucune nouvelle).
- `dist/` : 8 pages avec title/description/canonical propres ; JSON-LD parsé sans erreur ; `/legal` en `noindex, follow` ;
  sitemap = home + 7 villes (Lyon et Berlin manquaient avant) ; `llms.txt` présent.
- Playwright (preview, Chrome) : `/lyon/` monte l'app, le contenu statique disparaît ; titre correct home → Berlin (clic) → retour ;
  sans JS, `/paris/` affiche le H1 + texte ville ; aucune erreur de page.
- Dev server : la home reçoit aussi le head SEO et le contenu statique (`transformIndexHtml`).
- Hors périmètre : URLs par langue (`/fr/paris`) avec vrais hreflang ; pré-rendu complet de l'app.

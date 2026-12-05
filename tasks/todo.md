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

---

# Ajustements après rapports Search Console (exports du 2026-12-05)

## Ce que disent les rapports (12 mois, sans filtre ; plus 3 mois filtré sur la marque)
- **Croissance réelle** : de 34 impressions en mars à 1 058 en novembre (de 3 à 30 clics par mois). Le pic de novembre vient presque entièrement de **Londres**.
- **`/london/` est la page la plus vue** : 1 190 impressions, position 8,2, **CTR 1,7 %**. S'y ajoute **`/london` (sans slash)** : 227 impressions, position 8,8.
  Même doublon pour `/paris/` et `/paris`. **Google indexe les deux variantes** et partage les signaux entre elles.
- Vérifié en live : `/paris` répond **301 → `/paris/`**. Or canonical, sitemap, liens et `pushState`/`replaceState` utilisent la version sans slash, qui redirige.
- **Requêtes hors marque** (positions 7 à 9, CTR quasi nul) : « where to meet » (76 impressions), « meeting point london » (28), « meeting point » (16), « meeting point londres » (6).
  En longue traîne : « meet halfway uk », « meet halfway map », « where should we meet », « best meeting point ».
- **Marque** : « wheretomeet » en position 2,6 (499 impressions, 57 clics). Un autre site passe devant.
- **Paris presque invisible** (6 impressions), et les autres villes absentes. Aucune requête en français ni en allemand n'apparaît, alors que le contenu indexable est tout en anglais.
- Le Royaume-Uni domine (1 300 impressions sur environ 2 090), puis les US et la Corée du Sud.

## Plan ajusté (par priorité)
- [x] **P1. URL avec slash final partout** (`/paris/`, `/legal/`), pour supprimer le doublon `/london` / `/london/` :
  - `src/seo/render.ts` : `cityUrl`, legal, `href` du contenu statique ; sitemap et `llms.txt` suivent automatiquement
  - `src/App.tsx` : `pushState` ; `src/components/CityView.tsx` : `replaceState` et `getShareUrl`
  - Les anciens liens `/paris#p=…` restent valides : 301 avec hash conservé, et `parseRoute` ignore déjà les slashs
- [x] **P2. Cibler les requêtes réellement vues** (CTR 1,7 % en position 8 : le titre et l'extrait n'accrochent pas) :
  - Home : titre et H1 avec « Where to meet? » et « meet halfway »
  - Villes anglophones (Londres, NYC) : titre, description et H1 avec « meeting point in London », « meet halfway », « by Tube »
  - FAQ : ajouter « Where should we meet in {city}? » et « How to meet halfway between several people? »
- [x] **P3. Langue locale pour les pages ville** (décision à prendre) : titre, description et contenu statique en français pour Paris, Lyon, Marseille et Toulouse, en allemand pour Berlin, avec `<html lang>` cohérent. L'interface de l'app garde sa détection automatique de langue.
- [x] **P4. Entité de marque** : `sameAs` vers le dépôt GitHub dans le JSON-LD
- [x] Rebuild et vérification : canonical = URL qui répond 200 ; Playwright (navigation, partage, ancien lien `/paris#p=`)
- [ ] Après ton push, dans Search Console : resoumettre le sitemap ; inspecter `/london/` et `/paris/` puis demander l'indexation ; rapport **Pages** → « Page avec redirection »

## Review (ajustements)
- P3 : décision prise, **langue locale** (FR pour Paris/Lyon/Marseille/Toulouse, DE pour Berlin, EN pour Londres/NYC) ; `<html lang>` et `og:locale` suivent.
- Build OK ; lint : les 5 mêmes erreurs qu'avant, aucune nouvelle.
- `dist/` : toutes les URL canoniques, sitemap, fil d'Ariane et liens internes finissent par `/`. JSON-LD parsé sans erreur.
- Playwright : accueil → Paris donne `/paris/` ; avec des points, `/paris/#p=…` ; l'ancien lien `/paris#p=…` arrive sur `/paris/` avec le hash conservé ; retour arrière OK ; titres OK ; aucune erreur.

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

---

# Performance de `/london/` (rapport PageSpeed mobile, 2026-12-05)

## Diagnostic
- **LCP = une tuile CARTO.** Elle arrive en bout de chaîne : HTML → `index.js` (134 KiB) → exécution React → chunks de la ville → Leaflet → tuiles.
  Aucun preconnect. Les tuiles sont réparties sur 3 sous-domaines `a/b/c.basemaps.cartocdn.com`, soit 3 connexions TLS à ouvrir.
  Vérifié : `basemaps.cartocdn.com` répond en HTTP/2, donc un seul hôte suffit.
- **Chaîne critique de 1 082 ms** : `stations`, `lines`, `gtfs-times` et `amenities` ne sont découverts qu'une fois `index.js` exécuté.
- **63 KiB de JS inutilisé sur 133 KiB** : un seul bundle contient la landing, la vue ville, Leaflet, `leaflet.heat` et le graphe.
- **Cache TTL de 10 min** : imposé par GitHub Pages, qui ne permet pas de définir des en-têtes. **Hors de portée** sans changer d'hébergeur ou ajouter un CDN devant (Cloudflare, par exemple).
- **Images des tuiles** (PNG @2x) : servies par CARTO, le format est imposé ; le @2x est voulu pour les écrans retina. **Hors de portée.**
- **CSS bloquant** (13 KiB, environ 150 ms) : il sert justement à afficher le contenu statique. Gain faible, je le laisse.

## Plan
- [x] **P1. Tuiles sur un seul hôte + preconnect** : URL `https://basemaps.cartocdn.com/...` sans `{s}` (`MapView.tsx`) ;
      `<link rel="preconnect" href="https://basemaps.cartocdn.com">` et `dns-prefetch` pour `gateway.umami.is` (`index.html`).
- [x] **P2. `modulepreload` des données de la ville** : activer `build.manifest`. Dans `closeBundle`, lire `dist/.vite/manifest.json` et injecter dans `/{slug}/index.html`
      les `<link rel="modulepreload">` des chunks `stations`, `lines`, `gtfs-times` de la ville, ainsi que le chunk de la vue ville (cf. P3).
      Ils se téléchargent alors en parallèle de `index.js`, ce qui supprime un étage de la chaîne.
- [x] **P3. Découpage du bundle** : `React.lazy` pour `CityView` (Leaflet, `leaflet.heat`, heatmap) et pour `LegalNotice`.
      `TransitGraph` passe en import dynamique, chargé avec les données de la ville.
      La home ne charge plus Leaflet ; la page ville précharge son chunk via P2.
- [x] **P4. `amenities` différé** (`requestIdleCallback`) : ces données ne servent qu'au calcul, pas au premier affichage.
- [x] **Vérification** : comparer les tailles du bundle avant et après ; Lighthouse mobile en local (preview) sur `/london/`, avant et après (LCP, TBT, JS inutilisé) ;
      Playwright pour vérifier que la navigation, le calcul et le partage fonctionnent toujours.

## Review (performance)
Lighthouse mobile en local (`vite preview`, médiane de 3 runs) :

| Page | Score | Speed Index | TBT | Chaîne critique | JS inutilisé |
|---|---|---|---|---|---|
| `/london/` avant | 92 | 3 813 ms | 294 ms | 3 017 ms | 63 KiB |
| `/london/` après | 95 | 2 128 ms | 254 ms | 948 ms | 57 KiB |
| `/` avant | 100 | 919 ms | 32 ms | 1 446 ms | 84 KiB |
| `/` après | 100 | 758 ms | 0 ms | 946 ms | 31 KiB |

- Bundle d'entrée : 135 → 70 KiB gzip. `CityView` (62 KiB), `transitGraph` et les données de la ville sont préchargés en `modulepreload` sur les pages ville.
- Playwright : la home ne charge pas le chunk carte ; les tuiles viennent d'un seul hôte ; `amenities` est chargé en idle ;
  le calcul donne 2 itinéraires ; le lien partagé (y compris sans slash) relance le calcul automatiquement ; `/legal/` OK ; aucune erreur.
- Lint : 4 erreurs, toutes préexistantes (5 avant ; une erreur d'`App.tsx` a disparu avec la réécriture).
- Hors de portée : TTL de cache de 10 min (GitHub Pages), format des tuiles (CARTO), CSS bloquant (13 KiB).

---

# Migration GitHub Pages → Cloudflare Workers (2026-12-05)

- [x] `public/_headers` (cache 1 an pour `/assets/*`), `wrangler.jsonc` (assets, trailing slash, 404), `_redirects` 301 généré au build
- [x] DNS chez Cloudflare (NS OVH remplacés), domaines personnalisés `wheretomeet.app` et `www` sur le Worker, Redirect Rule `www` → apex (301)
- [x] Vérifié en prod : servi par le Worker, cache OK, 301 OK, carte, calcul, API (CARTO, LocationIQ, Places, Umami) en 200, liens partagés OK
- [x] Nettoyage : suppression du workflow GitHub Pages et de `public/CNAME` ; domaines déclarés dans `wrangler.jsonc` ; hébergeur mis à jour dans les mentions légales (LCEN) ; README
- [ ] Toi : désactiver GitHub Pages (Settings → Pages) ; resoumettre le sitemap dans Search Console ; supprimer `*.workers.dev` des domaines autorisés des clés API si ajouté
- [ ] Optionnel : supprimer le CNAME `ftp` et le TXT `1|www.wheretomeet.app` (restes OVH) ; ajouter un TXT `_dmarc` `v=DMARC1; p=none;`

## Leçon
- Avant de dire « c'est bon » après un changement DNS, vérifier **en contournant le cache DNS local** (`curl --resolve` vers l'IP Cloudflare) et l'**origine réelle** (en-tête `x-github-request-id`). Le cache local a masqué l'état réel pendant la bascule.

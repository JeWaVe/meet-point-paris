// Build-time rendering of SEO markup (head tags, JSON-LD, crawlable static body,
// sitemap.xml, llms.txt). Used only by vite.config.ts.
//
// URLs always end with "/": GitHub Pages serves each route as a folder and
// 301-redirects "/paris" to "/paris/", so "/paris/" is the canonical form.

import {
  SITE_URL, SITE_NAME, HOME_TITLE, HOME_DESCRIPTION, LEGAL_TITLE, citySeo,
} from './data';
import type { CitySeo, SeoLang } from './data';

export interface PageSeo {
  slug: string | null; // null = home
  lang: SeoLang;
  url: string;
  title: string;
  description: string;
  robots: string;
  jsonLd: object | null;
  body: string;
}

const OG_IMAGE = `${SITE_URL}/og-image.png`;
const OG_IMAGE_ALT = 'WhereToMeet: map showing the optimal meeting point between several departure addresses';
const UI_LANGUAGES = ['en', 'fr', 'de', 'it', 'es'];
const OG_LOCALES: Record<string, string> = { en: 'en_US', fr: 'fr_FR', de: 'de_DE', it: 'it_IT', es: 'es_ES' };
const REPO_URL = 'https://github.com/JeWaVe/meet-point-paris';
const WEBSITE_ID = `${SITE_URL}/#website`;
const APP_ID = `${SITE_URL}/#app`;

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function cityPath(c: CitySeo): string {
  return `/${c.slug}/`;
}

function cityUrl(c: CitySeo): string {
  return `${SITE_URL}${cityPath(c)}`;
}

// ---------- Localized texts ----------

interface Faq { q: string; a: string }

interface Texts {
  h1: (city: string) => string;
  intro: (c: CitySeo) => string;
  networkHeading: (city: string) => string;
  stations: (n: string) => string;
  howHeading: string;
  steps: string[];
  faqHeading: string;
  othersHeading: string;
  faqs: (c: CitySeo) => Faq[];
}

const TEXTS: Record<SeoLang, Texts> = {
  en: {
    h1: city => `Meeting point in ${city}: meet halfway by public transit`,
    intro: c => `Not sure where to meet in ${c.name}? WhereToMeet finds the fairest place to meet for 2 or more people. It computes door-to-door travel times on the ${c.networks.join(', ')}, using scheduled times from ${c.dataSource}, and suggests the meeting point where everyone's trip is short and balanced. Free, no sign-up.`,
    networkHeading: city => `Transit network covered in ${city}`,
    stations: n => `${n} stations`,
    howHeading: 'How it works',
    steps: [
      'Add the departure address of each participant (search or click on the map).',
      'Optionally switch on bike mode for anyone cycling.',
      'Click “Find meeting point”: travel times by public transit are computed for the whole city.',
      'Get the fairest meeting point, nearby restaurants, cafés and bars, and an itinerary for everyone.',
    ],
    faqHeading: 'Frequently asked questions',
    othersHeading: 'Other cities',
    faqs: c => [
      {
        q: `Where should we meet in ${c.name}?`,
        a: `Enter everyone's starting address in WhereToMeet: it suggests the place in ${c.name} where travel times by ${c.modes} are the most balanced, along with alternatives and nearby restaurants, cafés and bars.`,
      },
      {
        q: 'How do you meet halfway between several people?',
        a: 'The geographic midpoint is often unfair: one person may have a direct line while another needs two changes. WhereToMeet compares real travel times instead of distances and picks the point that minimizes the square root of the sum of squared travel times, so nobody travels much longer than the others.',
      },
      {
        q: `Which lines are covered in ${c.name}?`,
        a: `${c.networks.join('; ')}. ${c.stations} stations in total, with travel times from ${c.dataSource}, including transfers and waiting.`,
      },
      {
        q: 'Is it free? Do I need an account?',
        a: 'Yes, it is completely free and needs no account or sign-up. It uses no tracking cookies.',
      },
      {
        q: 'Can some people come by bike?',
        a: 'Yes. Each participant can switch on bike mode; for them the tool picks the fastest option between public transit, walking and cycling.',
      },
    ],
  },
  fr: {
    h1: city => `Point de rencontre à ${city} : se retrouver à mi-chemin en transports en commun`,
    intro: c => `Vous ne savez pas où vous retrouver à ${c.name} ? WhereToMeet trouve le lieu de rendez-vous le plus équitable pour 2 personnes ou plus. Il calcule les temps de trajet porte à porte sur le réseau (${c.networks.join(' ; ')}) à partir des horaires officiels (${c.dataSource}), et propose le point de rencontre où les trajets de chacun sont courts et équilibrés. Gratuit, sans inscription.`,
    networkHeading: city => `Réseau couvert à ${city}`,
    stations: n => `${n} stations`,
    howHeading: 'Comment ça marche',
    steps: [
      'Ajoutez l’adresse de départ de chaque participant (recherche ou clic sur la carte).',
      'Activez le mode vélo pour ceux qui viennent à vélo.',
      'Cliquez sur « Trouver le point de rencontre » : les temps de trajet en transports en commun sont calculés sur toute la ville.',
      'Obtenez le point de rendez-vous le plus équitable, les restaurants, cafés et bars à proximité, et l’itinéraire de chacun.',
    ],
    faqHeading: 'Questions fréquentes',
    othersHeading: 'Autres villes',
    faqs: c => [
      {
        q: `Où se retrouver à ${c.name} ?`,
        a: `Saisissez l’adresse de départ de chacun dans WhereToMeet : il propose le lieu de ${c.name} où les temps de trajet en ${c.modes} sont les plus équilibrés, avec des alternatives et les restaurants, cafés et bars à proximité.`,
      },
      {
        q: 'Comment trouver un point de rendez-vous à mi-chemin entre plusieurs personnes ?',
        a: 'Le milieu géographique est souvent injuste : l’un a une ligne directe, l’autre deux correspondances. WhereToMeet compare les vrais temps de trajet plutôt que les distances, et choisit le point qui minimise la racine de la somme des carrés des temps de trajet : personne ne voyage beaucoup plus longtemps que les autres.',
      },
      {
        q: `Quelles lignes sont couvertes à ${c.name} ?`,
        a: `${c.networks.join(' ; ')}. ${c.stations} stations au total, avec les temps de trajet officiels (${c.dataSource}), correspondances et attente comprises.`,
      },
      {
        q: 'Est-ce gratuit ? Faut-il un compte ?',
        a: 'Oui, c’est entièrement gratuit et sans inscription. Aucun cookie de suivi n’est utilisé.',
      },
      {
        q: 'Certains peuvent-ils venir à vélo ?',
        a: 'Oui. Chaque participant peut activer le mode vélo ; l’outil choisit alors pour lui l’option la plus rapide entre transports en commun, marche et vélo.',
      },
    ],
  },
  de: {
    h1: city => `Treffpunkt in ${city}: in der Mitte treffen mit öffentlichen Verkehrsmitteln`,
    intro: c => `Sie wissen nicht, wo Sie sich in ${c.name} treffen sollen? WhereToMeet findet den fairsten Treffpunkt für 2 oder mehr Personen. Es berechnet Tür-zu-Tür-Fahrzeiten im Netz (${c.networks.join('; ')}) anhand der Fahrpläne von ${c.dataSource} und schlägt den Ort vor, an dem alle Wege kurz und ausgewogen sind. Kostenlos, ohne Anmeldung.`,
    networkHeading: city => `Abgedecktes Netz in ${city}`,
    stations: n => `${n} Bahnhöfe`,
    howHeading: 'So funktioniert es',
    steps: [
      'Geben Sie die Startadresse jeder Person ein (Suche oder Klick auf die Karte).',
      'Aktivieren Sie bei Bedarf den Fahrradmodus.',
      'Klicken Sie auf „Treffpunkt finden“: Die Fahrzeiten mit öffentlichen Verkehrsmitteln werden für die ganze Stadt berechnet.',
      'Sie erhalten den fairsten Treffpunkt, Restaurants, Cafés und Bars in der Nähe sowie eine Route für alle.',
    ],
    faqHeading: 'Häufige Fragen',
    othersHeading: 'Weitere Städte',
    faqs: c => [
      {
        q: `Wo treffen wir uns in ${c.name}?`,
        a: `Geben Sie die Startadressen aller in WhereToMeet ein: Es schlägt den Ort in ${c.name} vor, an dem die Fahrzeiten mit ${c.modes} am ausgewogensten sind, dazu Alternativen sowie Restaurants, Cafés und Bars in der Nähe.`,
      },
      {
        q: 'Wie trifft man sich in der Mitte zwischen mehreren Personen?',
        a: 'Die geografische Mitte ist oft unfair: Eine Person hat eine direkte Linie, eine andere muss zweimal umsteigen. WhereToMeet vergleicht echte Fahrzeiten statt Entfernungen und wählt den Punkt, der die Wurzel der Summe der quadrierten Fahrzeiten minimiert, damit niemand viel länger unterwegs ist als die anderen.',
      },
      {
        q: `Welche Linien sind in ${c.name} abgedeckt?`,
        a: `${c.networks.join('; ')}. Insgesamt ${c.stations} Bahnhöfe, mit Fahrzeiten von ${c.dataSource}, inklusive Umstiegen und Wartezeiten.`,
      },
      {
        q: 'Ist es kostenlos? Brauche ich ein Konto?',
        a: 'Ja, es ist völlig kostenlos und ohne Anmeldung. Es werden keine Tracking-Cookies verwendet.',
      },
      {
        q: 'Können einige mit dem Fahrrad kommen?',
        a: 'Ja. Für jede Person lässt sich der Fahrradmodus aktivieren; das Tool wählt dann die schnellste Option aus öffentlichen Verkehrsmitteln, Fußweg und Fahrrad.',
      },
    ],
  },
};

const HOME_FAQS: Faq[] = [
  {
    q: 'Where should we meet?',
    a: 'Enter everyone\'s starting address in WhereToMeet: it suggests the place in the city where public transit travel times are the most balanced, along with alternatives and nearby restaurants, cafés and bars.',
  },
  TEXTS.en.faqs(citySeo[0])[1], // meet halfway (city-independent)
  {
    q: 'Which cities are supported?',
    a: `${citySeo.map(c => `${c.name} (${c.modes})`).join(', ')}.`,
  },
  TEXTS.en.faqs(citySeo[0])[3], // free
  TEXTS.en.faqs(citySeo[0])[4], // bike
  {
    q: 'What do I get once the meeting point is found?',
    a: 'The best meeting area, alternative candidates, each participant\'s travel time, a travel-time heatmap, nearby restaurants, cafés and bars, a Google Maps itinerary for each participant, and a link to share the result (WhatsApp, Messenger or copy).',
  },
];

function faqJsonLd(list: Faq[], url: string): object {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: list.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

function faqHtml(heading: string, list: Faq[]): string {
  return `<h2>${esc(heading)}</h2>\n${list
    .map(f => `<h3>${esc(f.q)}</h3>\n<p>${esc(f.a)}</p>`)
    .join('\n')}`;
}

function stepsHtml(t: Texts): string {
  return `<h2>${esc(t.howHeading)}</h2>\n<ol>\n${t.steps.map(s => `<li>${esc(s)}</li>`).join('\n')}\n</ol>`;
}

function cityListHtml(cities: CitySeo[]): string {
  return `<ul>\n${cities
    .map(c => `<li><a href="${cityPath(c)}" hreflang="${c.lang}">${esc(c.name)}</a>: ${esc(c.modes)}</li>`)
    .join('\n')}\n</ul>`;
}

function wrapBody(inner: string): string {
  return `<main id="seo-static">\n${inner}\n</main>`;
}

// ---------- JSON-LD ----------

function appJsonLd(areas: CitySeo[], description: string): object {
  return {
    '@type': 'WebApplication',
    '@id': APP_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    description,
    applicationCategory: 'TravelApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    inLanguage: UI_LANGUAGES,
    availableLanguage: UI_LANGUAGES,
    image: OG_IMAGE,
    sameAs: [REPO_URL],
    featureList: [
      'Fair meeting point for 2 or more people (minimizes the L2 norm of travel times)',
      'Real scheduled travel times from official GTFS data, including transfers',
      'Per-participant bike mode',
      'Travel-time heatmap',
      'Nearby restaurants, cafés and bars',
      'Google Maps itinerary for each participant',
      'Shareable link',
    ],
    areaServed: areas.map(c => ({ '@type': 'City', name: c.name, sameAs: c.wikidata })),
    isPartOf: { '@id': WEBSITE_ID },
  };
}

const websiteJsonLd = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  alternateName: 'Where To Meet',
  url: `${SITE_URL}/`,
  inLanguage: UI_LANGUAGES,
  sameAs: [REPO_URL],
};

// ---------- Pages ----------

const INDEX_ROBOTS = 'index, follow, max-image-preview:large';

export function homePage(): PageSeo {
  const url = `${SITE_URL}/`;
  return {
    slug: null,
    lang: 'en',
    url,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    robots: INDEX_ROBOTS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [websiteJsonLd, appJsonLd(citySeo, HOME_DESCRIPTION), faqJsonLd(HOME_FAQS, url)],
    },
    body: wrapBody(`<h1>Where to meet? Find the fairest meeting point by public transit</h1>
<p>WhereToMeet is a free web app that finds the fairest place for a group to meet halfway, based on real public transit travel times. Enter where everyone starts from: it computes door-to-door travel times by Tube, metro, subway, train or tram (and optionally bike) across the whole city, then suggests the meeting point that keeps everyone's trip short and balanced. No account needed. Available in English, French, German, Italian and Spanish.</p>
<h2>Supported cities</h2>
${cityListHtml(citySeo)}
${stepsHtml(TEXTS.en)}
${faqHtml(TEXTS.en.faqHeading, HOME_FAQS)}`),
  };
}

export function cityPage(c: CitySeo): PageSeo {
  const url = cityUrl(c);
  const t = TEXTS[c.lang];
  const list = t.faqs(c);
  const others = citySeo.filter(o => o.slug !== c.slug);
  return {
    slug: c.slug,
    lang: c.lang,
    url,
    title: c.title,
    description: c.description,
    robots: INDEX_ROBOTS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        websiteJsonLd,
        appJsonLd([c], c.description),
        {
          '@type': 'BreadcrumbList',
          '@id': `${url}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: c.name, item: url },
          ],
        },
        { ...faqJsonLd(list, url), inLanguage: c.lang },
      ],
    },
    body: wrapBody(`<nav aria-label="Breadcrumb"><a href="/">${SITE_NAME}</a> › ${esc(c.name)}</nav>
<h1>${esc(t.h1(c.name))}</h1>
<p>${esc(t.intro(c))}</p>
<h2>${esc(t.networkHeading(c.name))}</h2>
<ul>
${c.networks.map(n => `<li>${esc(n)}</li>`).join('\n')}
<li>${esc(t.stations(c.stations))}</li>
</ul>
${stepsHtml(t)}
${faqHtml(t.faqHeading, list)}
<h2>${esc(t.othersHeading)}</h2>
${cityListHtml(others)}`),
  };
}

export function legalPage(): PageSeo {
  return {
    slug: 'legal',
    lang: 'en',
    url: `${SITE_URL}/legal/`,
    title: LEGAL_TITLE,
    description: 'Legal notice and privacy information for WhereToMeet.',
    robots: 'noindex, follow',
    jsonLd: null,
    body: wrapBody(`<h1>${esc(LEGAL_TITLE)}</h1>\n<p><a href="/">Back to ${SITE_NAME}</a></p>`),
  };
}

export function allPages(): PageSeo[] {
  return [homePage(), ...citySeo.map(cityPage), legalPage()];
}

// ---------- HTML injection ----------

export function headHtml(p: PageSeo): string {
  const t = esc(p.title);
  const d = esc(p.description);
  const locale = OG_LOCALES[p.lang];
  const lines = [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<meta name="robots" content="${p.robots}" />`,
    `<link rel="canonical" href="${p.url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${p.url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
    `<meta property="og:locale" content="${locale}" />`,
    ...Object.values(OG_LOCALES)
      .filter(l => l !== locale)
      .map(l => `<meta property="og:locale:alternate" content="${l}" />`),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
  ];
  if (p.jsonLd) {
    // Escape "<" so the JSON can never close the <script> element.
    const json = JSON.stringify(p.jsonLd, null, 2).replace(/</g, '\\u003c');
    lines.push(`<script type="application/ld+json">\n${json}\n</script>`);
  }
  return lines.join('\n    ');
}

const HTML_LANG_RE = /<html lang="[^"]*">/;
const HEAD_RE = /<!--seo:head-->[\s\S]*?<!--\/seo:head-->/;
const BODY_RE = /<!--seo:body-->[\s\S]*?<!--\/seo:body-->/;

/**
 * Fill the seo:head / seo:body marker blocks (and <html lang>) of index.html for the given page.
 * `extraHead`: additional head tags (e.g. preconnect / modulepreload hints).
 */
export function renderPage(html: string, p: PageSeo, extraHead: string[] = []): string {
  if (!HTML_LANG_RE.test(html) || !HEAD_RE.test(html) || !BODY_RE.test(html)) {
    throw new Error('index.html is missing <html lang> or <!--seo:head--> / <!--seo:body--> markers');
  }
  return html
    .replace(HTML_LANG_RE, `<html lang="${p.lang}">`)
    .replace(HEAD_RE, () => `<!--seo:head-->\n    ${[...extraHead, headHtml(p)].join('\n    ')}\n    <!--/seo:head-->`)
    .replace(BODY_RE, () => `<!--seo:body-->${p.body}<!--/seo:body-->`);
}

// ---------- _redirects (Cloudflare) ----------

/**
 * Permanent redirects /slug → /slug/ (Cloudflare's own trailing-slash handling
 * uses 307, which search engines treat as temporary and keep the old URL indexed).
 * Ignored by GitHub Pages, which already answers 301.
 */
export function redirectsFile(): string {
  return allPages()
    .filter(p => p.slug)
    .map(p => `/${p.slug} /${p.slug}/ 301`)
    .join('\n') + '\n';
}

// ---------- sitemap.xml / llms.txt ----------

export function sitemapXml(lastmod: string): string {
  const urls = [
    { loc: `${SITE_URL}/`, priority: '1.0' },
    ...citySeo.map(c => ({ loc: cityUrl(c), priority: '0.9' })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(u => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`)
  .join('\n')}
</urlset>
`;
}

export function llmsTxt(): string {
  return `# ${SITE_NAME}

> ${HOME_DESCRIPTION}

${SITE_NAME} (${SITE_URL}/) is a free web app that suggests the fairest place for a group of 2 or more people to meet halfway in a city, based on door-to-door public transit travel times.

- Method: for every point of a grid over the city, it computes each participant's travel time (walk to station, scheduled ride from official GTFS timetables including transfers and waiting, walk to destination; or cycling if bike mode is on) and picks the point that minimizes the square root of the sum of squared travel times (L2 norm), which favours balanced trips over the plain geographic midpoint.
- Output: best meeting area and alternatives, travel time per participant, heatmap, nearby restaurants/cafés/bars, Google Maps itinerary per participant, shareable link.
- Free, no account, no tracking cookies. Interface in English, French, German, Italian and Spanish.
- Source code: ${REPO_URL}

## Cities

${citySeo
  .map(c => `- [${c.name}](${cityUrl(c)}): ${c.modes}; ${c.stations} stations; data: ${c.dataSource}.`)
  .join('\n')}
`;
}

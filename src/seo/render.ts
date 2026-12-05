// Build-time rendering of SEO markup (head tags, JSON-LD, crawlable static body,
// sitemap.xml, llms.txt). Used only by vite.config.ts.

import {
  SITE_URL, SITE_NAME, HOME_TITLE, HOME_DESCRIPTION, LEGAL_TITLE, citySeo,
} from './data';
import type { CitySeo } from './data';

export interface PageSeo {
  slug: string | null; // null = home
  url: string;
  title: string;
  description: string;
  robots: string;
  jsonLd: object | null;
  body: string;
}

const OG_IMAGE = `${SITE_URL}/og-image.png`;
const OG_IMAGE_ALT = 'WhereToMeet: map showing the optimal meeting point between several departure addresses';
const LANGUAGES = ['en', 'fr', 'de', 'it', 'es'];
const WEBSITE_ID = `${SITE_URL}/#website`;
const APP_ID = `${SITE_URL}/#app`;

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function cityUrl(c: CitySeo): string {
  return `${SITE_URL}/${c.slug}`;
}

// ---------- FAQ (shared by visible HTML and FAQPage JSON-LD) ----------

interface Faq { q: string; a: string }

function faqs(city?: CitySeo): Faq[] {
  const where = city ? city.name : 'your city';
  const transit = city ? city.networks.join(', ') : 'metro, train, tram or subway';
  const list: Faq[] = [
    {
      q: `How does WhereToMeet choose the meeting point${city ? ` in ${city.name}` : ''}?`,
      a: `It estimates the door-to-door travel time from every starting address to each point of a fine grid covering ${where}: walking to the nearest station, riding the ${transit} with scheduled times from official GTFS timetables (including transfers and waiting), then walking to the destination. It then picks the point that minimizes the square root of the sum of squared travel times, which keeps the trip fair: nobody ends up travelling much longer than the others.`,
    },
    {
      q: 'Is WhereToMeet free? Do I need an account?',
      a: 'Yes, it is completely free and needs no account or sign-up. It uses no tracking cookies.',
    },
    {
      q: 'Can some people come by bike?',
      a: 'Yes. Each participant can switch on bike mode; for them the tool picks the fastest option between public transit, walking and cycling.',
    },
    {
      q: 'What do I get once the meeting point is found?',
      a: 'The best meeting area, alternative candidates, each participant\'s travel time, a travel-time heatmap, nearby restaurants, cafés and bars, a Google Maps itinerary for each participant, and a link to share the result (WhatsApp, Messenger or copy).',
    },
  ];
  if (city) {
    list.splice(1, 0, {
      q: `Which transit lines are covered in ${city.name}?`,
      a: `${city.networks.join('; ')}. ${city.stations} stations in total, with travel times from ${city.dataSource}.`,
    });
  } else {
    list.splice(1, 0, {
      q: 'Which cities are supported?',
      a: `${citySeo.map(c => `${c.name} (${c.modes})`).join(', ')}.`,
    });
  }
  return list;
}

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

function faqHtml(list: Faq[]): string {
  return `<h2>Frequently asked questions</h2>\n${list
    .map(f => `<h3>${esc(f.q)}</h3>\n<p>${esc(f.a)}</p>`)
    .join('\n')}`;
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
    inLanguage: LANGUAGES,
    availableLanguage: LANGUAGES,
    image: OG_IMAGE,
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
  url: `${SITE_URL}/`,
  inLanguage: LANGUAGES,
};

// ---------- Static body (crawlable without JS; replaced by React on mount) ----------

const stepsHtml = `<h2>How it works</h2>
<ol>
<li>Add the departure address of each participant (search or click on the map).</li>
<li>Optionally switch on bike mode for anyone cycling.</li>
<li>Click “Find meeting point”: travel times by public transit are computed for the whole city.</li>
<li>Get the fairest meeting point, nearby restaurants, cafés and bars, and an itinerary for everyone.</li>
</ol>`;

function cityListHtml(cities: CitySeo[]): string {
  return `<ul>\n${cities
    .map(c => `<li><a href="/${c.slug}">${esc(c.name)}</a>: ${esc(c.networks.join(', '))} (${c.stations} stations)</li>`)
    .join('\n')}\n</ul>`;
}

function wrapBody(inner: string): string {
  return `<main id="seo-static">\n${inner}\n</main>`;
}

// ---------- Pages ----------

export function homePage(): PageSeo {
  const url = `${SITE_URL}/`;
  const list = faqs();
  return {
    slug: null,
    url,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    robots: 'index, follow, max-image-preview:large',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [websiteJsonLd, appJsonLd(citySeo, HOME_DESCRIPTION), faqJsonLd(list, url)],
    },
    body: wrapBody(`<h1>${esc(HOME_TITLE)}</h1>
<p>WhereToMeet is a free web app that finds the fairest place for a group to meet, based on real public transit travel times. Enter where everyone starts from: it computes door-to-door travel times by metro, train, tram or subway (and optionally bike) across the whole city, then suggests the meeting point that keeps everyone's trip short and balanced. No account needed. Available in English, French, German, Italian and Spanish.</p>
<h2>Supported cities</h2>
${cityListHtml(citySeo)}
${stepsHtml}
${faqHtml(list)}`),
  };
}

export function cityPage(c: CitySeo): PageSeo {
  const url = cityUrl(c);
  const list = faqs(c);
  const others = citySeo.filter(o => o.slug !== c.slug);
  return {
    slug: c.slug,
    url,
    title: c.title,
    description: c.description,
    robots: 'index, follow, max-image-preview:large',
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
        faqJsonLd(list, url),
      ],
    },
    body: wrapBody(`<nav aria-label="Breadcrumb"><a href="/">${SITE_NAME}</a> › ${esc(c.name)}</nav>
<h1>Find the fairest meeting point in ${esc(c.name)} by public transit</h1>
<p>WhereToMeet finds the best place to meet in ${esc(c.name)} for 2 or more people. It computes door-to-door travel times on the ${esc(c.networks.join(', '))}, using scheduled times from ${esc(c.dataSource)}, and suggests the meeting point that is fair for everyone. Free, no sign-up.</p>
<h2>Transit network covered in ${esc(c.name)}</h2>
<ul>
${c.networks.map(n => `<li>${esc(n)}</li>`).join('\n')}
<li>${c.stations} stations</li>
</ul>
${stepsHtml}
${faqHtml(list)}
<h2>Other cities</h2>
${cityListHtml(others)}`),
  };
}

export function legalPage(): PageSeo {
  return {
    slug: 'legal',
    url: `${SITE_URL}/legal`,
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
    `<meta property="og:locale" content="en_US" />`,
    ...['fr_FR', 'de_DE', 'it_IT', 'es_ES'].map(l => `<meta property="og:locale:alternate" content="${l}" />`),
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

const HEAD_RE = /<!--seo:head-->[\s\S]*?<!--\/seo:head-->/;
const BODY_RE = /<!--seo:body-->[\s\S]*?<!--\/seo:body-->/;

/** Fill the seo:head / seo:body marker blocks of index.html for the given page. */
export function renderPage(html: string, p: PageSeo): string {
  if (!HEAD_RE.test(html) || !BODY_RE.test(html)) {
    throw new Error('index.html is missing <!--seo:head--> / <!--seo:body--> markers');
  }
  return html
    .replace(HEAD_RE, () => `<!--seo:head-->\n    ${headHtml(p)}\n    <!--/seo:head-->`)
    .replace(BODY_RE, () => `<!--seo:body-->${p.body}<!--/seo:body-->`);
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

${SITE_NAME} (${SITE_URL}/) is a free web app that suggests the fairest place for a group of 2 or more people to meet in a city, based on door-to-door public transit travel times.

- Method: for every point of a grid over the city, it computes each participant's travel time (walk to station, scheduled ride from official GTFS timetables including transfers and waiting, walk to destination; or cycling if bike mode is on) and picks the point that minimizes the square root of the sum of squared travel times (L2 norm), which favours balanced trips.
- Output: best meeting area and alternatives, travel time per participant, heatmap, nearby restaurants/cafés/bars, Google Maps itinerary per participant, shareable link.
- Free, no account, no tracking cookies. Interface in English, French, German, Italian and Spanish.
- Source code: https://github.com/JeWaVe/meet-point-paris

## Cities

${citySeo
  .map(c => `- [${c.name}](${cityUrl(c)}): ${c.networks.join('; ')}. ${c.stations} stations. Data: ${c.dataSource}.`)
  .join('\n')}
`;
}

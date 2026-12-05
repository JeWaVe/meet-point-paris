// SEO data shared by the build (vite.config.ts → static HTML, sitemap, llms.txt)
// and the client (document.title on navigation). Pure data: no DOM, no Node APIs.

export const SITE_URL = 'https://wheretomeet.app';
export const SITE_NAME = 'WhereToMeet';

export const HOME_TITLE = 'Where to meet? Meet halfway by public transit — WhereToMeet';
export const HOME_DESCRIPTION =
  'Not sure where to meet? Find the fairest meeting point for your group using real public transit travel times in London, Paris, New York, Berlin, Lyon, Marseille and Toulouse. Tube, metro, subway, U-Bahn, tram and bike. Free, no sign-up.';

export const LEGAL_TITLE = 'Legal notice — WhereToMeet';

export type SeoLang = 'en' | 'fr' | 'de';

export interface CitySeo {
  slug: string;
  /** Language of the city's static page (the local language). */
  lang: SeoLang;
  name: string;
  country: string;
  /** Short list of modes, e.g. "Métro, RER, Tram" */
  modes: string;
  title: string;
  description: string;
  /** Detailed covered networks (in `lang`), one item per network */
  networks: string[];
  stations: string;
  dataSource: string;
  wikidata: string;
}

export const citySeo: CitySeo[] = [
  {
    slug: 'paris',
    lang: 'fr',
    name: 'Paris',
    country: 'France',
    modes: 'Métro, RER, Tram',
    title: 'Point de rencontre à Paris à mi-chemin en Métro, RER, Tram — WhereToMeet',
    description:
      'Où se retrouver à Paris ? Trouvez le point de rendez-vous le plus équitable pour votre groupe en Métro, RER et Tramway. 750+ stations, temps de trajet réels IDFM. Gratuit, sans inscription.',
    networks: ['Métro : lignes 1 à 14, 3bis et 7bis', 'RER A, B, C, D et E', 'Tramway T1 à T13'],
    stations: '750+',
    dataSource: 'Île-de-France Mobilités (IDFM, GTFS)',
    wikidata: 'https://www.wikidata.org/wiki/Q90',
  },
  {
    slug: 'toulouse',
    lang: 'fr',
    name: 'Toulouse',
    country: 'France',
    modes: 'Métro, Tram, Téléo',
    title: 'Point de rencontre à Toulouse en Métro, Tram, Téléo — WhereToMeet',
    description:
      'Où se retrouver à Toulouse ? Trouvez le point de rendez-vous le plus équitable en Métro A/B, Tramway T1 et téléphérique Téléo. 66 stations, temps de trajet réels Tisséo. Gratuit, sans inscription.',
    networks: ['Métro : lignes A et B', 'Tramway T1', 'Téléphérique urbain Téléo'],
    stations: '66',
    dataSource: 'Tisséo (GTFS)',
    wikidata: 'https://www.wikidata.org/wiki/Q7880',
  },
  {
    slug: 'marseille',
    lang: 'fr',
    name: 'Marseille',
    country: 'France',
    modes: 'Métro, Tram',
    title: 'Point de rencontre à Marseille en Métro et Tram — WhereToMeet',
    description:
      'Où se retrouver à Marseille ? Trouvez le point de rendez-vous le plus équitable en Métro M1/M2 et Tramway T1 à T3. 68 stations, temps de trajet réels RTM. Gratuit, sans inscription.',
    networks: ['Métro : lignes M1 et M2', 'Tramway T1, T2 et T3'],
    stations: '68',
    dataSource: 'RTM (GTFS)',
    wikidata: 'https://www.wikidata.org/wiki/Q2619',
  },
  {
    slug: 'lyon',
    lang: 'fr',
    name: 'Lyon',
    country: 'France',
    modes: 'Métro, Tram, Funiculaire',
    title: 'Point de rencontre à Lyon en Métro, Tram, Funiculaire — WhereToMeet',
    description:
      'Où se retrouver à Lyon ? Trouvez le point de rendez-vous le plus équitable en Métro A à D, Tramway T1 à T7 et funiculaires F1/F2. 170+ stations, temps de trajet réels TCL. Gratuit, sans inscription.',
    networks: ['Métro : lignes A, B, C et D', 'Tramway T1 à T7', 'Funiculaires F1 et F2'],
    stations: '170+',
    dataSource: 'TCL / Sytral (GTFS)',
    wikidata: 'https://www.wikidata.org/wiki/Q456',
  },
  {
    slug: 'london',
    lang: 'en',
    name: 'London',
    country: 'United Kingdom',
    modes: 'Underground',
    title: 'Meeting point in London: meet halfway by Tube — WhereToMeet',
    description:
      'Where should we meet in London? Find the fairest meeting point for your group by Underground (Tube): 11 lines, 266 stations, real TfL travel times. Meet halfway in seconds. Free, no sign-up.',
    networks: ['London Underground (Tube): 11 lines'],
    stations: '266',
    dataSource: 'Transport for London (TfL) open data',
    wikidata: 'https://www.wikidata.org/wiki/Q84',
  },
  {
    slug: 'berlin',
    lang: 'de',
    name: 'Berlin',
    country: 'Deutschland',
    modes: 'U-Bahn, S-Bahn',
    title: 'Treffpunkt in Berlin: in der Mitte treffen mit U- & S-Bahn — WhereToMeet',
    description:
      'Wo treffen wir uns in Berlin? Finden Sie den fairsten Treffpunkt für Ihre Gruppe mit U-Bahn (U1–U9) und S-Bahn inkl. Ring. 270+ Bahnhöfe, echte VBB-Fahrzeiten. Kostenlos, ohne Anmeldung.',
    networks: [
      'U-Bahn: Linien U1–U9',
      'S-Bahn: Linien S1–S9, S25, S26, Ring S41/S42, S46, S47, S75 und S85',
    ],
    stations: '270+',
    dataSource: 'BVG / VBB (GTFS)',
    wikidata: 'https://www.wikidata.org/wiki/Q64',
  },
  {
    slug: 'new-york',
    lang: 'en',
    name: 'New York',
    country: 'United States',
    modes: 'Subway',
    title: 'Meeting point in NYC: meet halfway by Subway — WhereToMeet',
    description:
      'Where should we meet in New York? Find the fairest meeting point for your group by Subway: 23 lines, 424 stations, real MTA travel times. Meet halfway in seconds. Free, no sign-up.',
    networks: ['New York City Subway: 23 lines'],
    stations: '424',
    dataSource: 'MTA (GTFS)',
    wikidata: 'https://www.wikidata.org/wiki/Q60',
  },
];

/** Browser-tab title for a route slug (null = home). */
export function pageTitle(slug: string | null): string {
  if (slug === 'legal') return LEGAL_TITLE;
  return citySeo.find(c => c.slug === slug)?.title ?? HOME_TITLE;
}

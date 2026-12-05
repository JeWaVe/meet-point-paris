// SEO data shared by the build (vite.config.ts → static HTML, sitemap, llms.txt)
// and the client (document.title on navigation). Pure data: no DOM, no Node APIs.

export const SITE_URL = 'https://wheretomeet.app';
export const SITE_NAME = 'WhereToMeet';

export const HOME_TITLE = 'WhereToMeet — Find the fairest meeting point by public transit';
export const HOME_DESCRIPTION =
  'Free tool to find the fairest meeting point for a group using real public transit travel times in Paris, Lyon, Marseille, Toulouse, London, Berlin and New York. Metro, RER, tram, Tube, U-Bahn, S-Bahn, subway and bike. No sign-up.';

export const LEGAL_TITLE = 'Legal notice — WhereToMeet';

export interface CitySeo {
  slug: string;
  name: string;
  country: string;
  /** Short list for titles, e.g. "Métro, RER, Tram" */
  modes: string;
  title: string;
  description: string;
  /** Detailed covered networks, one item per network */
  networks: string[];
  stations: string;
  dataSource: string;
  wikidata: string;
}

export const citySeo: CitySeo[] = [
  {
    slug: 'paris',
    name: 'Paris',
    country: 'France',
    modes: 'Métro, RER, Tram',
    title: 'Meeting point in Paris by Métro, RER & Tram — WhereToMeet',
    description:
      'Find the fairest meeting point in Paris for your group using Métro, RER and Tramway. 750+ stations, real IDFM GTFS travel times. Free, no sign-up.',
    networks: ['Métro lines 1–14, 3bis and 7bis', 'RER A, B, C, D and E', 'Tramway T1–T13'],
    stations: '750+',
    dataSource: 'Île-de-France Mobilités (IDFM) GTFS',
    wikidata: 'https://www.wikidata.org/wiki/Q90',
  },
  {
    slug: 'toulouse',
    name: 'Toulouse',
    country: 'France',
    modes: 'Métro, Tram, Téléo',
    title: 'Meeting point in Toulouse by Métro, Tram & Téléo — WhereToMeet',
    description:
      'Find the fairest meeting point in Toulouse using Métro A/B, Tramway T1 and the Téléo cable car. 66 stations, real Tisséo GTFS travel times. Free, no sign-up.',
    networks: ['Métro lines A and B', 'Tramway T1', 'Téléo urban cable car'],
    stations: '66',
    dataSource: 'Tisséo GTFS',
    wikidata: 'https://www.wikidata.org/wiki/Q7880',
  },
  {
    slug: 'marseille',
    name: 'Marseille',
    country: 'France',
    modes: 'Métro, Tram',
    title: 'Meeting point in Marseille by Métro & Tram — WhereToMeet',
    description:
      'Find the fairest meeting point in Marseille using Métro M1/M2 and Tramway T1–T3. 68 stations, real RTM GTFS travel times. Free, no sign-up.',
    networks: ['Métro lines M1 and M2', 'Tramway T1, T2 and T3'],
    stations: '68',
    dataSource: 'RTM GTFS',
    wikidata: 'https://www.wikidata.org/wiki/Q2619',
  },
  {
    slug: 'lyon',
    name: 'Lyon',
    country: 'France',
    modes: 'Métro, Tram, Funicular',
    title: 'Meeting point in Lyon by Métro, Tram & Funicular — WhereToMeet',
    description:
      'Find the fairest meeting point in Lyon using Métro A–D, Tramway T1–T7 and funiculars F1/F2. 170+ stations, real TCL GTFS travel times. Free, no sign-up.',
    networks: ['Métro lines A, B, C and D', 'Tramway T1–T7', 'Funiculars F1 and F2'],
    stations: '170+',
    dataSource: 'TCL (Sytral) GTFS',
    wikidata: 'https://www.wikidata.org/wiki/Q456',
  },
  {
    slug: 'london',
    name: 'London',
    country: 'United Kingdom',
    modes: 'Underground',
    title: 'Meeting point in London by Tube — WhereToMeet',
    description:
      'Find the fairest place to meet in London by Underground (Tube). 11 lines, 266 stations, real TfL travel times. Free, no sign-up.',
    networks: ['London Underground (Tube): 11 lines'],
    stations: '266',
    dataSource: 'Transport for London (TfL) open data',
    wikidata: 'https://www.wikidata.org/wiki/Q84',
  },
  {
    slug: 'berlin',
    name: 'Berlin',
    country: 'Germany',
    modes: 'U-Bahn, S-Bahn',
    title: 'Meeting point in Berlin by U-Bahn & S-Bahn — WhereToMeet',
    description:
      'Find the fairest Treffpunkt in Berlin using U-Bahn U1–U9 and S-Bahn including the Ring. 270+ stations, real VBB GTFS travel times. Free, no sign-up.',
    networks: [
      'U-Bahn lines U1–U9',
      'S-Bahn lines S1–S9, S25, S26, Ring S41/S42, S46, S47, S75 and S85',
    ],
    stations: '270+',
    dataSource: 'BVG / VBB GTFS',
    wikidata: 'https://www.wikidata.org/wiki/Q64',
  },
  {
    slug: 'new-york',
    name: 'New York',
    country: 'United States',
    modes: 'Subway',
    title: 'Meeting point in New York City by Subway — WhereToMeet',
    description:
      'Find the fairest place to meet in New York City by Subway. 23 lines, 424 stations, real MTA GTFS travel times. Free, no sign-up.',
    networks: ['New York City Subway: 23 lines'],
    stations: '424',
    dataSource: 'MTA GTFS',
    wikidata: 'https://www.wikidata.org/wiki/Q60',
  },
];

/** Browser-tab title for a route slug (null = home). */
export function pageTitle(slug: string | null): string {
  if (slug === 'legal') return LEGAL_TITLE;
  return citySeo.find(c => c.slug === slug)?.title ?? HOME_TITLE;
}

import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import LandingPage from './components/LandingPage';
import type { TransitGraph } from './utils/transitGraph';
import { getCityBySlug } from './data/cities';
import type { CityDef } from './data/cities';
import { useI18n } from './i18n/context';
import { pageTitle } from './seo/data';

const DEFAULT_CITY = 'paris';

// Code-split: the landing page doesn't need Leaflet / the routing engine.
// City pages also modulepreload these chunks from their static HTML (vite.config.ts).
const loadCityView = () => import('./components/CityView');
const CityView = lazy(loadCityView);
const LegalNotice = lazy(() => import('./components/LegalNotice'));

function parseRoute(): { slug: string | null } {
  // Handle GitHub Pages 404.html SPA redirect
  const params = new URLSearchParams(window.location.search);
  const redirect = params.get('redirect');
  if (redirect) {
    const decoded = decodeURIComponent(redirect);
    // Restore the original URL without reload
    const hashIdx = decoded.indexOf('#');
    const pathPart = hashIdx >= 0 ? decoded.slice(0, hashIdx) : decoded;
    const hashPart = hashIdx >= 0 ? decoded.slice(hashIdx) : '';
    history.replaceState(null, '', pathPart + hashPart);
    const slug = pathPart.replace(/^\/+|\/+$/g, '');
    return { slug: slug || null };
  }

  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');

  // Backward compat: bare /#p=... → Paris
  if (!path && window.location.hash.startsWith('#p=')) {
    return { slug: DEFAULT_CITY };
  }

  if (!path) return { slug: null };

  return { slug: path };
}

function App() {
  const { t } = useI18n();
  const [citySlug, setCitySlug] = useState<string | null>(() => parseRoute().slug);
  const [city, setCity] = useState<CityDef | null>(() =>
    citySlug ? getCityBySlug(citySlug) ?? null : null
  );
  const [graph, setGraph] = useState<TransitGraph | null>(null);
  const [loading, setLoading] = useState(false);

  // Load city data when city changes
  useEffect(() => {
    if (!city) {
      setGraph(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setGraph(null);
    // Fetch the city view chunk in parallel with the city data
    loadCityView();
    Promise.all([city.load(), import('./utils/transitGraph')]).then(([data, { TransitGraph }]) => {
      if (cancelled) return;
      setGraph(new TransitGraph(data));
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [city]);

  const navigateToCity = useCallback((c: CityDef) => {
    setCitySlug(c.slug);
    setCity(c);
    history.pushState(null, '', `/${c.slug}/`);
  }, []);

  const navigateHome = useCallback(() => {
    setCitySlug(null);
    setCity(null);
    setShowLegal(false);
    history.pushState(null, '', '/');
  }, []);

  const [showLegal, setShowLegal] = useState(() => parseRoute().slug === 'legal');

  const navigateToLegal = useCallback(() => {
    setShowLegal(true);
    history.pushState(null, '', '/legal/');
  }, []);

  // Keep the tab title in sync with client-side navigation
  useEffect(() => {
    document.title = pageTitle(showLegal ? 'legal' : city?.slug ?? null);
  }, [showLegal, city]);

  // Handle browser back/forward
  useEffect(() => {
    const onPopState = () => {
      const { slug } = parseRoute();
      setShowLegal(slug === 'legal');
      setCitySlug(slug === 'legal' ? null : slug);
      setCity(slug && slug !== 'legal' ? getCityBySlug(slug) ?? null : null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const spinner = (
    <div className="h-full flex items-center justify-center bg-gray-900 text-white">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
        <p>{t.loadingTransit}</p>
      </div>
    </div>
  );

  // Legal notice page
  if (showLegal) {
    return <Suspense fallback={null}><LegalNotice onBack={navigateHome} /></Suspense>;
  }

  // Landing page
  if (!city) {
    return <LandingPage onSelectCity={navigateToCity} onLegal={navigateToLegal} />;
  }

  // Loading city data
  if (loading || !graph) return spinner;

  return (
    <Suspense fallback={spinner}>
      <CityView key={city.slug} city={city} graph={graph} onBack={navigateHome} onLegal={navigateToLegal} />
    </Suspense>
  );
}

export default App;

import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs'
import { join } from 'path'
import { allPages, homePage, llmsTxt, redirectsFile, renderPage, sitemapXml } from './src/seo/render'

type Manifest = Record<string, { file: string; imports?: string[] }>

// Chunk files (with their static imports, minus the entry chunk already in the page)
// for the given source modules, to be modulepreloaded.
function chunkFiles(manifest: Manifest, sources: string[]): string[] {
  const entry = manifest['index.html']?.file
  const files = new Set<string>()
  const visit = (key: string) => {
    const chunk = manifest[key]
    if (!chunk || chunk.file === entry || files.has(chunk.file)) return
    files.add(chunk.file)
    chunk.imports?.forEach(visit)
  }
  for (const src of sources) {
    if (!manifest[src]) throw new Error(`seo-pages: ${src} not found in the build manifest`)
    visit(src)
  }
  return [...files]
}

// Head hints for a city page: connect to the tile server early, and fetch the
// city view + routing engine + city data chunks in parallel with the entry chunk.
function cityHints(manifest: Manifest, slug: string): string[] {
  const files = chunkFiles(manifest, [
    'src/components/CityView.tsx',
    'src/utils/transitGraph.ts',
    ...['stations', 'lines', 'gtfs-times'].map(f => `src/data/cities/${slug}/${f}.ts`),
  ])
  return [
    '<link rel="preconnect" href="https://basemaps.cartocdn.com" />',
    ...files.map(f => `<link rel="modulepreload" crossorigin href="/${f}" />`),
  ]
}

// Inject SEO head tags + crawlable static content (home page) into index.html,
// then at build time emit {slug}/index.html for each SPA route (so the static host
// serves 200 with page-specific SEO and preload hints), plus sitemap.xml, llms.txt
// and _redirects (Cloudflare).
function seoPages(): Plugin {
  return {
    name: 'seo-pages',
    transformIndexHtml(html) {
      return renderPage(html, homePage())
    },
    closeBundle() {
      const outDir = join(__dirname, 'dist')
      const manifestDir = join(outDir, '.vite')
      const manifest: Manifest = JSON.parse(readFileSync(join(manifestDir, 'manifest.json'), 'utf-8'))
      rmSync(manifestDir, { recursive: true }) // build-time only, don't deploy it
      const baseHtml = readFileSync(join(outDir, 'index.html'), 'utf-8')
      for (const page of allPages()) {
        if (!page.slug) continue // home already rendered by transformIndexHtml
        const hints = page.slug === 'legal' ? [] : cityHints(manifest, page.slug)
        const dir = join(outDir, page.slug)
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), renderPage(baseHtml, page, hints))
      }
      const today = new Date().toISOString().slice(0, 10)
      writeFileSync(join(outDir, 'sitemap.xml'), sitemapXml(today))
      writeFileSync(join(outDir, 'llms.txt'), llmsTxt())
      writeFileSync(join(outDir, '_redirects'), redirectsFile())
    },
  }
}

export default defineConfig({
  base: "/",
  build: { manifest: true },
  plugins: [react(), tailwindcss(), seoPages()],
})

import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { mkdirSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { allPages, homePage, llmsTxt, renderPage, sitemapXml } from './src/seo/render'

// Inject SEO head tags + crawlable static content (home page) into index.html,
// then at build time emit {slug}/index.html for each SPA route (so GitHub Pages
// serves 200 with page-specific SEO), plus sitemap.xml and llms.txt.
function seoPages(): Plugin {
  return {
    name: 'seo-pages',
    transformIndexHtml(html) {
      return renderPage(html, homePage())
    },
    closeBundle() {
      const outDir = join(__dirname, 'dist')
      const baseHtml = readFileSync(join(outDir, 'index.html'), 'utf-8')
      for (const page of allPages()) {
        if (!page.slug) continue // home already rendered by transformIndexHtml
        const dir = join(outDir, page.slug)
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), renderPage(baseHtml, page))
      }
      const today = new Date().toISOString().slice(0, 10)
      writeFileSync(join(outDir, 'sitemap.xml'), sitemapXml(today))
      writeFileSync(join(outDir, 'llms.txt'), llmsTxt())
    },
  }
}

export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss(), seoPages()],
})

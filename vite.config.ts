import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { renderToStaticMarkup } from 'react-dom/server'
import { Metadata, Portfolio } from './src/Portfolio.tsx'
import { site } from './site.mjs'

export default defineConfig({
  base: site.pathname,
  appType: 'mpa',
  plugins: [
    tailwindcss(),
    {
      name: 'static-portfolio',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          return html
            .replace('<!--metadata-->', renderToStaticMarkup(Metadata()))
            .replace('<!--portfolio-->', renderToStaticMarkup(Portfolio()))
        },
      },
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'license.txt',
          source: readFileSync(new URL('./LICENSE', import.meta.url)),
        })
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site.href}</loc></url>
</urlset>\n`,
        })
      },
    },
  ],
})

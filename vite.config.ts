import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { renderToStaticMarkup } from 'react-dom/server'
import { Metadata, Portfolio } from './src/Portfolio.tsx'
import { portfolioPath, portfolioUrl, site } from './site.mjs'

export default defineConfig({
  base: site.pathname,
  appType: 'mpa',
  plugins: [
    tailwindcss(),
    {
      name: 'static-portfolio',
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          const url = new URL(request.url ?? '/', site)
          if (url.pathname === portfolioUrl.pathname) request.url = site.pathname + url.search
          next()
        })
      },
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
  <url><loc>${portfolioUrl.href}</loc></url>
</urlset>\n`,
        })
      },
    },
    {
      name: 'named-portfolio-page',
      enforce: 'post',
      generateBundle: {
        order: 'post',
        handler(_, bundle) {
          // Both entry points share the final HTML, including the same hashed asset URLs.
          const page = bundle['index.html']
          if (page?.type !== 'asset') throw new Error('Missing portfolio HTML')
          this.emitFile({ type: 'asset', fileName: portfolioPath + 'index.html', source: page.source })
        },
      },
    },
  ],
})

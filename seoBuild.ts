import type { Plugin } from 'vite'
import { origin, pageMarkup, publicPaths } from './src/seo'

export function seoBuild(): Plugin {
  return {
    name: 'storefront-html',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset') throw new Error('Missing storefront template')
        const template = String(index.source)
        const render = (path: string) => {
          const { head, body } = pageMarkup(path)
          return template.replace('</head>', head + '\n</head>').replace('<div id="app"></div>', `<div id="app">${body}</div>`)
        }
        const emit = (fileName: string, source: string) => this.emitFile({ type: 'asset', fileName, source })
        index.source = render('/')
        emit('private.html', render(''))
        for (const path of publicPaths.filter(path => path !== '/')) emit(path.slice(1) + '/index.html', render(path))
        emit('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`)
        emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicPaths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}
</urlset>`)
      }
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _, next) => {
        const path = req.url?.split('?')[0].replace(/\/$/, '')
        if (path && !path.includes('.') && !path.startsWith('/api/')) {
          req.url = publicPaths.includes(path) ? path + '/index.html' : '/private.html'
        }
        next()
      })
    }
  }
}

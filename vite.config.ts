import { seoBuild } from './seoBuild'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  build: { rollupOptions: { input: ['index.html', 'sign/editor.html'] } },
  plugins: [vue(), seoBuild(), {
    name: 'sign-quote-dev',
    configureServer(server) {
      server.middlewares.use('/api/sign/quote', async (req, res) => {
        try {
          const { quote } = await import('./functions/pricing.js')
          let body = ''
          req.setEncoding('utf8')
          for await (const chunk of req) {
            body += chunk
            if (body.length > 10000) throw new Error()
          }
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ price: quote(JSON.parse(body).design) }))
        } catch {
          res.statusCode = 422
          res.end()
        }
      })
    }
  }],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler'
      }
    }
  },
  server: {
    port: 3000,
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/functions/{pricing,index,order,*.test}.js'] },
    proxy: {
      '/api/sign/order': {
        target: 'http://127.0.0.1:5001',
        rewrite: path => '/dgadgetlab-shop/europe-west1/signApi' + path
      }
    }
  }
})

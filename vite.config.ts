/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { SITE_URL, shareCards, type ShareCard } from './src/share.ts'
import { securityTxt } from './src/securityTxt.ts'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// A static page per share card: crawlers read its Open Graph tags,
// people get sent on to the section.
function sharePage(c: ShareCard): string {
  const title = esc(`${c.title} | I Just Wanted a Login Form`)
  const desc = esc(c.sub)
  const page = `${SITE_URL}s/${c.id}/`
  const image = `${SITE_URL}og/${c.id}.png`
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${title}</title>
    <meta name="description" content="${desc}" />
    <link rel="canonical" href="${page}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="I Just Wanted a Login Form" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:url" content="${page}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(c.punch)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${desc}" />
    <meta name="twitter:image" content="${image}" />
    <meta http-equiv="refresh" content="0; url=../../#${c.id}" />
    <script>location.replace('../../#${c.id}')</script>
  </head>
  <body style="background:#000;color:#fff;font-family:monospace">
    <a href="../../#${c.id}" style="color:#00ff00">${esc(c.title)}</a>
  </body>
</html>
`
}

function sharePages(): Plugin {
  return {
    name: 'share-pages',
    apply: 'build',
    generateBundle() {
      for (const c of shareCards) {
        this.emitFile({ type: 'asset', fileName: `s/${c.id}/index.html`, source: sharePage(c) })
      }
    },
  }
}

function securityTxtFile(): Plugin {
  return {
    name: 'security-txt',
    // Dev server too, so the link in the `?` sheet works under `npm run dev`.
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.split('?')[0].endsWith('/.well-known/security.txt')) return next()
        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(securityTxt(new Date()))
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: '.well-known/security.txt', source: securityTxt(new Date()) })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sharePages(), securityTxtFile()],
  base: '/i-just-wanted-a-login-form/',
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
})

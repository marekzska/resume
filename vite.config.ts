import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

function preloadFonts(): Plugin {
  return {
    name: 'preload-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html
        const fonts = Object.keys(ctx.bundle).filter((file) =>
          /(fraunces-latin-standard|geist-latin-wght|geist-mono-latin-wght)-normal-[\w-]+\.woff2$/.test(file),
        )
        return {
          html,
          tags: fonts.map((file) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: `/${file}`,
              crossorigin: '',
            },
            injectTo: 'head-prepend',
          })),
        }
      },
    },
  }
}

// public/sitemap.xml carries placeholder <lastmod> dates; keep them truthful per deploy.
function stampSitemap(): Plugin {
  return {
    name: 'stamp-sitemap',
    apply: 'build',
    closeBundle() {
      const file = path.resolve(__dirname, 'dist/sitemap.xml')
      if (!fs.existsSync(file)) return
      const today = new Date().toISOString().slice(0, 10)
      fs.writeFileSync(
        file,
        fs.readFileSync(file, 'utf8').replace(/<lastmod>.*?<\/lastmod>/g, `<lastmod>${today}</lastmod>`),
      )
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFonts(), stampSitemap()],
  resolve: {
    // Consume the workspace library from source so dev/build never depend on a
    // prebuilt dist; the published dist is still built+validated for npm.
    alias: [
      { find: '@', replacement: path.resolve(__dirname, './src') },
      {
        find: /^warm-motion\/styles\.css$/,
        replacement: path.resolve(__dirname, './packages/warm-motion/src/styles.css'),
      },
      { find: /^warm-motion$/, replacement: path.resolve(__dirname, './packages/warm-motion/src/index.ts') },
    ],
  },
})

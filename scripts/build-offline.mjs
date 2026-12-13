import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const tempOutDir = path.join(rootDir, 'dist-offline-tmp')
const finalHtmlPath = path.join(rootDir, 'goodfellas-vibe-playground-offline.html')

async function buildOfflineHtml() {
  fs.rmSync(tempOutDir, { recursive: true, force: true })

  await build({
    root: rootDir,
    configFile: false,
    plugins: [react(), tailwindcss()],
    base: './',
    build: {
      outDir: tempOutDir,
      emptyOutDir: true,
      cssCodeSplit: false,
      assetsInlineLimit: 100_000_000,
      rollupOptions: {
        input: path.join(rootDir, 'src/main.tsx'),
        output: {
          format: 'iife',
          name: 'GoodfellasVibePlayground',
          inlineDynamicImports: true,
          entryFileNames: 'bundle.js',
          assetFileNames: 'bundle.[ext]',
        },
      },
    },
  })

  const jsPath = path.join(tempOutDir, 'bundle.js')
  const cssPath = path.join(tempOutDir, 'bundle.css')

  if (!fs.existsSync(jsPath)) {
    throw new Error('Offline build failed: bundle.js not found')
  }

  const jsCode = fs
    .readFileSync(jsPath, 'utf8')
    .replace(/\.\/media\//g, './public/media/')
    .replace(/<\/script>/gi, '<\\/script>')
  const cssCode = fs.existsSync(cssPath)
    ? fs.readFileSync(cssPath, 'utf8').replace(/<\/style>/gi, '<\\/style>')
    : ''

  const html = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Goodfellas' Vibe Playground · 野路子游乐场（离线预览版）</title>
    <style>
${cssCode}
    </style>
  </head>
  <body class="antialiased selection:bg-[#33FF66]/25 selection:text-[#155729] dark:selection:bg-[#33FF66]/25 dark:selection:text-[#33FF66]">
    <div id="root"></div>
    <script>
${jsCode}
    </script>
  </body>
</html>
`

  fs.writeFileSync(finalHtmlPath, html, 'utf8')
  fs.rmSync(tempOutDir, { recursive: true, force: true })

  const sizeKB = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)
  console.log(`Offline standalone HTML generated: ${finalHtmlPath} (${sizeKB} KB)`)
}

buildOfflineHtml().catch((err) => {
  console.error(err)
  process.exit(1)
})

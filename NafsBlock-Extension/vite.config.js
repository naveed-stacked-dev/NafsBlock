import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'
import { copyFileSync, mkdirSync, existsSync, renameSync } from 'fs'

// Post-build: copy manifest, icons, and fix popup HTML location
function copyExtensionFiles() {
  return {
    name: 'copy-extension-files',
    closeBundle() {
      const dist = resolve(__dirname, 'dist')

      // Copy manifest.json
      copyFileSync(
        resolve(__dirname, 'manifest.json'),
        resolve(dist, 'manifest.json')
      )

      // Copy icons
      const srcIcons = resolve(__dirname, 'public', 'icons')
      const distIcons = resolve(dist, 'icons')
      if (!existsSync(distIcons)) {
        mkdirSync(distIcons, { recursive: true })
      }
      if (existsSync(srcIcons)) {
        ;['icon16.png', 'icon48.png', 'icon128.png'].forEach(icon => {
          const srcPath = resolve(srcIcons, icon)
          if (existsSync(srcPath)) {
            copyFileSync(srcPath, resolve(distIcons, icon))
          }
        })
      }

      // Copy audio files
      const audioFiles = ['warning-alarm.mp3', 'ayat.mpeg']
      audioFiles.forEach(file => {
        const src = resolve(__dirname, 'public', file)
        if (existsSync(src)) {
          copyFileSync(src, resolve(dist, file))
          console.log(`✓ Copied ${file}`)
        }
      })

      // Move popup HTML from src/popup/ to popup/ and fix asset paths
      const srcPopup = resolve(dist, 'src', 'popup', 'index.html')
      const destPopupDir = resolve(dist, 'popup')
      if (!existsSync(destPopupDir)) {
        mkdirSync(destPopupDir, { recursive: true })
      }
      if (existsSync(srcPopup)) {
        // Read, fix paths, and write
        const { readFileSync, writeFileSync } = require('fs')
        let html = readFileSync(srcPopup, 'utf-8')
        // The original file is at dist/src/popup/ (2 levels deep)
        // but we're copying to dist/popup/ (1 level deep)
        // So ../../ should become ../
        html = html.replace(/\.\.\/\.\.\//g, '../')
        writeFileSync(resolve(destPopupDir, 'index.html'), html)
        console.log('✓ Moved popup/index.html with fixed asset paths')
      }
    }
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    copyExtensionFiles()
  ],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'src/popup/index.html'),
        content: resolve(__dirname, 'src/content/content.js'),
        background: resolve(__dirname, 'src/background/background.js')
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'content') return 'content.js'
          if (chunkInfo.name === 'background') return 'background.js'
          return 'assets/[name]-[hash].js'
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    }
  }
})
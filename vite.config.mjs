import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, 'website/frontend');

// Older components still use arbitrary Tailwind colours from the previous purple palette (e.g. bg-[#4a1b9a]).
// Map those to the current theme tokens in the generated utilities only; hand-written CSS is left alone.
function brandPalette() {
  const tokens = fs.readFileSync(path.join(frontendDir, 'src/styles/tokens.css'), 'utf8');
  const token = name => {
    const value = tokens.match(new RegExp(name + ':\\s*(#[0-9a-f]{6})', 'i'))?.[1];
    if (!value) throw new Error('Missing theme token ' + name);
    return value.slice(1);
  };
  const palette = {
    '4a1b9a': token('--brand-primary'), '3b1580': token('--brand-hover'), '1e0b44': token('--brand-deep'),
    '6b3fc4': token('--brand-highlight'), 'f4eefb': token('--brand-soft'), '211d50': token('--text-primary'),
    '1e1b4b': token('--color-navy-deep'), 'e3d8f3': 'edd9dc', '0d0b24': '2b1019', '2d1b41': '4b1727'
  };
  const tailwindEntry = path.join(frontendDir, 'src/styles/tailwind.css');
  return {
    postcssPlugin: 'brand-palette',
    OnceExit(root) {
      root.walkDecls(decl => {
        if (decl.source?.input?.file !== tailwindEntry) return;
        decl.value = decl.value.replace(/#([a-f0-9]{6})([a-f0-9]{2})?\b/gi, (whole, rgb, alpha) =>
          palette[rgb.toLowerCase()] ? '#' + palette[rgb.toLowerCase()] + (alpha || '') : whole);
        // Tailwind emits opacity-aware utility colours as space-separated RGB values.
        decl.value = decl.value.replace(/rgb\(\s*(\d+)\s+(\d+)\s+(\d+)(?=[\s/)])/g, (whole, r, g, b) => {
          const replacement = palette[[r, g, b].map(n => Number(n).toString(16).padStart(2, '0')).join('')];
          return replacement ? 'rgb(' + [0, 2, 4].map(at => parseInt(replacement.slice(at, at + 2), 16)).join(' ') : whole;
        });
      });
    }
  };
}

export default defineConfig({
  root: frontendDir,
  plugins: [react()],
  css: {
    postcss: {
      plugins: [tailwindcss({ config: path.resolve(__dirname, 'tailwind.config.js') }), autoprefixer(), brandPalette()]
    }
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8002',
        changeOrigin: true
      },
      '/ws': {
        target: 'ws://localhost:8002',
        ws: true
      }
    }
  },
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true
  },
  resolve: {
    alias: {
      '@': path.resolve(frontendDir, 'src')
    }
  }
});

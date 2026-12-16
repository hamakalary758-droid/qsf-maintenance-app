import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function scultaWasmInlinePlugin() {
  const virtualId = 'virtual:sculta-wasm';
  const resolvedId = '\0' + virtualId;
  return {
    name: 'sculta-wasm-inline',
    resolveId(id: string) {
      if (id === virtualId) return resolvedId;
    },
    load(id: string) {
      if (id === resolvedId) {
        const wasmPath = path.resolve(__dirname, 'node_modules/sculta-3d/wasm/sculta.wasm');
        const b64 = fs.readFileSync(wasmPath).toString('base64');
        return {
          code: `export default ${JSON.stringify(b64)};`,
          map: { version: 3, sources: [], names: [], mappings: '' },
        };
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), scultaWasmInlinePlugin()],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react/jsx-runtime'],
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          material: path.resolve(__dirname, 'material/index.html'),
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

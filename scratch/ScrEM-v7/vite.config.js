import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Hospedagens estáticas (GitHub Pages, Netlify…) mostram 404.html para
// endereços que não existem: copiamos o app para lá, e ele exibe a tela 404.
function pagina404() {
  let pastaSaida = 'dist';
  return {
    name: 'screm-404',
    apply: 'build',
    configResolved(config) {
      pastaSaida = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      copyFileSync(resolve(pastaSaida, 'index.html'), resolve(pastaSaida, '404.html'));
    }
  };
}

export default defineConfig({
  plugins: [react(), pagina404()],
  server: { port: 5173, open: true }
});

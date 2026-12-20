import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import { handleAvailabilityRequest } from './server/airbnbCalendar';

export default defineConfig(({ mode }) => {
  // Carrega variáveis privadas (sem prefixo VITE_) apenas no servidor de dev Node.js
  const serverEnv = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'chale-jk-local-availability-api',
        configureServer(server) {
          server.middlewares.use('/api/availability', (req, res, next) => {
            if (!req.url || req.url === '/' || req.url.startsWith('/?')) {
              handleAvailabilityRequest(
                req,
                res,
                serverEnv.AIRBNB_ICAL_URL,
              ).catch(next);
              return;
            }
            next();
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          privacidade: path.resolve(__dirname, 'privacidade/index.html'),
          reveillon: path.resolve(
            __dirname,
            'reveillon-em-pirenopolis/index.html',
          ),
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

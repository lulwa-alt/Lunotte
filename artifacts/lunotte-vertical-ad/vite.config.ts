import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';

export default defineConfig(async ({ command }) => {
  const rawPort = process.env.PORT;
  const port = rawPort ? Number(rawPort) : undefined;

  if (
    rawPort &&
    (port === undefined || Number.isNaN(port) || port <= 0)
  ) {
    throw new Error(`Invalid PORT value: "${rawPort}"`);
  }

  if (command !== 'build' && port === undefined) {
    throw new Error(
      'PORT environment variable is required when running the Vite server.',
    );
  }

  const basePath =
    process.env.BASE_PATH?.trim() ||
    (command === 'build' ? '/lunotte-vertical-ad/' : undefined);

  if (!basePath) {
    throw new Error(
      'BASE_PATH environment variable is required when running the Vite server.',
    );
  }

  return {
    base: basePath,
    plugins: [
      react(),
      runtimeErrorOverlay(),
      tailwindcss(),
      ...(process.env.NODE_ENV !== 'production' &&
      process.env.REPL_ID !== undefined
        ? [
            await import('@replit/vite-plugin-cartographer').then((m) =>
              m.cartographer({
                root: path.resolve(import.meta.dirname, '..'),
              }),
            ),
            await import('@replit/vite-plugin-dev-banner').then((m) =>
              m.devBanner(),
            ),
          ]
        : []),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, 'src'),
        '@assets': path.resolve(
          import.meta.dirname,
          '..',
          '..',
          'attached_assets',
        ),
      },
    },
    css: {
      postcss: {
        plugins: [],
      },
    },
    root: path.resolve(import.meta.dirname),
    build: {
      outDir: path.resolve(import.meta.dirname, 'dist/public'),
      emptyOutDir: true,
    },
    server: {
      ...(port !== undefined ? { port, strictPort: true } : {}),
      host: '0.0.0.0',
      allowedHosts: true,
      fs: {
        strict: true,
      },
    },
    preview: {
      ...(port !== undefined ? { port } : {}),
      host: '0.0.0.0',
      allowedHosts: true,
    },
  };
});

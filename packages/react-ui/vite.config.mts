/// <reference types='vitest' />
import path from 'path';

import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import checker from 'vite-plugin-checker';
import tailwindcss from '@tailwindcss/vite';
import customHtmlPlugin from './vite-plugins/html-plugin';

export default defineConfig(({ command, mode }) => {
  const isDev = command === 'serve' || mode === 'development';

  const NT_TITLE = isDev ? 'NeoTrix' : '${NT_APP_TITLE}';

  const NT_FAVICON = isDev
    ? '/favicon.ico'
    : '${NT_FAVICON_URL}';

  return {
    root: __dirname,
    base: '/',
    cacheDir: '../../node_modules/.vite/packages/react-ui',
    server: {
      // allowedHosts: ['your_exposed_localhost'],
      proxy: {
        '/api/socket.io': {
          target: 'ws://127.0.0.1:3000',
          secure: false,
          changeOrigin: true,
          ws: true,
        },
        '/api': {
          target: 'http://127.0.0.1:3000',
          secure: false,
          changeOrigin: true,
          headers: {
            Host: '127.0.0.1:4200',
          },
          rewrite: (path) => path.replace(/^\/api/, ''),
          ws: false,
        },
        '/v1': {
          target: 'http://127.0.0.1:3000',
          secure: false,
          changeOrigin: true,
          headers: {
            Host: '127.0.0.1:4200',
          },
          ws: false,
        },
      },
      port: 4200,
      host: '0.0.0.0',
    },

    preview: {
      port: 4200,
      host: 'localhost',
    },
    resolve: {
      alias: {
        // Polyfill Node built-ins for browser (used by mime-types, react-markdown/vfile, etc.)
        'path': 'path-browserify',
        '@': path.resolve(__dirname, './src'),
        '@neotrix/shared': path.resolve(
          __dirname,
          '../../packages/shared/src',
        ),
        'ee-embed-sdk': path.resolve(
          __dirname,
          '../../packages/ee/ui/embed-sdk/src',
        ),
        '@neotrix/ee-shared': path.resolve(
          __dirname,
          '../../packages/ee/shared/src',
        ),
        '@neotrix/pieces-framework': path.resolve(
          __dirname,
          '../../packages/pieces/community/framework/src',
        ),
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      nxViteTsPaths(),
      customHtmlPlugin({
        title: NT_TITLE,
        icon: NT_FAVICON,
      }),
      checker({
        typescript: {
          buildMode: true,
          tsconfigPath: './tsconfig.json',
          root: __dirname,
        },
      }),
    ],

    build: {
      outDir: '../../dist/packages/react-ui',
      emptyOutDir: true,
      reportCompressedSize: true,
      commonjsOptions: {
        transformMixedEsModules: true,
      },
      rollupOptions: {
        onLog(level, log, handler) {
          if (
            log.cause &&
            log.message.includes(`Can't resolve original location of error.`)
          ) {
            return;
          }
          handler(level, log);
        },
      },
    },
  };
});

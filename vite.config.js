import { defineConfig, transformWithOxc } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function jsxInJsPlugin() {
  let isDev = false;
  return {
    name: 'treat-src-js-as-jsx',
    enforce: 'pre',
    configResolved(config) {
      isDev = config.command === 'serve';
    },
    async transform(code, id) {
      const cleanId = id.split('?')[0].replace(/\\/g, '/');
      if (!/\/src\/.*\.js$/.test(cleanId)) return null;
      const result = await transformWithOxc(code, cleanId, {
        lang: 'jsx',
        jsx: {
          runtime: 'automatic',
          development: isDev,
          refresh: isDev,
        },
      });
      return {
        code: result.code,
        map: result.map,
      };
    },
  };
}

export default defineConfig({
  plugins: [jsxInJsPlugin(), react(), tailwindcss()],
  optimizeDeps: {
    rolldownOptions: {
      moduleTypes: {
        '.js': 'jsx',
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});

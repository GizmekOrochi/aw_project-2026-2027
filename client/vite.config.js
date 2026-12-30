import { defineConfig, loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
export default defineConfig(({ mode }) => {
  const { PORT } = loadEnv(mode, root, 'PORT');
  return {
    envDir: root,
    envPrefix: 'VITE_',
    server: {
      port: 5173,
      strictPort: true,
      // La base SQLite et le code du serveur restent hors du répertoire servi.
      fs: { allow: ['client', 'node_modules', 'config/dates.mjs'].map(path => resolve(root, path)) },
      proxy: { '/api': { target: `http://127.0.0.1:${PORT || 3001}` } },
    },
  };
});

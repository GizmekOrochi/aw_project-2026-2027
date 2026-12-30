import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

// Le chemin ne dépend pas du dossier depuis lequel le serveur est lancé.
const envPath = fileURLToPath(new URL('../.env', import.meta.url));

function loadIfPresent(path) {
  try {
    loadEnvFile(path);
    return true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return false;
  }
}

// En hébergement ou avec une copie partielle du projet, les deux fichiers
// peuvent être absents. Garder les variables fournies par le système.
if (!loadIfPresent(envPath) && !process.env.APP_ID && !process.env.DISCORD_CLIENT_ID) {
  loadIfPresent(envPath + '.example');
}

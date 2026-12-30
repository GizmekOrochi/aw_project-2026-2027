import { startBot } from './start.js';

startBot().catch(error => {
  console.error(error.code === 'ERR_MODULE_NOT_FOUND' ? 'Dépendances du bot manquantes.' : error.message);
  process.exitCode = 1;
});

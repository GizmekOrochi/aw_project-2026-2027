import '../config/setup.mjs';
import { run } from '../server/src/start.js';

const args = process.argv.slice(2);
const appId = args.find(arg => arg !== '--bot');
if (appId && !/^\d{17,20}$/.test(appId)) {
  throw new Error('Indiquer l’Application ID Discord, composé de 17 à 20 chiffres.');
}
await run({ dev: true, withBot: args.includes('--bot'), appId });

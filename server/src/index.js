import { run } from './start.js';

await run({ withBot: process.argv.includes('--bot') });

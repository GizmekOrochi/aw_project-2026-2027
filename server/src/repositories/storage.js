import { createRepository } from './spreadsheetRepository.js';
import { createSqliteRepository } from './sqliteRepository.js';

export function selectStorage(db, local, env = process.env) {
  const keys = ['GOOGLE_SPREADSHEET_ID', 'GOOGLE_CLIENT_EMAIL', 'GOOGLE_PRIVATE_KEY'];
  // Une configuration partielle ou un échec réseau doit rester visible.
  // Ne jamais écrire dans une autre base quand Sheets est déjà configuré.
  if (local && keys.every(key => !env[key]?.trim())) {
    return { name: 'sqlite', repository: createSqliteRepository(db) };
  }
  return { name: 'sheets', repository: createRepository() };
}

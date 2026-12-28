import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Définir le chemin de la base de données
const serverRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const databasePath = resolve(serverRoot, 'data/app.sqlite');

// Ouvrir la base SQLite
export function openDatabase(path = databasePath) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });

  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');

  return db;
}

export function initializeDatabase(db) {
  db.exec(`
    BEGIN;
    CREATE TABLE IF NOT EXISTS admins (
      discord_id TEXT NOT NULL PRIMARY KEY
    ) WITHOUT ROWID;
    COMMIT;
  `);
}

export function addAdmin(db, id_admin){
  db.exec(`
    BEGIN;
    INSERT INTO admins (discord_id) VALUES (`+ id_admin + `);
    COMMIT;
  `);
}

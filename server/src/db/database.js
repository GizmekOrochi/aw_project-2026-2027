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
    CREATE TABLE IF NOT EXISTS participants (
      discord_id TEXT NOT NULL PRIMARY KEY,
      username TEXT NOT NULL,
      display_name TEXT NOT NULL,
      avatar_url TEXT,
      updated_at INTEGER NOT NULL
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT NOT NULL PRIMARY KEY,
      discord_id TEXT NOT NULL REFERENCES participants(discord_id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    ) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS sessions_by_user ON sessions(discord_id, expires_at);
    COMMIT;
  `);
}

export function addAdmin(db, idAdmin) {
  return db.prepare('INSERT OR IGNORE INTO admins (discord_id) VALUES (?)').run(idAdmin).changes > 0;
}

import { randomUUID } from 'node:crypto';

// Même contrat et mêmes noms de champs que les deux onglets Google Sheets.
export function createSqliteRepository(db) {
  db.exec(`
    BEGIN;
    CREATE TABLE IF NOT EXISTS defis (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      content TEXT NOT NULL,
      date TEXT NOT NULL UNIQUE,
      default_response TEXT
    );
    CREATE TABLE IF NOT EXISTS solutions (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      defi_id TEXT NOT NULL REFERENCES defis(id),
      content TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE (user_id, defi_id)
    );
    COMMIT;
  `);
  const updateDefault = db.prepare('UPDATE defis SET default_response = ? WHERE id = ?');
  return {
    addDefi(name, content, date) {
      return db.prepare(`
        INSERT INTO defis (id, name, content, date) VALUES (?, ?, ?, ?)
        ON CONFLICT(date) DO UPDATE SET name = excluded.name, content = excluded.content
        RETURNING id
      `).get(randomUUID(), name, content, date).id;
    },
    getDefis() {
      return db.prepare('SELECT id AS DefiID, name AS Nom, content AS Contenu, date FROM defis ORDER BY date').all();
    },
    addDefaultResponse: (id, content) => updateDefault.run(content, id).changes > 0,
    getDefaultResponse: id => db.prepare('SELECT default_response FROM defis WHERE id = ?').get(id)?.default_response ?? null,
    removeDefaultResponse: id => updateDefault.run(null, id).changes > 0,
    addSolution(userId, defiId, content, date) {
      if (!db.prepare('SELECT 1 FROM defis WHERE id = ?').get(defiId)) return null;
      return db.prepare(`
        INSERT INTO solutions (id, user_id, defi_id, content, updated_at) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(user_id, defi_id) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at
        RETURNING id
      `).get(randomUUID(), userId, defiId, content, date).id;
    },
    getSolutions() {
      return db.prepare(`
        SELECT id AS IDSolution, user_id AS UserID, defi_id AS DefiID,
               content AS Contenu, updated_at AS LastUpdatedate FROM solutions
      `).all();
    },
    removeSolution: id => db.prepare('DELETE FROM solutions WHERE id = ?').run(id).changes > 0,
  };
}

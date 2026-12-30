import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { createSqliteRepository } from '../src/repositories/sqliteRepository.js';

test('SQLite resolutions persist time and success and update the same challenge row', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec('PRAGMA foreign_keys = ON');
    const repository = createSqliteRepository(db);
    const challengeId = repository.addDefi('Défi test', 'Énoncé', '2026-03-04');
    const firstId = repository.addSolution('12345678901234567', challengeId, 'réponse', 42, true, '2026-03-04T10:00:00.000Z');
    const nextId = repository.addSolution('12345678901234567', challengeId, 'corrigée', 55, false, '2026-03-04T11:00:00.000Z');
    const rows = repository.getSolutions();
    assert.equal(rows.length, 1);
    assert.equal(nextId, firstId);
    assert.equal(rows[0].Contenu, 'corrigée');
    assert.equal(rows[0].TempsMinutes, 55);
    assert.equal(rows[0].Reussi, 0);
  } finally {
    db.close();
  }
});

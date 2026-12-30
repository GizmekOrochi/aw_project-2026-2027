import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { initializeDatabase } from '../src/db/database.js';
import { createSessionService, SESSION_MS } from '../src/services/sessionService.js';

const databases = [];
function makeDb() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  initializeDatabase(db);
  databases.push(db);
  return db;
}

afterEach(() => {
  while (databases.length) databases.pop().close();
});

const profile = { id: '12345678901234567', username: 'testeur', name: 'Testeur', avatarUrl: null };

test('session persisted in SQLite survives recreating the service and can be revoked', () => {
  const db = makeDb();
  const sessionsA = createSessionService(db);
  const token = sessionsA.open(profile);
  const sessionsB = createSessionService(db);
  assert.equal(sessionsB.user(token)?.id, profile.id);
  assert.equal(sessionsB.activeUser(profile.id)?.name, profile.name);
  assert.equal(sessionsB.revoke(profile.id), 1);
  assert.equal(sessionsB.user(token), null);
  assert.equal(sessionsB.activeUser(profile.id), null);
});

test('expired session is rejected by both web and bot lookups', () => {
  const db = makeDb();
  let time = 10_000;
  const sessions = createSessionService(db, () => time);
  const token = sessions.open(profile);
  time += SESSION_MS + 1;
  assert.equal(sessions.user(token), null);
  assert.equal(sessions.activeUser(profile.id), null);
});

import { createHash, randomBytes } from 'node:crypto';
import { isAdmin } from './adminService.js';

export const SESSION_MS = 24 * 60 * 60 * 1000;
export const LOGIN_MS = 10 * 60 * 1000;
const token = () => randomBytes(32).toString('base64url');
const hash = value => createHash('sha256').update(value).digest('base64url');

// Seule l'empreinte du jeton est conservée en base; le jeton brut reste dans le cookie HTTP-only.
export function createSessionService(db, now = Date.now) {
  const logins = new Map();

  function clean(map) {
    for (const [key, record] of map) {
      if (record.expiresAt <= now()) map.delete(key);
    }
  }

  return {
    begin(date) {
      clean(logins);
      const state = token();
      const verifier = token();
      logins.set(hash(state + verifier), { expiresAt: now() + LOGIN_MS, date });
      return { state, verifier, challenge: hash(verifier) };
    },
    consume(state, verifier) {
      if (typeof state !== 'string' || state.length !== 43 || !verifier) return null;
      const key = hash(state + verifier);
      const login = logins.get(key);
      logins.delete(key);
      return login && login.expiresAt > now() ? login : null;
    },
    open(profile) {
      const value = token();
      const createdAt = now();
      const expiresAt = createdAt + SESSION_MS;
      db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(createdAt);
      db.prepare(`
        INSERT INTO participants (discord_id, username, display_name, avatar_url, updated_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(discord_id) DO UPDATE SET
          username = excluded.username,
          display_name = excluded.display_name,
          avatar_url = excluded.avatar_url,
          updated_at = excluded.updated_at
      `).run(profile.id, profile.username, profile.name, profile.avatarUrl || null, createdAt);
      db.prepare('INSERT INTO sessions (token_hash, discord_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
        .run(hash(value), profile.id, expiresAt, createdAt);
      return value;
    },
    user(value) {
      if (!value) return null;
      const key = hash(value);
      const session = db.prepare(`
        SELECT p.discord_id AS id, p.username, p.display_name AS name, p.avatar_url AS avatarUrl,
               s.expires_at AS expiresAt
        FROM sessions s JOIN participants p ON p.discord_id = s.discord_id
        WHERE s.token_hash = ?
      `).get(key);
      if (!session) return null;
      if (session.expiresAt <= now()) {
        db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(key);
        return null;
      }
      return { id: session.id, username: session.username, name: session.name,
        avatarUrl: session.avatarUrl, isAdmin: isAdmin(db, session.id) };
    },
    close(value) {
      if (value) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(value));
    },
    revoke(discordId) {
      return db.prepare('DELETE FROM sessions WHERE discord_id = ?').run(discordId).changes;
    },
    activeUser(discordId) {
      const currentTime = now();
      db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(currentTime);
      const session = db.prepare(`
        SELECT p.discord_id AS id, p.username, p.display_name AS name, p.avatar_url AS avatarUrl
        FROM sessions s JOIN participants p ON p.discord_id = s.discord_id
        WHERE s.discord_id = ? AND s.expires_at > ?
        ORDER BY s.expires_at DESC LIMIT 1
      `).get(discordId, currentTime);
      if (!session) return null;
      return { ...session, isAdmin: isAdmin(db, session.id) };
    },
    profile(discordId) {
      const profile = db.prepare(`
        SELECT discord_id AS id, username, display_name AS name, avatar_url AS avatarUrl
        FROM participants WHERE discord_id = ?
      `).get(discordId);
      return profile ? { ...profile, isAdmin: isAdmin(db, profile.id) } : null;
    },
    participants() {
      return db.prepare(`
        SELECT discord_id AS id, username, display_name AS name, avatar_url AS avatarUrl
        FROM participants ORDER BY display_name COLLATE NOCASE
      `).all();
    },
  };
}

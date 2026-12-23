import { createHash, randomBytes } from 'node:crypto';
import { isAdmin } from './adminService.js';

export const SESSION_MS = 24 * 60 * 60 * 1000;
export const LOGIN_MS = 10 * 60 * 1000;
const token = () => randomBytes(32).toString('base64url');
const hash = value => createHash('sha256').update(value).digest('base64url');

// Sessions en mémoire du serveur. Les droits sont relus dans SQLite à chaque requête.
export function createSessionService(db, now = Date.now) {
  const logins = new Map();
  const sessions = new Map();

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
      clean(sessions);
      const value = token();
      sessions.set(hash(value), { profile, expiresAt: now() + SESSION_MS });
      return value;
    },
    user(value) {
      if (!value) return null;
      const key = hash(value);
      const session = sessions.get(key);
      if (!session) return null;
      if (session.expiresAt <= now()) {
        sessions.delete(key);
        return null;
      }
      const { profile } = session;
      return { ...profile, isAdmin: isAdmin(db, profile.id) };
    },
    close(value) {
      if (value) sessions.delete(hash(value));
    },
    revoke(discordId) {
      clean(sessions);
      let count = 0;
      for (const [key, session] of sessions) {
        if (session.profile.id === discordId) {
          sessions.delete(key);
          count++;
        }
      }
      return count;
    },
  };
}

import { randomBytes, createHash } from 'node:crypto';
import { isValidDiscordId } from './adminService.js';

export const LINK_MS = 90_000;
const digest = value => createHash('sha256').update(value).digest('base64url');

// Seul le gestionnaire d'interactions Discord a accès à issue().
// Aucune route HTTP ne permet de soumettre un identifiant utilisateur.
export function createBotLogins(now = Date.now) {
  const pending = new Map();

  function revoke(id) {
    for (const [key, record] of pending) {
      if (record.profile.id === id || record.expiresAt <= now()) pending.delete(key);
    }
  }

  function lookup(ticket, consume) {
    if (typeof ticket !== 'string' || !/^[a-zA-Z0-9_-]{43}$/.test(ticket)) return null;
    const key = digest(ticket);
    const record = pending.get(key);
    if (!record) return null;
    if (consume || record.expiresAt <= now()) pending.delete(key);
    return record.expiresAt > now() ? record.profile : null;
  }

  return {
    issue(user) {
      if (!user || user.bot || !isValidDiscordId(user.id) || !user.username) throw new Error('Compte Discord invalide');
      revoke(user.id);
      const ticket = randomBytes(32).toString('base64url');
      const profile = {
        id: user.id, username: user.username, name: user.globalName || user.username,
        avatarUrl: typeof user.avatar === 'string' && /^(a_)?[a-f0-9]{32}$/i.test(user.avatar)
          ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64` : null,
      };
      pending.set(digest(ticket), { profile, expiresAt: now() + LINK_MS });
      return ticket;
    },
    preview: ticket => lookup(ticket, false),
    consume: ticket => lookup(ticket, true),
    revoke,
  };
}

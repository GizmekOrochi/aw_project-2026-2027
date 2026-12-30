import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { isValidDiscordId } from './adminService.js';

// Seul l’identifiant public sert à construire la demande d’autorisation.
export function applicationId(env = process.env, botFile = new URL('../../../bot/.env', import.meta.url)) {
  const configured = env.APP_ID || env.DISCORD_CLIENT_ID;
  if (configured) return configured.trim();
  try {
    return parseEnv(readFileSync(botFile, 'utf8')).APP_ID?.trim();
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

export function createDiscordClient({ clientId, clientSecret, redirectUri, request = fetch }) {
  if (!isValidDiscordId(clientId)) return null;
  return {
    clientId, redirectUri,
    authorizeUrl(state, challenge) {
      const url = new URL('https://discord.com/oauth2/authorize');
      url.search = new URLSearchParams({
        client_id: clientId, redirect_uri: redirectUri, response_type: 'code',
        scope: 'identify', state, code_challenge_method: 'S256', code_challenge: challenge,
      });
      return url.href;
    },

    async identify(code, verifier) {
      const body = new URLSearchParams({
        client_id: clientId, grant_type: 'authorization_code', code,
        redirect_uri: redirectUri, code_verifier: verifier,
      });
      if (clientSecret) body.set('client_secret', clientSecret);
      const response = await request('https://discord.com/api/oauth2/token', {
        method: 'POST', body, signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error('Échange du code Discord impossible');
      const { access_token } = await response.json();
      if (!access_token) throw new Error('Jeton Discord absent');

      const profile = await request('https://discord.com/api/v10/users/@me', {
        headers: { Authorization: `Bearer ${access_token}` },
        signal: AbortSignal.timeout(10000),
      });
      if (!profile.ok) throw new Error('Profil Discord indisponible');
      const { id, username, global_name, avatar, bot } = await profile.json();
      if (bot || !isValidDiscordId(id) || typeof username !== 'string' || !username) {
        throw new Error('Profil Discord invalide');
      }
      const avatarUrl = typeof avatar === 'string' && /^(a_)?[a-f0-9]{32}$/i.test(avatar)
        ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.png?size=64` : null;
      return { id, username, name: global_name || username, avatarUrl };
    },
  };
}

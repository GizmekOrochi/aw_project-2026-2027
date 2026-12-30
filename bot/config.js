import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

// Lecture isolée. Aucun secret du bot n'est ajouté au processus du client React.
export function botEnvironment(env = process.env) {
  let file = {};
  try {
    file = parseEnv(readFileSync(new URL('./.env', import.meta.url), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  return {
    APP_ID: env.BOT_APP_ID || file.APP_ID || env.APP_ID,
    GUILD_ID: env.GUILD_ID || file.GUILD_ID,
    API_URL: env.API_URL || file.API_URL,
    DISCORD_TOKEN: (env.DISCORD_TOKEN || file.DISCORD_TOKEN || '').trim(),
    BOT_API_SECRET: (env.BOT_API_SECRET || file.BOT_API_SECRET || '').trim(),
  };
}

export function botConfig(env = botEnvironment()) {
  const appId = env.APP_ID?.trim();
  const guildId = env.GUILD_ID?.trim();
  const token = env.DISCORD_TOKEN?.trim();
  if (!token) throw new Error('DISCORD_TOKEN manquant.');
  if (!/^\d{17,20}$/.test(appId) || !/^\d{17,20}$/.test(guildId)) {
    throw new Error('APP_ID ou GUILD_ID invalide.');
  }
  const url = URL.parse(env.API_URL || 'http://localhost:3001/api');
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('API_URL invalide.');
  }
  return { appId, guildId, token, apiUrl: url.href.replace(/\/+$/, ''), apiSecret: env.BOT_API_SECRET };
}

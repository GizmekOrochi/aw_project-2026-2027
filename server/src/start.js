import '../../config/env.mjs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import express from 'express';
import { createApp } from './app.js';
import { openDatabase, initializeDatabase } from './db/database.js';
import { applicationId, createDiscordClient } from './services/discordService.js';
import { resolveRedirect, siteOrigin } from './services/redirectService.js';
import { createBotLogins } from './services/botLoginService.js';
import { botEnvironment } from '../../bot/config.js';

async function listen(server, port, host) {
  server.listen(port, host);
  await once(server, 'listening');
  return server;
}

// Les retours enregistrés sur 5173 vont à Express avant le rendu de la page.
// L’API sur le port 3001 reste accessible au bot et aux scripts existants.
async function devServer(app, callbackApp) {
  const front = express();
  front.use(callbackApp);
  front.use((req, res, next) => req.path.startsWith('/api/') ? app(req, res) : next());
  const server = createServer(front);
  const { createServer: createVite } = await import('vite');
  const vite = await createVite({
    root: fileURLToPath(new URL('../../client/', import.meta.url)),
    server: { middlewareMode: true, hmr: { server }, port: 5173 },
  });
  front.use(vite.middlewares);
  return { server, vite };
}

export async function start({ dev = false, withBot = false, appId = applicationId() } = {}) {
  const apiPort = Number(process.env.PORT || 3001);
  if (!Number.isInteger(apiPort) || apiPort < 1 || apiPort > 65535 || (dev && apiPort === 5173)) {
    throw new Error('Port de l’API invalide ou déjà réservé à Vite.');
  }
  const base = siteOrigin(process.env.APP_URL || `http://localhost:${dev ? 5173 : apiPort}`);
  const local = base.startsWith('http:');
  const bot = botEnvironment();
  const oauth = await resolveRedirect({
    origin: base, clientId: appId, apiPort,
    explicit: process.env.DISCORD_REDIRECT_URI,
    botToken: local && process.env.DISCORD_DISCOVERY !== 'false' ? bot.DISCORD_TOKEN : undefined,
  });
  const { origin, uri } = oauth;
  const discord = createDiscordClient({
    clientId: appId, clientSecret: process.env.DISCORD_CLIENT_SECRET, redirectUri: uri,
  });
  const db = openDatabase();
  initializeDatabase(db);
  const botLogin = withBot ? {
    clientId: appId, origin, guildId: bot.GUILD_ID, tickets: createBotLogins(), ready: () => false,
    apiSecret: process.env.BOT_API_SECRET || randomBytes(32).toString('base64url'),
  } : undefined;
  const { app, callbackApp } = createApp({ db, discord, origin, oauth, botLogin });
  const ports = [];
  let vite, client;

  async function stop() {
    client?.destroy();
    await vite?.close();
    await Promise.all(ports.map(server => new Promise(resolve => server.close(resolve))));
    db.close();
  }

  try {
    const host = local ? '127.0.0.1' : undefined;
    ports.push(await listen(createServer(app), apiPort, host));
    if (dev) {
      const front = await devServer(app, callbackApp);
      vite = front.vite;
      ports.push(await listen(front.server, 5173, '127.0.0.1'));
    }
    const returnPort = Number(new URL(uri).port);
    if (local && returnPort !== apiPort && !(dev && returnPort === 5173) && oauth.status !== 'missing') {
      try {
        ports.push(await listen(createServer(callbackApp), returnPort, '127.0.0.1'));
      } catch (error) {
        if (error.code !== 'EADDRINUSE') throw error;
        oauth.status = 'busy';
        if (!withBot) console.warn(`OAuth2 indisponible • EADDRINUSE ${returnPort}`);
      }
    }
    console.log(`Site : ${origin} • API : ${apiPort}`);
    console.log(app.locals.dataStore === 'sqlite' ? 'SQLite • server/data/app.sqlite' : 'Google Sheets');
    if (!discord) console.warn('OAuth2 indisponible • APP_ID absent ou invalide.');
    else if (oauth.status === 'missing') {
      if (!withBot) console.warn('OAuth2 indisponible • aucune adresse de retour compatible.');
    }
    else if (oauth.status !== 'busy') {
      console.log(`OAuth2 • ${uri}`);
    }
    if (oauth.status === 'unavailable' || oauth.status === 'mismatch') {
      console.warn('Adresses de retour Discord indisponibles.');
    }
    if (withBot) {
      try {
        const { startBot } = await import('../../bot/start.js');
        client = await startBot(botLogin);
      } catch (error) {
        console.warn(error.code === 'ERR_MODULE_NOT_FOUND' ? 'Dépendances du bot manquantes.' : error.message);
        console.warn('Bot Discord inactif.');
      }
    }
  } catch (error) {
    await stop();
    throw error;
  }
  return { stop, origin, oauth };
}

export async function run(options) {
  const { stop } = await start(options);
  let closing = false;
  function shutdown() {
    if (closing) return;
    closing = true;
    stop().catch(() => { process.exitCode = 1; });
  }
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

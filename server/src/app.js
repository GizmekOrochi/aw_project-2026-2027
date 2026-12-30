import express from 'express';
import { fileURLToPath } from 'node:url';
import spreadsheetRoutes from './routes/spreadsheet.js';
import adminRoutes from './routes/admin.js';
import botRoutes from './routes/bot.js';
import publicRoutes from './routes/public.js';
import { authRoutes } from './routes/auth.js';
import { defaultRedirect } from './services/redirectService.js';
import { attachUser } from './middleware/auth.js';
import { createSessionService } from './services/sessionService.js';
import { createChallengeService } from './services/challengeService.js';
import { createResolutionService } from './services/resolutionService.js';
import { selectStorage } from './repositories/storage.js';

const clientDir = fileURLToPath(new URL('../../client/dist/', import.meta.url));

export function createApp({
  db, discord, origin, repository, botLogin,
  botApiSecret = botLogin?.apiSecret || process.env.BOT_API_SECRET,
  oauth = { uri: discord?.redirectUri || defaultRedirect(origin), status: 'unchecked' },
}) {
  const app = express();
  app.disable('x-powered-by');
  const storage = repository ? { repository, name: 'sheets' } : selectStorage(db, origin.startsWith('http:'));
  repository = storage.repository;
  const challenges = createChallengeService(repository);
  const resolutions = createResolutionService(repository);
  const sessions = createSessionService(db);
  Object.assign(app.locals, { db, challenges, resolutions, sessions, botLogin, botApiSecret, dataStore: storage.name });
  const { router, callback } = authRoutes({ sessions, discord, origin, oauth, botLogin });

  // Le même gestionnaire traite le retour local et celui du site déployé.
  const callbackApp = express();
  callbackApp.disable('x-powered-by');
  const returnPath = new URL(oauth.uri).pathname;
  callbackApp.use((req, res, next) => {
    // Une URI enregistrée peut être la racine du site. Laisser passer les visites ordinaires.
    if (req.method === 'GET' && req.path === returnPath &&
        (req.query.code !== undefined || req.query.error !== undefined)) {
      return callback(req, res).catch(next);
    }
    next();
  });
  app.use(callbackApp);

  app.use('/api', (req, res, next) => {
    const from = req.get('Origin');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && from && from !== origin) {
      return res.status(403).json({ error: 'Requête refusée.' });
    }
    next();
  }, express.json(), attachUser);
  app.get('/api/health', (_req, res) => {
    db.prepare('SELECT 1 FROM admins LIMIT 1').get();
    res.json({ ok: true, database: 'sqlite', dataStore: storage.name, discordConfigured: !!discord && !['missing', 'busy'].includes(oauth.status) });
  });
  app.use('/api/auth', router);
  app.use('/api', adminRoutes);
  app.use('/api', spreadsheetRoutes);
  app.use('/api', publicRoutes);
  app.use('/api', botRoutes);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Route introuvable' }));

  app.use(express.static(clientDir));
  app.get(['/', '/connexion', '/defi', '/mes-reponses', '/profil', '/participants/:discordId', '/classement', '/admin', '/kicker'], (_req, res) => {
    res.sendFile('index.html', { root: clientDir });
  });
  app.use((err, _req, res, _next) => {
    if (err.code === 'SHEETS_CONFIG') {
      return res.status(503).json({ error: 'Données momentanément indisponibles.' });
    }
    const status = err.status || 503;
    if (status >= 500) console.error('Erreur serveur', err.message);
    res.status(status).json({ error: status < 500 ? 'Requête invalide.' : 'Données momentanément indisponibles.' });
  });

  return { app, callbackApp };
}

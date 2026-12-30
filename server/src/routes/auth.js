import express from 'express';
import { readToken } from '../middleware/auth.js';
import { LOGIN_MS, SESSION_MS } from '../services/sessionService.js';
import { defaultRedirect } from '../services/redirectService.js';

export function callbackUrl(origin) {
  return new URL(defaultRedirect(origin));
}

export function authRoutes({ sessions, discord, origin, oauth, botLogin }) {
  const router = express.Router();
  const cookies = { httpOnly: true, secure: origin.startsWith('https:'), sameSite: 'lax', path: '/' };
  const path = new URL(oauth.uri).pathname;
  const proofCookie = { ...cookies, path };
  const enabled = () => !!discord && !['missing', 'busy'].includes(oauth.status);
  const local = origin.startsWith('http:');

  function signIn(req, res, profile) {
    sessions.close(readToken(req, 'aw_session'));
    botLogin?.tickets.revoke(profile.id);
    res.cookie('aw_session', sessions.open(profile), { ...cookies, maxAge: SESSION_MS });
  }

  router.get('/me', (req, res) => {
    const directLogin = enabled() && !botLogin?.ready() &&
      (!local || ['manual', 'detected'].includes(oauth.status));
    res.json({
      user: req.user, discordConfigured: enabled(), ...(directLogin && { directLogin }),
      ...(req.app.locals.dataStore === 'sqlite' && { localData: true }),
    });
  });

  router.get('/options', (_req, res) => {
    const ready = !!botLogin?.ready();
    res.json({
      oauth: enabled(), bot: ready,
      guild: ready ? botLogin.guildId : null,
      // En développement, afficher seulement les valeurs publiques nécessaires au réglage.
      local: local ? { uri: oauth.uri, status: oauth.status, clientId: discord?.clientId } : null,
    });
  });

  router.get('/discord', (req, res) => {
    if (!discord) return res.redirect('/?auth=config');
    if (!enabled()) return res.redirect('/connexion');
    const date = typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
      ? req.query.date : null;
    // L'adresse de retour peut être enregistrée sur 127.0.0.1 au lieu de localhost.
    // Poser le cookie sur le bon hôte avant le départ vers Discord.
    if (local && ['localhost', '127.0.0.1'].includes(req.hostname) && req.hostname !== new URL(origin).hostname) {
      return res.redirect(origin + '/api/auth/discord' + (date ? '?date=' + date : ''));
    }
    const { state, verifier, challenge } = sessions.begin(date);
    res.cookie('aw_login', verifier, { ...proofCookie, maxAge: LOGIN_MS });
    res.redirect(discord.authorizeUrl(state, challenge));
  });

  async function callback(req, res) {
    res.set({ 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' });
    const { code, state, error, iss } = req.query;
    const verifier = readToken(req, 'aw_login');
    const login = sessions.consume(state, verifier);
    res.clearCookie('aw_login', proofCookie);
    if (!enabled() || !login || (iss !== undefined && iss !== 'https://discord.com')) {
      return res.redirect(origin + '/?auth=expired');
    }
    if (error || typeof code !== 'string' || !code) return res.redirect(origin + '/?auth=cancelled');

    let profile;
    try {
      profile = await discord.identify(code, verifier);
    } catch {
      return res.redirect(origin + '/?auth=discord');
    }
    signIn(req, res, profile);
    return res.redirect(origin + (login.date ? '/defi?date=' + login.date : '/'));
  }

  // Accepter uniquement un ticket émis par l’interaction Discord dans ce processus.
  // La prévisualisation ne connecte personne. L’utilisateur confirme le compte affiché.
  function redeem(req, res, confirm) {
    if (!botLogin || req.get('Origin') !== origin || !req.is('application/json')) {
      return res.status(403).json({ error: 'Connexion momentanément indisponible.' });
    }
    const ticket = req.body?.ticket;
    const profile = confirm ? botLogin.tickets.consume(ticket) : botLogin.tickets.preview(ticket);
    if (!profile) return res.status(410).json({ error: 'Lien expiré ou déjà utilisé.' });
    if (req.user && req.user.id !== profile.id) {
      return res.status(409).json({ error: 'Un autre compte est déjà connecté.' });
    }
    if (!confirm) return res.json({ name: profile.name, username: profile.username, id: profile.id });
    signIn(req, res, profile);
    return res.status(204).end();
  }
  router.post('/bot/preview', (req, res) => redeem(req, res, false));
  router.post('/bot/confirm', (req, res) => redeem(req, res, true));

  router.post('/logout', (req, res) => {
    sessions.close(readToken(req, 'aw_session'));
    if (req.user) botLogin?.tickets.revoke(req.user.id);
    res.clearCookie('aw_session', cookies);
    res.clearCookie('aw_login', proofCookie);
    res.status(204).end();
  });

  return { router, callback };
}

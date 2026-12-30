import express from 'express';
import { requireUser, requireAdmin } from '../middleware/auth.js';
import { isValidDiscordId } from '../services/adminService.js';

const router = express.Router();

const asyncRoute = (method, path, ...handlers) => {
  const handler = handlers.pop();
  router[method](path, ...handlers, (req, res, next) => {
    Promise.resolve().then(() => handler(req, res, next)).catch(next);
  });
};

const isNonEmptyString = (...values) =>
  values.every((val) => typeof val === 'string' && val.trim().length > 0);

const isValidDate = (dateStr) => {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const timestamp = Date.parse(dateStr);
  return !Number.isNaN(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === dateStr;
};

const sendBadRequest = (res) => res.status(400).json({ error: 'Paramètres invalides' });
const sendNotFound = (res) => res.status(404).json({ error: 'Introuvable' });
const parseSuccess = value => {
  if (typeof value === 'boolean') return value;
  if (value === 1 || (typeof value === 'string' && ['true', '1', 'oui', 'réussi', 'reussi'].includes(value.trim().toLowerCase()))) return true;
  if (value === 0 || (typeof value === 'string' && ['false', '0', 'non', 'échoué', 'echoue'].includes(value.trim().toLowerCase()))) return false;
  return null;
};

asyncRoute('post', '/addDefi', requireAdmin, async (req, res) => {
  const { name, content, date } = req.body || {};
  
  if (!isNonEmptyString(name, content) || name.length > 150 || content.length > 20000 || !isValidDate(date)) {
    return sendBadRequest(res);
  }

  const defiId = await req.app.locals.challenges.addDefi(name, content, date);
  res.json({ DefiID: defiId });
});

asyncRoute('get', '/getDefis', async (req, res) => {
  const defis = await req.app.locals.challenges.getDefis();
  res.json(defis);
});

asyncRoute('get', '/getDefi/:date', async (req, res) => {
  if (!isValidDate(req.params.date)) {
    return sendBadRequest(res);
  }

  const defi = await req.app.locals.challenges.getByDate(req.params.date);

  return defi ? res.json({ DefiID: defi.DefiID }) : sendNotFound(res);
});

const defiFieldRoutes = [
  ['getName', 'Nom'],
  ['getContent', 'Contenu'],
  ['getDefiDate', 'date'],
];

for (const [path, key] of defiFieldRoutes) {
  asyncRoute('get', `/${path}/:id`, async (req, res) => {
    const defi = await req.app.locals.challenges.getById(req.params.id);

    return defi ? res.json({ [key]: defi[key] }) : sendNotFound(res);
  });
}

const canAccess = (req, userId) => req.user.isAdmin || req.user.id === userId;
const forbidden = res => res.status(403).json({ error: 'Cette réponse appartient à un autre participant.' });

asyncRoute('post', '/addSolution', requireUser, async (req, res) => {
  const body = req.body || {};
  const userId = body.UserID ?? body.userId ?? req.user.id;
  const defiId = body.IDDefi ?? body.DefiID ?? body.defiId;
  const content = body.Content ?? body.Contenu ?? body.content ?? '';
  const timeMinutes = body.TempsMinutes ?? body.timeMinutes;
  const success = parseSuccess(body.Reussi ?? body.success);

  if (!isValidDiscordId(userId) || !isNonEmptyString(defiId) || typeof content !== 'string' || content.length > 20000 ||
      !Number.isInteger(timeMinutes) || timeMinutes < 0 || timeMinutes > 10080 || success === null) {
    return sendBadRequest(res);
  }
  if (!canAccess(req, userId)) return forbidden(res);

  const date = new Date().toISOString();
  const id = await req.app.locals.resolutions.addSolution(userId, defiId, content, timeMinutes, success, date);
  return id ? res.json({ IDSolution: id, LastUpdatedate: date, TempsMinutes: timeMinutes, Reussi: success }) : sendNotFound(res);
});

asyncRoute('delete', '/removeSolution/:id', requireUser, async (req, res) => {
  const { resolutions } = req.app.locals;
  const solution = await resolutions.getById(req.params.id);
  if (!solution) return sendNotFound(res);
  if (!canAccess(req, solution.UserID)) return forbidden(res);
  const removed = await resolutions.removeSolution(req.params.id);
  return removed ? res.json({ removed }) : sendNotFound(res);
});

asyncRoute('get', '/getSolutions', requireUser, async (req, res) => {
  const { UserID, DefiID } = req.query;
  if (UserID !== undefined && !isValidDiscordId(UserID)) return sendBadRequest(res);
  if (UserID && !canAccess(req, UserID)) return forbidden(res);
  const userId = req.user.isAdmin ? UserID : req.user.id;
  res.json(await req.app.locals.resolutions.getSolutions({ UserID: userId, DefiID }));
});

asyncRoute('get', '/getSolutionId/:userId/:defiId', requireUser, async (req, res) => {
  const { userId, defiId } = req.params;
  if (!canAccess(req, userId)) return forbidden(res);
  const solution = await req.app.locals.resolutions.getByUserAndDefi(userId, defiId);
  return solution ? res.json({ IDSolution: solution.IDSolution }) : sendNotFound(res);
});

const solutionFieldRoutes = [
  ['getSolution', null],
  ['getSolutionUserID', 'UserID'],
  ['getSolutionDefiID', 'DefiID'],
  ['getSolutionContent', 'Contenu'],
  ['getSolutionDate', 'LastUpdatedate'],
];

for (const [path, key] of solutionFieldRoutes) {
  asyncRoute('get', `/${path}/:id`, requireUser, async (req, res) => {
    const solution = await req.app.locals.resolutions.getById(req.params.id);

    if (!solution) {
      return sendNotFound(res);
    }

    if (!canAccess(req, solution.UserID)) return forbidden(res);
    return res.json(key ? { [key]: solution[key] } : solution);
  });
}

asyncRoute('post', '/addDefaultResponse', requireAdmin, async (req, res) => {
  const body = req.body || {};
  const defiId = body.DefiID ?? body.IDDefi ?? body.defiId;
  const content = body.Content ?? body.Contenu ?? body.content;
  if (!isNonEmptyString(defiId, content)) return sendBadRequest(res);
  const success = await req.app.locals.challenges.addDefaultResponse(defiId, content);
  return success ? res.json({ success: true, DefiID: defiId }) : sendNotFound(res);
});

asyncRoute('get', '/getDefaultResponse/:id', requireAdmin, async (req, res) => {
  const content = await req.app.locals.challenges.getDefaultResponse(req.params.id);
  return content !== null ? res.json({ DefiID: req.params.id, ReponseDefault: content }) : sendNotFound(res);
});

asyncRoute('delete', '/removeDefaultResponse/:id', requireAdmin, async (req, res) => {
  const removed = await req.app.locals.challenges.removeDefaultResponse(req.params.id);
  return removed ? res.json({ removed: true }) : sendNotFound(res);
});

export default router;

import express from 'express';
import { requireBotApi } from '../middleware/botApi.js';
import { isValidDiscordId } from '../services/adminService.js';

const router = express.Router();
const validDate = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
};

router.post('/bot/resolutions', requireBotApi, async (req, res, next) => {
  try {
    const { discordId, date, timeMinutes, success, content = '' } = req.body || {};
    if (!isValidDiscordId(discordId) || !validDate(date) ||
        !Number.isInteger(timeMinutes) || timeMinutes < 0 || timeMinutes > 10080 ||
        typeof success !== 'boolean' || typeof content !== 'string' || content.length > 20000) {
      return res.status(400).json({ error: 'Paramètres de réponse invalides.' });
    }
    if (!req.app.locals.sessions.activeUser(discordId)) {
      return res.status(401).json({ error: 'Connecte-toi d’abord avec /tri-connexion.' });
    }
    const challenge = await req.app.locals.challenges.getByDate(date);
    if (!challenge) return res.status(404).json({ error: 'Aucun défi à cette date.' });
    const updatedAt = new Date().toISOString();
    const id = await req.app.locals.resolutions.addSolution(
      discordId, challenge.DefiID, content.trim(), timeMinutes, success, updatedAt,
    );
    return res.json({ IDSolution: id, LastUpdatedate: updatedAt });
  } catch (error) {
    next(error);
  }
});

export default router;

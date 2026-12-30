import express from 'express';
import { getLeaderboard, getParticipantProfile } from '../services/rankingService.js';
import { isValidDiscordId } from '../services/adminService.js';
import { today } from '../../../config/dates.mjs';

const router = express.Router();
const validDate = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
};

router.get('/leaderboard', async (req, res, next) => {
  try {
    const period = typeof req.query.period === 'string' ? req.query.period : 'total';
    const date = req.query.date === undefined ? today() : req.query.date;
    if (!validDate(date)) return res.status(400).json({ error: 'Date invalide.' });
    const rows = await getLeaderboard({
      resolutions: req.app.locals.resolutions,
      challenges: req.app.locals.challenges,
      participants: req.app.locals.sessions.participants(),
      period,
      date,
    });
    return res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.get('/participations', async (req, res, next) => {
  try {
    const rows = await getLeaderboard({
      resolutions: req.app.locals.resolutions,
      challenges: req.app.locals.challenges,
      participants: req.app.locals.sessions.participants(),
      period: 'total',
      date: today(),
    });
    return res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.get('/participants', (req, res) => res.json(req.app.locals.sessions.participants()));

router.get('/participants/:discordId', async (req, res, next) => {
  if (!isValidDiscordId(req.params.discordId)) return res.status(400).json({ error: 'ID Discord invalide.' });
  try {
    const result = await getParticipantProfile(req.params.discordId, {
      resolutions: req.app.locals.resolutions,
      challenges: req.app.locals.challenges,
      participants: req.app.locals.sessions,
    });
    return result ? res.json(result) : res.status(404).json({ error: 'Participant introuvable.' });
  } catch (error) {
    next(error);
  }
});

export default router;

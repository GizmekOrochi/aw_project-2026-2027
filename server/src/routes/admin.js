import express from 'express';
import { isAdmin, addAdmin, removeAdmin, getAdmins, isValidDiscordId } from '../services/adminService.js';
import { requireAdmin, requireUser } from '../middleware/auth.js';

const router = express.Router();

router.delete('/sessions/:discordId', requireAdmin, (req, res) => {
  const { discordId } = req.params;
  if (!isValidDiscordId(discordId)) return res.status(400).json({ error: 'ID Discord invalide' });
  req.app.locals.botLogin?.tickets.revoke(discordId);
  res.json({ revoked: req.app.locals.sessions.revoke(discordId) });
});

router.get('/isAdmin/:discordId', (req, res) => {
  const { discordId } = req.params;
  if (!isValidDiscordId(discordId)) {
    return res.status(400).json({ error: 'ID Discord invalide' });
  }
  res.json({ isAdmin: isAdmin(req.app.locals.db, discordId) });
});

router.post('/addAdmin', requireAdmin, (req, res) => {
  const { discordId } = req.body || {};
  if (!isValidDiscordId(discordId)) {
    return res.status(400).json({ error: 'ID Discord invalide' });
  }
  const added = addAdmin(req.app.locals.db, discordId);
  return res.status(added ? 201 : 200).json({ discordId, added, isAdmin: true });
});

router.delete('/removeAdmin/:discordId', requireAdmin, (req, res) => {
  const { discordId } = req.params;
  if (!isValidDiscordId(discordId)) return res.status(400).json({ error: 'ID Discord invalide' });
  const removed = removeAdmin(req.app.locals.db, discordId);
  return removed ? res.json({ discordId, removed: true, isAdmin: false }) : res.status(404).json({ error: 'Administrateur introuvable' });
});


// Raccourci de démonstration conservé pour le professeur : un compte connecté
// peut se donner le rôle admin à lui-même, sans pouvoir promouvoir quelqu’un d’autre.
router.post('/addAdmin2', requireUser, (req, res) => {
  const { discordId } = req.body || {};
  if (!isValidDiscordId(discordId)) return res.status(400).json({ error: 'ID Discord invalide' });
  if (discordId !== req.user.id) return res.status(403).json({ error: 'Tu peux uniquement activer le mode de démonstration sur ton compte.' });
  const added = addAdmin(req.app.locals.db, discordId);
  return res.status(added ? 201 : 200).json({ discordId, added, isAdmin: true });
});

router.get('/getAdmins', requireAdmin, (req, res) => res.json(getAdmins(req.app.locals.db)));

export default router;

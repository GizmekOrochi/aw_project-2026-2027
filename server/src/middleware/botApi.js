import { timingSafeEqual } from 'node:crypto';

export function requireBotApi(req, res, next) {
  const expected = req.app.locals.botApiSecret;
  if (!expected) return res.status(503).json({ error: 'Le bot n’est pas configuré.' });
  const supplied = req.get('x-bot-api-secret') || '';
  const actual = Buffer.from(supplied);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) {
    return res.status(401).json({ error: 'Accès bot non autorisé.' });
  }
  next();
}

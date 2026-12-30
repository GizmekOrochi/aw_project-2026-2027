// Les jetons aléatoires de 32 octets sont encodés en base64url.
export function readToken(req, name) {
  const item = (req.get('cookie') || '').split(';').map(s => s.trim()).find(s => s.startsWith(name + '='));
  const value = item?.slice(name.length + 1);
  return value && /^[a-zA-Z0-9_-]{43}$/.test(value) ? value : null;
}

export function attachUser(req, res, next) {
  res.set('Cache-Control', 'no-store');
  req.user = req.app.locals.sessions.user(readToken(req, 'aw_session'));
  next();
}

export function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Connexion Discord requise.' });
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Connexion Discord requise.' });
  if (!req.user.isAdmin) return res.status(403).json({ error: 'Accès réservé aux administrateurs.' });
  next();
}

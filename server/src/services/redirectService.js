import { isValidDiscordId } from './adminService.js';

const localHosts = new Set(['localhost', '127.0.0.1']);

export function siteOrigin(value) {
  const url = URL.parse(value);
  if (!url || url.username || url.password || url.pathname !== '/' || url.search || url.hash ||
      !(url.protocol === 'https:' || (url.protocol === 'http:' && localHosts.has(url.hostname)))) {
    throw new Error('APP_URL doit être une origine HTTPS ou une adresse locale HTTP sans chemin.');
  }
  return url.origin;
}

// Le retour ne peut être choisi que par la configuration du serveur ou par
// la liste de l'application Discord. Aucune URL fournie par le navigateur.
export function compatibleRedirect(value, origin) {
  if (typeof value !== 'string' || value.length > 512 || /[\s?#\\]/.test(value)) return false;
  const url = URL.parse(value);
  if (!url || url.username || url.password || !/^\/[A-Za-z0-9._~/-]*$/.test(url.pathname)) return false;
  if (url.pathname.includes('//') || (value !== url.href && value !== url.origin)) return false;

  const app = new URL(origin);
  if (app.protocol === 'https:') return url.origin === origin;
  return url.protocol === 'http:' && localHosts.has(url.hostname) && Number(url.port) >= 1024;
}

export function defaultRedirect(origin) {
  const url = new URL('/discord-call-back', origin);
  if (url.protocol === 'http:') url.port = '5174';
  return url.href;
}

function preferred(candidates, origin, apiPort) {
  const app = new URL(origin);
  const local = candidates.filter(uri => compatibleRedirect(uri, origin));
  const priority = uri => {
    const target = new URL(uri);
    const port = target.port;
    let score = target.hostname === app.hostname ? 0 : 10;
    if (uri === defaultRedirect(origin)) return 0;
    if (target.origin === origin) return 1;
    if (port === String(apiPort) || port === app.port) return score + 2;
    return score + 3;
  };
  return local.sort((a, b) => priority(a) - priority(b))[0];
}

export async function resolveRedirect({
  origin, clientId, explicit, apiPort, botToken, request = fetch,
}) {
  const fallback = defaultRedirect(origin);
  let uri = fallback;
  let status = 'unchecked';
  if (explicit?.trim()) {
    uri = explicit.trim();
    if (!compatibleRedirect(uri, origin)) {
      throw new Error('DISCORD_REDIRECT_URI invalide pour cette origine.');
    }
    status = 'manual';
  } else if (botToken && isValidDiscordId(clientId)) {
    // Une seule requête en lecture au démarrage, uniquement à l'API Discord.
    try {
      const result = await request('https://discord.com/api/v10/applications/@me', {
        headers: { Authorization: 'Bot ' + botToken },
        redirect: 'error', signal: AbortSignal.timeout(6000),
      });
      if (result.ok) {
        const application = await result.json();
        if (application.id !== clientId) status = 'mismatch';
        else if (Array.isArray(application.redirect_uris)) {
          const selected = preferred(application.redirect_uris, origin, apiPort);
          status = selected ? 'detected' : 'missing';
          if (selected) uri = selected;
        }
      } else status = 'unavailable';
    } catch { status = 'unavailable'; }
  }
  // Conserver exactement la chaîne autorisée, y compris un éventuel slash final.
  const target = new URL(uri);
  const site = new URL(origin);
  site.hostname = target.hostname;
  return { origin: site.origin, uri, path: target.pathname, status };
}

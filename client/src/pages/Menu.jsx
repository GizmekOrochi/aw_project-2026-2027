import React from 'react';
import { api } from '../services/api.js';

export function loginUrl(path) {
  const date = new URLSearchParams(location.search).get('date');
  return date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? path + '?date=' + date : path;
}

export function Login({ session }) {
  const href = loginUrl(session?.directLogin ? '/api/auth/discord' : '/connexion');
  return <a className="button primary discord" href={href}>Se connecter avec Discord</a>;
}

export default function Menu({ session, page, onError }) {
  const { user } = session;
  const links = [['/', 'Accueil'], ['/defi', 'Défi du jour'], ['/classement', 'Classement']];
  if (user) links.push(['/mes-reponses', 'Modifier']);
  if (user?.isAdmin) links.push(['/admin', 'Administration']);

  async function logout() {
    try {
      await api('auth/logout', { method: 'POST' });
      window.location.replace('/');
    } catch (error) {
      onError(error.message);
    }
  }

  return <>
    <header>
      <div className="wrap header-inner">
        <a href="/" className="brand">
          <svg width="35" height="35" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="10" fill="currentColor" />
            <path d="M12 12 6 18l6 6m12-12 6 6-6 6M20 9l-4 18" fill="none" stroke="white" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          CodeArena
        </a>
        <nav aria-label="Navigation principale">
          {links.map(([href, label]) => <a key={href} href={href} aria-current={page === href ? 'page' : undefined}>{label}</a>)}
        </nav>
        {user ? <div className="account">
          <a href="/profil" className="account" title="Mon profil Discord">
            {user.avatarUrl ? <img className="avatar" src={user.avatarUrl} alt=""/> :
              <span className="avatar" aria-hidden="true">{Array.from(user.name)[0]}</span>}
            <strong>{user.name}</strong>
          </a>
          <button className="icon" aria-label="Déconnexion" title="Déconnexion" onClick={logout}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 4H4v16h6M9 12h12m-5-5 5 5-5 5"/>
            </svg>
          </button>
        </div> : page !== '/connexion' && <Login session={session}/>}
      </div>
    </header>
  </>;
}

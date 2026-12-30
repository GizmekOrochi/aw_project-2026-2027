import React, { useEffect, useState } from 'react';
import Menu, { Login } from './pages/Menu.jsx';
import DiscordLogin from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Defi from './pages/Defi.jsx';
import Profile from './pages/Profile.jsx';
import ParticipantProfile from './pages/ParticipantProfile.jsx';
import Admin from './pages/Admin.jsx';
import MyResolutions from './pages/MyResolutions.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import { useApi } from './services/api.js';
import { today } from '../../config/dates.mjs';
import './style.css';

const query = new URLSearchParams(location.search);
const page = ({ '/kicker': '/admin' })[location.pathname] || location.pathname;
const participantMatch = page.match(/^\/participants\/(\d{17,20})$/);
// Le lien privé n’est envoyé qu’au serveur de CodeArena, par POST.
const ticket = page === '/connexion' && /^#[A-Za-z0-9_-]{43}$/.test(location.hash)
  ? location.hash.slice(1) : null;
if (ticket) window.history.replaceState(null, '', '/connexion');

const messages = {
  expired: 'La demande de connexion a expiré.',
  cancelled: 'Connexion annulée.',
  discord: 'La connexion à Discord a échoué.',
  config: 'Connexion momentanément indisponible.',
};

export default function App() {
  const { data: session, error } = useApi('auth/me');
  const [notice, setNotice] = useState(() => Object.hasOwn(messages, query.get('auth')) ? messages[query.get('auth')] : '');
  const needsDefis = ['/', '/defi', '/admin', '/mes-reponses'].includes(page);
  const defis = useApi(needsDefis ? 'getDefis' : null);

  useEffect(() => {
    if (query.has('auth')) window.history.replaceState(null, '', location.pathname);
    // Après une déconnexion, ne pas réafficher un brouillon depuis le cache de navigation.
    function restore(event) { if (event.persisted) location.reload(); }
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  if (error) return <main className="wrap"><p role="alert">{error}</p><a href="/">Réessayer</a></main>;
  if (!session) return <main className="wrap" role="status">Chargement…</main>;

  const date = query.get('date');
  const selected = date && defis.data?.some(d => d.date === date) ? date : today();
  function content() {
    if (page === '/connexion') return <DiscordLogin ticket={ticket} user={session.user}/>;
    if (page === '/classement') return <Leaderboard/>;
    if (participantMatch) return <ParticipantProfile id={participantMatch[1]}/>;
    if (page === '/admin' && !session.user?.isAdmin) return <p>Cette page est réservée aux administrateurs.</p>;
    if (['/mes-reponses', '/profil'].includes(page) && !session.user) return <Login session={session}/>;
    if (page === '/profil') return <Profile user={session.user}/>;
    if (defis.error) return <section className="panel placeholder">
      <h1>Défi du jour</h1>
      <p role="alert">{defis.error}</p>
      {session.user ? <a href="/profil">Voir mon profil Discord</a> : <Login session={session}/>}
      <a href={location.href}>Recharger les défis</a>
    </section>;
    if (needsDefis && !defis.data) return <p role="status">Chargement des défis…</p>;
    if (page === '/') return <Home defis={defis.data}/>;
    if (page === '/admin') return <Admin defis={defis.data} selected={selected} user={session.user}/>;
    if (page === '/mes-reponses') return <MyResolutions user={session.user} defis={defis.data}/>;
    if (page === '/defi') return <Defi session={session} defis={defis.data} date={selected}/>;
    return <a href="/">Revenir au défi du jour</a>;
  }

  return <>
    <Menu page={page} session={session} onError={setNotice}/>
    <main className="wrap">
      {notice && <p className="notice" role="alert">{notice}</p>}
      {content()}
    </main>
  </>;
}

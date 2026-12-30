import React, { useEffect, useRef, useState } from 'react';
import { api, useApi } from '../services/api.js';
import { loginUrl } from './Menu.jsx';

function ConfirmLogin({ ticket }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api('auth/bot/preview', { method: 'POST', body: { ticket }, signal: controller.signal })
      .then(setProfile)
      .catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [ticket]);

  async function confirm() {
    setBusy(true);
    try {
      await api('auth/bot/confirm', { method: 'POST', body: { ticket } });
      window.location.replace('/');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (error) return <><p role="alert">{error}</p><a href="/connexion">Revenir à la connexion</a></>;
  if (!profile) return <p role="status">Vérification du lien…</p>;
  return <>
    <p>Se connecter avec ce compte Discord ?</p>
    <div className="login-identity">
      <strong>{profile.name}</strong>
      <span>@{profile.username}</span>
      <small>Identifiant Discord · {profile.id}</small>
    </div>
    <div className="actions">
      <a href="/" className="button secondary">Annuler</a>
      <button className="primary discord" disabled={busy} onClick={confirm}>
        {busy ? 'Connexion…' : 'Confirmer la connexion'}
      </button>
    </div>
  </>;
}

function ServerLogin({ guild }) {
  const command = '/tri-connexion';
  const code = useRef(null);
  const [feedback, setFeedback] = useState('');
  useEffect(() => {
    if (!feedback) return;
    const timeout = setTimeout(() => setFeedback(''), 2000);
    return () => clearTimeout(timeout);
  }, [feedback]);

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(command);
      setFeedback('Copié');
    } catch {
      if (!code.current) return;
      window.getSelection()?.selectAllChildren(code.current);
      setFeedback('Copie impossible');
    }
  }

  return <div className="bot-login">
    <div className="login-command">
      <code ref={code}>{command}</code>
      <button type="button" onClick={copyCommand} aria-label="Copier la commande Discord">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="2"/>
          <path d="M15.5 5V4.5a2 2 0 0 0-2-2h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2H5"/>
        </svg>
        <span aria-live="polite">{feedback || 'Copier'}</span>
      </button>
    </div>
    <p>Le bot répond en privé avec un lien valable 90 secondes.</p>
    <a href={'https://discord.com/channels/' + guild} className="button primary discord"
       target="_blank" rel="noopener noreferrer">Ouvrir le serveur Discord <span aria-hidden="true">↗</span></a>
  </div>;
}

export function Options({ options }) {
  const { bot, guild, oauth } = options;
  if (!bot && !oauth) return <p role="status">Connexion momentanément indisponible.</p>;
  return <>
    {bot && <ServerLogin guild={guild}/>}
    {oauth && <a href={loginUrl('/api/auth/discord')} className={'button ' + (bot ? 'secondary' : 'primary discord')}>
      {bot ? 'Connexion directe avec Discord' : 'Continuer avec Discord'}
    </a>}
  </>;
}

export default function DiscordLogin({ ticket, user }) {
  const { data, error } = useApi(ticket || user ? null : 'auth/options');
  return <section className="panel login-page">
    <h1>Connexion Discord</h1>
    {ticket ? <ConfirmLogin ticket={ticket}/> :
      user ? <a href="/profil">Voir mon profil Discord</a> :
      error ? <p role="alert">{error}</p> :
      data ? <Options options={data}/> : <p role="status">Chargement…</p>}
  </section>;
}

import React, { useState } from 'react';
import { api } from '../services/api.js';

export default function Admin({ defis, selected, user }) {
  const [date, setDate] = useState(selected);
  const existing = defis.find(defi => defi.date === date);
  return <>
    <div className="heading"><h1>Administration</h1></div>
    <div className="columns admin">
      <section className="panel">
        <h2 className="bar section-title">{existing ? 'Modifier le défi' : 'Publier un défi'}</h2>
        <div className="body">
          <label>Date du défi<input type="date" value={date} required onChange={event => setDate(event.target.value)}/></label>
          <ChallengeForm key={date} date={date} existing={existing}/>
        </div>
      </section>
      <RevokeForm user={user}/>
    </div>
  </>;
}

function ChallengeForm({ date, existing }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await api('addDefi', { method: 'POST', body: {
        date, name: form.get('name').trim(), content: form.get('content').trim(),
      } });
      window.location.assign('/defi?date=' + encodeURIComponent(date));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return <form onSubmit={submit}>
    <label>Titre<input name="name" defaultValue={existing?.Nom} required maxLength={150}/></label>
    <label>Énoncé<textarea name="content" rows={8} defaultValue={existing?.Contenu} required maxLength={20000}/></label>
    {error && <p role="alert">{error}</p>}
    <button className="primary" disabled={busy || !date}>{existing ? 'Mettre à jour le défi' : 'Publier le défi'}</button>
  </form>;
}

function RevokeForm({ user }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const id = new FormData(event.currentTarget).get('id');
    if (!window.confirm('Fermer toutes les sessions du compte ' + id + ' ?')) return;
    setBusy(true);
    try {
      const { revoked } = await api('sessions/' + id, { method: 'DELETE' });
      if (id === user.id) window.location.replace('/');
      setMessage(revoked ? 'Sessions fermées.' : 'Aucune session à fermer.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel">
    <h2 className="bar section-title">Déconnecter un participant</h2>
    <form className="body" onSubmit={submit}>
      <label>Identifiant Discord<input name="id" inputMode="numeric" pattern="[0-9]{17,20}" required/></label>
      <button className="secondary" disabled={busy}>Fermer les sessions</button>
      {message && <p role="status">{message}</p>}
    </form>
  </section>;
}

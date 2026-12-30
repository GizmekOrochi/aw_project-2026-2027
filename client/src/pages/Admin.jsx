import React, { useState } from 'react';
import { api, useApi } from '../services/api.js';
import Resolution from './Resolution.jsx';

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
    <AdminResolutions defis={defis} user={user}/>
    <AdminRankings/>
  </>;
}

function AdminResolutions({ defis, user }) {
  const { data: participants, error } = useApi('participants');
  const [participantId, setParticipantId] = useState(user.id);
  const [defiId, setDefiId] = useState(defis[0]?.DefiID || '');
  const defi = defis.find(item => item.DefiID === defiId);
  return <section className="panel admin-resolutions">
    <h2 className="bar section-title">Corriger une résolution</h2>
    <div className="body">
      {error && <p role="alert">{error}</p>}
      <label>Participant
        <select value={participantId} onChange={event => setParticipantId(event.target.value)}>
          {(participants || []).map(person => <option key={person.id} value={person.id}>{person.name}</option>)}
        </select>
      </label>
      <label>Défi
        <select value={defiId} onChange={event => setDefiId(event.target.value)}>
          {defis.map(item => <option key={item.DefiID} value={item.DefiID}>{item.date} · {item.Nom}</option>)}
        </select>
      </label>
      {defi && <Resolution key={participantId + ':' + defiId} user={user} ownerId={participantId} defi={defi}/>}
      {!defi && <p>Aucun défi disponible.</p>}
    </div>
  </section>;
}

function AdminRankings() {
  const { data: weekly, error: weeklyError } = useApi('leaderboard?period=week');
  const { data: total, error: totalError } = useApi('leaderboard?period=total');
  return <div className="columns admin-rankings">
    {[["Classement hebdomadaire", weekly, weeklyError, 'week'], ["Classement général", total, totalError, 'total']].map(([title, rows, error, period]) =>
      <section className="panel" key={period}>
        <div className="bar"><h2 className="section-title">{title}</h2><a href={'/classement?period=' + period}>Ouvrir</a></div>
        {error && <p className="body" role="alert">{error}</p>}
        {!rows && !error && <p className="body" role="status">Chargement…</p>}
        {rows?.slice(0, 5).map((row, index) => <div className="list-item" key={row.id}>
          <span>{index + 1}. {row.name}</span><strong>{row.successes} · {row.totalMinutes} min</strong>
        </div>)}
      </section>)}
  </div>;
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

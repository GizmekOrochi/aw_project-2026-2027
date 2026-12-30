import React, { useState } from 'react';
import { api, formatTime, useApi } from '../services/api.js';

const asBoolean = value => value === true || value === 1 ||
  (typeof value === 'string' && ['true', '1', 'oui', 'réussi', 'reussi'].includes(value.trim().toLowerCase()));

export default function Resolution({ user, defi, ownerId = user.id }) {
  const query = new URLSearchParams({ UserID: ownerId, DefiID: defi.DefiID });
  const { data, error } = useApi('getSolutions?' + query);
  if (error) return <p className="body" role="alert">{error} <a href={location.href}>Recharger</a></p>;
  if (!data) return <p className="body" role="status">Chargement de la réponse…</p>;
  return <Editor key={ownerId + ':' + defi.DefiID} ownerId={ownerId} defiId={defi.DefiID} initial={data[0]}/>;
}

function Editor({ ownerId, defiId, initial }) {
  const [saved, setSaved] = useState(initial || null);
  const [text, setText] = useState(initial?.Contenu || '');
  const [timeMinutes, setTimeMinutes] = useState(initial ? String(initial.TempsMinutes ?? 0) : '');
  const [success, setSuccess] = useState(initial ? String(asBoolean(initial.Reussi)) : '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const changed = !saved || text !== (saved.Contenu || '') ||
    Number(timeMinutes) !== Number(saved.TempsMinutes) ||
    (success !== '' && (success === 'true') !== asBoolean(saved.Reussi));

  async function submit(event) {
    event.preventDefault();
    const remove = event.nativeEvent.submitter?.name === 'remove';
    if (remove && !window.confirm('Supprimer cette réponse ?')) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (remove) {
        await api('removeSolution/' + encodeURIComponent(saved.IDSolution), { method: 'DELETE' });
        setSaved(null);
        setText('');
        setTimeMinutes('');
        setSuccess('');
        setMessage('Réponse supprimée.');
      } else {
        const values = {
          UserID: ownerId,
          DefiID: defiId,
          content: text,
          TempsMinutes: Number(timeMinutes),
          Reussi: success === 'true',
        };
        const data = await api('addSolution', { method: 'POST', body: values });
        const result = { ...data, ...values, Contenu: text };
        setSaved(result);
        setMessage('Réponse enregistrée.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <form className="body" onSubmit={submit}>
    <label>Temps passé (minutes)
      <input type="number" min="0" max="10080" step="1" required value={timeMinutes}
        disabled={busy} onChange={event => { setTimeMinutes(event.target.value); setMessage(''); }}/>
    </label>
    <label>Résultat
      <select required value={success} disabled={busy} onChange={event => { setSuccess(event.target.value); setMessage(''); }}>
        <option value="">Choisir un résultat</option>
        <option value="true">Réussi</option>
        <option value="false">Non réussi</option>
      </select>
    </label>
    <label>Réponse ou note (facultatif)
      <textarea aria-label="Ma réponse" className="editor" value={text} placeholder="// Ma réponse"
        maxLength={20000} spellCheck="false" disabled={busy}
        onChange={event => { setText(event.target.value); setMessage(''); }}/>
    </label>
    <div className="feedback" aria-live="polite">
      {error ? <span role="alert">{error}</span> : message ||
        (saved && 'Dernier enregistrement le ' + formatTime(saved.LastUpdatedate))}
    </div>
    <div className="actions">
      {saved && <button className="delete" name="remove" disabled={busy}>Supprimer</button>}
      <button className="primary" name="save" disabled={busy || timeMinutes === '' || success === '' || !changed}>
        {busy ? 'En cours…' : saved ? 'Enregistrer les modifications' : 'Enregistrer ma réponse'}
      </button>
    </div>
  </form>;
}

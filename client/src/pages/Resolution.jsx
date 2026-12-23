import React, { useState } from 'react';
import { api, formatTime, useApi } from '../services/api.js';

export default function Resolution({ user, defi }) {
  const query = new URLSearchParams({ UserID: user.id, DefiID: defi.DefiID });
  const { data, error } = useApi('getSolutions?' + query);
  if (error) return <p className="body" role="alert">{error} <a href={location.href}>Recharger</a></p>;
  if (!data) return <p className="body" role="status">Chargement de la réponse…</p>;
  return <Editor defiId={defi.DefiID} initial={data[0]}/>;
}

function Editor({ defiId, initial }) {
  const [saved, setSaved] = useState(initial);
  const [text, setText] = useState(initial?.Contenu || '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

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
        setMessage('Réponse supprimée.');
      } else {
        const data = await api('addSolution', { method: 'POST', body: { DefiID: defiId, content: text } });
        setSaved({ ...data, Contenu: text });
        setMessage('Réponse enregistrée.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <form className="body" onSubmit={submit}>
    <textarea aria-label="Ma réponse" className="editor" value={text} placeholder="// Ma réponse"
      maxLength={20000} spellCheck="false" disabled={busy} onChange={event => { setText(event.target.value); setMessage(''); }}/>
    <div className="feedback" aria-live="polite">
      {error ? <span role="alert">{error}</span> : message ||
        (saved && 'Dernier enregistrement le ' + formatTime(saved.LastUpdatedate))}
    </div>
    <div className="actions">
      {saved && <button className="delete" name="remove" disabled={busy}>Supprimer</button>}
      <button className="primary" name="save" disabled={busy || !text.trim() || text === saved?.Contenu}>
        {busy ? 'En cours…' : saved ? 'Enregistrer les modifications' : 'Enregistrer ma réponse'}
      </button>
    </div>
  </form>;
}

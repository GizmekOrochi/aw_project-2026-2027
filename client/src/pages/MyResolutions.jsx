import React from 'react';
import { formatTime, useApi } from '../services/api.js';

const succeeded = value => value === true || value === 1 ||
  (typeof value === 'string' && ['true', '1', 'oui', 'réussi', 'reussi'].includes(value.trim().toLowerCase()));

export default function MyResolutions({ user, defis }) {
  const { data, error } = useApi('getSolutions?UserID=' + user.id);
  const byId = new Map(defis.map(defi => [defi.DefiID, defi]));
  return <>
    <div className="heading"><h1>Mes réponses</h1></div>
    {error && <p role="alert">{error}</p>}
    {!data && !error && <p role="status">Chargement…</p>}
    {data && <div className="panel">
      {!data.length && <div className="placeholder"><h2>Aucune réponse enregistrée</h2><a href="/defi">Voir le défi du jour</a></div>}
      {[...data].sort((a, b) => b.LastUpdatedate.localeCompare(a.LastUpdatedate)).map(item => {
        const defi = byId.get(item.DefiID);
        return <article className="list-item" key={item.IDSolution}>
          <div>
            <h2>{defi?.Nom || 'Défi indisponible'}</h2>
            <span>{succeeded(item.Reussi) ? 'Réussi' : 'Non réussi'} · {item.TempsMinutes ?? 0} min · modifiée le {formatTime(item.LastUpdatedate)}</span>
          </div>
          {defi && <a className="button secondary" href={'/defi?date=' + encodeURIComponent(defi.date)}>Modifier</a>}
        </article>;
      })}
    </div>}
  </>;
}

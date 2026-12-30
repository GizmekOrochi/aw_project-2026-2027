import React from 'react';
import { formatTime, useApi } from '../services/api.js';

export default function ParticipantProfile({ id }) {
  const { data, error } = useApi('participants/' + encodeURIComponent(id));
  if (error) return <section className="panel placeholder"><h1>Profil indisponible</h1><p role="alert">{error}</p></section>;
  if (!data) return <p role="status">Chargement du profil…</p>;
  const { participant, resolutions, lastUpdated } = data;
  return <>
    <div className="heading"><h1>Profil de {participant.name}</h1></div>
    <section className="panel profile-summary">
      {participant.avatarUrl && <img className="avatar identity" src={participant.avatarUrl} alt=""/>}
      <p>@{participant.username}</p>
      <p>Dernière mise à jour : {lastUpdated ? formatTime(lastUpdated) : 'aucune résolution'}</p>
    </section>
    <section className="panel profile-resolutions">
      <div className="bar"><strong>Résolution</strong><strong>Résultat · temps</strong></div>
      {!resolutions.length && <p className="body">Aucune résolution enregistrée.</p>}
      {resolutions.map(item => <article className="list-item" key={item.IDSolution}>
        <div>
          <h2>{item.DefiNom}</h2>
          <span>{item.date} · modifiée le {formatTime(item.LastUpdatedate)}</span>
        </div>
        <strong>{item.Reussi ? 'Réussi' : 'Non réussi'} · {item.TempsMinutes} min</strong>
      </article>)}
    </section>
  </>;
}

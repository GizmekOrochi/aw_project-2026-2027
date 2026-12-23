import React from 'react';
import { useApi } from '../services/api.js';

export default function Leaderboard() {
  const { data, error } = useApi('participations');
  return <>
    <div className="heading"><h1>Participations</h1></div>
    {error && <p role="alert">{error}</p>}
    {!data && !error && <p role="status">Chargement…</p>}
    {data && <section className="panel">
      <div className="bar"><strong>Participant</strong><strong>Défis avec une réponse</strong></div>
      {!data.length && <p className="body">Aucune participation enregistrée.</p>}
      {data.map(({ name, count }, index) => <div key={index} className="list-item">
        <span>{name}</span><strong>{count}</strong>
      </div>)}
    </section>}
  </>;
}

import React from 'react';
import { useApi } from '../services/api.js';

const periods = [
  ['day', 'Jour'],
  ['week', 'Semaine'],
  ['total', 'Total'],
];

export default function Leaderboard() {
  const query = new URLSearchParams(location.search);
  const period = periods.some(([key]) => key === query.get('period')) ? query.get('period') : 'total';
  const { data, error } = useApi('leaderboard?period=' + period);
  return <>
    <div className="heading">
      <h1>Classement</h1>
      <label className="period-select">Période
        <select value={period} aria-label="Période du classement"
          onChange={event => location.assign('/classement?period=' + event.target.value)}>
          {periods.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select>
      </label>
    </div>
    {error && <p role="alert">{error}</p>}
    {!data && !error && <p role="status">Chargement…</p>}
    {data && <section className="panel">
      <div className="bar"><strong>Participant</strong><strong>Réussites · temps</strong></div>
      {!data.length && <p className="body">Aucune résolution enregistrée pour cette période.</p>}
      {data.map((row, index) => <a key={row.id} className="list-item ranking-row" href={'/participants/' + encodeURIComponent(row.id)}>
        <span><strong>{index + 1}. {row.name}</strong></span>
        <strong>{row.successes} · {row.totalMinutes} min</strong>
      </a>)}
    </section>}
  </>;
}

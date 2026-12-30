import React from 'react';
import { formatDay } from '../services/api.js';
import { today } from '../../../config/dates.mjs';

export default function Home({ defis }) {
  const defi = defis.find(item => item.date === today());
  return <section className="panel home-panel">
    <div className="eyebrow">Défi de code quotidien</div>
    <h1>CodeArena</h1>
    <p>Résous le défi du jour, partage ton temps et suis le classement du groupe.</p>
    {defi ? <article className="home-challenge">
      <span>{formatDay(defi.date)}</span>
      <h2>{defi.Nom}</h2>
      <p>{defi.Contenu.length > 260 ? defi.Contenu.slice(0, 257) + '…' : defi.Contenu}</p>
      <a className="button primary" href="/defi">Voir le défi du jour</a>
    </article> : <div className="placeholder">
      <h2>Le défi du jour n’est pas encore publié</h2>
      <a className="button secondary" href="/classement">Voir le classement</a>
    </div>}
  </section>;
}

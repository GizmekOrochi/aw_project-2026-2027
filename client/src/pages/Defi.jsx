import React from 'react';
import { formatDay } from '../services/api.js';
import { today } from '../../../config/dates.mjs';
import Resolution from './Resolution.jsx';
import { Login } from './Menu.jsx';

export default function Defi({ session, defis, date }) {
  const current = today();
  const defi = defis.find(item => item.date === date);
  const dates = [...new Set([current, ...defis.map(item => item.date)])].sort().reverse();
  return <>
    <div className="heading">
      <div>
        <div className="eyebrow">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>
          </svg>
          <time dateTime={date}>{formatDay(date)}</time>
        </div>
        <h1>{date === current ? 'Défi du jour' : 'Défi du ' + date.split('-').reverse().join('/')}</h1>
      </div>
      {dates.length > 1 && <select aria-label="Choisir la date du défi" value={date}
        onChange={event => location.assign('/defi?date=' + encodeURIComponent(event.target.value))}>
        {dates.map(day => <option key={day} value={day}>{day === current ? 'Aujourd’hui' : formatDay(day)}</option>)}
      </select>}
    </div>

    {defi ? <div className="columns">
      <article className="panel brief">
        <div className="bar">
          <span className="section-title"><span className="symbol" aria-hidden="true">01</span>Énoncé</span>
          {session.user?.isAdmin && <a href={'/admin?date=' + encodeURIComponent(date)}>Modifier</a>}
        </div>
        <div className="body">
          <h2>{defi.Nom}</h2>
          <div className="prompt">{defi.Contenu}</div>
        </div>
      </article>
      <section className="panel answer">
        <div className="bar"><h2 className="section-title"><span className="symbol" aria-hidden="true">02</span>Ma réponse</h2></div>
        {session.user ? <Resolution user={session.user} defi={defi}/> :
          <div className="placeholder">
            <div className="brackets" aria-hidden="true">{'</>'}</div>
            <p>Connexion requise pour participer.</p>
            <Login session={session}/>
          </div>}
      </section>
    </div> :
      <section className="panel placeholder">
        <div className="brackets" aria-hidden="true">{'{ }'}</div>
        <h2>Aucun défi pour cette date</h2>
        {session.user?.isAdmin && <a href="/admin" className="button primary">Publier un défi</a>}
      </section>}
  </>;
}

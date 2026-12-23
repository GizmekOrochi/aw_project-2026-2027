import React from 'react';

export default function Profile({ user }) {
  return <section className="panel placeholder">
    {user.avatarUrl ? <img className="avatar identity" src={user.avatarUrl} alt=""/> :
      <span className="avatar identity" aria-hidden="true">{Array.from(user.name)[0]}</span>}
    <h1>{user.name}</h1>
    <p>@{user.username} · {user.isAdmin ? 'Administrateur' : 'Participant'}</p>
    <p>Identifiant Discord <code>{user.id}</code></p>
    <a className="button primary" href="/mes-reponses">Mes réponses</a>
  </section>;
}

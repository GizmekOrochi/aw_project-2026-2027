import React, { useState } from 'react';


export default function Profile({ user }) {
  const [isAdmin, setIsAdmin] = useState(user.isAdmin);

  async function handleAddAdmin() {
    try {
      const response = await fetch('/api/addAdmin2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ discordId: user.id })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur ${response.status} : ${error}`);
      }
      const result = await response.json();

        if (result.isAdmin) {
          setIsAdmin(true);
          window.location.reload();
          //alert("Tu es maintenant administrateur !");
        }

      } catch (error) {
        console.error(error);
        //alert("Impossible de devenir administrateur.");
      }
  }

  async function handleRemoveAdmin() {
    try {
      const response = await fetch('/api/removeAdmin/'+user.id, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur ${response.status} : ${error}`);
      }
      const result = await response.json();

        if (!result.isAdmin) {
          setIsAdmin(false);
          window.location.reload();
          //alert("Tu es maintenant Participant !");
        }

      } catch (error) {
        console.error(error);
        //alert("Impossible de devenir Participant.");
      }
  }


  return <section className="panel placeholder">
    {user.avatarUrl ? <img className="avatar identity" src={user.avatarUrl} alt=""/> :
      <span className="avatar identity" aria-hidden="true">{Array.from(user.name)[0]}</span>}
    <h1>{user.name}</h1>
    <p>@{user.username} · {isAdmin ? 'Administrateur' : 'Participant'}</p>
    <p>Identifiant Discord <code>{user.id}</code></p>
    <a className="button primary" href="/mes-reponses">Mes réponses</a>
    {!isAdmin && (
      <div>
        <p>Ce bouton n'aurait pas de sens dans un site utilisable, seulement pour rendre plus facile les tests et la navigation sur le site, nous l'incluons</p>
        <button className="button primary" onClick={handleAddAdmin}> Passer Administrateur</button>
      </div>
    )}
    {isAdmin && (
      <div>
        <p>Ce bouton n'aurait pas de sens dans un site utilisable, seulement pour rendre plus facile les tests et la navigation sur le site, nous l'incluons</p>
        <button className="button primary" onClick={handleRemoveAdmin}> Passer Participant</button>
      </div>
    )}
  </section>;
}

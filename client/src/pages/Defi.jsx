import React from "react";

export default function Defi() {

    return (
        <div style={{ padding: "2rem", maxWidth: 700 }}>
            
            <header class="site-header">
                <nav class="nav-menu" aria-label="Navigation principale">
                    <a href="/">Menu | </a>
                    <a href="/classement">Classement | </a>
                    {//SI ADMIN
                    }
                    <a href="/kicker">Kicker  | </a>
                    <a href="/defi">Défi</a>
                </nav>
            </header>
            <h1>Defi</h1>

            <div>
                
                {//la desc du defi
                }
                <input  type = "text"/>
                {//input pour la date
                }
                <input  type = "text"/>
                <button>enregistrer</button>
            </div>

            <div>
                <p/>
                {//si connecté, lien fiche participant ET bouton deconnexion //sinon bouton connexion
                }
                <a> connexion </a>
            </div>

        </div>
    );
}
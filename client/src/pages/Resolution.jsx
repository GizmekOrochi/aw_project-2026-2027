import React from "react";

export default function Resolution() {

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
            <h1>Code :</h1>

            <div>
                
                {//recuperer le code deja validé et le mettre en valeur de base de notre input de texte
                }
                <input  type = "text"/>
                {//si on est un admin OU la personne authentifiee
                }
                <button>modifie</button>
                {//si on est un admin
                }
                <button>Valider</button>
                {//affichage code validé ou pas
                }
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
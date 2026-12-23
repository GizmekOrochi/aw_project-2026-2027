import React from "react";

export default function Menu() {

    //test 
    //const [name, setName] = useState("");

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
            <h1>Bienvenue sur notre super site </h1>

            {//SI ADMIN
            }
            <a href="#ajout" class="bouton-lien">Mettre un défi </a>

            <div>
                <h3>Défi du jour</h3>
                {//ACCES À LA BD - affichage description defi 
                }
                {//sauvegarder le texte dans notre BD
                }
                <input  type = "text"/>
                <button>Submit</button>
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
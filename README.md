# CodeArena — défi de code quotidien

Application du sujet 18 : le site React, l’API Express et le bot Discord partagent les mêmes défis et résolutions. Les membres se connectent avec Discord; aucun mot de passe local n’est créé.

## Fonctions

- Site public : accueil, défi du jour, classements par jour/semaine/total et fiches publiques des participants.
- Participant connecté : déclarer ou corriger sa résolution, son temps en minutes et son résultat.
- Administration : publier/modifier un défi, corriger la résolution de tout participant, consulter les classements hebdomadaire et général, révoquer les sessions d’un compte.
- Bot Discord : consulter le défi, déclarer/corriger une résolution et consulter le classement.
- Sessions : jetons aléatoires HTTP-only, empreinte SHA-256 et expiration de 24 heures stockées dans SQLite. Le site et les commandes de réponse refusent une session expirée ou révoquée.

## Prérequis et démarrage local

Utiliser Node.js 22 ou plus récent. La base SQLite locale utilise `node:sqlite`.

```bash
npm run setup
npm run install:db
npm run dev
```

`npm run setup` crée les fichiers `.env` et `bot/.env` depuis leurs modèles, puis installe les dépendances. L’application locale utilise SQLite tant que les trois paramètres Google Sheets ne sont pas renseignés.

Ouvrir le site à `http://localhost:5173`. Le serveur API écoute sur le port 3001.

Autres commandes :

```bash
npm run build       # construire le client React
npm start            # démarrer le serveur de production
npm run start:bot    # démarrer le serveur et le bot dans le même processus
npm test             # exécuter les tests automatisés du serveur
npm run admin -- 12345678901234567  # accorder le rôle admin à un ID Discord
npm run admin -- 12345678901234567 --remove
```

## Configuration Discord et Google Sheets

Renseigner les identifiants de l’application Discord et le secret OAuth dans `.env`. Le fichier `bot/.env` contient le jeton du bot, l’ID du serveur de test et l’ID de l’application. Définir les URI de retour OAuth dans le portail Discord; elles doivent correspondre à `APP_URL` et `DISCORD_REDIRECT_URI`.

Pour utiliser le tableur du groupe, renseigner dans `.env` les trois valeurs `GOOGLE_SPREADSHEET_ID`, `GOOGLE_CLIENT_EMAIL` et `GOOGLE_PRIVATE_KEY`. Le compte de service Google doit avoir accès au tableur.

Avec `npm run start:bot`, le secret d’API interne du bot est généré pour le processus. Si le bot et le serveur sont lancés séparément, définir la même valeur `BOT_API_SECRET` dans `.env` et `bot/.env`.

Les onglets attendus sont :

| Onglet | Colonnes |
| --- | --- |
| `Feuille 1` | `DefiID`, `Nom`, `Contenu`, `date`, `ReponseDefault` |
| `Feuille 2` | `IDSolution`, `UserID`, `DefiID`, `Contenu`, `TempsMinutes`, `Reussi`, `LastUpdatedate` |

L’application ajoute les colonnes de temps et de réussite lors de la migration de l’ancien onglet de réponses, si les colonnes ajoutées sont libres.

## Commandes Discord

Les commandes utilisent le trigramme `tri`, indiqué dans le README d’origine du groupe. Elles sont enregistrées sur le serveur de test configuré dans `GUILD_ID`.

| Commande | Paramètres | Action |
| --- | --- | --- |
| `/tri-connexion` | aucun | Renvoie un lien privé de liaison avec le site, valable 90 secondes. Disponible quand le bot est démarré avec le serveur via `npm run start:bot`. |
| `/tri-defi` | aucun | Affiche l’énoncé du jour. |
| `/tri-classement` | `periode`: `day`, `week` ou `total` | Affiche les dix premières places. |
| `/tri-resultat` | `temps` en minutes, `reussi` vrai/faux, `date` facultative au format `AAAA-MM-JJ`, `code` facultatif | Déclare ou corrige la résolution du participant connecté. Sans date, utilise le défi du jour. |

Le classement trie d’abord le nombre de réussites décroissant, puis le temps total déclaré croissant; le nom départage les égalités restantes.

## Administration et données

Le premier compte administrateur peut être créé avec `npm run admin -- ID_DISCORD`. Le profil comprend aussi un raccourci de changement de rôle prévu pour les démonstrations du professeur.

Les sessions et les profils Discord sont stockés dans `server/data/app.sqlite`. Les défis et résolutions sont stockés localement en SQLite en mode de développement, ou dans Google Sheets quand le compte de service et le tableur sont configurés.

## Organisation du code

- `client/src/pages/` : accueil, défi, classement, profils, réponses et administration.
- `server/src/routes/` : routes HTTP publiques, authentification, administration et commandes bot.
- `server/src/services/` : sessions, défis, résolutions et classement.
- `server/src/repositories/` : adaptateurs SQLite et Google Sheets.
- `bot/src/commands/` : commandes Discord.

Le barème appliqué est celui confirmé pour le groupe : nombre de réussites, puis temps total en départage. Le tableur réel, les identifiants du serveur Discord de test et les scénarios de soutenance doivent être vérifiés avec les éléments remis en cours.

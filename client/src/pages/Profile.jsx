// Page affichant le profil public d’un participant.

//import "./Profile.css";

import React from 'react';
import {useParams} from "react-router-dom";

function Profile() {

    const currentUserId = 1;

    const users = [
        {
            id: 1,
            username: "Tester",
            totalPoints: 24,
            resolutions: [
                { id: 1, challenge: "Défi du 08/12", date: "08/12/2026", status: "REUSSI" },
                { id: 2, challenge: "Défi du 07/12", date: "07/12/2026", status: "EN_COURS" },
                { id: 3, challenge: "Défi du 06/12", date: "06/12/2026", status: "NON_REUSSI" },
                { id: 4, challenge: "Défi du 05/12", date: "05/12/2026", status: "REUSSI" }
            ]
        },
        {
            id: 2,
            username: "Dev42",
            totalPoints: 17,
            resolutions: [
                { id: 1, challenge: "Défi du 08/12", date: "08/12/2026", status: "EN_COURS" },
                { id: 2, challenge: "Défi du 07/12", date: "07/12/2026", status: "NON_REUSSI" },
                { id: 3, challenge: "Défi du 06/12", date: "06/12/2026", status: "REUSSI" }
            ]
        },
        {
            id: 3,
            username: "CodeMaster",
            totalPoints: 42,
            resolutions: [
                { id: 1, challenge: "Défi du 08/12", date: "08/12/2026", status: "REUSSI" },
                { id: 2, challenge: "Défi du 07/12", date: "07/12/2026", status: "REUSSI" },
                { id: 3, challenge: "Défi du 06/12", date: "06/12/2026", status: "EN_COURS" }
            ]
        },
        {
            id: 4,
            username: "Pixel",
            totalPoints: 8,
            resolutions: [
                { id: 1, challenge: "Défi du 08/12", date: "08/12/2026", status: "NON_REUSSI" },
                { id: 2, challenge: "Défi du 07/12", date: "07/12/2026", status: "EN_COURS" }
            ]
        }
    ];

    const { id } = useParams();

    const userId = id ? Number(id) : currentUserId;

    const user = users.find(user => user.id === userId);

    if (!user) {
        return (
            <main className="profile-container">
                <h1>Utilisateur introuvable</h1>
            </main>
        );
    }

    function getStatus(status) {
        switch (status) {
            case "REUSSI":
                return {
                    label: "Réussi",
                    className: "profile-status-success"
                };

            case "EN_COURS":
                return {
                    label: "En cours de validation",
                    className: "profile-status-pending"
                };

            case "NON_REUSSI":
                return {
                    label: "Non réussi",
                    className: "profile-status-failed"
                };

            default:
                return {
                    label: "Inconnu",
                    className: ""
                };
        }
    }

    return (
        <main className="profile-container">

            <section className="profile-header">

                <div className="profile-avatar">
                    {user.username.charAt(0).toUpperCase()}
                </div>

                <div className="profile-info">
                    <h1>{user.username}</h1>
                    <p>{user.totalPoints} points</p>
                </div>

            </section>

            <section className="profile-history">

                <h2>Mes résolutions</h2>

                {user.resolutions.length === 0 ? (
                    <p>Aucune résolution pour le moment.</p>
                ) : (
                    <div className="profile-resolution-list">

                        {user.resolutions.map(resolution => {
                            const status = getStatus(resolution.status);

                            return (
                                <article
                                    className="profile-resolution"
                                    key={resolution.id}
                                >
                                    <div className="profile-resolution-info">
                                        <strong>{resolution.challenge}</strong>
                                        <span>{resolution.date}</span>
                                    </div>

                                    <span className={`profile-status ${status.className}`}>
                                        {status.label}
                                    </span>
                                </article>
                            );
                        })}

                    </div>
                )}

            </section>

        </main>
    );
}

export default Profile;

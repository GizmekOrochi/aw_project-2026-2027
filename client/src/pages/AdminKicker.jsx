// Page réservée aux fonctionnalités d’administration, page kick.
import React from 'react';

import { useState } from "react";
// import "./AdminKicker.css";

const initialUsers = [
    {
        id: 1,
        username: "Tester",
        status: "EN_COURS",
        totalPoints: 24,
        kicked: false
    },
    {
        id: 2,
        username: "Dev42",
        status: "PAS_REUSSI",
        totalPoints: 17,
        kicked: false
    },
    {
        id: 3,
        username: "CodeMaster",
        status: "EN_COURS",
        totalPoints: 42,
        kicked: false
    },
    {
        id: 4,
        username: "Pixel",
        status: "PAS_REUSSI",
        totalPoints: 8,
        kicked: false
    },
    {
        id: 5,
        username: "JavaFan",
        status: "EN_COURS",
        totalPoints: 31,
        kicked: false
    },
    {
        id: 6,
        username: "ReactFan",
        status: "PAS_REUSSI",
        totalPoints: 12,
        kicked: false
    }
];

function AdminKicker() {

    const [users, setUsers] = useState(initialUsers);

    const [search, setSearch] = useState("");

    const [filter, setFilter] = useState("TOUS");

    function handleKick(userId) {
        const confirmed = window.confirm(
            "Voulez-vous vraiment kicker cet utilisateur ?"
        );

        if (!confirmed) return;

        setUsers(currentUsers =>
            currentUsers.map(user =>
                user.id === userId
                    ? { ...user, kicked: true }
                    : user
            )
        );
    }

    function handleUserClick(user) {
        console.log("Profil de l'utilisateur :", user);
        // ALLER VERS PAGE PROFIL
    }

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.username
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesFilter =
            filter === "TOUS" || user.status === filter;

        return !user.kicked && matchesSearch && matchesFilter;
    });

    return (
        <div className="admin-kicker">

            <div className="kicker-heading">
                <h1>Gestion des utilisateurs</h1>
                <p>Rechercher, consulter et gérer les utilisateurs.</p>
            </div>

            <div className="kicker-search">
                <input
                    type="text"
                    placeholder="Rechercher un utilisateur..."
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                />
            </div>

            <div className="kicker-filters">

                <button
                    className={filter === "TOUS" ? "selected" : ""}
                    onClick={() => setFilter("TOUS")}
                >
                    Tous
                </button>

                <button
                    className={filter === "EN_COURS" ? "selected" : ""}
                    onClick={() => setFilter("EN_COURS")}
                >
                    En cours
                </button>

                <button
                    className={filter === "PAS_REUSSI" ? "selected" : ""}
                    onClick={() => setFilter("PAS_REUSSI")}
                >
                    Pas réussi
                </button>

            </div>

            <div className="kicker-user-list">

                {filteredUsers.length === 0 ? (
                    <p className="kicker-empty">
                        Aucun utilisateur trouvé.
                    </p>
                ) : (
                    filteredUsers.map(user => (
                        <div className="kicker-user-card" key={user.id}>

                            <button
                                className="kicker-user-info"
                                onClick={() => handleUserClick(user)}
                            >
                                <div className="kicker-avatar">
                                    {user.username.charAt(0).toUpperCase()}
                                </div>

                                <div className="kicker-user-details">
                                    <strong>{user.username}</strong>

                                    <span>
                                        {user.totalPoints} points
                                    </span>
                                </div>
                            </button>

                            <span
                                className={`kicker-status ${
                                    user.status === "EN_COURS"
                                        ? "status-progress"
                                        : "status-failed"
                                }`}
                            >
                                {user.status === "EN_COURS"
                                    ? "En cours"
                                    : "Pas réussi"}
                            </span>

                            <button
                                className="kicker-button"
                                onClick={() => handleKick(user.id)}
                            >
                                Kick
                            </button>

                        </div>
                    ))
                )}

            </div>

            <p className="kicker-count">
                {filteredUsers.length} utilisateur(s) affiché(s)
            </p>
        </div>
    );
}

export default AdminKicker;

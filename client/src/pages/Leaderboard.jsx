// Page affichant les classements des participants.

import React from 'react';
import { useState } from "react";
// import users from "../data/users";
// import "../styles/Leaderboard.css";

function Leaderboard() {

    const users = [
        { id: 1, username: "CodeMaster", dailyPoints: 1, weeklyPoints: 5, totalPoints: 24 },
        { id: 2, username: "LuckyGuy", dailyPoints: 1, weeklyPoints: 4, totalPoints: 19 },
        { id: 3, username: "Dev42", dailyPoints: 1, weeklyPoints: 5, totalPoints: 18 },
        { id: 4, username: "PythonFan", dailyPoints: 1, weeklyPoints: 3, totalPoints: 12 },
        { id: 5, username: "AlgoNinja", dailyPoints: 0, weeklyPoints: 2, totalPoints: 9 },
        { id: 6, username: "NewCoder", dailyPoints: 0, weeklyPoints: 1, totalPoints: 3 }
    ];

    const [period, setPeriod] = useState("total");

    const scoreProperty = {
        day: "dailyPoints",
        week: "weeklyPoints",
        total: "totalPoints"
    };

    const sortedUsers = [...users].sort(
        (a, b) => b[scoreProperty[period]] - a[scoreProperty[period]]
    );

    return (
        <main className="leaderboard-container">

            <div className="leaderboard-heading">
                <p className="eyebrow">CODE DU JOUR</p>
                <h1>Classement</h1>
                <p className="subtitle">
                    Qui sont les meilleurs développeurs ?
                </p>
            </div>

            {/* Choix du classement */}
            <div className="period-selector">
                <button
                    className={period === "day" ? "active" : ""}
                    onClick={() => setPeriod("day")}
                >
                    Jour
                </button>

                <button
                    className={period === "week" ? "active" : ""}
                    onClick={() => setPeriod("week")}
                >
                    Semaine
                </button>

                <button
                    className={period === "total" ? "active" : ""}
                    onClick={() => setPeriod("total")}
                >
                    Total
                </button>
            </div>

            <div className="ranking-list">

                {sortedUsers.map((user, index) => (
                    <div
                        className={`ranking-card rank-${index + 1}`}
                        key={user.id}
                        onClick={() => alert("Profil de " + user.username)}
                    >
                        <div className="rank-position">
                            {index + 1}
                        </div>

                        <div className="user-avatar">
                            {user.username.charAt(0).toUpperCase()} // à changer plus tard
                        </div>

                        <div className="user-info">
                            <span className="username">
                                {user.username}
                            </span>
                            <span className="user-label">
                                Développeur
                            </span>
                        </div>

                        <div className="user-score">
                            <strong>
                                {user[scoreProperty[period]]}
                            </strong>
                            <span>points</span>
                        </div>
                    </div>
                ))}

            </div>

        </main>
    );
}

export default Leaderboard;

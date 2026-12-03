import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import Leaderboard from './pages/Leaderboard.jsx';

createRoot(document.getElementById('root')).render(<Leaderboard />);

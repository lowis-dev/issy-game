// src/components/MainLibrary.jsx
import React, { useState } from 'react';
import './MainLibrary.css';
import SettingsModal from './SettingsModal';

const GAMES = [
    {
        id: 'creme-stack',
        title: 'Creme Stack',
        tagline: 'Smooth Tower',
        icon: '🥞', // Placeholder
    },
    {
        id: 'pigment-plunge',
        title: 'Pigment Plunge',
        tagline: 'Floaty Catcher',
        icon: '💧',
    },
    {
        id: 'swatch-glide',
        title: 'Swatch Glide',
        tagline: 'Liquid Snake',
        icon: '🖌️',
    },
    {
        id: 'shade-mixer',
        title: 'Shade Mixer',
        tagline: 'Color Morph',
        icon: '🎨',
    },
    {
        id: 'fruit-press',
        title: 'Fruit Press',
        tagline: 'Pulse Rhythm',
        icon: '🍓',
    },
    {
        id: 'fruit-ninja',
        title: 'Fruit Ninja',
        tagline: 'Slicing Mastery',
        icon: '🥷',
    },
];

const MainLibrary = ({ onSelectGame }) => {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [points, setPoints] = useState(1240); // Hardcoded start points

    return (
        <div className="library-container">
            {/* Header */}
            <header className="library-header">
                <button className="header-icon">☰</button>

                <div className="glow-points">
                    <span className="points-label">Glow Points</span>
                    <span className="points-value">{points}</span>
                </div>

                <button
                    className="header-icon"
                    onClick={() => setIsSettingsOpen(true)}
                >
                    ⚙️
                </button>
            </header>

            {/* Game List */}
            <div className="game-list">
                {GAMES.map((game) => (
                    <div
                        key={game.id}
                        className="game-card"
                        onClick={() => onSelectGame(game.id)}
                    >
                        <div className="game-visual">{game.icon}</div>
                        <div className="game-info">
                            <h3 className="game-title">{game.title}</h3>
                            <p className="game-tagline">{game.tagline}</p>
                        </div>
                        <div className="play-arrow">→</div>
                    </div>
                ))}
            </div>

            {/* Settings Modal */}
            <SettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
            />
        </div>
    );
};

export default MainLibrary;

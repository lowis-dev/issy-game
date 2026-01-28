// src/components/games/GameWrapper.jsx
import React from 'react';
import './GameWrapper.css';

const GameWrapper = ({ title, onBack, children }) => {
    return (
        <div className="game-screen">
            <header className="game-header">
                <button className="back-button" onClick={onBack}>←</button>
                <span className="game-screen-title">{title}</span>
                <div style={{ width: 40 }}></div> {/* Spacer for center alignment */}
            </header>
            <div className="game-canvas-area">
                {children}
            </div>
        </div>
    );
};

export default GameWrapper;

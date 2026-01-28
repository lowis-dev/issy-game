// src/components/WelcomeScreen.jsx
import React from 'react';
import './WelcomeScreen.css';

const WelcomeScreen = ({ onEnter }) => {
    return (
        <div className="welcome-container">
            <div className="welcome-card">
                <h1 className="welcome-title">Fluid Beauty</h1>
                <p className="welcome-subtitle">
                    Experience the new Creme Flush Stick through motion.
                </p>
                <button className="enter-button" onClick={onEnter}>
                    Enter
                </button>
            </div>
        </div>
    );
};

export default WelcomeScreen;

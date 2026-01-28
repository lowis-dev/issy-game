// src/components/games/ShadeMixer.jsx
import React, { useState, useEffect } from 'react';
import './ShadeMixer.css';

// Utilities
const rgbToString = (r, g, b) => `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;

const BASE_COLORS = [
    { name: 'Berry', r: 180, g: 60, b: 80 }, // Red-ish
    { name: 'Gold', r: 220, g: 180, b: 100 }, // Yellow-ish
    { name: 'Clay', r: 140, g: 100, b: 90 }, // Brown/Neutral
];

const ShadeMixer = () => {
    const [targetColor, setTargetColor] = useState({ r: 200, g: 120, b: 90 });
    const [currentColor, setCurrentColor] = useState({ r: 255, g: 255, b: 255 });
    const [mixCount, setMixCount] = useState(0);
    const [isMatch, setIsMatch] = useState(false);
    const [level, setLevel] = useState(1);
    const [showLevelSplash, setShowLevelSplash] = useState(true);
    const [animClass, setAnimClass] = useState('');

    const generateTarget = () => {
        const c1 = BASE_COLORS[0];
        const c2 = BASE_COLORS[1];
        const c3 = BASE_COLORS[2];

        const w1 = Math.random();
        const w2 = Math.random();
        const w3 = Math.random();
        const total = w1 + w2 + w3;

        setTargetColor({
            r: (c1.r * w1 + c2.r * w2 + c3.r * w3) / total,
            g: (c1.g * w1 + c2.g * w2 + c3.g * w3) / total,
            b: (c1.b * w1 + c2.b * w2 + c3.b * w3) / total,
        });

        setCurrentColor({ r: 255, g: 250, b: 240 });
        setMixCount(0);
        setIsMatch(false);
        setShowLevelSplash(true);
        setTimeout(() => setShowLevelSplash(false), 1500);
    };

    useEffect(() => {
        generateTarget();
    }, [level]);

    const addColor = (color) => {
        if (isMatch) return;

        // Mix logic: Weighted average towards new color
        // Determine "strength" of the drop.
        const strength = 0.15; // The new color affects 15% of the total

        const nextR = currentColor.r * (1 - strength) + color.r * strength;
        const nextG = currentColor.g * (1 - strength) + color.g * strength;
        const nextB = currentColor.b * (1 - strength) + color.b * strength;

        setCurrentColor({ r: nextR, g: nextG, b: nextB });
        setMixCount(p => p + 1);

        // Trigger animation
        setAnimClass('pulse');
        setTimeout(() => setAnimClass(''), 500);

        // Check match
        const diff = Math.sqrt(
            Math.pow(nextR - targetColor.r, 2) +
            Math.pow(nextG - targetColor.g, 2) +
            Math.pow(nextB - targetColor.b, 2)
        );

        const tolerance = Math.max(5, 20 - level * 2);
        if (diff < tolerance) {
            setIsMatch(true);
            setTimeout(() => {
                setLevel(l => l + 1);
            }, 1000);
        }
    };

    return (
        <div className="mixer-container">
            {showLevelSplash && (
                <div className="level-splash">
                    <h1>Level {level}</h1>
                </div>
            )}
            <div className="level-indicator">Level {level}</div>
            <div className="target-shade">
                <div
                    className="shade-preview"
                    style={{ backgroundColor: rgbToString(targetColor.r, targetColor.g, targetColor.b) }}
                />
                <span>Target Shade</span>
            </div>

            <div
                className={`mixing-bowl ${animClass}`}
                style={{ backgroundColor: rgbToString(currentColor.r, currentColor.g, currentColor.b) }}
            >
                {isMatch && <span style={{ fontSize: '2rem', color: 'white' }}>✓</span>}
            </div>

            <div className="mix-feedback">
                {isMatch ? "Perfect Match!" : "Keep mixing..."}
            </div>

            <div className="ingredients-rack">
                {BASE_COLORS.map((c) => (
                    <button
                        key={c.name}
                        className="ingredient-btn"
                        style={{ backgroundColor: rgbToString(c.r, c.g, c.b) }}
                        onClick={() => addColor(c)}
                        title={c.name}
                    />
                ))}
            </div>
        </div>
    );
};

export default ShadeMixer;

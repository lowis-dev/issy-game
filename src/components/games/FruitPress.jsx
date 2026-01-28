// src/components/games/FruitPress.jsx
import React, { useState, useEffect, useCallback } from 'react';
import './FruitPress.css';

const FRUITS = ['🍓', '🍑', '🍒', '🍋', '🍇', '🍍', '🥝', '🍎', '🍊'];

const FruitPress = () => {
    const [level, setLevel] = useState(1);
    const [grid, setGrid] = useState([]); // { icon, id, revealed, found }
    const [targetFruit, setTargetFruit] = useState(null);
    const [gameStatus, setGameStatus] = useState('idle'); // idle, memorizing, questioning, result
    const [score, setScore] = useState(0);
    const [message, setMessage] = useState("Tap Start to Test Your Memory");

    const generateLevel = useCallback(() => {
        const count = Math.min(level + 2, 9);
        const shuffledFruits = [...FRUITS].sort(() => Math.random() - 0.5);
        const selectedFruits = shuffledFruits.slice(0, count);

        const newGrid = Array(9).fill(null).map((_, i) => ({
            id: i,
            icon: i < count ? selectedFruits[i] : null,
            revealed: true,
            found: false
        })).sort(() => Math.random() - 0.5);

        setGrid(newGrid);
        setGameStatus('memorizing');
        setMessage("Memorize the fruits...");

        setTimeout(() => {
            setGrid(prev => prev.map(tile => ({ ...tile, revealed: false })));
            setGameStatus('questioning');

            const presentFruits = selectedFruits;
            const target = presentFruits[Math.floor(Math.random() * presentFruits.length)];
            setTargetFruit(target);
            setMessage(`Where was the ${target}?`);
        }, 1500 + (level * 300));
    }, [level]);

    const handleTileClick = (index) => {
        if (gameStatus !== 'questioning') return;

        const tile = grid[index];
        const isCorrect = tile.icon === targetFruit;

        setGrid(prev => {
            const next = [...prev];
            next[index] = { ...next[index], revealed: true };
            return next;
        });

        if (isCorrect) {
            setScore(s => s + (level * 100));
            setMessage("Correct! +100");
            setGameStatus('result');
            setTimeout(() => {
                setLevel(l => l + 1);
            }, 1200);
        } else {
            setMessage("Wrong! Try again.");
            setGameStatus('idle');
            // Don't reset everything immediately, let them see
        }
    };

    useEffect(() => {
        if (level > 1) {
            generateLevel();
        }
    }, [level, generateLevel]);

    const startGame = () => {
        setScore(0);
        setLevel(1);
        generateLevel();
    };

    return (
        <div className="fruit-mind-container">
            <div className="mind-header">
                <div className="mind-score">Score: {score}</div>
                <div className="mind-level">Level {level}</div>
            </div>

            <div className="mind-message">{message}</div>

            <div className="mind-grid">
                {grid.map((tile, i) => (
                    <div
                        key={i}
                        className={`mind-tile ${tile.revealed ? 'revealed' : ''} ${gameStatus === 'questioning' ? 'active' : ''}`}
                        onClick={() => handleTileClick(i)}
                    >
                        <div className="tile-inner">
                            <div className="tile-front">?</div>
                            <div className="tile-back">{tile.icon || '💨'}</div>
                        </div>
                    </div>
                ))}
            </div>

            {gameStatus === 'idle' && (
                <button className="start-btn" onClick={startGame}>
                    {score > 0 ? 'Retry' : 'Start Game'}
                </button>
            )}
        </div>
    );
};

export default FruitPress;

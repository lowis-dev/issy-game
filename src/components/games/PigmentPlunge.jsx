// src/components/games/PigmentPlunge.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import './PigmentPlunge.css';

const INGREDIENTS = ['🍓', '🍑', '🍒', '🍋', '💧'];
const BOMB = '💣';
const SPAWN_RATE = 1000;
const MAX_FILL = 100;

const PigmentPlunge = () => {
    const [tubeX, setTubeX] = useState(window.innerWidth / 2);
    const [targetX, setTargetX] = useState(window.innerWidth / 2);
    const [items, setItems] = useState([]); // { id, x, y, icon, speed }
    const [ripples, setRipples] = useState([]); // { id, x, y }
    const [score, setScore] = useState(0);
    const [fill, setFill] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [gameOverReason, setGameOverReason] = useState("");

    const requestRef = useRef();
    const containerRef = useRef();

    const resetGame = () => {
        setItems([]);
        setRipples([]);
        setScore(0);
        setFill(0);
        setGameOver(false);
        setGameOverReason("");
        setTubeX(window.innerWidth / 2);
        setTargetX(window.innerWidth / 2);
    };

    // Mouse/Touch Move Handler
    const handleMove = (e) => {
        if (gameOver) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const rect = containerRef.current.getBoundingClientRect();
        const x = clientX - rect.left;
        setTargetX(x);
    };

    // Game Loop
    const updateGame = useCallback(() => {
        if (gameOver) return;

        // 1. Drift Tube (Lerp)
        setTubeX((prev) => prev + (targetX - prev) * 0.1);

        // 2. Update Items
        setItems((prevItems) => {
            const nextItems = [];
            const tubeRect = { left: tubeX - 40, right: tubeX + 40, top: window.innerHeight - 100 }; // Approx tube bounds relative to window height or container

            // We need container height to know when it hits bottom or tube.
            // Let's assume container is full screen or close to it.
            const containerHeight = containerRef.current ? containerRef.current.clientHeight : 800;

            prevItems.forEach(item => {
                const nextY = item.y + item.speed;

                // Collision Detection
                if (nextY > containerHeight - 80 && nextY < containerHeight - 20) {
                    if (item.x > tubeX - 40 && item.x < tubeX + 40) {
                        if (item.icon === BOMB) {
                            setGameOver(true);
                            setGameOverReason("BOOM! You caught a bomb!");
                            return;
                        }

                        setScore(s => s + 10);
                        setFill(f => Math.min(MAX_FILL, f + 5));

                        const rippleId = Date.now() + Math.random();
                        setRipples(r => [...r, { id: rippleId, x: tubeX, y: containerHeight - 50 }]);
                        setTimeout(() => setRipples(r => r.filter(rip => rip.id !== rippleId)), 600);
                        return;
                    }
                }

                if (nextY < containerHeight + 50) {
                    nextItems.push({ ...item, y: nextY });
                } else {
                    // Missed (hitting floor)
                    // Optional: Lose life or just disappear? "Floaty catcher" implies chill.
                    // Let's just let them fall through.
                }
            });
            return nextItems;
        });

        requestRef.current = requestAnimationFrame(updateGame);
    }, [targetX, tubeX, gameOver]);

    // Spawner
    useEffect(() => {
        if (gameOver) return;
        const interval = setInterval(() => {
            const id = Date.now();
            const x = Math.random() * (window.innerWidth - 60) + 30; // Margin
            const isBomb = Math.random() < 0.15; // 15% chance for a bomb
            const icon = isBomb ? BOMB : INGREDIENTS[Math.floor(Math.random() * INGREDIENTS.length)];
            const speed = 2 + Math.random() * (isBomb ? 3 : 2); // Bombs can be faster

            setItems(prev => [...prev, { id, x, y: -50, icon, speed }]);
        }, SPAWN_RATE);

        return () => clearInterval(interval);
    }, [gameOver]);

    // Start Loop
    useEffect(() => {
        requestRef.current = requestAnimationFrame(updateGame);
        return () => cancelAnimationFrame(requestRef.current);
    }, [updateGame]);

    return (
        <div
            className="plunge-container"
            ref={containerRef}
            onMouseMove={handleMove}
            onTouchMove={handleMove}
        >
            <div className="score-display">Score: {score}</div>

            {items.map(item => (
                <div
                    key={item.id}
                    className="ingredient"
                    style={{ left: item.x, top: item.y }}
                >
                    {item.icon}
                </div>
            ))}

            <div
                className="plunge-tube"
                style={{ left: tubeX }}
            >
                <div
                    className="plunge-fill"
                    style={{ height: `${fill}%` }}
                />
            </div>

            {gameOver && (
                <div className="game-over-modal">
                    <h2>Game Over</h2>
                    <p style={{ color: '#E39D9D', marginBottom: '1rem' }}>{gameOverReason || "The tube is empty!"}</p>
                    <p>Score: {score}</p>
                    <button onClick={resetGame} className="retry-btn">Try Again</button>
                </div>
            )}

            {ripples.map(ripple => (
                <div
                    key={ripple.id}
                    className="ripple"
                    style={{ left: ripple.x, top: ripple.y }}
                />
            ))}
        </div>
    );
};

export default PigmentPlunge;

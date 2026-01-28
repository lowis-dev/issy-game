// src/components/games/FruitNinja.jsx
import React, { useRef, useEffect, useState } from 'react';
import './FruitNinja.css';

const FRUITS = [
    { icon: '🍎', color: '#ff4d4d' },
    { icon: '🍓', color: '#ff2e2e' },
    { icon: '🍋', color: '#ffd700' },
    { icon: '🍑', color: '#ffb7b2' },
    { icon: '🍇', color: '#e0bbe4' },
    { icon: '🍉', color: '#2ecc71' },
    { icon: '🍍', color: '#f1c40f' },
    { icon: '🥝', color: '#27ae60' }
];
const BOMB = '💣';

const FruitNinja = () => {
    const canvasRef = useRef(null);
    const [score, setScore] = useState(0);
    const [level, setLevel] = useState(1);
    const [lives, setLives] = useState(3);
    const [gameOver, setGameOver] = useState(false);
    const [showLevelUp, setShowLevelUp] = useState(false);

    const gameState = useRef({
        fruits: [], // { x, y, vx, vy, icon, id, sliced, color, rotation, vRotation }
        particles: [], // { x, y, vx, vy, color, alpha, size }
        splashes: [], // { x, y, color, alpha, size }
        trail: [], // { x, y }
        lastSpawnTime: 0,
        flash: 0, // 0 to 1 for hit flash
    });

    const resetGame = () => {
        setScore(0);
        setLevel(1);
        setLives(3);
        setGameOver(false);
        gameState.current.fruits = [];
        gameState.current.particles = [];
        gameState.current.splashes = [];
        gameState.current.trail = [];
        gameState.current.flash = 0;
    };

    const handlePointerMove = (e) => {
        if (gameOver) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const clientX = e.clientX || e.touches?.[0].clientX;
        const clientY = e.clientY || e.touches?.[0].clientY;

        const x = clientX - rect.left;
        const y = clientY - rect.top;

        const state = gameState.current;
        state.trail.push({ x, y });
        if (state.trail.length > 15) state.trail.shift();

        // Check for slice collisions
        state.fruits.forEach((fruit) => {
            if (!fruit.sliced) {
                const dist = Math.sqrt(Math.pow(fruit.x - x, 2) + Math.pow(fruit.y - y, 2));
                if (dist < 60) { // Larger collision box for larger fruit
                    if (fruit.icon === BOMB) {
                        setGameOver(true);
                    } else {
                        fruit.sliced = true;
                        fruit.sliceX = x;
                        fruit.sliceY = y;
                        setScore(s => s + 10);
                        spawnEffect(fruit.x, fruit.y, fruit.color);
                        state.flash = 0.3; // Small flash
                    }
                }
            }
        });
    };

    const spawnEffect = (x, y, color) => {
        const state = gameState.current;
        // Particles
        for (let i = 0; i < 15; i++) {
            state.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 0.5) * 15,
                alpha: 1,
                size: 2 + Math.random() * 6,
                color
            });
        }
        // Splash
        state.splashes.push({
            x, y,
            color,
            alpha: 0.6,
            size: 40 + Math.random() * 40
        });
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationId;

        const resize = () => {
            canvas.width = canvas.parentElement.offsetWidth;
            canvas.height = canvas.parentElement.offsetHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const loop = (time) => {
            const state = gameState.current;
            if (gameOver) return;

            // Clear Background
            ctx.fillStyle = '#111';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // 1. Level Management
            const currentLevel = Math.floor(score / 200) + 1;
            if (currentLevel !== level) {
                setLevel(currentLevel);
                setShowLevelUp(true);
                setTimeout(() => setShowLevelUp(false), 2000);
            }

            // 2. Spawn Fruits
            const spawnInterval = Math.max(400, 1800 - level * 150);
            if (time - state.lastSpawnTime > spawnInterval) {
                const isBomb = Math.random() < 0.12 + (level * 0.02);
                const fruitType = FRUITS[Math.floor(Math.random() * FRUITS.length)];
                state.fruits.push({
                    x: Math.random() * (canvas.width - 200) + 100,
                    y: canvas.height + 100,
                    vx: (Math.random() - 0.5) * 6,
                    vy: -(14 + Math.random() * 6),
                    icon: isBomb ? BOMB : fruitType.icon,
                    color: isBomb ? '#000' : fruitType.color,
                    id: Date.now() + Math.random(),
                    sliced: false,
                    rotation: Math.random() * Math.PI * 2,
                    vRotation: (Math.random() - 0.5) * 0.1,
                    half1: { x: 0, y: 0, vx: -2 - Math.random() * 2, vy: -2, rot: 0 },
                    half2: { x: 0, y: 0, vx: 2 + Math.random() * 2, vy: -1, rot: 0 }
                });
                state.lastSpawnTime = time;
            }

            // 3. Draw Splashes (Bottom Layer)
            for (let i = state.splashes.length - 1; i >= 0; i--) {
                const s = state.splashes[i];
                ctx.globalAlpha = s.alpha;
                ctx.fillStyle = s.color;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
                ctx.fill();
                s.alpha -= 0.005;
                if (s.alpha <= 0) state.splashes.splice(i, 1);
            }
            ctx.globalAlpha = 1;

            // 4. Update & Draw Fruits
            for (let i = state.fruits.length - 1; i >= 0; i--) {
                const fruit = state.fruits[i];
                fruit.x += fruit.vx;
                fruit.y += fruit.vy;
                fruit.vy += 0.25; // gravity
                fruit.rotation += fruit.vRotation;

                if (!fruit.sliced) {
                    ctx.save();
                    ctx.translate(fruit.x, fruit.y);
                    ctx.rotate(fruit.rotation);
                    ctx.font = '80px Arial'; // BIGGER FRUIT
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(fruit.icon, 0, 0);
                    ctx.restore();
                } else {
                    // Draw Sliced Halves
                    fruit.half1.x += fruit.half1.vx;
                    fruit.half1.y += fruit.half1.vy;
                    fruit.half1.vy += 0.3;
                    fruit.half1.rot -= 0.05;

                    fruit.half2.x += fruit.half2.vx;
                    fruit.half2.y += fruit.half2.vy;
                    fruit.half2.vy += 0.3;
                    fruit.half2.rot += 0.05;

                    ctx.save();
                    ctx.font = '80px Arial';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';

                    // Half 1
                    ctx.save();
                    ctx.translate(fruit.x + fruit.half1.x, fruit.y + fruit.half1.y);
                    ctx.rotate(fruit.rotation + fruit.half1.rot);
                    ctx.beginPath();
                    ctx.rect(-100, -100, 100, 200); // Clip left half
                    ctx.clip();
                    ctx.fillText(fruit.icon, 0, 0);
                    ctx.restore();

                    // Half 2
                    ctx.save();
                    ctx.translate(fruit.x + fruit.half2.x, fruit.y + fruit.half2.y);
                    ctx.rotate(fruit.rotation + fruit.half2.rot);
                    ctx.beginPath();
                    ctx.rect(0, -100, 100, 200); // Clip right half
                    ctx.clip();
                    ctx.fillText(fruit.icon, 0, 0);
                    ctx.restore();

                    ctx.restore();
                }

                // Missed fruit
                if (fruit.y > canvas.height + 200) {
                    if (!fruit.sliced && fruit.icon !== BOMB) {
                        setLives(l => {
                            if (l <= 1) {
                                setGameOver(true);
                                return 0;
                            }
                            return l - 1;
                        });
                    }
                    state.fruits.splice(i, 1);
                }
            }

            // 5. Update & Draw Particles
            for (let i = state.particles.length - 1; i >= 0; i--) {
                const p = state.particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.2; // small gravity on particles
                p.alpha -= 0.02;
                if (p.alpha <= 0) {
                    state.particles.splice(i, 1);
                    continue;
                }
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // 6. Draw Trail (Neon Slice)
            if (state.trail.length > 2) {
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#fff';
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 6;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(state.trail[0].x, state.trail[0].y);
                for (let i = 1; i < state.trail.length; i++) {
                    ctx.lineTo(state.trail[i].x, state.trail[i].y);
                }
                ctx.stroke();

                // Secondary glow
                ctx.strokeStyle = '#00f7ff';
                ctx.lineWidth = 12;
                ctx.globalAlpha = 0.3;
                ctx.stroke();

                ctx.shadowBlur = 0;
                ctx.globalAlpha = 1;

                // Slowly fade trail
                state.trail.shift();
            }

            // 7. Flash effect
            if (state.flash > 0) {
                ctx.fillStyle = `rgba(255, 255, 255, ${state.flash})`;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                state.flash -= 0.05;
            }

            animationId = requestAnimationFrame(loop);
        };

        animationId = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener('resize', resize);
        };
    }, [gameOver, level, score]);

    return (
        <div
            className="fruit-ninja-container"
            onMouseMove={handlePointerMove}
            onTouchMove={(e) => {
                e.preventDefault();
                handlePointerMove(e.touches[0]);
            }}
        >
            <div className="ninja-ui">
                <div className="ninja-score">{score}</div>
                <div className="ninja-stats">
                    <div className="ninja-level">Level {level}</div>
                    <div className="ninja-lives">{'❤️'.repeat(lives)}</div>
                </div>
            </div>

            <canvas ref={canvasRef} className="ninja-canvas" />

            {showLevelUp && (
                <div className="ninja-level-up">
                    <h1 className="zoom-text">LEVEL {level}</h1>
                    <p>SPAWN RATE INCREASED!</p>
                </div>
            )}

            {gameOver && (
                <div className="ninja-game-over">
                    <h2>GAME OVER</h2>
                    <p>You reached Level {level}</p>
                    <p>Total Score: {score}</p>
                    <button className="ninja-retry-btn" onClick={resetGame}>Try Again</button>
                </div>
            )}
        </div>
    );
};

export default FruitNinja;

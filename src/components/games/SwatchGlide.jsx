// src/components/games/SwatchGlide.jsx
import React, { useRef, useEffect, useState } from 'react';
import './SwatchGlide.css';

const SwatchGlide = () => {
    const canvasRef = useRef(null);
    const [score, setScore] = useState(0);

    // Game State Refs
    const gameState = useRef({
        head: { x: 200, y: 200 },
        angle: 0,
        speed: 3,
        turnSpeed: 0.1,
        trail: [],
        target: { x: 200, y: 200 },
        fruit: { x: 300, y: 300, active: true, icon: '🍓' },
        obstacles: [],
        width: 20,
        gameOver: false,
        color: '#E39D9D',
        colors: ['#E39D9D', '#D8A48F', '#C4A484', '#A67B5B', '#8C6239'],
        fruitIcons: ['🍓', '🍑', '🍒', '🍋', '🍇']
    });

    const resetGame = () => {
        const canvas = canvasRef.current;
        gameState.current = {
            ...gameState.current,
            head: {
                x: canvas ? canvas.width / 2 : 200,
                y: canvas ? canvas.height / 2 : 200
            },
            trail: [],
            width: 20,
            gameOver: false,
            color: '#E39D9D',
            obstacles: []
        };
        setScore(prev => prev === 0 ? -1 : 0);
    };

    const handlePointerMove = (e) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        gameState.current.target = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    };

    useEffect(() => {
        if (score === -1) {
            setScore(0);
            return;
        }

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let animationId;

        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;

        const state = gameState.current;

        const spawnFruit = () => {
            state.fruit = {
                x: Math.random() * (canvas.width - 60) + 30,
                y: Math.random() * (canvas.height - 60) + 30,
                active: true,
                icon: state.fruitIcons[Math.floor(Math.random() * state.fruitIcons.length)]
            };
        };

        const spawnObstacle = () => {
            if (state.obstacles.length > 5) state.obstacles.shift();
            state.obstacles.push({
                x: Math.random() * (canvas.width - 60) + 30,
                y: Math.random() * (canvas.height - 60) + 30,
                icon: '❌'
            });
        };

        if (state.trail.length === 0) {
            spawnFruit();
            for (let i = 0; i < 3; i++) spawnObstacle();
        }

        const loop = () => {
            if (state.gameOver) return;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // 1. Move Head
            const dx = state.target.x - state.head.x;
            const dy = state.target.y - state.head.y;
            const targetAngle = Math.atan2(dy, dx);

            let diff = targetAngle - state.angle;
            while (diff < -Math.PI) diff += Math.PI * 2;
            while (diff > Math.PI) diff -= Math.PI * 2;

            state.angle += Math.max(-state.turnSpeed, Math.min(state.turnSpeed, diff));

            const nextX = state.head.x + Math.cos(state.angle) * state.speed;
            const nextY = state.head.y + Math.sin(state.angle) * state.speed;

            if (nextX < 0 || nextX > canvas.width || nextY < 0 || nextY > canvas.height) {
                state.gameOver = true;
                setScore(s => s);
            }

            state.head.x = nextX;
            state.head.y = nextY;

            // 2. Trail
            if (state.trail.length === 0 ||
                Math.hypot(state.head.x - state.trail[state.trail.length - 1].x, state.head.y - state.trail[state.trail.length - 1].y) > 2) {
                state.trail.push({ x: state.head.x, y: state.head.y, width: state.width, color: state.color });
            }

            // 3. Draw Trail
            if (state.trail.length > 2) {
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                for (let i = 1; i < state.trail.length; i++) {
                    const p1 = state.trail[i - 1];
                    const p2 = state.trail[i];
                    ctx.beginPath();
                    ctx.lineWidth = p2.width;
                    ctx.strokeStyle = p2.color;
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            }

            // 4. Obstacles
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            state.obstacles.forEach((obs) => {
                ctx.fillText(obs.icon, obs.x, obs.y);
                const dist = Math.hypot(state.head.x - obs.x, state.head.y - obs.y);
                if (dist < state.width / 2 + 10) {
                    state.gameOver = true;
                    setScore(s => s);
                }
            });

            // 5. Fruit
            if (state.fruit.active) {
                ctx.fillText(state.fruit.icon, state.fruit.x, state.fruit.y);
                const dist = Math.hypot(state.head.x - state.fruit.x, state.head.y - state.fruit.y);
                if (dist < state.width / 2 + 10) {
                    state.fruit.active = false;
                    state.width += 2;
                    const nextColorIdx = (state.colors.indexOf(state.color) + 1) % state.colors.length;
                    state.color = state.colors[nextColorIdx];
                    setScore(s => s + 1);
                    spawnFruit();
                    if (Math.random() > 0.5) spawnObstacle();
                }
            }

            // 6. Brush
            ctx.beginPath();
            ctx.fillStyle = state.color;
            ctx.arc(state.head.x, state.head.y, state.width / 2, 0, Math.PI * 2);
            ctx.fill();

            animationId = requestAnimationFrame(loop);
        };

        loop();
        return () => cancelAnimationFrame(animationId);
    }, [score]);

    return (
        <div className="swatch-container">
            <button className="glider-restart-btn" onClick={resetGame}>↺ Restart</button>
            <div className="glider-score">{score < 0 ? 0 : score}</div>
            <div className="glider-instruction">Guide the brush with your pointer</div>
            {gameState.current.gameOver && (
                <div className="glider-game-over">
                    <h2>Oops!</h2>
                    <p>You hit something!</p>
                    <button onClick={resetGame} className="retry-btn">Retry</button>
                </div>
            )}
            <canvas
                ref={canvasRef}
                className="swatch-canvas"
                onMouseMove={handlePointerMove}
                onTouchMove={(e) => {
                    e.preventDefault();
                    handlePointerMove(e.touches[0]);
                }}
            />
        </div>
    );
};

export default SwatchGlide;

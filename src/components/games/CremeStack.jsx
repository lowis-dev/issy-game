// src/components/games/CremeStack.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import './CremeStack.css';

const BOX_HEIGHT = 40;
const INITIAL_WIDTH = 200;
const INITIAL_SPEED = 0.0015;

const CremeStack = () => {
    const [stack, setStack] = useState([]); // Array of { width, x, y }
    const [currentBlock, setCurrentBlock] = useState({ width: INITIAL_WIDTH, x: 0 });
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [gameTime, setGameTime] = useState(0);

    const requestRef = useRef();
    const containerRef = useRef();

    // Reset Game
    const resetGame = () => {
        setStack([{ width: INITIAL_WIDTH, x: 0, y: 0 }]); // Base block
        setCurrentBlock({ width: INITIAL_WIDTH, x: 0 });
        setScore(0);
        setGameOver(false);
        setGameTime(0);
    };

    useEffect(() => {
        resetGame();
    }, []);

    // Animation Loop
    const animate = useCallback((time) => {
        if (gameOver) return;

        setGameTime((prevTime) => {
            const newTime = prevTime + 16; // Approx 16ms per frame

            // Sine wave motion: center + amplitude * sin(frequency * time)
            // Amplitude should handle flexible screen width, but let's stick to relative px for now or percentages
            // Let's use a specialized movement logic to mimic sine wave
            const amplitude = 150; // Max pixels offset
            const x = Math.sin(newTime * INITIAL_SPEED) * amplitude;

            setCurrentBlock((prev) => ({ ...prev, x }));

            return newTime;
        });

        requestRef.current = requestAnimationFrame(animate);
    }, [gameOver]);

    useEffect(() => {
        requestRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef.current);
    }, [animate]);

    const handleTap = () => {
        if (gameOver) {
            resetGame();
            requestRef.current = requestAnimationFrame(animate);
            return;
        }

        const lastBlock = stack[stack.length - 1];
        const current = currentBlock;

        // Calculate overlap
        const distance = current.x - lastBlock.x;
        const overlap = lastBlock.width - Math.abs(distance);

        if (overlap > 0) {
            // Successful land
            const newWidth = overlap;
            const newX = lastBlock.x + (distance / 2); // Center of the new block

            const newBlock = {
                width: newWidth,
                x: current.x, // Visual landing position (approximation for "trimming") 
                // Actually, for "trimming" logic:
                // If we want it to be perfectly purely stacked, we take 'overlap' as new width
                // and position it exactly above.
                // But let's simplify visuals: new block is 'trimmed' to overlap width and centered on the overlap.

                // Correct logic for trimming:
                // The new block's center should be shifted towards the previous block.
                // Left edge = max(current.left, last.left)
                // Right edge = min(current.right, last.right)

                // Let's calculate edges:
                // Previous:
                // L1 = lastBlock.x - lastBlock.width/2
                // R1 = lastBlock.x + lastBlock.width/2

                // Current:
                // L2 = current.x - current.width/2
                // R2 = current.x + current.width/2

                // Overlap:
                // L_new = max(L1, L2)
                // R_new = min(R1, R2)
                // Width_new = R_new - L_new
                // X_new = L_new + Width_new/2

            };

            // Math for overlap center:
            const L1 = lastBlock.x - lastBlock.width / 2;
            const R1 = lastBlock.x + lastBlock.width / 2;
            const L2 = current.x - current.width / 2;
            const R2 = current.x + current.width / 2;

            const L_new = Math.max(L1, L2);
            const R_new = Math.min(R1, R2);
            const width_new = R_new - L_new;
            const x_new = L_new + width_new / 2;

            const landedBlock = {
                width: width_new,
                x: x_new,
                y: stack.length * BOX_HEIGHT,
                colorClass: (stack.length % 4) // For CSS coloring
            };

            setStack([...stack, landedBlock]);
            setCurrentBlock({ width: width_new, x: 0 }); // Reset position for next spawn, width inherits
            setScore(score + 1);
        } else {
            setGameOver(true);
        }
    };

    // Render variables
    const containerHeight = 600; // Arbitrary canvas height
    // We need to move the "Camera" up as stack grows.
    // TranslationY = (stack.length * BOX_HEIGHT) - (ScreenCenter)
    const cameraY = Math.max(0, (stack.length * BOX_HEIGHT) - 200);

    return (
        <div className="creme-stack-container" onClick={handleTap} ref={containerRef}>
            <div className="score-display">{score}</div>

            <div
                style={{
                    position: 'absolute',
                    bottom: 100,
                    left: '50%',
                    width: 0,
                    height: 0,
                    transform: `translateY(${cameraY}px)`
                }}
            >
                {/* LANDED STACK */}
                {stack.map((block, i) => (
                    <div
                        key={i}
                        className={`creme-block landed`}
                        style={{
                            width: block.width,
                            left: block.x - block.width / 2, // Center alignment
                            bottom: (i * BOX_HEIGHT),
                            position: 'absolute'
                        }}
                    />
                ))}

                {/* ACTIVE BLOCK */}
                {!gameOver && (
                    <div
                        className="creme-block"
                        style={{
                            width: currentBlock.width,
                            left: currentBlock.x - currentBlock.width / 2,
                            bottom: (stack.length * BOX_HEIGHT),
                            position: 'absolute'
                        }}
                    />
                )}
            </div>

            {gameOver && (
                <div className="game-message">
                    <h2>Too Slippery!</h2>
                    <p>Tap to Retry</p>
                </div>
            )}
        </div>
    );
};

export default CremeStack;

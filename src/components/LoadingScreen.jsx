// src/components/LoadingScreen.jsx
import React, { useEffect, useState } from 'react';
import './LoadingScreen.css';

const LoadingScreen = ({ onComplete }) => {
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Sequence:
    // 0s: Start
    // 2.5s: Droplet finishes morphing
    // 3.5s: Text fully visible, wait a bit
    // 4.5s: Fade out entire screen
    
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 4500);

    const completeTimer = setTimeout(() => {
      onComplete();
    }, 5500); // 4500 + 1000ms transition time

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className={`loading-container ${isFadingOut ? 'fade-out' : ''}`}>
      <div className="droplet-wrapper">
        <div className="droplet"></div>
        <h1 className="issy-text">ISSY</h1>
      </div>
      <p className="loading-text">Loading the Lab...</p>
    </div>
  );
};

export default LoadingScreen;

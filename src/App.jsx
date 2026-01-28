import React, { useState } from 'react';
import './App.css';

// Screens
import LoadingScreen from './components/LoadingScreen';
import WelcomeScreen from './components/WelcomeScreen';
import MainLibrary from './components/MainLibrary';
import GameWrapper from './components/games/GameWrapper';

// Games
import CremeStack from './components/games/CremeStack';
import PigmentPlunge from './components/games/PigmentPlunge';
import SwatchGlide from './components/games/SwatchGlide';
import ShadeMixer from './components/games/ShadeMixer';
import FruitPress from './components/games/FruitPress';
import FruitNinja from './components/games/FruitNinja';

function App() {
  // State: 'LOADING' | 'WELCOME' | 'LIBRARY' | 'GAME_ID'
  const [appState, setAppState] = useState('LOADING');
  const [currentGameId, setCurrentGameId] = useState(null);

  const handleLoadingComplete = () => {
    setAppState('WELCOME');
  };

  const handleEnter = () => {
    setAppState('LIBRARY');
  };

  const handleSelectGame = (gameId) => {
    setCurrentGameId(gameId);
    setAppState('PLAYING');
  };

  const handleBackToLibrary = () => {
    setCurrentGameId(null);
    setAppState('LIBRARY');
  };

  // Game Renderer
  const renderGame = () => {
    switch (currentGameId) {
      case 'creme-stack':
        return <GameWrapper title="The Creme Stack" onBack={handleBackToLibrary}><CremeStack /></GameWrapper>;
      case 'pigment-plunge':
        return <GameWrapper title="Pigment Plunge" onBack={handleBackToLibrary}><PigmentPlunge /></GameWrapper>;
      case 'swatch-glide':
        return <GameWrapper title="Swatch Glide" onBack={handleBackToLibrary}><SwatchGlide /></GameWrapper>;
      case 'shade-mixer':
        return <GameWrapper title="The Shade Mixer" onBack={handleBackToLibrary}><ShadeMixer /></GameWrapper>;
      case 'fruit-press':
        return <GameWrapper title="Fruit Press" onBack={handleBackToLibrary}><FruitPress /></GameWrapper>;
      case 'fruit-ninja':
        return <GameWrapper title="Fruit Ninja" onBack={handleBackToLibrary}><FruitNinja /></GameWrapper>;
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {appState === 'LOADING' && (
        <LoadingScreen onComplete={handleLoadingComplete} />
      )}

      {appState === 'WELCOME' && (
        <WelcomeScreen onEnter={handleEnter} />
      )}

      {appState === 'LIBRARY' && (
        <MainLibrary onSelectGame={handleSelectGame} />
      )}

      {appState === 'PLAYING' && renderGame()}
    </div>
  );
}

export default App;

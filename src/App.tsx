import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import './App.css';
import type { Character } from './components/Card';
import { Card } from './components/Card';
import { ResultView } from './components/ResultView';
import { StartScreen } from './components/StartScreen';

import charactersData from './data/characters.json';
import archetypesData from './data/archetypes.json';
import type { Vector3 } from './utils/scoring';
import { addVectors, calculateDistance } from './utils/scoring';

const App: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [lastDirection, setLastDirection] = useState<string | undefined>();
  const [userVector, setUserVector] = useState<Vector3>({ warmth: 0, futurism: 0, chaos: 0 });
  const [finished, setFinished] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [finalStats, setFinalStats] = useState<Vector3 | null>(null);

  // Shuffle function
  const shuffleDeck = (deck: Character[]) => {
    const newDeck = [...deck];
    for (let i = newDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
    }
    return newDeck;
  };

  // Initialize with shuffled deck
  const [db, setDb] = useState<Character[]>(() => shuffleDeck(charactersData as Character[]));

  const [swipedCount, setSwipedCount] = useState(0);
  const [swipedRightCount, setSwipedRightCount] = useState(0);

  const swiped = (direction: string, character: Character) => {
    setLastDirection(direction);
    setSwipedCount((prev) => prev + 1);

    if (direction === 'right') {
      setUserVector((prev) => addVectors(prev, character.scores));
      setSwipedRightCount((prev) => prev + 1);
    }

    if (swipedCount + 1 === db.length) {
       calculateResult();
    }
  };

  const calculateResult = () => {
     setTimeout(() => {
        finishGame();
     }, 500);
  };

  const finishGame = () => {
      setFinished(true);
  };

  // Effect to calculate result when finished becomes true
  React.useEffect(() => {
    if (finished) {
       // 1. Calculate the AVERAGE vector (Normalize by # of Right Swipes)
       // If they swiped right 0 times, avoid divide by zero -> default to 0,0,0
       const rightSwipes = swipedRightCount > 0 ? swipedRightCount : 1;
       
       const rawAvgVector = {
           warmth: userVector.warmth / rightSwipes,
           futurism: userVector.futurism / rightSwipes,
           chaos: userVector.chaos / rightSwipes
       };

       // 2. Normalize against Deck Bias
       // (Calculated from simulation: Warmth +2.4, Futurism -0.5, Chaos -1.0)
       // Subtracting this ensures a "neutral" user lands in the center (0,0,0)
       const DECK_BIAS = { warmth: 2.43, futurism: -0.53, chaos: -1.02 };
       
       const avgVector = {
           warmth: rawAvgVector.warmth - DECK_BIAS.warmth,
           futurism: rawAvgVector.futurism - DECK_BIAS.futurism,
           chaos: rawAvgVector.chaos - DECK_BIAS.chaos
       };

       console.log("FINAL USER VIBE (Normalized):", avgVector);
       setFinalStats(avgVector);

       let bestMatch = archetypesData[0];
       let minDistance = Infinity;
       
       archetypesData.forEach((archetype) => {
         const dist = calculateDistance(avgVector, archetype.target_vector);
         if (dist < minDistance) {
           minDistance = dist;
           bestMatch = archetype;
         }
       });
       setResult(bestMatch);
    }
  }, [finished, userVector, swipedRightCount]);

  // Keyboard Navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!started || finished) return; // Disable if not started or finished
      
      // Ensure we have a card to swipe
      if (swipedCount >= db.length) return;

      const currentCard = db[swipedCount];
      
      if (e.key === 'ArrowRight') {
        swiped('right', currentCard);
      } else if (e.key === 'ArrowLeft') {
        swiped('left', currentCard);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [started, swipedCount, finished, db]);


  const restartGame = () => {
    setFinished(false);
    // Note: We don't reset 'started', so it goes back to Game Loop, not Start Screen.
    // If you want to go back to Start Screen, setStarted(false).
    // Let's keep it in game loop for quicker replay.
    
    // Reshuffle on restart
    setDb(shuffleDeck(charactersData as Character[]));
    setUserVector({ warmth: 0, futurism: 0, chaos: 0 });
    setFinalStats(null);
    setSwipedCount(0);
    setLastDirection(undefined);
    setResult(null);
  };

  // Animation variants for the Card Wrapper
  const swipeVariants = {
    initial: { scale: 0.95, y: -20, opacity: 0 },
    animate: { scale: 1, y: 0, opacity: 1 },
    exit: (direction: string) => ({
      x: direction === 'left' ? -1000 : (direction === 'right' ? 1000 : 0),
      opacity: 0,
      scale: 0.8,
      transition: { duration: 0.3 }
    })
  };

  return (
    <div className="app">
      {!started ? (
        <StartScreen onStart={() => setStarted(true)} />
      ) : !finished ? (
        <div className="game-container">
           <header className="app-header">
             <h1>VibeFinder</h1>
           </header>
           <div className="card-stack">
             <AnimatePresence custom={lastDirection}>
               {[...db].slice(swipedCount, swipedCount + 2).reverse().map((character, index) => (
                  <motion.div
                    key={character.id}
                    className="card-container"
                    style={{ zIndex: index, perspective: 1000 }}
                    custom={lastDirection}
                    variants={swipeVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <Card 
                      character={character} 
                      onSwipe={swiped} 
                    />
                  </motion.div>
               ))}
             </AnimatePresence>
           </div>
           
           <div className="instructions">
              <p>Swipe Right to Vibe. Swipe Left to Skip.</p>
           </div>

           {lastDirection && (
             <h2 className="info-text">You swiped {lastDirection}</h2>
           )}
        </div>
      ) : (
        result && finalStats && <ResultView result={result} stats={finalStats} onRestart={restartGame} />
      )}
    </div>
  );
};

export default App;

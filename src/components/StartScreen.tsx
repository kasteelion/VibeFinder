import React from 'react';
import { motion } from 'framer-motion';
import './StartScreen.css';

interface StartScreenProps {
  onStart: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className="start-container">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="start-content"
      >
        <h1 className="start-title">VibeFinder</h1>
        <p className="start-subtitle">Discover your true aesthetic archetype.</p>
        
        <motion.button 
          className="start-btn"
          onClick={onStart}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Begin Experience
        </motion.button>
      </motion.div>
    </div>
  );
};

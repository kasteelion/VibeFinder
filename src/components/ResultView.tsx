import React from 'react';
import { motion } from 'framer-motion';
import './ResultView.css';

interface Archetype {
  id: string;
  title: string;
  description: string;
  result_image: string;
}

interface Vector3 {
  warmth: number;
  futurism: number;
  chaos: number;
}

interface ResultViewProps {
  result: Archetype;
  stats: Vector3; // Passed from App.tsx
  onRestart: () => void;
}

const StatBar: React.FC<{ 
  label: string; 
  leftLabel: string; 
  rightLabel: string; 
  value: number; 
  leftColor: string; 
  rightColor: string; 
  delay?: number;
}> = ({ label, leftLabel, rightLabel, value, leftColor, rightColor, delay = 0 }) => {
  // Clamp value between -10 and 10
  const clampedValue = Math.max(-10, Math.min(10, value));
  const absValue = Math.abs(clampedValue);
  const percentage = (absValue / 10) * 50; // Max 50% width from center
  
  return (
    <div className="stat-row">
      <div className="stat-header">
        <span className="axis-title">{label}</span>
        <span className="axis-value">{clampedValue > 0 ? '+' : ''}{Math.round(clampedValue)}</span>
      </div>
      
      <div className="stat-labels">
        <span style={{ color: leftColor }}>{leftLabel}</span>
        <span style={{ color: rightColor }}>{rightLabel}</span>
      </div>

      <div className="stat-track bidirectional">
        <div className="center-line" />
        <motion.div 
          className="stat-fill"
          initial={{ width: 0 }}
          animate={{ 
            width: `${percentage}%`,
            left: clampedValue >= 0 ? '50%' : undefined,
            right: clampedValue < 0 ? '50%' : undefined,
            backgroundColor: clampedValue >= 0 ? rightColor : leftColor
          }}
          transition={{ duration: 1, delay: 0.5 + delay, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};

export const ResultView: React.FC<ResultViewProps> = ({ result, stats, onRestart }) => {
  return (
    <motion.div 
      className="result-container"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="result-card">
        <div className="result-image" style={{ backgroundImage: `url("${result.result_image}")` }} />
        <div className="result-content">
          <h1>{result.title}</h1>
          <p className="description">{result.description}</p>
          
          <div className="vibe-stats">
            <h3>Vibe Spectrum</h3>
            <StatBar 
              label="Tone" 
              leftLabel="Cold" rightLabel="Warm" 
              value={stats.warmth} 
              leftColor="#00d2ff" rightColor="#ff7e5f"
              delay={0}
            />
            <StatBar 
              label="Era" 
              leftLabel="Past" rightLabel="Future" 
              value={stats.futurism} 
              leftColor="#f7b733" rightColor="#00f260"
              delay={0.2}
            />
            <StatBar 
              label="Energy" 
              leftLabel="Order" rightLabel="Chaos" 
              value={stats.chaos} 
              leftColor="#4facfe" rightColor="#e100ff"
              delay={0.4}
            />
          </div>

          <button className="restart-btn" onClick={onRestart}>
            Discover Again
          </button>
        </div>
      </div>
    </motion.div>
  );
};

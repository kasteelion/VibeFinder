// import TinderCard from 'react-tinder-card';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import './Card.css';

export interface Character {
  id: string;
  name: string;
  image: string;
  scores: {
    warmth: number;
    futurism: number;
    chaos: number;
  };
}

interface CardProps {
  character: Character;
  onSwipe: (direction: string, character: Character) => void;
  style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({ character, onSwipe, style }) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-150, 0, 150], [-20, 0, 20]); // Rotation Z
  const rotateY = useTransform(x, [-150, 0, 150], [-10, 0, 10]); // Rotation Y (3D turn)

  const handleDragEnd = (_: any, info: any) => {
    if (info.offset.x > 100) {
      onSwipe('right', character);
    } else if (info.offset.x < -100) {
      onSwipe('left', character);
    }
  };

  // Variants for exit animation
  return (
    <div className="card-container" style={{ ...style, perspective: 1000 }}>
        <motion.div
          className="card"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          style={{ 
            backgroundImage: `url(${character.image})`,
            backgroundColor: '#1a1a1a', 
            x,
            rotate,
            rotateY
          }}
          onDragEnd={handleDragEnd}
          whileHover={{ cursor: 'grab' }}
          whileTap={{ cursor: 'grabbing' }}
        >
        </motion.div>
    </div>
  );
};

import { motion } from 'motion/react';
import { Dices } from 'lucide-react';

interface DiceProps {
  value: number;
  isRolling: boolean;
  onRoll: () => void;
  disabled: boolean;
}

export default function Dice({ value, isRolling, onRoll, disabled }: DiceProps) {
  const diceFaces = [
    [], // 0 (not used)
    [4], // 1
    [0, 8], // 2
    [0, 4, 8], // 3
    [0, 2, 6, 8], // 4
    [0, 2, 4, 6, 8], // 5
    [0, 2, 3, 5, 6, 8], // 6
  ];

  return (
    <div className="flex flex-col items-center gap-4">
      <motion.button
        whileHover={!disabled ? { scale: 1.05 } : {}}
        whileTap={!disabled ? { scale: 0.95 } : {}}
        onClick={onRoll}
        disabled={disabled || isRolling}
        className={`relative w-24 h-24 rounded-2xl bg-white shadow-xl flex items-center justify-center cursor-pointer transition-opacity ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'opacity-100'
        }`}
        animate={
          isRolling
            ? {
                rotate: [0, 90, 180, 270, 360],
                x: [0, -10, 10, -10, 0],
                y: [0, 10, -10, 10, 0],
              }
            : { rotate: 0, x: 0, y: 0 }
        }
        transition={
          isRolling
            ? { duration: 0.5, repeat: Infinity, ease: "linear" }
            : { type: "spring", stiffness: 300, damping: 20 }
        }
      >
        {/* Dice Dots */}
        <div className="grid grid-cols-3 grid-rows-3 gap-1 w-16 h-16">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="flex items-center justify-center">
              {diceFaces[value].includes(i) && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-3 h-3 bg-neutral-900 rounded-full"
                />
              )}
            </div>
          ))}
        </div>
        
        {isRolling && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 rounded-2xl">
            <Dices className="w-10 h-10 text-blue-600 animate-bounce" />
          </div>
        )}
      </motion.button>
      <span className="text-sm font-medium text-neutral-400 uppercase tracking-widest">
        {isRolling ? 'Rolling...' : 'Click to Roll'}
      </span>
    </div>
  );
}

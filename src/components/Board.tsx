import { motion } from 'motion/react';
import { BOARD_SIZE, LADDERS, SNAKES, Player } from '../constants';
import { 
  ArrowUpRight, 
  TrendingDown,
  Star,
  Diamond,
  Crown,
  Heart,
  Zap,
  Ghost,
  Skull,
  Moon,
  User,
  Bot
} from 'lucide-react';
import Tooltip from './Tooltip';

interface BoardProps {
  players: Player[];
  currentPlayerIndex: number;
}

const ICON_MAP: Record<string, any> = {
  Star, Diamond, Crown, Heart, Zap, Ghost, Skull, Moon, User, Bot
};

export default function Board({ players, currentPlayerIndex }: BoardProps) {
  // Helper to get cell coordinates (0-9)
  const getCoords = (num: number) => {
    const zeroBased = num - 1;
    const row = Math.floor(zeroBased / BOARD_SIZE);
    const col = row % 2 === 0 
      ? zeroBased % BOARD_SIZE 
      : (BOARD_SIZE - 1) - (zeroBased % BOARD_SIZE);
    return { x: col, y: (BOARD_SIZE - 1) - row };
  };

  const getCellNumber = (row: number, col: number) => {
    const actualRow = (BOARD_SIZE - 1) - row;
    const isEvenRow = actualRow % 2 === 0;
    if (isEvenRow) {
      return actualRow * BOARD_SIZE + col + 1;
    } else {
      return actualRow * BOARD_SIZE + (BOARD_SIZE - 1 - col) + 1;
    }
  };

  const boardCells = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      boardCells.push(getCellNumber(r, c));
    }
  }

  return (
    <div className="relative aspect-square w-full max-w-[600px] bg-neutral-900 border-4 border-neutral-800 rounded-xl overflow-hidden shadow-2xl">
      {/* SVG Layer for Snakes and Ladders */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="ladderGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8b5e34" />
            <stop offset="50%" stopColor="#a67c52" />
            <stop offset="100%" stopColor="#8b5e34" />
          </linearGradient>
          <pattern id="snakePattern" x="0" y="0" width="2" height="2" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.8" fill="#166534" />
            <circle cx="1" cy="1" r="0.4" fill="#15803d" />
          </pattern>
        </defs>

        {/* Draw Ladders */}
        {Object.entries(LADDERS).map(([start, end]) => {
          const s = getCoords(Number(start));
          const e = getCoords(Number(end));
          const x1 = s.x * 10 + 5;
          const y1 = s.y * 10 + 5;
          const x2 = e.x * 10 + 5;
          const y2 = e.y * 10 + 5;
          
          const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
          const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
          
          return (
            <g key={`ladder-${start}`} transform={`translate(${x1}, ${y1}) rotate(${angle})`}>
              {/* Rails */}
              <rect x="0" y="-2" width={length} height="0.8" fill="url(#ladderGrad)" rx="0.2" />
              <rect x="0" y="1.2" width={length} height="0.8" fill="url(#ladderGrad)" rx="0.2" />
              {/* Rungs */}
              {[...Array(Math.floor(length / 3))].map((_, i) => (
                <rect 
                  key={i} 
                  x={(i + 1) * 3} y="-2" 
                  width="0.4" height="4" 
                  fill="#5c3d2e" 
                />
              ))}
            </g>
          );
        })}

        {/* Draw Snakes */}
        {Object.entries(SNAKES).map(([start, end]) => {
          const s = getCoords(Number(start));
          const e = getCoords(Number(end));
          const x1 = s.x * 10 + 5;
          const y1 = s.y * 10 + 5;
          const x2 = e.x * 10 + 5;
          const y2 = e.y * 10 + 5;
          
          const midX = (x1 + x2) / 2 + (x1 < x2 ? -8 : 8);
          const midY = (y1 + y2) / 2;
          
          return (
            <g key={`snake-${start}`}>
              {/* Snake Body */}
              <path 
                d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`} 
                fill="none" 
                stroke="#14532d" 
                strokeWidth="2.2" 
                strokeLinecap="round"
              />
              <path 
                d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`} 
                fill="none" 
                stroke="url(#snakePattern)" 
                strokeWidth="1.8" 
                strokeLinecap="round"
              />
              {/* Snake Head */}
              <g transform={`translate(${x1}, ${y1})`}>
                <ellipse cx="0" cy="0" rx="2" ry="1.5" fill="#14532d" />
                <circle cx="0.8" cy="-0.5" r="0.4" fill="white" />
                <circle cx="0.8" cy="0.5" r="0.4" fill="white" />
                {/* Tongue */}
                <path d="M 1.8 0 L 3.5 -0.5 M 1.8 0 L 3.5 0.5" stroke="#ef4444" strokeWidth="0.3" />
              </g>
            </g>
          );
        })}
      </svg>

      {/* Grid */}
      <div className="grid grid-cols-10 grid-rows-10 h-full w-full relative z-10">
        {boardCells.map((num) => {
          const isLadderStart = LADDERS[num];
          const isSnakeStart = SNAKES[num];
          
          return (
            <div
              key={num}
              className={`relative border border-neutral-800/40 flex items-center justify-center text-[10px] sm:text-xs font-bold transition-all ${
                num % 2 === 0 ? 'bg-neutral-800/30' : 'bg-neutral-900/30'
              } hover:bg-neutral-700/20`}
            >
              <span className="absolute top-1 left-1 opacity-20 font-mono">{num}</span>
              
              {isLadderStart && (
                <Tooltip content={`Ladder: Climb up to ${LADDERS[num]}`}>
                  <div className="flex flex-col items-center text-emerald-400/40 cursor-help">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </Tooltip>
              )}
              
              {isSnakeStart && (
                <Tooltip content={`Snake: Slide down to ${SNAKES[num]}`}>
                  <div className="flex flex-col items-center text-rose-500/40 cursor-help">
                    <TrendingDown className="w-4 h-4" />
                  </div>
                </Tooltip>
              )}

              {/* Player Tokens */}
              <div className="flex gap-1 flex-wrap justify-center items-center p-1">
                {players.map((player, idx) => {
                  const Icon = ICON_MAP[player.icon] || User;
                  const isActive = currentPlayerIndex === idx;
                  
                  return player.position === num && (
                    <motion.div
                      key={player.id}
                      layoutId={`player-${player.id}`}
                      className={`w-5 h-5 sm:w-8 sm:h-8 rounded-xl shadow-lg border-2 border-white/20 z-20 flex items-center justify-center text-white`}
                      style={{ backgroundColor: player.color }}
                      initial={false}
                      animate={{
                        ...(isActive ? {
                          scale: player.animationType === 'ladder' ? [1, 1.3, 1] : [1, 1.1, 1],
                          boxShadow: [
                            "0 0 0px rgba(255,255,255,0)",
                            "0 0 15px rgba(255,255,255,0.3)",
                            "0 0 0px rgba(255,255,255,0)"
                          ]
                        } : { scale: 1 }),
                        ...(player.animationType === 'snake' ? {
                          x: [0, -8, 8, -8, 0],
                          rotate: [0, -20, 20, -20, 0]
                        } : { x: 0, rotate: 0 }),
                        ...(player.animationType === 'ladder' ? {
                          y: [0, -10, 0],
                        } : { y: 0 })
                      }}
                      transition={{
                        layout: player.animationType === 'ladder' 
                          ? { type: "tween", ease: "circOut", duration: 1 }
                          : player.animationType === 'snake'
                            ? { type: "tween", ease: "linear", duration: 1.5 }
                            : { type: "spring", stiffness: 300, damping: 30 },
                        scale: { repeat: isActive && player.animationType === 'normal' ? Infinity : 0, duration: 2 },
                        boxShadow: { repeat: isActive && player.animationType === 'normal' ? Infinity : 0, duration: 2 },
                        x: { duration: 1.5, ease: "linear" },
                        rotate: { duration: 1.5, ease: "linear" },
                        y: { duration: 1, ease: "circOut" }
                      }}
                    >
                      <Icon className="w-3 h-3 sm:w-5 sm:h-5" />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

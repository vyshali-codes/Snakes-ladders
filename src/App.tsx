/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  RotateCcw, 
  User, 
  Bot, 
  Play, 
  ArrowUpRight, 
  TrendingDown,
  Star,
  Diamond,
  Crown,
  Heart,
  Zap,
  Ghost,
  Skull,
  Moon
} from 'lucide-react';
import { 
  INITIAL_PLAYERS, 
  LADDERS, 
  SNAKES, 
  TOTAL_CELLS, 
  Player 
} from './constants';
import Board from './components/Board';
import Dice from './components/Dice';
import { playSound } from './lib/sounds';

export default function App() {
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceValue, setDiceValue] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameMode, setGameMode] = useState<'pvp' | 'pvai'>('pvp');
  const [customizing, setCustomizing] = useState(false);

  const PRESET_COLORS = [
    '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'
  ];

  const PRESET_ICONS = [
    { name: 'Star', icon: Star },
    { name: 'Diamond', icon: Diamond },
    { name: 'Crown', icon: Crown },
    { name: 'Heart', icon: Heart },
    { name: 'Zap', icon: Zap },
    { name: 'Ghost', icon: Ghost },
    { name: 'Skull', icon: Skull },
    { name: 'Moon', icon: Moon },
  ];

  const currentPlayer = players[currentPlayerIndex];

  const resetGame = () => {
    setPlayers(INITIAL_PLAYERS.map(p => ({ ...p, position: 1 })));
    setCurrentPlayerIndex(0);
    setDiceValue(1);
    setWinner(null);
    setIsMoving(false);
    setIsRolling(false);
    setGameStarted(false);
    setCustomizing(false);
  };

  const handleMove = useCallback(async (roll: number) => {
    setIsMoving(true);
    let currentPos = currentPlayer.position;
    const targetPos = Math.min(currentPos + roll, TOTAL_CELLS);

    // Step-by-step movement animation
    for (let i = currentPos + 1; i <= targetPos; i++) {
      await new Promise(resolve => setTimeout(resolve, 200));
      playSound('move');
      setPlayers(prev => prev.map((p, idx) => 
        idx === currentPlayerIndex ? { ...p, position: i } : p
      ));
    }

    currentPos = targetPos;

    // Check for win
    if (currentPos === TOTAL_CELLS) {
      playSound('win');
      setWinner(currentPlayer);
      setIsMoving(false);
      return;
    }

    // Check for Snake or Ladder
    let finalPos = currentPos;
    let type: 'snake' | 'ladder' | null = null;

    if (LADDERS[currentPos]) {
      finalPos = LADDERS[currentPos];
      type = 'ladder';
    } else if (SNAKES[currentPos]) {
      finalPos = SNAKES[currentPos];
      type = 'snake';
    }

    if (type) {
      await new Promise(resolve => setTimeout(resolve, 500));
      playSound(type);
      
      // Set animation type before moving
      setPlayers(prev => prev.map((p, idx) => 
        idx === currentPlayerIndex ? { ...p, animationType: type } : p
      ));

      // Small delay to ensure animation type is registered
      await new Promise(resolve => setTimeout(resolve, 50));

      setPlayers(prev => prev.map((p, idx) => 
        idx === currentPlayerIndex ? { ...p, position: finalPos } : p
      ));

      // Wait for snake/ladder animation to finish
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Reset animation type
      setPlayers(prev => prev.map((p, idx) => 
        idx === currentPlayerIndex ? { ...p, animationType: 'normal' } : p
      ));
    }

    setIsMoving(false);
    
    // Next turn
    if (roll !== 6) {
      setCurrentPlayerIndex((prev) => (prev + 1) % players.length);
    }
  }, [currentPlayer, currentPlayerIndex, players.length]);

  const rollDice = () => {
    if (isRolling || isMoving || winner) return;

    setIsRolling(true);
    playSound('roll');
    // Simulate roll duration
    setTimeout(() => {
      const roll = Math.floor(Math.random() * 6) + 1;
      setDiceValue(roll);
      setIsRolling(false);
      handleMove(roll);
    }, 1000);
  };

  // AI Turn logic
  useEffect(() => {
    if (gameMode === 'pvai' && currentPlayer.type === 'ai' && !winner && !isMoving && !isRolling) {
      const timer = setTimeout(() => {
        rollDice();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [currentPlayerIndex, gameMode, winner, isMoving, isRolling]);

  const startGame = (mode: 'pvp' | 'pvai') => {
    setGameMode(mode);
    setPlayers(prev => prev.map((p, i) => ({
      ...p,
      type: mode === 'pvai' && i === 1 ? 'ai' : 'human',
      name: mode === 'pvai' && i === 1 ? 'Computer' : p.name
    })));
    setCustomizing(true);
  };

  const finalizeStart = () => {
    setGameStarted(true);
    setCustomizing(false);
  };

  const updatePlayerName = (id: number, name: string) => {
    setPlayers(prev => prev.map(p => p.id === id ? { ...p, name: name.slice(0, 15) } : p));
  };

  const updatePlayerColor = (id: number, color: string) => {
    setPlayers(prev => prev.map(p => p.id === id ? { ...p, color } : p));
  };

  const updatePlayerIcon = (id: number, icon: string) => {
    setPlayers(prev => prev.map(p => p.id === id ? { ...p, icon } : p));
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full space-y-8 bg-neutral-900/50 p-10 rounded-3xl border border-neutral-800 backdrop-blur-xl"
        >
          {!customizing ? (
            <>
              <div className="space-y-2">
                <h1 className="text-5xl font-display font-bold tracking-tighter text-white">
                  SERPENT & <span className="text-blue-500">STAIRCASE</span>
                </h1>
                <p className="text-neutral-400 font-sans">The classic board game reimagined.</p>
              </div>

              <div className="grid gap-4">
                <button
                  onClick={() => startGame('pvai')}
                  className="group relative flex items-center justify-between p-6 bg-neutral-800 hover:bg-neutral-700 rounded-2xl transition-all border border-neutral-700 hover:border-green-500/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-green-500/20 rounded-xl flex items-center justify-center text-green-500">
                      <Bot className="w-8 h-8" />
                    </div>
                    <div className="text-left">
                      <div className="text-xl font-bold text-white">Start Game</div>
                      <div className="text-sm text-neutral-500">Challenge the Computer</div>
                    </div>
                  </div>
                  <Play className="w-6 h-6 text-neutral-600 group-hover:text-green-500 transition-colors" />
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-8">
              <div className="space-y-2">
                <h2 className="text-3xl font-display font-bold text-white">CUSTOMIZE TOKENS</h2>
                <p className="text-neutral-400 text-sm">Choose your colors before we begin.</p>
              </div>

              <div className="space-y-8 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                {players.map((player) => (
                  <div key={player.id} className="space-y-4 text-left p-4 bg-neutral-800/50 rounded-2xl border border-neutral-700">
                    <div className="flex items-center gap-2 text-sm font-bold text-neutral-300 uppercase tracking-wider">
                      {player.type === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                      {player.type === 'ai' ? 'AI Opponent' : 'Your Name'}
                    </div>

                    <div className="space-y-2">
                      <input
                        type="text"
                        value={player.name}
                        onChange={(e) => updatePlayerName(player.id, e.target.value)}
                        placeholder="Enter name..."
                        className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <span className="text-[10px] text-neutral-500 font-bold uppercase">Color</span>
                      <div className="flex flex-wrap gap-2">
                        {PRESET_COLORS.map((color) => (
                          <button
                            key={color}
                            onClick={() => updatePlayerColor(player.id, color)}
                            className={`w-8 h-8 rounded-full transition-all ${
                              player.color === color 
                                ? 'ring-2 ring-white ring-offset-2 ring-offset-neutral-900 scale-110' 
                                : 'hover:scale-105 opacity-60 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] text-neutral-500 font-bold uppercase">Icon</span>
                      <div className="flex flex-wrap gap-2">
                        {PRESET_ICONS.map(({ name, icon: Icon }) => (
                          <button
                            key={name}
                            onClick={() => updatePlayerIcon(player.id, name)}
                            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                              player.icon === name 
                                ? 'bg-white text-neutral-900 scale-110' 
                                : 'bg-neutral-700 text-neutral-400 hover:text-white hover:bg-neutral-600'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={finalizeStart}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-600/20"
              >
                START GAME
              </button>
              
              <button
                onClick={() => setCustomizing(false)}
                className="text-sm text-neutral-500 hover:text-neutral-300 transition-colors"
              >
                Go Back
              </button>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row items-center justify-center p-4 sm:p-8 gap-8 lg:gap-16">
      {/* Game Board Section */}
      <div className="w-full max-w-[600px] space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            <span className="w-2 h-8 bg-blue-500 rounded-full" />
            GAME BOARD
          </h2>
          <button
            onClick={resetGame}
            className="p-2 hover:bg-neutral-800 rounded-full transition-colors text-neutral-400 hover:text-white"
            title="Restart Game"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
        <Board players={players} currentPlayerIndex={currentPlayerIndex} />
      </div>

      {/* Controls Section */}
      <div className="w-full max-w-sm flex flex-col gap-8">
        {/* Player Status */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Players</h3>
          <div className="grid gap-3">
            {players.map((player, idx) => (
              <motion.div
                key={player.id}
                animate={{
                  scale: currentPlayerIndex === idx ? 1.02 : 1,
                  opacity: currentPlayerIndex === idx ? 1 : 0.6,
                }}
                className={`p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${
                  currentPlayerIndex === idx
                    ? 'bg-neutral-800 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.1)]'
                    : 'bg-neutral-900/50 border-neutral-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-inner"
                    style={{ backgroundColor: player.color }}
                  >
                    {player.type === 'ai' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="font-bold text-white">{player.name}</div>
                    <div className="text-xs text-neutral-500">Position: {player.position}</div>
                  </div>
                </div>
                {currentPlayerIndex === idx && !winner && (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-2 h-2 bg-blue-500 rounded-full"
                  />
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Dice Section */}
        <div className="flex-1 flex flex-col items-center justify-center bg-neutral-900/50 rounded-3xl border border-neutral-800 p-8">
          <Dice 
            value={diceValue} 
            isRolling={isRolling} 
            onRoll={rollDice}
            disabled={isMoving || !!winner || (gameMode === 'pvai' && currentPlayer.type === 'ai')}
          />
        </div>

        {/* Game Info & Legend */}
        <div className="space-y-4">
          <div className="p-4 bg-neutral-900/30 rounded-2xl border border-neutral-800/50 text-center">
            <p className="text-sm text-neutral-500 italic">
              {winner 
                ? `Game Over! ${winner.name} won!` 
                : isMoving 
                  ? `${currentPlayer.name} is moving...`
                  : `${currentPlayer.name}'s turn to roll.`}
            </p>
          </div>

          <div className="p-4 bg-neutral-900/50 rounded-2xl border border-neutral-800 space-y-3">
            <h4 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Board Legend</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-emerald-500/20 rounded flex items-center justify-center text-emerald-500">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <span className="text-[10px] text-neutral-400 font-bold">LADDER: CLIMB UP</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-rose-500/20 rounded flex items-center justify-center text-rose-500">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <span className="text-[10px] text-neutral-400 font-bold">SNAKE: SLIDE DOWN</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Winner Modal */}
      <AnimatePresence>
        {winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-neutral-900 border border-neutral-800 p-10 rounded-3xl max-w-md w-full text-center space-y-6 shadow-2xl"
            >
              <div className="relative inline-block">
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="w-24 h-24 bg-yellow-500/20 rounded-full flex items-center justify-center text-yellow-500 mx-auto"
                >
                  <Trophy className="w-12 h-12" />
                </motion.div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold animate-bounce">
                  #1
                </div>
              </div>
              
              <div className="space-y-2">
                <h2 className="text-4xl font-display font-bold text-white">VICTORY!</h2>
                <p className="text-neutral-400">
                  Congratulations <span className="text-white font-bold">{winner.name}</span>, you've reached the top!
                </p>
              </div>

              <button
                onClick={resetGame}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
              >
                <RotateCcw className="w-5 h-5" />
                PLAY AGAIN
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../../context/GameContext';
import { Medal, DifficultyParams } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';

interface GameEngineProps {
  onComplete: (score: number, medal: Medal) => void;
}

// Helper to calculate average and medal based on difficulty
const calculateMultiRoundResult = (times: number[], goldThreshold: number, onComplete: any) => {
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    let medal = Medal.BRONZE;
    if (avg < goldThreshold) medal = Medal.GOLD;
    else if (avg < goldThreshold * 1.5) medal = Medal.SILVER;
    onComplete(Math.floor(avg), medal);
};

// --- 1. REACTION BASE: Now Multi-Round (3-5 Rounds) ---
const ReactionBase: React.FC<GameEngineProps & { mode: 'GREEN' | 'SHAPE' | 'DOUBLE' | 'WORD', params: DifficultyParams }> = ({ onComplete, mode, params }) => {
  const [round, setRound] = useState(1);
  const totalRounds = params.rounds || 3;
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  
  const [state, setState] = useState<'WAIT' | 'GO' | 'EARLY' | 'DONE' | 'NEXT'>('WAIT');
  const [shape, setShape] = useState<'SQUARE' | 'CIRCLE'>('SQUARE');
  const [word, setWord] = useState<string>('PARE');
  
  const startTime = useRef(0);
  const clickCount = useRef(0);
  const timer = useRef<number>(0);
  const goldThreshold = params.targetTime || 400;

  useEffect(() => {
    if (state === 'WAIT') {
        startRound();
    }
    return () => clearTimeout(timer.current);
  }, [state, round]);

  const startRound = () => {
    const delay = 2000 + Math.random() * 3000;
    timer.current = window.setTimeout(() => {
      // Trigger Logic
      if (mode === 'SHAPE') setShape('CIRCLE');
      if (mode === 'WORD') setWord('VAI'); // Simplified for consistency
      
      startTime.current = Date.now();
      clickCount.current = 0;
      setState('GO');
    }, delay);
  };

  const handleTap = () => {
    if (state === 'DONE' || state === 'NEXT') return;

    if (state === 'WAIT') {
      clearTimeout(timer.current);
      setState('EARLY');
      // Punishment: Add 1000ms penalty and restart round
      setTimeout(() => {
          setState('WAIT');
      }, 1000);
      return;
    }

    if (state === 'GO') {
      if (mode === 'DOUBLE') {
        clickCount.current++;
        if (clickCount.current < 2) return; 
      }

      const reaction = Date.now() - startTime.current;
      const newTimes = [...reactionTimes, reaction];
      setReactionTimes(newTimes);

      if (round < totalRounds) {
          setState('NEXT');
          setTimeout(() => {
              setRound(r => r + 1);
              setShape('SQUARE'); // Reset shape
              setWord('PARE');    // Reset word
              setState('WAIT');
          }, 1000);
      } else {
          setState('DONE');
          calculateMultiRoundResult(newTimes, goldThreshold, onComplete);
      }
    }
  };

  return (
    <div onPointerDown={handleTap} className={`w-full h-full flex flex-col items-center justify-center cursor-pointer transition-colors duration-200 ${state === 'GO' && mode === 'GREEN' ? 'bg-green-500' : 'bg-gray-800'}`}>
       
       <div className="absolute top-8 text-white/50 font-bold text-sm uppercase tracking-widest">
           Rodada {round} / {totalRounds}
       </div>

       {state === 'WAIT' && mode === 'GREEN' && <div className="text-white text-4xl font-black animate-pulse">ESPERE...</div>}
       {state === 'NEXT' && <div className="text-white text-2xl font-bold">Muito bem! Próxima...</div>}
       {state === 'EARLY' && <div className="text-yellow-500 text-4xl font-black text-center">CEDO DEMAIS!<br/><span className="text-sm">Tente de novo</span></div>}
       
       {mode === 'SHAPE' && (
           <div className={`w-40 h-40 bg-blue-500 transition-all duration-0 ${state === 'GO' || shape === 'CIRCLE' ? 'rounded-full bg-red-500' : 'rounded-none'}`} />
       )}

       {mode === 'WORD' && (
           <h1 className={`text-6xl font-black ${state === 'GO' ? 'text-green-500' : 'text-red-500'}`}>{state === 'WAIT' ? 'PARE' : word}</h1>
       )}
       
       {mode === 'DOUBLE' && state === 'GO' && (
           <h1 className="text-white text-5xl font-black">2x TOQUE!</h1>
       )}
    </div>
  );
};

// 2. GRID SELECTION BASE: Expanded items or Multiple Boards
const GridGameBase: React.FC<GameEngineProps & { mode: 'ORDER_NUM' | 'ORDER_ALPHA' | 'ODD' | 'MATCH', params: DifficultyParams }> = ({ onComplete, mode, params }) => {
  const [items, setItems] = useState<any[]>([]);
  const [nextTarget, setNextTarget] = useState<number>(0);
  const [round, setRound] = useState(1);
  const totalRounds = (mode === 'ODD' || mode === 'MATCH') ? (params.rounds || 5) : 1;
  const startTime = useRef(0);
  
  useEffect(() => {
    setupBoard();
    if (round === 1) startTime.current = Date.now();
  }, [mode, params.itemCount, round]);

  const setupBoard = () => {
    const count = params.itemCount || 16;
    let newItems = [];

    if (mode === 'ORDER_NUM') {
      newItems = Array.from({length: count}, (_, i) => i + 1).sort(() => Math.random() - 0.5);
      setNextTarget(1);
    } else if (mode === 'ORDER_ALPHA') {
      const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split(''); // Expanded char set if needed
      newItems = alphabet.slice(0, count).sort(() => Math.random() - 0.5);
      setNextTarget(0);
    } else if (mode === 'ODD') {
      const common = "😐";
      const odd = "😶";
      newItems = Array(count).fill(common);
      const oddIdx = Math.floor(Math.random() * count);
      newItems[oddIdx] = odd;
      setNextTarget(oddIdx);
    }
    setItems(newItems);
  };

  const handleTap = (item: any, index: number) => {
    if (mode === 'ORDER_NUM') {
      if (item === nextTarget) {
        if (item === items.length) finishGame();
        else setNextTarget(n => n + 1);
      }
    } else if (mode === 'ORDER_ALPHA') {
      const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split('');
      if (item === alphabet[nextTarget]) {
        if (nextTarget === items.length - 1) finishGame();
        else setNextTarget(n => n + 1);
      }
    } else if (mode === 'ODD') {
       if (index === nextTarget) {
           if (round < totalRounds) {
               setRound(r => r + 1);
           } else {
               finishGame();
           }
       }
    }
  };

  const finishGame = () => {
    const time = Date.now() - startTime.current;
    // Dynamic difficulty calculation based on item count/rounds
    const count = params.itemCount || 16;
    const baseTimePerAction = 700; 
    const parTime = mode === 'ODD' 
        ? (totalRounds * 1500) 
        : (count * baseTimePerAction); 

    let medal = Medal.BRONZE;
    if (time < parTime * 0.7) medal = Medal.GOLD;
    else if (time < parTime) medal = Medal.SILVER;
    onComplete(time, medal);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-indigo-900">
      {totalRounds > 1 && (
          <div className="mb-4 text-white/70 font-bold uppercase">Rodada {round} / {totalRounds}</div>
      )}
      <div className={`grid gap-2 w-full max-w-sm transition-all duration-300
         ${items.length > 20 ? 'grid-cols-6' : items.length > 12 ? 'grid-cols-5' : 'grid-cols-4'}
      `}>
        {items.map((item, i) => {
           const isHidden = (mode === 'ORDER_NUM' && item < nextTarget) || 
                            (mode === 'ORDER_ALPHA' && item < "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[nextTarget] && typeof item === 'string' && item.length === 1);
           
           return (
            <button 
              key={i + '-' + round} // Force re-render on round change
              onPointerDown={() => handleTap(item, i)}
              className={`aspect-square bg-white rounded-md font-bold text-lg text-indigo-900 shadow-sm active:scale-90 transition-all flex items-center justify-center
                 ${isHidden ? 'opacity-0 pointer-events-none' : 'opacity-100'}
              `}
            >
              {item}
            </button>
           );
        })}
      </div>
    </div>
  );
};

// 3. SEQUENCE MEMORY BASE: Progressive Difficulty (3 Rounds)
const SequenceGameBase: React.FC<GameEngineProps & { mode: 'SIMON' | 'NUMBERS', params: DifficultyParams }> = ({ onComplete, mode, params }) => {
  const [round, setRound] = useState(1);
  const totalRounds = 3; // Progressive: Easy -> Medium -> Hard
  const [sequence, setSequence] = useState<number[]>([]);
  const [step, setStep] = useState(0); 
  const [phase, setPhase] = useState<'SHOW' | 'INPUT' | 'SUCCESS'>('SHOW');
  const [activeFlash, setActiveFlash] = useState<number | null>(null);
  const [numberToShow, setNumberToShow] = useState<string>(''); 

  useEffect(() => {
    startSequence();
  }, [round]);

  const startSequence = () => {
    setPhase('SHOW');
    setStep(0);
    // Increase length by round
    const baseLen = params.sequenceLength || 3;
    const len = baseLen + (round - 1);
    
    const seq = Array.from({length: len}, () => Math.floor(Math.random() * (mode === 'SIMON' ? 4 : 10)));
    setSequence(seq);

    if (mode === 'SIMON') {
      let i = 0;
      const interval = setInterval(() => {
        setActiveFlash(seq[i]);
        setTimeout(() => setActiveFlash(null), 500);
        i++;
        if (i >= len) {
          clearInterval(interval);
          setTimeout(() => setPhase('INPUT'), 1000);
        }
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setNumberToShow(seq.join(''));
      // Show time increases slightly with length
      setTimeout(() => {
        setNumberToShow('');
        setPhase('INPUT');
      }, 2000 + (len * 500));
    }
  };

  const handleInput = (val: number) => {
    if (phase !== 'INPUT') return;
    
    if (val === sequence[step]) {
      if (step === sequence.length - 1) {
        // Round Complete
        if (round < totalRounds) {
             setPhase('SUCCESS');
             setTimeout(() => {
                 setRound(r => r + 1);
             }, 1500);
        } else {
             onComplete(100, Medal.GOLD);
        }
      } else {
        setStep(s => s + 1);
      }
    } else {
      onComplete(0, Medal.NONE); // Fail resets
    }
  };

  if (mode === 'NUMBERS') {
     return (
       <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 text-white">
         <div className="absolute top-8 font-bold text-gray-500">Nível {round} / {totalRounds}</div>
         
         {phase === 'SHOW' && <h1 className="text-6xl font-black tracking-widest animate-pulse">{numberToShow}</h1>}
         {phase === 'SUCCESS' && <h1 className="text-4xl font-bold text-green-400">Correto!</h1>}
         {phase === 'INPUT' && (
           <div className="grid grid-cols-3 gap-4 w-64">
             {[1,2,3,4,5,6,7,8,9,0].map(n => (
               <button key={n} onPointerDown={() => handleInput(n)} className={`bg-gray-700 p-4 rounded-full text-2xl font-bold active:bg-indigo-500 ${n===0 ? 'col-start-2' : ''}`}>{n}</button>
             ))}
           </div>
         )}
       </div>
     );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 relative">
      <div className="absolute top-8 font-bold text-gray-500 mb-8">Nível {round} / {totalRounds}</div>
      {phase === 'SUCCESS' && <div className="absolute top-20 text-green-400 font-bold text-xl animate-bounce">Muito Bem!</div>}
      
      <div className="grid grid-cols-2 gap-4 w-64 h-64">
        {[0,1,2,3].map(i => (
          <button 
            key={i}
            onPointerDown={() => handleInput(i)}
            className={`rounded-2xl transition-all duration-100
              ${i===0 ? 'bg-red-500' : i===1 ? 'bg-blue-500' : i===2 ? 'bg-green-500' : 'bg-yellow-400'}
              ${activeFlash === i ? 'brightness-150 scale-105 shadow-[0_0_30px_rgba(255,255,255,0.5)]' : 'brightness-75'}
              ${phase !== 'INPUT' ? 'pointer-events-none' : ''}
            `} 
          />
        ))}
      </div>
    </div>
  );
};

// 4. CONTROL BASE: Long Duration (10s - 30s)
const ControlGameBase: React.FC<GameEngineProps & { mode: 'HOLD' | 'NO_TOUCH' | 'PRECISE', params: DifficultyParams }> = ({ onComplete, mode, params }) => {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const startTime = useRef(0);
  const animationFrame = useRef(0);
  const duration = params.targetTime || 10000; // Increased base duration

  useEffect(() => {
    if (mode === 'NO_TOUCH') {
      const start = Date.now();
      const loop = () => {
        const elapsed = Date.now() - start;
        const p = Math.min(100, (elapsed / duration) * 100);
        setProgress(p);
        if (p < 100) animationFrame.current = requestAnimationFrame(loop);
        else onComplete(100, Medal.GOLD);
      };
      loop();
    }
    return () => cancelAnimationFrame(animationFrame.current);
  }, [mode, duration]);

  const startHold = () => {
    if (mode !== 'HOLD' && mode !== 'PRECISE') return;
    setHolding(true);
    startTime.current = Date.now();
    
    const loop = () => {
       const elapsed = Date.now() - startTime.current;
       const p = (elapsed / duration) * 100;
       setProgress(p);
       if (mode === 'HOLD' && p >= 100) {
         onComplete(100, Medal.GOLD);
       } else {
         animationFrame.current = requestAnimationFrame(loop);
       }
    };
    loop();
  };

  const endHold = () => {
    setHolding(false);
    cancelAnimationFrame(animationFrame.current);
    
    if (mode === 'PRECISE') {
       const elapsed = Date.now() - startTime.current;
       const diff = Math.abs(elapsed - duration);
       const tol = params.tolerance || 300;
       
       if (diff <= tol) onComplete(100, Medal.GOLD);
       else if (diff <= tol * 2) onComplete(80, Medal.SILVER);
       else onComplete(0, Medal.NONE); // Strict fail
    } else if (mode === 'HOLD' && progress < 100) {
       onComplete(0, Medal.NONE); // Fail if release early
    }
  };

  const failNoTouch = () => {
    if (mode === 'NO_TOUCH') onComplete(0, Medal.NONE);
  };

  return (
    <div onPointerDown={failNoTouch} className={`w-full h-full flex flex-col items-center justify-center ${mode === 'NO_TOUCH' ? 'bg-red-600' : 'bg-orange-50'}`}>
        {mode === 'NO_TOUCH' && <h1 className="text-white text-4xl font-black mb-8">NÃO TOQUE!</h1>}
        
        {mode === 'PRECISE' && <div className="text-6xl font-black text-orange-900 mb-8">{(progress / 100 * (duration/1000)).toFixed(1)}s</div>}

        <div className="relative">
             {mode !== 'NO_TOUCH' && (
               <button 
                 onPointerDown={startHold} 
                 onPointerUp={endHold}
                 onPointerLeave={endHold}
                 className="w-48 h-48 rounded-full bg-orange-500 text-white font-bold text-xl shadow-xl active:scale-95 transition-transform flex flex-col items-center justify-center p-4 text-center leading-tight"
               >
                 {mode === 'PRECISE' ? `PARE EM ${(duration/1000).toFixed(0)}s` : holding ? 'SEGURE...' : 'PRESSIONE'}
                 {mode === 'HOLD' && holding && <span className="text-xs mt-2 block font-normal opacity-80">Não solte!</span>}
               </button>
             )}
             
             {/* Progress Ring */}
             <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 pointer-events-none -rotate-90">
                <circle cx="128" cy="128" r="120" stroke="rgba(0,0,0,0.1)" strokeWidth="12" fill="none" />
                <circle cx="128" cy="128" r="120" stroke={mode === 'NO_TOUCH' ? 'white' : '#c2410c'} strokeWidth="12" fill="none" 
                  strokeDasharray={753}
                  strokeDashoffset={753 - (753 * Math.min(progress, 100)) / 100}
                />
             </svg>
        </div>
        {mode === 'NO_TOUCH' && <div className="mt-8 text-white font-bold animate-pulse text-lg">{(duration/1000).toFixed(0)} segundos de resistência</div>}
    </div>
  );
};

// 5. TARGET BASE: Multi-Target (3-5 Targets)
const TargetGameBase: React.FC<GameEngineProps & { mode: 'STATIC' | 'DISAPPEAR', params: DifficultyParams }> = ({ onComplete, mode, params }) => {
  const [round, setRound] = useState(1);
  const totalRounds = params.rounds || 5;
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({x: 50, y: 50});
  const startTime = useRef(0);
  const timeout = useRef<number>(0);
  const [times, setTimes] = useState<number[]>([]);

  useEffect(() => {
     startRound();
     return () => clearTimeout(timeout.current);
  }, [round]);

  const startRound = () => {
     setVisible(false);
     // Wait random time then show
     timeout.current = window.setTimeout(() => {
        setPos({ x: 15 + Math.random() * 70, y: 15 + Math.random() * 70 });
        setVisible(true);
        startTime.current = Date.now();
        
        // Auto fail if too slow
        const limit = params.targetTime || 2000;
        timeout.current = window.setTimeout(() => {
           if (visible) onComplete(0, Medal.NONE);
        }, limit);

     }, 500 + Math.random() * 1000); // Faster pacing between targets
  };

  const tap = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if (!visible) return;
    const time = Date.now() - startTime.current;
    
    const newTimes = [...times, time];
    setTimes(newTimes);
    setVisible(false);
    clearTimeout(timeout.current);

    if (round < totalRounds) {
        setRound(r => r + 1);
    } else {
        calculateMultiRoundResult(newTimes, (params.targetTime || 1000) * 0.4, onComplete);
    }
  };

  return (
    <div className="w-full h-full bg-slate-900 relative">
       <div className="absolute top-8 left-0 w-full text-center text-white/50 font-bold uppercase pointer-events-none">
           Alvo {round} / {totalRounds}
       </div>
       {visible && (
         <div 
           onPointerDown={tap}
           style={{ top: `${pos.y}%`, left: `${pos.x}%` }}
           className={`absolute w-24 h-24 rounded-full cursor-pointer transform -translate-x-1/2 -translate-y-1/2 shadow-lg border-4 border-white active:scale-90 transition-transform
              ${mode === 'STATIC' ? 'bg-red-500' : 'bg-white opacity-80 animate-pulse'}
           `}
         />
       )}
    </div>
  );
};

// 6. COUNT GAME: 3 Rounds
const CountGame: React.FC<GameEngineProps & { params: DifficultyParams }> = ({ onComplete, params }) => {
  const [round, setRound] = useState(1);
  const totalRounds = 3;
  const [phase, setPhase] = useState<'SHOW' | 'INPUT'>('SHOW');
  const [count, setCount] = useState(0);

  useEffect(() => {
    startRound();
  }, [round]);

  const startRound = () => {
    setPhase('SHOW');
    const num = Math.floor(Math.random() * (params.itemCount || 5)) + 3 + round; // Harder each round
    setCount(num);
    setTimeout(() => setPhase('INPUT'), params.speed || 1500);
  };

  const answer = (val: number) => {
    if (val === count) {
        if (round < totalRounds) {
            setRound(r => r + 1);
        } else {
            onComplete(100, Medal.GOLD);
        }
    } else {
        onComplete(0, Medal.NONE);
    }
  };

  return (
    <div className="w-full h-full bg-blue-600 flex flex-col items-center justify-center p-4">
      <div className="absolute top-8 text-white/50 font-bold uppercase">Rodada {round} / {totalRounds}</div>
      {phase === 'SHOW' ? (
        <div className="grid grid-cols-4 gap-4 animate-pulse">
           {Array.from({length: count}).map((_, i) => (
             <div key={i} className="w-10 h-10 bg-white rounded-full shadow-lg" />
           ))}
        </div>
      ) : (
        <>
          <h2 className="text-white text-2xl font-bold mb-8">Quantos Círculos?</h2>
          <div className="grid grid-cols-4 gap-3">
             {Array.from({length: 12}, (_, i) => i + 3).map(n => (
               <button key={n} onPointerDown={() => answer(n)} className="bg-white text-blue-600 font-black text-xl p-4 rounded-xl shadow-md active:bg-blue-100">{n}</button>
             ))}
          </div>
        </>
      )}
    </div>
  );
};

// --- MAIN ENGINE ROUTER ---
export const GameEngine: React.FC<GameEngineProps> = ({ onComplete }) => {
  const { dailyChallenge, difficultyParams } = useGame();
  const id = dailyChallenge.id;

  // Reflex
  if (id === 'reflex_green') return <ReactionBase onComplete={onComplete} mode="GREEN" params={difficultyParams} />;
  if (id === 'reflex_shape') return <ReactionBase onComplete={onComplete} mode="SHAPE" params={difficultyParams} />;
  if (id === 'reflex_double') return <ReactionBase onComplete={onComplete} mode="DOUBLE" params={difficultyParams} />;
  if (id === 'reflex_color_word') return <ReactionBase onComplete={onComplete} mode="WORD" params={difficultyParams} />;
  if (id === 'reflex_circle') return <TargetGameBase onComplete={onComplete} mode="STATIC" params={difficultyParams} />;
  if (id === 'reflex_disappear') return <TargetGameBase onComplete={onComplete} mode="DISAPPEAR" params={difficultyParams} />;

  // Attention
  if (id === 'attention_numbers') return <GridGameBase onComplete={onComplete} mode="ORDER_NUM" params={difficultyParams} />;
  if (id === 'attention_letters') return <GridGameBase onComplete={onComplete} mode="ORDER_ALPHA" params={difficultyParams} />;
  if (id === 'attention_odd') return <GridGameBase onComplete={onComplete} mode="ODD" params={difficultyParams} />;
  if (id === 'attention_count') return <CountGame onComplete={onComplete} params={difficultyParams} />;
  if (id === 'attention_match' || id === 'attention_stroop') return <GridGameBase onComplete={onComplete} mode="ODD" params={difficultyParams} />;

  // Memory
  if (id === 'memory_simon') return <SequenceGameBase onComplete={onComplete} mode="SIMON" params={difficultyParams} />;
  if (id === 'memory_numbers') return <SequenceGameBase onComplete={onComplete} mode="NUMBERS" params={difficultyParams} />;
  if (id === 'memory_position' || id === 'memory_path' || id === 'memory_missing') return <SequenceGameBase onComplete={onComplete} mode="SIMON" params={difficultyParams} />; 

  // Control
  if (id === 'control_hold') return <ControlGameBase onComplete={onComplete} mode="HOLD" params={difficultyParams} />;
  if (id === 'control_donottouch') return <ControlGameBase onComplete={onComplete} mode="NO_TOUCH" params={difficultyParams} />;
  if (id === 'control_precise') return <ControlGameBase onComplete={onComplete} mode="PRECISE" params={difficultyParams} />;
  if (id === 'control_trace') return <ControlGameBase onComplete={onComplete} mode="HOLD" params={difficultyParams} />;

  return <ReactionBase onComplete={onComplete} mode="GREEN" params={difficultyParams} />;
};

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Star, Zap, Skull, Trophy, Heart } from 'lucide-react';

interface PrismaAllStarsProps {
  onBack: () => void;
}

type Character = {
  name: string;
  emoji: string;
  visualPos: string;
  ability: string;
};

const CHARACTERS: Character[] = [
  { name: 'Pomipom', emoji: '🚀', visualPos: '50% 75%', ability: 'Gravidade NASA' },
  { name: 'Jaxon', emoji: '🐰', visualPos: '85% 20%', ability: 'Velocidade Rainbow' },
  { name: 'Prismon', emoji: '👁️', visualPos: '10% 25%', ability: 'Visão Digital' },
  { name: 'Líder Vermelho', emoji: '👔', visualPos: '30% 75%', ability: 'Comando Elite' },
  { name: 'Triângulo Rosa', emoji: '🔻', visualPos: '85% 65%', ability: 'Aceleração Geo' },
  { name: 'Coelho Rainbow', emoji: '🌈', visualPos: '80% 20%', ability: 'Voo Prismático' },
];

function CharacterVisual({ char, size = 'md' }: { char: Character, size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'h-10 w-10', md: 'h-16 w-16', lg: 'h-24 w-24' };
  const isCustom = char.name === 'Líder Vermelho' || char.name === 'Prismon';
  const imgSrc = char.name === 'Pomipom' ? 'input_file_0.png' : (isCustom ? 'input_file_2.png' : "https://f8.media.fandom.com/pt-br/images/8/8e/The_Amazing_Digital_Circus_-_Main_Cast.png");
  
  return (
    <div className={`relative overflow-hidden rounded-full border-2 border-circus-red/30 ${sizes[size]}`}>
      <img 
        src={imgSrc}
        className={`absolute max-w-none ${(isCustom || char.name === 'Pomipom') ? 'w-full h-full object-cover' : ''}`}
        style={(isCustom || char.name === 'Pomipom') ? {} : { width: '500%', height: '500%', objectPosition: char.visualPos }}
        alt={char.name}
      />
    </div>
  );
}

export function PrismaAllStars({ onBack }: PrismaAllStarsProps) {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [selectedChar, setSelectedChar] = useState<Character>(CHARACTERS[0]);
  const [score, setScore] = useState(0);
  const [hp, setHp] = useState(3);
  const [playerX, setPlayerX] = useState(150);
  const [items, setItems] = useState<{ id: number; x: number; y: number; type: 'star' | 'glitch' }[]>([]);
  
  const gameRef = useRef<HTMLDivElement>(null);

  const startGame = (char: Character) => {
    setSelectedChar(char);
    setScore(0);
    setHp(3);
    setPlayerX(150);
    setItems([]);
    setGameState('playing');
  };

  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      const newItem = {
        id: Date.now(),
        x: Math.random() * 280,
        y: -50,
        type: Math.random() > 0.8 ? 'glitch' : 'star' as 'star' | 'glitch'
      };
      setItems(prev => [...prev, newItem]);
    }, 800);

    return () => clearInterval(interval);
  }, [gameState]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const moveInterval = setInterval(() => {
      setItems(prev => {
        const nextItems = prev.map(item => ({ ...item, y: item.y + 5 }))
          .filter(item => item.y < 500);

        // Collision check
        nextItems.forEach((item, index) => {
          if (item.y > 400 && item.y < 460 && Math.abs(item.x - playerX) < 40) {
            if (item.type === 'star') {
              setScore(s => s + 10);
            } else {
              setHp(h => {
                if (h <= 1) setGameState('gameover');
                return h - 1;
              });
            }
            nextItems.splice(index, 1);
          }
        });

        return nextItems;
      });
    }, 20);

    return () => clearInterval(moveInterval);
  }, [gameState, playerX]);

  const handleTouch = (e: React.TouchEvent) => {
    if (gameRef.current) {
      const rect = gameRef.current.getBoundingClientRect();
      const touchX = e.touches[0].clientX - rect.left;
      setPlayerX(Math.max(20, Math.min(280, touchX)));
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto p-4 glass-morphism rounded-3xl border-4 border-circus-red bg-zinc-950 h-[600px] relative overflow-hidden select-none">
      <div className="flex justify-between w-full mb-4 z-10">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-500 hover:text-white">
          <ChevronLeft className="h-4 w-4" /> Fugir
        </Button>
        <div className="flex gap-2">
          {Array.from({ length: hp }).map((_, i) => <Heart key={i} className="h-4 w-4 text-red-600 fill-red-600" />)}
        </div>
        <div className="text-white font-display text-xl">{score}</div>
      </div>

      {gameState === 'menu' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/90 p-6">
          <h2 className="text-2xl font-display font-bold text-circus-red mb-6 uppercase tracking-widest">Escolha seu Prisma</h2>
          <div className="grid grid-cols-3 gap-4">
            {CHARACTERS.map(char => (
              <button key={char.name} onClick={() => startGame(char)} className="flex flex-col items-center gap-2 group">
                <CharacterVisual char={char} />
                <span className="text-[10px] text-white font-bold">{char.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {gameState === 'gameover' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/95">
          <Skull className="h-20 w-20 text-zinc-600 mb-4" />
          <h2 className="text-4xl text-white font-display font-bold">ABSTRAKTO!</h2>
          <p className="text-zinc-500 mb-8">Sua mente foi fragmentada.</p>
          <Button onClick={() => setGameState('menu')} className="bg-circus-red">Tentar Novamente</Button>
        </div>
      )}

      <div 
        ref={gameRef}
        className="w-full flex-grow bg-zinc-900/50 rounded-2xl relative overflow-hidden touch-none"
        onTouchMove={handleTouch}
      >
        <AnimatePresence>
          {items.map(item => (
            <motion.div 
              key={item.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute"
              style={{ left: item.x, top: item.y }}
            >
              {item.type === 'star' ? (
                <Star className="text-circus-yellow fill-circus-yellow h-8 w-8" />
              ) : (
                <Zap className="text-circus-purple fill-circus-purple h-8 w-8 animate-pulse" />
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        <motion.div 
          animate={{ x: playerX - 30 }}
          className="absolute bottom-10"
        >
          <CharacterVisual char={selectedChar} size="lg" />
        </motion.div>
      </div>

      <div className="mt-4 text-[10px] text-zinc-500 uppercase font-mono tracking-widest italic text-center px-4">
        {selectedChar.name === 'Pomipom' ? "Usando Traje de Exploração NASA • " : ""}
        Arraste para mover • Colete Estrelas • Evite Raios
      </div>
    </div>
  );
}

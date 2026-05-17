import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, RotateCcw } from 'lucide-react';

interface RPSGameProps {
  onBack: () => void;
}

type Choice = 'Pedra' | 'Papel' | 'Tesoura';

export function RockPaperScissors({ onBack }: RPSGameProps) {
  const [userChoice, setUserChoice] = useState<Choice | null>(null);
  const [computerChoice, setComputerChoice] = useState<Choice | null>(null);
  const [result, setResult] = useState<string>('');

  const choices: Choice[] = ['Pedra', 'Papel', 'Tesoura'];
  const emojis = { Pedra: '🪨', Papel: '📄', Tesoura: '✂️' };

  const play = (choice: Choice) => {
    setUserChoice(choice);
    const computer = choices[Math.floor(Math.random() * 3)];
    setComputerChoice(computer);

    if (choice === computer) setResult('Empate!');
    else if (
      (choice === 'Pedra' && computer === 'Tesoura') ||
      (choice === 'Papel' && computer === 'Pedra') ||
      (choice === 'Tesoura' && computer === 'Papel')
    ) {
      setResult('Você Venceu!');
    } else {
      setResult('O Prisma Venceu!');
    }
  };

  const reset = () => {
    setUserChoice(null);
    setComputerChoice(null);
    setResult('');
  };

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-sm">
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <h1 className="text-lg font-display uppercase tracking-widest text-white">Pedra Papel Tesoura</h1>
        <Button variant="ghost" size="icon" onClick={reset} className="text-zinc-400">
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex gap-4 w-full h-40 items-center justify-center relative">
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs uppercase text-zinc-500">Você</span>
          <div className="text-6xl p-4 bg-zinc-900 rounded-2xl border border-white/5 h-24 w-24 flex items-center justify-center">
            {userChoice ? emojis[userChoice] : '?'}
          </div>
        </div>
        
        <div className="text-xl font-display text-circus-red">VS</div>

        <div className="flex flex-col items-center gap-2">
          <span className="text-xs uppercase text-zinc-500">Prisma</span>
          <div className="text-6xl p-4 bg-zinc-900 rounded-2xl border border-white/5 h-24 w-24 flex items-center justify-center">
            {computerChoice ? emojis[computerChoice] : '?'}
          </div>
        </div>
      </div>

      {result ? (
        <div className="text-center space-y-4">
          <p className="text-2xl font-display text-white uppercase tracking-widest">{result}</p>
          <Button onClick={reset} variant="outline">Jogar Novamente</Button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 w-full">
          {choices.map(choice => (
            <Button 
              key={choice} 
              variant="secondary"
              className="h-20 flex flex-col gap-1 border border-white/5 hover:border-circus-red/50"
              onClick={() => play(choice)}
            >
              <span className="text-2xl">{emojis[choice]}</span>
              <span className="text-[10px] uppercase font-bold">{choice}</span>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

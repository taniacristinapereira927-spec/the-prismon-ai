import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChevronLeft, RotateCcw, Brain, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PrismaTriviaProps {
  onBack: () => void;
}

const QUESTIONS = [
  {
    id: 1,
    question: "Quem é o administrador central do Prisma Digital?",
    options: ["The Prismon AI", "Caine", "Pomipom", "O Vazio"],
    answer: "The Prismon AI"
  },
  {
    id: 2,
    question: "O Prisma Digital é livremente inspirado em qual obra?",
    options: ["The Amazing Digital Circus", "Adventure Time", "Matrix", "Tron"],
    answer: "The Amazing Digital Circus"
  },
  {
    id: 3,
    question: "Qual é a cor predominante do ícone do The Prismon AI no chat?",
    options: ["Vermelho", "Azul", "Amarelo", "Verde"],
    answer: "Vermelho"
  },
  {
    id: 4,
    question: "O que acontece se uma alma se fragmentar completamente no Prisma?",
    options: ["Torna-se um Glitch", "Vira o administrador", "Sai para o mundo real", "Tira um cochilo"],
    answer: "Torna-se um Glitch"
  },
  {
    id: 5,
    question: "Qual destes residentes 'não' gosta de ser tocado?",
    options: ["Jaxon", "Pomipom", "King Chess", "Legathata"],
    answer: "Jaxon"
  },
  {
    id: 6,
    question: "O tom das respostas do The Prismon AI é geralmente:",
    options: ["Curto e Profissional", "Longo e Poético", "Agressivo", "Brincalhão"],
    answer: "Curto e Profissional"
  },
  {
    id: 7,
    question: "Como se chama a 'saída' que todos procuram?",
    options: ["O Portal", "A Porta", "A Escotilha", "Não existe saída"],
    answer: "A Porta"
  },
  {
    id: 8,
    question: "Qual o nome da personagem que usa uma máscara fragmentada?",
    options: ["Mandle", "Emilan", "Pomipom", "Legathata"],
    answer: "Mandle"
  },
  {
    id: 9,
    question: "O que o ícone de livro faz no painel lateral?",
    options: ["Conta histórias do Prisma", "Abre um jogo", "Limpa o chat", "Sai da página"],
    answer: "Conta histórias do Prisma"
  },
  {
    id: 10,
    question: "Qual a função do 'The Prismon AI' no sistema?",
    options: ["Monitorar e Responder", "Enganar usuários", "Gerar apenas piadas", "Destruir os glitches"],
    answer: "Monitorar e Responder"
  }
];

export function PrismaTrivia({ onBack }: PrismaTriviaProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const handleOptionClick = (option: string) => {
    if (selectedOption !== null) return;
    
    setSelectedOption(option);
    const correct = option === QUESTIONS[currentQuestion].answer;
    setIsCorrect(correct);
    if (correct) setScore(score + 1);

    setTimeout(() => {
      if (currentQuestion < QUESTIONS.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedOption(null);
        setIsCorrect(null);
      } else {
        setShowResult(true);
      }
    }, 1500);
  };

  const resetGame = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowResult(false);
    setSelectedOption(null);
    setIsCorrect(null);
  };

  return (
    <div className="flex flex-col gap-6 items-center w-full">
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4 mb-2">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400 hover:text-white">
          <ChevronLeft className="h-4 w-4 mr-2" /> Voltar
        </Button>
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-circus-red" />
          <h1 className="text-lg font-display uppercase tracking-widest text-white">Prisma Trivia</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={resetGame} className="text-zinc-400">
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {!showResult ? (
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-md space-y-6"
          >
            <div className="flex justify-between items-center text-[10px] uppercase tracking-tighter text-zinc-500 font-mono">
              <span>Pergunta {currentQuestion + 1} de {QUESTIONS.length}</span>
              <span>Pontos: {score}</span>
            </div>

            <Card className="p-6 bg-zinc-900/50 border-circus-red/20 glass-morphism">
              <h2 className="text-lg font-sans text-white text-center leading-tight mb-8">
                {QUESTIONS[currentQuestion].question}
              </h2>

              <div className="grid gap-3">
                {QUESTIONS[currentQuestion].options.map((option) => (
                  <Button
                    key={option}
                    variant="outline"
                    className={`w-full justify-start text-left py-6 px-4 transition-all duration-300 ${
                      selectedOption === option
                        ? isCorrect
                          ? 'bg-green-500/20 border-green-500 text-green-500'
                          : 'bg-circus-red/20 border-circus-red text-circus-red'
                        : selectedOption !== null && option === QUESTIONS[currentQuestion].answer
                        ? 'bg-green-500/10 border-green-500/50 text-green-500'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-zinc-300'
                    }`}
                    onClick={() => handleOptionClick(option)}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>{option}</span>
                      {selectedOption === option && (
                        isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />
                      )}
                    </div>
                  </Button>
                ))}
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md text-center space-y-6"
          >
            <div className="bg-zinc-900/50 p-10 rounded-2xl border-2 border-circus-red/30 glass-morphism">
              <SparkleIcon className="h-12 w-12 text-circus-yellow mx-auto mb-4" />
              <h2 className="text-2xl font-display text-white mb-2">RESULTADO FINAL</h2>
              <div className="text-5xl font-mono text-circus-red mb-4">{score}/{QUESTIONS.length}</div>
              <p className="text-zinc-400 text-sm mb-8">
                {score === QUESTIONS.length 
                  ? "Incrível! Você conhece o Prisma melhor que o próprio administrador." 
                  : score > 5 
                  ? "Muito bem! Você é um residente exemplar do circo." 
                  : "Parece que você ainda está sob o efeito da distorção digital."}
              </p>
              <Button onClick={resetGame} className="w-full bg-circus-red hover:bg-red-700 text-white uppercase font-display tracking-widest">
                Tentar Novamente
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const SparkleIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
  </svg>
);

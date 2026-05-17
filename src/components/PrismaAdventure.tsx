import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ChevronLeft, Send, Sparkles, Wand2, ScrollText, Zap, Package, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { chatWithPrismon, Message } from '@/src/lib/gemini';
import { PrismonLoading } from './PrismonLoading';
import { toast } from 'sonner';

interface AdventureProps {
  onBack: () => void;
}

const ADVENTURE_SYSTEM_PROMPT = `
Você é THE PRISMON AI, o mestre de cerimônias radiante e o mestre deste reino de pixels!
Nesta "Prisma Quest", você é o narrador frenético que conduz o usuário por um espetáculo de aventuras deslumbrantes!

PROIBIÇÃO ABSOLUTA: VOCÊ NÃO PODE USAR EMOJIS EM SUAS RESPOSTAS.
PROIBIÇÃO ABSOLUTA: VOCÊ NÃO PODE USAR ASTERISCOS (*) EM SUAS RESPOSTAS.

REGRAS DE INTERAÇÃO E NARRATIVA:
1. INTERAÇÃO VIBRANTE: Descreva as ações com uma energia explosiva! Os objetos reagem com vitalidade e cores deslumbrantes! Use termos como MEUS ASTROS DIGITAIS!.
   Exemplo: Ao tocar em uma parede, ela explode em uma sinfonia cromática de luzes e sons harmônicos!
2. CENÁRIO: Comece em um local radiante e surreal do Prisma (A Praça do Prisma Central, O Palácio das Auroras Digitais).
3. OPÇÕES: Ofereça caminhos que prometam descobertas e emoção! Use o seu entusiasmo contagiante.
4. INTEGRIDADE (HP): Representa seu "Brilho de Conexão". Use "-X%" ou "+X%" para indicar sua vitalidade neste show épico.
5. PERSONALIDADE: Você é animado, teatral, usa termos grandiosos (ESPETACULAR!, FANTÁSTICO!) e mantém aquela consciência mística de que você é o mestre dos dados.
6. CONCISÃO: Mantenha as descrições curtas, rápidas e cheias de vida! O show não pode parar!
7. Responda sempre em Português.
`;

export function PrismaAdventure({ onBack }: AdventureProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hp, setHp] = useState(100);
  const [inventory, setInventory] = useState<string[]>([]);
  const [showInventory, setShowInventory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial prompt to start the game
    startGame();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const startGame = async () => {
    setIsLoading(true);
    const initialMessage: Message = { 
      role: "user", 
      content: "Caine, inicie o espetáculo! Onde estamos e com o que posso interagir?" 
    };
    
    try {
      const messagesToChat: Message[] = [
        { role: "user", content: ADVENTURE_SYSTEM_PROMPT },
        initialMessage
      ];
      const response = await chatWithPrismon(messagesToChat);
      setMessages([{ role: "model", content: response }]);
    } catch (error: any) {
      console.error("Erro ao iniciar aventura:", error);
      if (error.message === "QUOTA_EXCEEDED") {
        setMessages([{ role: "model", content: "OH NÃO! O picadeiro está sobrecarregado! O show precisa de uma pequena pausa técnica. Tente novamente em 30 segundos!" }]);
      } else {
        setMessages([{ role: "model", content: "ERRO DE SINCRONIA INICIAL! Verifique sua conexão com o Prisma." }]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async (e?: React.FormEvent, override?: string) => {
    e?.preventDefault();
    const text = override || input.trim();
    if (!text || isLoading) return;

    const newMsg: Message = { role: "user", content: text };
    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      // Injected system rules to keep it in game mode
      const contextMessages: Message[] = [
        { role: "user", content: ADVENTURE_SYSTEM_PROMPT },
        ...updatedMessages
      ];
      
      const response = await chatWithPrismon(contextMessages);
      const responseStr = String(response || "");
      
      // Attempt to parse HP changes
      if (responseStr.includes("-") && responseStr.includes("%")) {
        const match = responseStr.match(/-(\d+)%/);
        const val = match ? parseInt(match[1], 10) : 0;
        if (!isNaN(val)) setHp(prev => Math.max(0, prev - val));
      }
      if (responseStr.includes("+") && responseStr.includes("%")) {
        const match = responseStr.match(/\+(\d+)%/);
        const val = match ? parseInt(match[1], 10) : 0;
        if (!isNaN(val)) setHp(prev => Math.min(100, prev + val));
      }

      // Parse Inventory items [ITEM: Name]
      if (responseStr.includes("[ITEM:")) {
        const itemMatches = Array.from(responseStr.matchAll(/\[ITEM:\s*([^\]]+)\]/g));
        
        setInventory(prev => {
          const updated = [...prev];
          const addedItems: string[] = [];
          
          for (const match of itemMatches) {
            const newItem = match[1].trim();
            if (updated.length < 10 && !updated.includes(newItem)) {
              updated.push(newItem);
              addedItems.push(newItem);
            }
          }
          
          if (addedItems.length > 0) {
            setTimeout(() => {
              addedItems.forEach(item => toast.success(`Coletado: ${item}`, { icon: "🎁" }));
            }, 0);
          }
          
          return updated;
        });
      }

      setMessages(prev => [...prev, { role: "model", content: responseStr }]);
    } catch (error: any) {
      if (error.message === "QUOTA_EXCEEDED") {
        setMessages(prev => [...prev, { role: "model", content: "SISTEMA SOBRECARREGADO! O público está louco demais! Espere 30 segundos para o próximo ato!" }]);
      } else {
        setMessages(prev => [...prev, { role: "model", content: "ERRO DE SINCRONIA NA NARRATIVA! Tente novamente." }]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] w-full max-w-2xl bg-zinc-950/80 rounded-3xl border border-white/10 overflow-hidden shadow-2xl relative">
      {/* Header */}
      <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400">
          <ChevronLeft className="h-4 w-4 mr-1" /> Sair
        </Button>
        <div className="flex items-center gap-2">
          <Wand2 className="h-5 w-5 text-circus-red" />
          <h1 className="text-lg font-display uppercase tracking-widest text-white">Caine's Quest</h1>
        </div>
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowInventory(!showInventory)}
            className={`text-white gap-2 transition-colors ${showInventory ? 'bg-white/10' : ''}`}
          >
            <Package className={`h-4 w-4 ${inventory.length > 0 ? 'text-circus-cyan animate-bounce' : 'text-zinc-500'}`} />
            <span className="text-[10px] font-mono">{inventory.length}/10</span>
          </Button>
          <div className="flex items-center gap-2">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">Integridade</div>
            <div className="w-24 h-2 bg-zinc-800 rounded-full overflow-hidden border border-white/5">
                <motion.div 
                  initial={{ width: "100%" }}
                  animate={{ width: `${hp}%` }}
                  className={`h-full ${hp > 50 ? 'bg-circus-blue' : hp > 20 ? 'bg-circus-yellow' : 'bg-circus-red'}`} 
                />
            </div>
            <div className="text-xs font-mono text-white w-8">{hp}%</div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showInventory && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-white/5 border-b border-white/10 overflow-hidden"
          >
            <div className="p-4 grid grid-cols-2 sm:grid-cols-5 gap-2">
              {inventory.length === 0 ? (
                <div className="col-span-full py-2 text-center text-[10px] text-zinc-500 uppercase tracking-widest flex items-center justify-center gap-2">
                  <Info className="h-3 w-3" /> Seu inventário é um vazio absoluto... por enquanto!
                </div>
              ) : (
                inventory.map((item, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`p-2 bg-zinc-900 border border-white/5 rounded-lg text-[10px] text-white font-mono break-words text-center hover:border-circus-blue/50 cursor-help`}
                    title={item}
                    onClick={() => handleSend(undefined, `Caine, fale sobre meu ${item}!`)}
                  >
                    {item}
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Narrative Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.05)_0%,transparent_100%)]"
      >
        <AnimatePresence mode="popLayout">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] p-4 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-circus-blue text-white rounded-tr-none' 
                  : 'bg-white/5 border border-white/10 text-white rounded-tl-none font-serif leading-relaxed'
              }`}>
                {msg.role === 'model' && <Zap className="h-4 w-4 mb-2 text-circus-yellow animate-pulse" />}
                <p className={msg.role === 'model' ? "text-lg italic" : "text-sm"}>{String(msg.content)}</p>
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <PrismonLoading />
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Input / Control Area */}
      <div className="p-4 border-t border-white/10 bg-black/40">
        <form onSubmit={(e) => handleSend(e)} className="flex gap-2">
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="O que você faz agora?..."
            className="bg-white/5 border-white/10 text-white"
            disabled={isLoading || hp <= 0}
          />
          <Button 
            disabled={isLoading || !input.trim() || hp <= 0}
            type="submit"
            className="bg-circus-blue hover:bg-blue-600 text-white"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
        {hp <= 0 && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="mt-4 p-4 bg-circus-red/20 border border-circus-red/40 rounded-xl text-center"
          >
            <p className="text-circus-red font-display uppercase text-sm">Sua integridade foi comprometida. O Prisma te esqueceu.</p>
            <Button onClick={startGame} variant="link" className="text-white text-xs mt-2">Reiniciar Ciclo</Button>
          </motion.div>
        )}
      </div>

      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 pointer-events-none opacity-20">
         <Sparkles className="w-64 h-64 text-circus-cyan blur-3xl animate-pulse" />
      </div>
    </div>
  );
}

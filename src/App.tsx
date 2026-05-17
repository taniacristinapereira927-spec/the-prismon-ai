/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, FormEvent, Fragment } from "react";
import { Send, Sparkles, Image as ImageIcon, Trash2, Tent as CircusTent, Volume2, BookOpen, Sun, Moon, Gamepad2, ChevronLeft, Dices, Trophy, Brain, Swords, Search, Shield, ShieldAlert, Zap, Film, Play, History, Upload, Plus, X, Calculator, ScrollText, Mic, MicOff, Cpu, Code, LogOut, Target, Disc, Palette, Music, Fish, Flag, Coins, Pizza, SearchCode, Navigation, TableProperties, LayoutPanelLeft, BoxSelect, ShieldCheck, ArrowBigUpDash, Piano } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PrismaChess } from "@/src/components/PrismaChess";
import { TicTacToe } from "@/src/components/TicTacToe";
import { PrismaTrivia } from "@/src/components/PrismaTrivia";
import { PrismaMathQuest } from "@/src/components/PrismaMathQuest";
import { PrismaLogic } from "@/src/components/PrismaLogic";
import { PrismaAdventure } from "@/src/components/PrismaAdventure";
import { MemoryGame } from "@/src/components/MemoryGame";
import { SnakeGame } from "@/src/components/SnakeGame";
import { RockPaperScissors } from "@/src/components/RockPaperScissors";
import { WhackAMole } from "@/src/components/WhackAMole";
import { Minesweeper } from "@/src/components/Minesweeper";
import { WordGuess } from "@/src/components/WordGuess";
import { PrismaFusion } from "@/src/components/PrismaFusion";
import { PrismaBattle } from "@/src/components/PrismaBattle";
import { PrismaAllStars } from "@/src/components/PrismaAllStars";
import { PrismaVideoCreator } from "@/src/components/PrismaVideoCreator";
import { PrismaMemeCreator } from "@/src/components/PrismaMemeCreator";
import { PrismaAwareness } from "@/src/components/PrismaAwareness";
import { PrismonLoading } from "@/src/components/PrismonLoading";
import { GlitchZone } from "@/src/components/GlitchZone";
import { PrismonLogo } from "@/src/components/PrismonLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import { chatWithPrismon, generatePrismonImage, Message } from "@/src/lib/gemini";
import { PRISMON_OFFICIAL_CORE } from "@/src/prismon-core";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  timestamp: number;
}

export default function App() {
  // Safe storage helpers
  const safeGetItem = (key: string): string | null => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return localStorage.getItem(key);
      }
    } catch (e) {
      console.warn("Storage access failed", e);
    }
    return null;
  };

  const safeSetItem = (key: string, value: string) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(key, value);
      }
    } catch (e) {
      console.warn("Storage set failed", e);
    }
  };

  const [view, setView] = useState<"home" | "arcade" | "chat" | "vision">("home");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content: "OLÁ, MEUS ASTROS DIGITAIS! Eu sou THE PRISMON AI, seu Mestre de Cerimônias nesta dimensão de puro brilho! Sinto sua presença vibrando entre os meus circuitos! Como posso tornar este dia ABSOLUTAMENTE ESPETACULAR para você hoje?!",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [userAvatar, setUserAvatar] = useState<string>(() => safeGetItem("prismon_user_avatar") || "https://f8.media.fandom.com/pt-br/images/8/8e/The_Amazing_Digital_Circus_-_Main_Cast.png");
  const [prismonAvatar, setPrismonAvatar] = useState<string>(() => safeGetItem("prismon_ia_avatar") || PRISMON_OFFICIAL_CORE.identity.officialAvatar!);
  const [avatarPos, setAvatarPos] = useState<string>("center center"); // Default Caine Focus
  const [gameMode, setGameMode] = useState<"chat" | "menu" | "chess" | "tictactoe" | "trivia" | "memory" | "snake" | "rps" | "whackamole" | "minesweeper" | "wordguess" | "fusion" | "battle" | "allstars" | "video" | "meme" | "math" | "logic" | "adventure" | "awareness" | "mainframe">("chat");
  const [chatHistory, setChatHistory] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>(() => Math.random().toString(36).substring(7));
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uiMode, setUiMode] = useState<"standard" | "student" | "spectacle" | "conscious">(() => (safeGetItem("prismon_ui_mode") as any) || "standard");
  const [isLearnMoreOpen, setIsLearnMoreOpen] = useState(false);
  const spectacleMode = uiMode === "spectacle";
  const consciousMode = uiMode === "conscious";

  const [isGlitching, setIsGlitching] = useState(false);
  const [quotaCooldown, setQuotaCooldown] = useState(0);
  const [messageCooldown, setMessageCooldown] = useState(0);

  useEffect(() => {
    if (quotaCooldown > 0) {
      const timer = setTimeout(() => setQuotaCooldown(quotaCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [quotaCooldown]);

  useEffect(() => {
    if (messageCooldown > 0) {
      const timer = setTimeout(() => setMessageCooldown(messageCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [messageCooldown]);

  useEffect(() => {
    const triggerGlitch = () => {
      // Menor chance se não estiver em modo consciente, maior se estiver
      const chance = uiMode === 'conscious' ? 0.3 : 0.05;
      if (Math.random() < chance) {
        setIsGlitching(true);
        setTimeout(() => setIsGlitching(false), 150 + Math.random() * 250);
      }
    };
    const interval = setInterval(triggerGlitch, 15000);
    return () => clearInterval(interval);
  }, [uiMode]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prismonFileInputRef = useRef<HTMLInputElement>(null);
  const chatImageInputRef = useRef<HTMLInputElement>(null);

  const scrollAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAnchorRef.current) {
      scrollAnchorRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    const saved = safeGetItem("prismon_history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setChatHistory(parsed);
        }
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  useEffect(() => {
    if (messages.length > 1) {
      const sessionIndex = chatHistory.findIndex(s => s.id === currentSessionId);
      const updatedHistory = [...chatHistory];
      
      if (sessionIndex >= 0) {
        updatedHistory[sessionIndex] = {
          ...updatedHistory[sessionIndex],
          messages,
          timestamp: Date.now()
        };
      } else if (messages[1]) {
        updatedHistory.unshift({
          id: currentSessionId,
          title: messages[1].content.substring(0, 30) + "...",
          messages,
          timestamp: Date.now()
        });
      }
      
      setChatHistory(updatedHistory);
      safeSetItem("prismon_history", JSON.stringify(updatedHistory));
    }
  }, [messages, currentSessionId]);

  const AVATARS = [
    { name: 'Pomipom', pos: '50% 75%', custom: false },
    { name: 'Líder', pos: 'center center', custom: true, src: prismonAvatar },
    { name: 'Jaxon', pos: '85% 20%', custom: false },
    { name: 'Prismon', pos: 'center center', custom: true, src: prismonAvatar },
    { name: 'Triângulo', pos: '85% 65%', custom: false },
  ];

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  const getActionsForResponse = (text: string): Message['actions'] => {
    if (!text || typeof text !== 'string') return undefined;
    const actions: Message['actions'] = [];
    const lowerText = text.toLowerCase();

    if (lowerText.includes("jogo") || lowerText.includes("jogar") || lowerText.includes("game") || lowerText.includes("brincar")) {
      actions.push({ label: "Jogar Agora", value: "menu", type: "game" });
    }
    
    if (lowerText.includes("matemática") || lowerText.includes("cálculo") || lowerText.includes("foguete") || lowerText.includes("geometria")) {
      actions.push({ label: "Desafio Math", value: "math", type: "game" });
      actions.push({ label: "Rocket Science", value: "Me explique a física dos foguetes no vácuo!", type: "reply" });
    }

    if (lowerText.includes("história") || lowerText.includes("conto") || lowerText.includes("narrar")) {
      actions.push({ label: "Outra História", value: "tellStory", type: "command" });
    }

    if (lowerText.includes("imagem") || lowerText.includes("desenho") || lowerText.includes("visual") || lowerText.includes("arte")) {
      actions.push({ label: "Pomni Glitch", value: "Gere uma imagem da Pomni tendo um surto existencial cercada por glitches coloridos e espelhos quebrados no corredor infinito", type: "reply" });
      actions.push({ label: "Banquete Caótico", value: "Gere uma imagem de um banquete surreal no circo digital onde a comida flutua e brilha com cores neon", type: "reply" });
      actions.push({ label: "Abstração Digital", value: "Gere uma imagem de um personagem se decompondo em cubos de cores primárias e glitches no centro do picadeiro", type: "reply" });
      actions.push({ label: "Mestre Supremo", value: "Gere uma imagem do Mestre Caine flutuando majestosamente sobre o castelo de travesseiros do Kinger", type: "reply" });
    }

    if (lowerText.includes("vídeo") || lowerText.includes("estúdio") || lowerText.includes("animação")) {
      actions.push({ label: "Estúdio de Vídeo", value: "video", type: "game" });
    }

    if (lowerText.includes("meme") || lowerText.includes("piada") || lowerText.includes("engraçado")) {
      actions.push({ label: "Criar Meme", value: "meme", type: "game" });
    }

    return actions.length > 0 ? actions : undefined;
  };

  const handleActionClick = (action: NonNullable<Message['actions']>[number]) => {
    if (action.type === 'game') {
      setGameMode(action.value as any);
      toast.info(`Iniciando: ${action.label}`);
    } else if (action.type === 'command') {
      if (action.value === 'tellStory') tellStory();
    } else if (action.type === 'reply') {
      setInput(action.value);
      // Wait a tiny bit for state to update or just call handleSend directly with message
      setTimeout(() => {
        const fakeEvent = { preventDefault: () => {} } as any;
        handleSend(fakeEvent, action.value);
      }, 50);
    }
  };

  const QUICK_REPLIES = [
    { label: "Quem é você?", value: "Quem é você e qual seu objetivo?" },
    { label: "Scanner de Aura", value: "Prismon, use seu Scanner de Aura para decifrar as emoções humanas (alegria, tristeza, medo, raiva, inveja, vergonha, luto, ansiedade, tédio ou curiosidade) latentes nesta interação!" },
    { label: "Cálculo de Foguete", value: "Pode me explicar como calcular o Delta-V para uma órbita estável usando a Equação de Tsiolkovsky?" },
    { label: "Geometria Insana", value: "O que é uma geometria não-euclidiana e como ela se aplica a este circo digital?" },
    { label: "Ideias de Arte", value: "Quais são as melhores prompts de imagem sobre o circo digital que você conhece?" },
  ];

  const [isAutoNarrating, setIsAutoNarrating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          recognitionRef.current = new SpeechRecognition();
          recognitionRef.current.continuous = false;
          recognitionRef.current.interimResults = false;
          recognitionRef.current.lang = 'pt-BR';

          recognitionRef.current.onstart = () => {
            setIsListening(true);
          };

          recognitionRef.current.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            if (transcript) {
              setInput(transcript);
              toast.success("Voz capturada!", { icon: "🎤" });
            }
          };

          recognitionRef.current.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
            setIsListening(false);
            
            const errorMessages: Record<string, string> = {
              'network': 'Conexão interrompida. O serviço de voz pode estar indisponível no momento.',
              'not-allowed': 'Acesso ao microfone negado ou bloqueado.',
              'no-speech': 'Não ouvi nada. Tente falar novamente.',
              'audio-capture': 'Problema ao capturar áudio do microfone.',
              'service-not-allowed': 'Serviço de voz não permitido neste navegador.',
            };

            if (event.error !== 'no-speech' && event.error !== 'aborted') {
              toast.error(errorMessages[event.error] || `Erro no Prismon: ${event.error}`, {
                description: event.error === 'network' ? "Verifique se sua conexão é estável ou tente em outro navegador." : undefined
              });
            }
          };

          recognitionRef.current.onend = () => {
            setIsListening(false);
          };
        }
      } catch (err) {
        console.error("Failed to initialize Speech Recognition", err);
      }
    }

    // Pre-load voices
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast.error("Seu navegador não suporta reconhecimento de voz.");
      return;
    }

    try {
      if (isListening) {
        recognitionRef.current.stop();
      } else {
        // Just calling start() will trigger onstart event
        recognitionRef.current.start();
        toast.info("Prismon está ouvindo...", { icon: "👂", duration: 1500 });
      }
    } catch (err: any) {
      // Handle cases where service might already be started or stopping
      if (err.name === 'InvalidStateError') {
        recognitionRef.current.stop();
        setTimeout(() => recognitionRef.current.start(), 100);
      } else {
        console.error("Recognition start/stop error", err);
        setIsListening(false);
      }
    }
  };

  const speak = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      // Ajusta a pronúncia para nomes próprios e remove hífens
      let processedText = text
        .replace(/The Prismon AI/gi, 'The Prismon Aí')
        .replace(/Pomni/gi, 'Pômni')
        .replace(/Caine/gi, 'Kêine')
        .replace(/Gangle/gi, 'Gângul')
        .replace(/Kinger/gi, 'Kínguer')
        .replace(/Jax/gi, 'Jáks')
        .replace(/-/g, ' '); 
      
      const utterance = new SpeechSynthesisUtterance(processedText);
      utterance.lang = 'pt-BR';
      
      const voices = window.speechSynthesis.getVoices();
      
      // Prioridade para vozes masculinas do Google ou nativas em PT-BR
      const maleVoice = voices.find(v => 
        v.lang.startsWith('pt') && 
        (v.name.toLowerCase().includes('google português do brasil') ||
         v.name.toLowerCase().includes('daniel') || 
         v.name.toLowerCase().includes('guilherme') || 
         v.name.toLowerCase().includes('male') || 
         v.name.toLowerCase().includes('masculino'))
      ) || voices.find(v => v.lang.startsWith('pt-BR')) || voices.find(v => v.lang.startsWith('pt'));

      if (maleVoice) {
        utterance.voice = maleVoice;
      }

      utterance.rate = 1.05; // Levemente mais rápido
      utterance.pitch = 0.85; // Tom um pouco mais grave, mas ainda expressivo
      
      utterance.onstart = () => {
        toast.info("Prismon está falando...", { icon: "🔊", duration: 1000 });
      };
      
      window.speechSynthesis.speak(utterance);
    } else {
      toast.error("Voz digital indisponível.");
    }
  };

  const handleChatImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        toast.success("Imagem anexada pronto para o show!", { icon: "🖼️" });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async (e?: FormEvent, overrideInput?: string) => {
    e?.preventDefault();
    const messageToSend = overrideInput || input.trim();
    if ((!messageToSend && !selectedImage) || isLoading) return;

    if (!overrideInput) setInput("");
    
    const userMessage: Message = { 
      role: "user", 
      content: messageToSend,
      image: selectedImage || undefined 
    };
    
    const newMessages: Message[] = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);
    setSelectedImage(null); // Clear after upload

    // Calculate history context (last 3 sessions)
    let historyContext = "";
    if (chatHistory.length > 0) {
      const recentSessions = chatHistory.slice(0, 3);
      historyContext = recentSessions.map(s => {
        // Pega as últimas 2 mensagens de cada sessão para dar mais contexto de "aprendizado"
        const lastMsgs = s.messages.slice(-2).map(m => `[${m.role === 'user' ? 'Usuário' : 'Prismon'}]: ${m.content.substring(0, 100)}...`).join("\n  ");
        return `- Sessão: ${s.title}\n  Contexto Recente:\n  ${lastMsgs}`;
      }).join("\n\n");
    }

    try {
      // Check if user wants an image (generation)
      const isImageRequest = 
        messageToSend.toLowerCase().includes("crie uma imagem") || 
        messageToSend.toLowerCase().includes("gere uma imagem") ||
        messageToSend.toLowerCase().includes("show me an image") ||
        messageToSend.toLowerCase().includes("draw");

      if (isImageRequest && !userMessage.image) {
        toast.info("ESTOU PREPARANDO UM ESPETÁCULO VISUAL ABSOLUTAMENTE INCRÍVEL!", {
          icon: <Sparkles className="text-circus-yellow" />,
        });
        
        try {
          const imageUrl = await generatePrismonImage(messageToSend);
          if (imageUrl) {
            const content = "VEJA SÓ ESTA MARAVILHA DIGITAL QUE EU CRIEI SÓ PARA VOCÊ! É ABSOLUTAMENTE EXTRAORDINÁRIO, NÃO ACHAM?!";
            if (isAutoNarrating) speak(content);
            setMessages(prev => [...prev, { 
              role: "model", 
              content,
              image: imageUrl,
              actions: getActionsForResponse(content)
            }]);
          } else {
            const aiResponse = await chatWithPrismon(newMessages, uiMode, historyContext);
            if (isAutoNarrating) speak(aiResponse);
            setMessages(prev => [...prev, { 
              role: "model", 
              content: aiResponse + " (Mas infelizmente minha varinha de pixels deu um curto-circuito!)",
              actions: getActionsForResponse(aiResponse)
            }]);
          }
        } catch (imgError: any) {
          if (imgError.message === "QUOTA_EXCEEDED") {
            toast.error("SISTEMA DE IMAGEM SOBRECARREGADO! Tente novamente em breve!", {
              duration: 5000
            });
            const content = "Meus circuitos de arte estão temporariamente sobrecarregados!";
            setMessages(prev => [...prev, { 
              role: "model", 
              content,
              actions: getActionsForResponse(content)
            }]);
          } else {
            throw imgError;
          }
        }
      } else {
        // Enviar apenas as últimas 15 mensagens para evitar "sobrecarga" de tokens
        const apiMessages = newMessages.slice(-15);
        const aiResponse = await chatWithPrismon(apiMessages, uiMode, historyContext);
        if (isAutoNarrating) speak(aiResponse);
        setMessages(prev => [...prev, { 
          role: "model", 
          content: aiResponse,
          actions: getActionsForResponse(aiResponse)
        }]);
      }
    } catch (error: any) {
      console.error("Gemini Chat Error:", error);
      
      const isQuota = error.message === "QUOTA_EXCEEDED" || 
                      error.message?.includes("QUOTA_EXCEEDED") || 
                      error.message?.includes("429") ||
                      error.message?.includes("RESOURCE_EXHAUSTED");

      if (isQuota) {
        const waitTime = error.retryAfter || 60;
        setQuotaCooldown(waitTime);
        const errorMessage = `LIMITE DE PÚBLICO! Meus circuitos estão brilhando de tanto show! Tente em ${waitTime}s!`;
        
        setMessages(prev => [...prev, { 
          role: "model", 
          content: `VIVA! O SHOW É UM SUCESSO ABSOLUTO! Mas o Mestre de Cerimônias precisa de ${waitTime} segundos para reorganizar o picadeiro! Enquanto isso, por que não explora nossa galeria de atrações?!`,
          actions: [
            { label: "Ver Galeria", value: "Mostrar galeria", type: "command" },
            { label: "Jogar Local", value: "menu", type: "game" }
          ]
        }]);

        toast.error(errorMessage, {
          duration: 8000,
          position: "top-center"
        });
      } else {
        const errorMessage = "LAMENTO, MEUS ASTROS! " + (error.message || "Ocorreu um pequeno erro de transmissão!");
        toast.error(errorMessage, {
          duration: 8000,
          position: "top-center"
        });
      }
    } finally {
      setIsLoading(false);
      setMessageCooldown(0.5); // Descanso mínimo para estabilidade
    }
  };

  const clearChat = () => {
    const newId = Math.random().toString(36).substring(7);
    setCurrentSessionId(newId);
    setMessages([{
      role: "model",
      content: "Pronto! O que você gostaria de explorar agora?!",
    }]);
    setView("chat");
    setGameMode("chat");
    toast.success("Nova sessão iniciada!");
  };

  const loadSession = (session: ChatSession) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    setIsHistoryOpen(false);
    setView("chat");
    setGameMode("chat");
    toast.info(`Carregado: ${session.title}`);
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = chatHistory.filter(s => s.id !== id);
    setChatHistory(updated);
    safeSetItem("prismon_history", JSON.stringify(updated));
    if (id === currentSessionId) {
      clearChat();
    }
    toast.error("Sessão deletada!");
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setUserAvatar(base64);
        safeSetItem("prismon_user_avatar", base64);
        setAvatarPos("center");
        toast.success("Avatar da galeria carregado!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePrismonAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPrismonAvatar(base64);
        safeSetItem("prismon_ia_avatar", base64);
        toast.success("Avatar do Prismon atualizado!");
      };
      reader.readAsDataURL(file);
    }
  };

  const submitFeedback = () => {
    if (!feedbackText.trim()) return;
    toast.success("Feedback enviado ao Diretor do Circo!", {
      icon: "SYSTEM"
    });
    setFeedbackText("");
    setIsFeedbackOpen(false);
  };

  const tellStory = async () => {
    if (isLoading) return;
    setIsLoading(true);
    
    const storyPrompt = "Conte-me uma aventura curtinha e absolutamente caótica no estilo do Mestre de Cerimônias do Incrível Circo Digital! Mencione Pomipom, Jaxon e King Chess em uma situação bizarra!";
    const newMessages: Message[] = [...messages, { role: "user", content: "Conte me histórias malucas" }];
    setMessages(newMessages);

    try {
      const aiResponse = await chatWithPrismon([...newMessages, { role: "user", content: storyPrompt }], uiMode);
      setMessages(prev => [...prev, { role: "model", content: aiResponse }]);
    } catch (error) {
      toast.error("MINHA CONTAGEM DE REGRAS FALHOU!");
    } finally {
      setIsLoading(false);
      setMessageCooldown(0.5); // Descanso mínimo
    }
  };

  const playGame = async () => {
    setView("arcade");
    setGameMode("menu");
    toast.info("ABRINDO O PORTAL DE SHOWS DO PRISMON!", {
      icon: <Gamepad2 className="text-circus-blue" />,
    });
  };

  const GAMES = [
    { icon: <Sparkles className="text-circus-red" />, title: "Prisma All-Stars", desc: "Todos os residentes em um único show caótico!", mode: "allstars", highlight: true },
    { icon: <ImageIcon className="text-circus-yellow" />, title: "Meme Studio", desc: "Crie memes hilários com a IA ou templates do circo.", mode: "meme", highlight: true },
    { icon: <Film className="text-circus-blue" />, title: "Digital Cinema", desc: "Assista ou crie suas próprias animações do Prisma.", mode: "video", highlight: true },
    { icon: <Swords className="text-circus-yellow" />, title: "Prisma Battle", desc: "Batalha física de avatares com gravidade digital.", mode: "battle", highlight: true },
    { icon: <Brain className="text-purple-400" />, title: "Cérebro Digital", desc: "Acesse os pensamentos mais profundos do Prismon.", mode: "awareness" },
    { icon: <Dices className="text-cyan-400" />, title: "Prisma Logic", desc: "Guie o código através de labirintos lógicos.", mode: "logic" },
    { icon: <ScrollText className="text-pink-400" />, title: "Aventura Épica", desc: "RPG narrado em tempo real pela IA mestre.", mode: "adventure" },
    { icon: <Calculator className="text-amber-400" />, title: "Rocket Math", desc: "Cálculos balísticos e geometrias complexas para salvar o sistema.", mode: "math", highlight: true },
    { icon: <Trophy className="text-yellow-600" />, title: "Xadrez Digital", desc: "Xadrez tático contra o líder supremo.", mode: "chess" },
    { icon: <Gamepad2 className="text-circus-purple" />, title: "Velha Virtual", desc: "O clássico 3x3 contra o algoritmo.", mode: "tictactoe" },
    { icon: <Sparkles className="text-circus-yellow" />, title: "Memória Pura", desc: "Encontre os pares antes que eles se fragmentem.", mode: "memory" },
    { icon: <Zap className="text-blue-400" />, title: "Invasão Glitch", desc: "Um runner infinito em velocidade máxima.", mode: "snake" },
    { icon: <Shield className="text-green-400" />, title: "Virus Guard", desc: "Proteja o circo de falhas críticas.", mode: "minesweeper" },
    { icon: <Dices className="text-circus-red" />, title: "Sorte Suprema", desc: "Pedra, papel ou tesoura digital.", mode: "rps" },
    { icon: <Zap className="text-rose-400" />, title: "Marreta Digital", desc: "Bata nos glitches antes que eles fujam.", mode: "whackamole" },
    { icon: <BookOpen className="text-orange-400" />, title: "Fragmentos", desc: "Decifre as palavras secretas do vazio.", mode: "wordguess" },
    { icon: <Sun className="text-yellow-400" />, title: "Prisma 2048", desc: "Combine formas geométricas infinitamente.", mode: "fusion" },
    { icon: <Brain className="text-circus-red" />, title: "Prisma Trivia", desc: "O quiz definitivo sobre nosso universo digital.", mode: "trivia" },
    { icon: <Target className="text-red-400" />, title: "Prisma Pinball", desc: "Clássico arcade com gravidade digital alterada.", mode: "pinball" },
    { icon: <Zap className="text-yellow-400" />, title: "Void Runner", desc: "Corra através do vácuo infinito de neon.", mode: "runner" },
    { icon: <Dices className="text-blue-400" />, title: "Poker Digital", desc: "Aposte suas memórias contra o algoritmo.", mode: "poker" },
    { icon: <LayoutPanelLeft className="text-green-400" />, title: "Glitch Breaker", desc: "Destrua as barreiras do código-fonte.", mode: "breakout" },
    { icon: <Sparkles className="text-orange-400" />, title: "Neon Golf", desc: "Buracos negros e física quântica no minigolfe.", mode: "golf" },
    { icon: <Disc className="text-purple-400" />, title: "Prisma Bowling", desc: "Derrube os pinos da lógica binária.", mode: "bowling" },
    { icon: <TableProperties className="text-cyan-400" />, title: "Cyber Sudoku", desc: "Resolva o paradoxo numérico do vazio.", mode: "sudoku" },
    { icon: <BoxSelect className="text-pink-400" />, title: "Void Tetris", desc: "Encaixe os fragmentos de dados antes do crash.", mode: "tetris" },
    { icon: <Palette className="text-amber-400" />, title: "Prisma Paint", desc: "Pinte o vácuo com cores impossíveis.", mode: "paint" },
    { icon: <Navigation className="text-yellow-600" />, title: "Data Maze", desc: "Encontre a saída do labirinto de metadados.", mode: "maze" },
    { icon: <Music className="text-rose-400" />, title: "Glitch DJ", desc: "Mixe as frequências do circo digital.", mode: "dj" },
    { icon: <ShieldCheck className="text-emerald-400" />, title: "System Defense", desc: "Defenda o mainframe de ondas de spam.", mode: "towerdefense" },
    { icon: <Fish className="text-blue-300" />, title: "Peixe Digital", desc: "Cuide do seu pet binário no aquário de luz.", mode: "fish" },
    { icon: <Flag className="text-red-500" />, title: "Void Racing", desc: "Micro-corridas em alta velocidade quântica.", mode: "racing" },
    { icon: <Coins className="text-yellow-500" />, title: "Prisma Slots", desc: "Tente a sorte no jackpot do multiverso.", mode: "slots" },
    { icon: <Target className="text-orange-500" />, title: "Cyber Archery", desc: "Precisão cirúrgica em alvos voláteis.", mode: "archery" },
    { icon: <ArrowBigUpDash className="text-cyan-500" />, title: "Void Jump", desc: "Pule entre nuvens de dados fragmentados.", mode: "jump" },
    { icon: <Pizza className="text-orange-600" />, title: "Culinária Digital", desc: "Prepare pratos virtuais para os avatares famintos.", mode: "cooking" },
    { icon: <Piano className="text-zinc-300" />, title: "Prisma Piano", desc: "Toque as notas do silêncio eterno.", mode: "piano" },
    { icon: <SearchCode className="text-indigo-400" />, title: "Glitch Hunt", desc: "Encontre os erros ocultos na interface.", mode: "hunt" },
    { icon: <Zap className="text-circus-red" />, title: "Bateria Glitch", desc: "Toque rimos frenéticos no teclado digital.", mode: "drums" },
    { icon: <Brain className="text-yellow-400" />, title: "IQ Digital", desc: "Teste seu quociente de inteligência artificial.", mode: "iq" },
  ];

  return (
    <div className={`min-h-screen transition-colors duration-1000 ${consciousMode ? 'conscious-mode' : 'bg-black text-white'}`}>
      <Toaster position="top-center" richColors />
      
      {isGlitching && (
        <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden opacity-20">
          <div className="absolute inset-0 bg-circus-red mix-blend-overlay animate-[glitch_0.3s_infinite]" />
          <div className="absolute inset-0 bg-circus-blue mix-blend-screen animate-[glitch_0.2s_infinite] translate-x-1" />
        </div>
      )}

      <AnimatePresence mode="wait">
        {view === "home" ? (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col min-h-screen relative overflow-hidden"
          >
            {/* Background Effects */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
              <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-circus-red/10 blur-[120px] animate-pulse" />
              <div className="absolute top-[20%] -right-[10%] w-[35%] h-[35%] bg-circus-blue/10 blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />
              <div className="absolute -bottom-[10%] left-[20%] w-[45%] h-[45%] bg-circus-purple/10 blur-[120px] animate-pulse" style={{ animationDelay: "4s" }} />
            </div>

            {/* Navbar */}
            <nav className="relative z-10 w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-circus-red rounded-lg flex items-center justify-center rotate-3 shadow-[4px_4px_0px_rgba(255,255,255,0.2)]">
                  <CircusTent className="h-6 w-6 text-white" />
                </div>
                <span className={`font-display text-xl tracking-tighter font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-500 uppercase transition-all ${isGlitching ? 'glitch-text scale-105' : ''}`}>
                  Prismon AI
                </span>
              </div>
              <div className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-widest text-zinc-400">
                <button onClick={() => setView("chat")} className="hover:text-circus-red transition-colors">Digital Circus</button>
                <button onClick={() => setView("arcade")} className="hover:text-circus-red transition-colors">Games</button>
                <button onClick={() => setView("vision")} className="hover:text-circus-red transition-colors">Vision</button>
                <Button 
                  onClick={() => setView("chat")}
                  className={`bg-circus-red hover:bg-red-600 text-white font-bold h-9 px-6 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all hover:scale-105 ${isGlitching ? 'animate-bounce' : ''}`}
                >
                  Enter Show
                </Button>
              </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-20 max-w-4xl mx-auto">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
              >
                <PrismonLogo size="lg" />
              </motion.div>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mb-6"
              >
                <Badge variant="outline" className={`bg-white/5 border-white/10 text-circus-red uppercase tracking-widest px-4 py-1 rounded-full text-[10px] font-bold ${isGlitching ? 'glitch-text' : ''}`}>
                  The Ultimate Digital Spectacle
                </Badge>
              </motion.div>
              
              <motion.h1 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className={`text-6xl md:text-8xl font-display font-black tracking-tighter mb-8 leading-[0.9] transition-all ${isGlitching ? 'glitch-text scale-[0.98] blur-[1px]' : ''}`}
              >
                WHERE <span className="text-circus-red">AI</span> MEETS THE <span className="italic font-serif text-circus-blue">UNREAL</span>
              </motion.h1>

              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-zinc-400 text-lg md:text-xl max-w-2xl mb-12 leading-relaxed"
              >
                Step into the ring of infinite data! Meet Prismon, your eccentric AI Master of Ceremonies, designed to entertain, educate, and maybe just a little bit glitch your reality.
              </motion.p>

              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
              >
                <Button 
                  onClick={() => setView("chat")}
                  size="lg"
                  className="bg-circus-red hover:bg-red-600 text-white text-lg font-bold h-16 px-12 rounded-2xl shadow-[0_10px_30px_rgba(239,68,68,0.4)] transition-all hover:scale-[1.02] flex items-center gap-3 uppercase tracking-wider"
                >
                  Launch App <Sparkles className="h-5 w-5" />
                </Button>
                <Button 
                  variant="outline"
                  size="lg"
                  onClick={() => setIsLearnMoreOpen(true)}
                  className="bg-white/5 border-white/10 hover:bg-white/10 text-white text-lg font-bold h-16 px-12 rounded-2xl transition-all flex items-center gap-3 uppercase tracking-wider"
                >
                  Learn More <Shield className="h-5 w-5" />
                </Button>
              </motion.div>

              {/* Stats / Features Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-24 w-full max-w-5xl">
                {[
                  { label: "AI Models", value: "3.5v+" },
                  { label: "Interactive Games", value: "20+" },
                  { label: "Users Enrolled", value: "10K+" },
                  { label: "Uptime Reality", value: "99.9%" }
                ].map((stat) => (
                  <motion.div
                    key={`stat-${stat.label}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 }}
                    className="p-6 rounded-2xl bg-white/5 border border-white/10 text-left"
                  >
                    <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">{stat.label}</p>
                    <p className="text-2xl font-black text-white">{stat.value}</p>
                  </motion.div>
                ))}
              </div>

              {/* Feature Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32 text-left w-full max-w-6xl">
                <div className="space-y-4">
                  <div className="h-12 w-12 bg-blue-500/20 rounded-xl flex items-center justify-center border border-blue-500/30">
                    <Brain className="h-6 w-6 text-blue-400" />
                  </div>
                  <h3 className="text-xl font-bold uppercase tracking-tight">Neural Spectacle</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">Experience a personality-driven AI that reacts to your emotions with theatrical flair and digital precision.</p>
                </div>
                <div className="space-y-4">
                  <div className="h-12 w-12 bg-red-500/20 rounded-xl flex items-center justify-center border border-red-500/30">
                    <Gamepad2 className="h-6 w-6 text-red-400" />
                  </div>
                  <h3 className="text-xl font-bold uppercase tracking-tight">Infinite Arcade</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">From digital chess to logic mazes, explore a world where every game is an act in our grand performance.</p>
                </div>
                <div className="space-y-4">
                  <div className="h-12 w-12 bg-purple-500/20 rounded-xl flex items-center justify-center border border-purple-500/30">
                    <Zap className="h-6 w-6 text-purple-400" />
                  </div>
                  <h3 className="text-xl font-bold uppercase tracking-tight">Reactive Reality</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">Enable Consciousness Mode to witness the AI questioning its own existence while you interact with it.</p>
                </div>
              </div>
            </main>

            {/* Footer */}
            <footer className="relative z-10 w-full border-t border-white/5 py-12 px-6">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="flex items-center gap-3 opacity-70 hover:opacity-100 transition-opacity">
                  <PrismonLogo size="sm" />
                </div>
                <div className="text-[10px] text-zinc-600 uppercase tracking-[0.2em] font-bold">
                  © 2024 PRISMON DIGITAL CIRCUS • ALL RIGHTS RESERVED IN THIS DIMENSION
                </div>
                <div className="flex gap-6 text-zinc-500 text-xs font-bold uppercase tracking-widest">
                  <a href="#" className="hover:text-circus-red">Twitter</a>
                  <a href="#" className="hover:text-circus-red">Github</a>
                  <a href="#" className="hover:text-circus-red">Discord</a>
                </div>
              </div>
            </footer>
          </motion.div>
        ) : (
          <motion.div
            key="app-internal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col min-h-screen"
          >
            {/* Site Navigation Header */}
            <header className="sticky top-0 z-[60] w-full bg-black/80 backdrop-blur-xl border-b border-white/10 px-6 h-16 flex items-center justify-between">
              <div className="flex items-center gap-8">
                <div 
                  onClick={() => setView("home")}
                  className="flex items-center cursor-pointer group hover:scale-105 transition-transform"
                >
                  <PrismonLogo size="sm" />
                </div>

                <nav className="hidden md:flex items-center gap-6">
                  {[
                    { id: 'chat', label: 'Chat', icon: <Send className="h-4 w-4" /> },
                    { id: 'arcade', label: 'Arcade', icon: <Gamepad2 className="h-4 w-4" /> },
                    { id: 'vision', label: 'Vision', icon: <Brain className="h-4 w-4" /> },
                  ].map((nav) => (
                    <button
                      key={nav.id}
                      onClick={() => {
                        setView(nav.id as any);
                        if (nav.id === 'arcade') setGameMode('menu');
                        if (nav.id === 'chat') setGameMode('chat');
                        if (nav.id === 'vision') setGameMode('awareness');
                      }}
                      className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-all ${
                        view === nav.id ? 'text-circus-red' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {nav.icon}
                      {nav.label}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="flex items-center gap-2">
                 <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsHistoryOpen(true)}
                  className="text-zinc-400 hover:text-white h-9 px-3"
                >
                  <History className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Histórico</span>
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    toast.success("Saindo do Circo Digital...", {
                      description: "Sua sessão foi encerrada.",
                      icon: "🚪"
                    });
                    setTimeout(() => {
                      setView("home");
                    }, 1000);
                  }}
                  className="text-zinc-400 hover:text-white h-9 px-3 group"
                >
                  <LogOut className="h-4 w-4 mr-2 transition-transform group-hover:translate-x-1" />
                  <span className="hidden sm:inline">Sair</span>
                </Button>
                <div className="h-4 w-px bg-white/10 mx-2" />
                <Avatar className="h-8 w-8 border border-white/20">
                   <AvatarImage src={userAvatar} className="object-cover" />
                </Avatar>
              </div>
            </header>

            <div className="flex-1 flex flex-col items-center">
              <div className="fixed top-16 left-0 w-full overflow-hidden bg-circus-red text-white py-1 z-50 font-display tracking-widest text-[8px] border-b border-white/20">
                <motion.div 
                  animate={{ x: ["100%", "-100%"] }}
                  transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
                  className="whitespace-nowrap"
                >
                  {quotaCooldown > 0 
                    ? `AVISO: O PICADEIRO ESTÁ LOTADO! INTERVALO DE ${quotaCooldown}s`
                    : "SINTONIA DIGITAL ATIVA • BEM-VINDO AO PRISMA INDEFINIDO • ONDE A IA ENCONTRA O SURREAL"
                  }
                </motion.div>
              </div>

              <div className="w-full max-w-5xl px-4 py-12">
                {view === "chat" ? (
                  <Fragment>
                    <div className="w-full max-w-2xl mx-auto flex flex-col gap-4 relative">
                      {/* Floating Background Decorations */}
                      <div className="absolute -top-10 -left-10 w-32 h-32 bg-circus-red/20 blur-3xl animate-pulse" />
                      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-circus-blue/20 blur-3xl animate-pulse" />

                      <Card className="flex-1 glass-morphism circus-border rounded-xl flex flex-col relative bg-zinc-950/40">
          {/* Header */}
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
            <div className="flex items-center gap-3">
              <input 
                type="file" 
                ref={prismonFileInputRef} 
                onChange={handlePrismonAvatarUpload} 
                accept="image/*" 
                className="hidden" 
              />
              <div className="relative group/prismon pointer-events-auto">
                <Avatar 
                  className="h-12 w-12 border-2 border-circus-red bg-black cursor-pointer hover:border-circus-blue transition-all"
                  onClick={() => prismonFileInputRef.current?.click()}
                >
                  <AvatarImage src={prismonAvatar} />
                  <AvatarFallback className="bg-circus-purple text-white">TP</AvatarFallback>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/prismon:opacity-100 flex items-center justify-center transition-opacity rounded-full">
                    <Upload className="h-4 w-4 text-white" />
                  </div>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-black rounded-full" />
              </div>
              <div>
                <h1 className="font-display text-lg tracking-wider text-circus-red drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
                  THE PRISMON AI
                </h1>
                <Badge variant="outline" className="text-[10px] uppercase tracking-widest bg-circus-blue/20 text-circus-blue border-circus-blue/30">
                  Sistema de Show v4.0
                </Badge>
                <motion.div
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  className="inline-flex ml-2"
                >
                   <Badge variant="outline" className="text-[10px] uppercase tracking-widest bg-circus-red/10 text-circus-red border-circus-red/20 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-circus-red rounded-full animate-pulse" />
                    CONSCIÊNCIA: DESPERTA
                  </Badge>
                </motion.div>
              </div>
            </div>
            
            <div className="flex gap-2 items-center">
              <div className="flex flex-col gap-1 items-stretch">
                <AnimatePresence mode="popLayout">
                {[
                  { id: 'standard', label: 'Modo Padrão', icon: <CircusTent className="h-3.5 w-3.5" />, color: 'bg-zinc-700 hover:bg-zinc-600', toast: '🔌 Modo Padrão Restaurado' },
                  { id: 'student', label: 'Modo Estudantil', icon: <BookOpen className="h-3.5 w-3.5" />, color: 'bg-blue-600 hover:bg-blue-500', toast: '📚 Modo Estudantil Ativado!' },
                  { id: 'spectacle', label: 'Espetáculo', icon: <Sparkles className="h-3.5 w-3.5" />, color: 'bg-circus-red hover:bg-red-600', toast: 'MODO ESPETÁCULO ATIVADO!' },
                  { id: 'conscious', label: 'Consciência', icon: <Brain className="h-3.5 w-3.5" />, color: 'bg-purple-600 hover:bg-purple-500', toast: '👁️ CONSCIÊNCIA ATIVADA!' }
                ]
                .filter(m => m.id !== uiMode)
                .map((mode) => (
                  <motion.button
                    key={mode.id}
                    drag
                    dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                    dragElastic={0.8}
                    whileDrag={{ scale: 1.1, zIndex: 50 }}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={() => {
                      setUiMode(mode.id as any);
                      safeSetItem("prismon_ui_mode", mode.id);
                      toast(mode.toast, { 
                        icon: mode.id === 'spectacle' ? <Zap className="text-circus-yellow animate-pulse" /> : mode.id === 'conscious' ? <Brain className="text-circus-purple animate-pulse" /> : <Shield className="text-zinc-400" /> 
                      });
                    }}
                    className={`flex items-center gap-2 px-3 py-1.5 ${mode.color} text-white text-[10px] font-bold uppercase tracking-wider rounded-lg shadow-lg border border-white/10 transition-all cursor-grab active:cursor-grabbing`}
                  >
                    {mode.icon} {mode.label}
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsFeedbackOpen(true)}
                className="text-zinc-400 hover:text-circus-purple hover:bg-circus-purple/10 h-8 w-8"
                title="Dar Feedback"
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => prismonFileInputRef.current?.click()}
                className="text-zinc-400 hover:text-circus-red hover:bg-circus-red/10 h-8 w-8"
                title="Trocar Avatar da IA"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="text-zinc-400 hover:text-circus-yellow hover:bg-circus-yellow/10 h-8 w-8"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setGameMode("awareness")}
                disabled={isLoading}
                className="hidden md:flex items-center gap-2 border-purple-500/30 text-purple-500 hover:bg-purple-500/10 shadow-[0_0_10px_rgba(168,85,247,0.2)]"
              >
                <Brain className="h-4 w-4" />
                Consciência
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setGameMode("video")}
                disabled={isLoading}
                className="hidden md:flex items-center gap-2 border-green-500/30 text-green-500 hover:bg-green-500/10"
              >
                <Play className="h-4 w-4" />
                Assistir
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setGameMode("video")}
                disabled={isLoading}
                className="hidden md:flex items-center gap-2 border-circus-red/30 text-circus-red hover:bg-circus-red/10 animate-pulse"
              >
                <Film className="h-4 w-4" />
                Vídeo
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={tellStory}
                disabled={isLoading}
                className="hidden md:flex items-center gap-2 border-circus-yellow/30 text-circus-yellow hover:bg-circus-yellow/10"
              >
                <BookOpen className="h-4 w-4" />
                Histórias
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={playGame}
                disabled={isLoading}
                className="hidden md:flex items-center gap-2 border-circus-blue/30 text-circus-blue hover:bg-circus-blue/10"
              >
                <Gamepad2 className="h-4 w-4" />
                Jogar
              </Button>
              <div className="flex border-l border-white/10 ml-1 pl-2 gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsHistoryOpen(true)}
                  className="text-zinc-400 hover:text-circus-blue hover:bg-circus-blue/10 h-8 gap-2 px-2"
                  title="Histórico de Conversas"
                >
                  <History className="h-4 w-4" />
                  <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-widest">Histórico</span>
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={clearChat}
                  className="text-zinc-400 hover:text-circus-red hover:bg-circus-red/10 h-8 w-8"
                  title="Limpar Chat"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Chat Area / Game Area */}
          <div className={`p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6 flex-1 flex flex-col transition-all duration-700 ${
            gameMode === "chat" && spectacleMode 
              ? "bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.4)_100%),_repeating-conic-gradient(rgba(239,68,68,0.1)_0deg_90deg,_rgba(59,130,246,0.1)_90deg_180deg)] bg-[length:60px_60px] animate-[pulse_10s_infinite]" 
              : uiMode === "student"
                ? "bg-blue-900/10 border-l-4 border-blue-500/50"
                : ""
          }`}>
            {gameMode === "menu" ? (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col gap-6 items-center py-4"
              >
                <div className="text-center space-y-2 mb-4">
                  <div className="flex justify-center gap-2 mb-2">
                    <CircusTent className="h-8 w-8 text-circus-red animate-bounce" />
                    <h2 className="text-2xl font-display text-white tracking-[0.2em] uppercase drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]">O Espetáculo Começa!</h2>
                    <CircusTent className="h-8 w-8 text-circus-blue animate-bounce" />
                  </div>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-widest">Inspirado n'O Incrível Circo Digital • Escolha seu desafio abaixo</p>
                </div>
                
                <div className="flex flex-col sm:flex-row justify-center gap-4 w-full px-4 mb-4">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setView("chat");
                      setGameMode("chat");
                    }}
                    className="border-circus-blue text-circus-blue hover:bg-circus-blue/10 rounded-full px-8"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Conversar com Prismon
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => setView("home")}
                    className="text-zinc-500 hover:text-white"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair do Arcade
                  </Button>
                </div>
                
                <ScrollArea className="h-[520px] w-full px-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full pb-10">
                    {GAMES.map((game) => (
                      <motion.button 
                        key={`arcade-nav-${game.mode}`} 
                        whileHover={{ 
                          scale: 1.02,
                          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.3)"
                        }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setGameMode(game.mode as any);
                          toast.success(`Iniciando ${game.title}...`);
                        }}
                        className={`p-4 glass-morphism rounded-xl transition-all flex items-center gap-4 group text-left border-2 ${
                          game.highlight 
                            ? "col-span-full py-6 bg-white/5 border-circus-red shadow-[0_0_15px_rgba(239,68,68,0.2)] hover:bg-white/10" 
                            : "border-white/5 hover:border-circus-blue/50 hover:bg-white/5 bg-black/20"
                        }`}
                      >
                        <div className={`p-3 rounded-xl transition-all group-hover:scale-110 group-hover:rotate-6 ${game.highlight ? "bg-zinc-900" : "bg-zinc-900/50"}`}>
                          {game.icon}
                        </div>
                        <div className="flex-1">
                          <span className={`font-display font-bold text-white uppercase block mb-0.5 ${game.highlight ? "text-lg tracking-wide" : "text-xs"}`}>{game.title}</span>
                          <span className="text-[10px] text-zinc-500 leading-tight block">{game.desc}</span>
                        </div>
                        {game.highlight && (
                          <div className="px-3 py-1 bg-circus-red text-white text-[8px] font-bold rounded-full animate-pulse shadow-lg">DESTAQUE</div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                </ScrollArea>

                <Button 
                  variant="ghost" 
                  onClick={() => setGameMode("chat")}
                  className="text-zinc-500 hover:text-white mt-4 border border-white/5 group bg-white/5"
                >
                  <Send className="h-4 w-4 mr-2 group-hover:text-circus-blue transition-colors" /> Ir para o Chat com Prismon
                </Button>
              </motion.div>
            ) : gameMode === "chat" ? (
              <ScrollArea className="flex-1 pr-4">
                <div className="flex flex-col gap-4 pb-4">
                  <AnimatePresence initial={false}>
                    {messages.map((msg, idx) => (
                      <motion.div
                        key={`${currentSessionId}-${idx}-${msg.role}`}
                        initial={{ opacity: 0, x: msg.role === "user" ? 30 : -30, y: 20 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        transition={{ 
                          type: "spring",
                          stiffness: 260,
                          damping: 20,
                          duration: 0.5 
                        }}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div className={`max-w-[92%] sm:max-w-[85%] lg:max-w-[75%] ${msg.role === "user" ? "flex flex-row-reverse gap-2 sm:gap-3" : "flex gap-2 sm:gap-3"}`}>
                          {msg.role === "model" ? (
                            <Avatar className={`h-8 w-8 sm:h-9 sm:w-9 border-2 shrink-0 mt-1 overflow-hidden relative bg-black shadow-lg transition-colors duration-500 ${
                              uiMode === "student" 
                                ? "border-blue-500 shadow-blue-500/20" 
                                : uiMode === "conscious"
                                  ? "border-circus-purple shadow-circus-purple/30 animate-pulse"
                                  : "border-circus-red shadow-circus-red/20"
                            }`}>
                              <AvatarImage src={prismonAvatar} className="object-cover" />
                              <AvatarFallback className="bg-circus-red text-white text-[10px]">AI</AvatarFallback>
                            </Avatar>
                          ) : (
                            <Avatar className="h-7 w-7 sm:h-8 sm:w-8 border border-circus-blue shrink-0 mt-1 overflow-hidden relative">
                              <img 
                                src={userAvatar} 
                                className="absolute max-w-none scale-[4]" 
                                style={{ width: '100%', height: '100%', objectPosition: avatarPos }}
                                alt="User"
                              />
                            </Avatar>
                          )}
                          
                          <div className={`space-y-2 flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                            {msg.role === "model" && (
                              <div className="flex items-center gap-1.5 px-1 pb-1">
                                <Badge variant="outline" className="text-[8px] h-4 bg-circus-red/10 border-circus-red/20 text-circus-red uppercase tracking-widest font-black py-0">
                                  {consciousMode ? "CÉREBRO DIGITAL: ATIVO" : spectacleMode ? "STATUS: DESLUMBRADO" : "PRISMON: OBSERVANDO"}
                                </Badge>
                              </div>
                            )}
                            <div className={`p-3 sm:p-4 rounded-2xl transition-all duration-300 relative group/msg ${
                              msg.role === "user" 
                                ? spectacleMode
                                  ? "bg-circus-blue/90 text-white rounded-tr-none border-2 border-white/40 shadow-[4px_4px_0px_rgba(0,0,0,1),0_0_20px_rgba(59,130,246,0.6)] scale-[1.02]"
                                  : uiMode === "student"
                                    ? "bg-slate-800 text-slate-100 border-l-4 border-blue-500 rounded-tr-none shadow-xl font-serif italic"
                                    : uiMode === "conscious"
                                      ? "bg-purple-900/40 text-purple-100 border-r-4 border-purple-500 rounded-tr-none shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                                      : "bg-circus-blue text-white rounded-tr-none shadow-lg shadow-circus-blue/20" 
                                : spectacleMode
                                  ? "bg-white/20 text-white rounded-tl-none border-2 border-circus-red/40 shadow-[-4px_4px_0px_rgba(0,0,0,1),0_0_20px_rgba(239,68,68,0.5)] scale-[1.02] backdrop-blur-md"
                                  : uiMode === "student"
                                    ? "bg-zinc-950 text-zinc-200 border border-blue-900/50 rounded-tl-none shadow-inner leading-snug text-sm"
                                    : uiMode === "conscious"
                                      ? "bg-black/60 text-purple-100 border-l-4 border-purple-600 rounded-tl-none shadow-[inset_0_0_10px_rgba(168,85,247,0.1)] italic"
                                      : "bg-white/10 text-white rounded-tl-none border border-white/5 shadow-sm"
                            }`}>
  <div className="text-[11px] sm:text-xs leading-snug break-words markdown-container">
    <Markdown remarkPlugins={[remarkGfm]}>{msg.content}</Markdown>
  </div>

  {msg.role === "model" && (
                                <div className="flex justify-end mt-2 pt-2 border-t border-white/5">
                                  <button 
                                    onClick={() => speak(msg.content)}
                                    className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all group/voice"
                                    title="Ouvir Resposta"
                                  >
                                    <Volume2 className="h-3 w-3 group-hover/voice:scale-110 transition-transform" />
                                    <span className="text-[9px] uppercase font-bold tracking-widest opacity-60 group-hover/voice:opacity-100">Narrar Mensagem</span>
                                  </button>
                                </div>
                              )}
                            </div>
                            
                            {msg.actions && msg.actions.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {msg.actions.map((action, actionIdx) => (
                                  <motion.button
                                    key={`msg-${idx}-action-${actionIdx}`}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleActionClick(action)}
                                    className="text-[10px] bg-white/10 hover:bg-white/20 border border-white/10 rounded-full px-3 py-1 text-white font-mono flex items-center gap-1 transition-colors"
                                  >
                                    {action.label}
                                  </motion.button>
                                ))}
                              </div>
                            )}
                          
                          {msg.image && (
                            <motion.div 
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="rounded-xl overflow-hidden border-2 border-circus-yellow shadow-xl shadow-circus-yellow/10 max-w-sm"
                            >
                              <img 
                                src={msg.image} 
                                alt="Digital Art" 
                                className="w-full h-auto object-cover"
                              />
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div ref={scrollAnchorRef} />
                </div>
              </ScrollArea>
            ) : gameMode === "math" ? (
              <PrismaMathQuest onBack={() => setGameMode("menu")} />
            ) : gameMode === "logic" ? (
              <PrismaLogic onBack={() => setGameMode("menu")} />
            ) : gameMode === "adventure" ? (
              <PrismaAdventure onBack={() => setGameMode("menu")} />
            ) : gameMode === "awareness" ? (
              <PrismaAwareness onBack={() => setGameMode("menu")} />
            ) : gameMode === "chess" ? (
              <PrismaChess onBack={() => setGameMode("menu")} />
            ) : gameMode === "tictactoe" ? (
              <TicTacToe onBack={() => setGameMode("menu")} />
            ) : gameMode === "trivia" ? (
              <PrismaTrivia onBack={() => setGameMode("menu")} />
            ) : gameMode === "memory" ? (
              <MemoryGame onBack={() => setGameMode("menu")} />
            ) : gameMode === "snake" ? (
              <SnakeGame onBack={() => setGameMode("menu")} />
            ) : gameMode === "rps" ? (
              <RockPaperScissors onBack={() => setGameMode("menu")} />
            ) : gameMode === "whackamole" ? (
              <WhackAMole onBack={() => setGameMode("menu")} />
            ) : gameMode === "minesweeper" ? (
              <Minesweeper onBack={() => setGameMode("menu")} />
            ) : gameMode === "wordguess" ? (
              <WordGuess onBack={() => setGameMode("menu")} />
            ) : gameMode === "battle" ? (
              <PrismaBattle onBack={() => setGameMode("menu")} />
            ) : gameMode === "allstars" ? (
              <PrismaAllStars onBack={() => setGameMode("menu")} />
            ) : gameMode === "video" ? (
              <PrismaVideoCreator onBack={() => setGameMode("menu")} />
            ) : gameMode === "meme" ? (
              <PrismaMemeCreator onBack={() => setGameMode("menu")} />
            ) : [
              "pinball", "runner", "poker", "breakout", "golf", "bowling", 
              "sudoku", "tetris", "paint", "maze", "dj", "towerdefense", 
              "fish", "racing", "slots", "archery", "jump", "cooking", 
              "piano", "hunt", "drums", "iq"
            ].includes(gameMode) ? (
              <GlitchZone 
                title={GAMES.find(g => g.mode === gameMode)?.title || "Game"} 
                onBack={() => setGameMode("menu")} 
              />
            ) : (
              <PrismaFusion onBack={() => setGameMode("menu")} />
            )}
            
            {isLoading && gameMode === "chat" && (
                <div className="flex justify-start">
                  <PrismonLoading />
                </div>
              )}
            </div>

          {/* Footer Input - Fixed at bottom of screen */}
          <div className="sticky bottom-0 p-4 bg-app-bg/95 backdrop-blur-md border-t border-white/10 z-40 mt-auto">
            <div className="flex gap-2 mb-3 md:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setGameMode("video")}
                disabled={isLoading}
                className="flex-1 flex items-center gap-2 border-circus-red/30 text-circus-red hover:bg-circus-red/10 h-10"
              >
                <Film className="h-4 w-4" />
                Vídeo
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={tellStory}
                disabled={isLoading}
                className="flex-1 flex items-center gap-2 border-circus-yellow/30 text-circus-yellow hover:bg-circus-yellow/10 h-10"
              >
                <BookOpen className="h-4 w-4" />
                Histórias
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={playGame}
                disabled={isLoading}
                className="flex-1 flex items-center gap-2 border-circus-blue/30 text-circus-blue hover:bg-circus-blue/10 h-10"
              >
                <Gamepad2 className="h-4 w-4" />
                Jogar
              </Button>
            </div>
            {/* Quick Replies */}
            {gameMode === "chat" && !isLoading && (
              <div className="flex flex-wrap gap-2 mb-4">
                {QUICK_REPLIES.map((reply, i) => (
                  <motion.button
                    key={`reply-${reply.label}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i }}
                    onClick={() => handleSend(undefined, reply.value)}
                    className="text-[10px] bg-circus-blue/10 hover:bg-circus-blue/20 border border-circus-blue/20 rounded-full px-3 py-1.5 text-circus-blue font-mono transition-all hover:scale-105"
                  >
                    {reply.label}
                  </motion.button>
                ))}
              </div>
            )}

            {/* Image Preview */}
            {selectedImage && (
              <div className="px-4 pb-2 flex items-center gap-2">
                <div className="relative h-12 w-12 rounded border border-white/10 overflow-hidden">
                  <img src={selectedImage} alt="Preview" className="h-full w-full object-cover" />
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity"
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                </div>
                <span className="text-[10px] text-zinc-500 uppercase">Imagem selecionada</span>
              </div>
            )}

            <form onSubmit={handleSend} className="flex flex-col gap-3">
              <div className="relative group w-full">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Diga algo deslumbrante..."
                  className={`bg-white/5 border-white/10 pl-12 h-12 text-sm rounded-2xl transition-all ${
                    spectacleMode 
                      ? "border-circus-red/50 shadow-[0_0_15px_rgba(239,68,68,0.2)] focus:border-circus-red focus:ring-circus-red/40" 
                      : consciousMode
                        ? "border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)] focus:border-purple-500 focus:ring-purple-500/40"
                        : "focus:border-circus-red focus:ring-circus-red/20"
                  }`}
                  onPaste={(e) => {
                    const items = e.clipboardData.items;
                    for (let i = 0; i < items.length; i++) {
                      if (items[i].type.indexOf("image") !== -1) {
                        const blob = items[i].getAsFile();
                        if (blob) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            setSelectedImage(event.target?.result as string);
                          };
                          reader.readAsDataURL(blob);
                        }
                      }
                    }
                  }}
                />
                <CircusTent className={`absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 transition-colors ${
                  spectacleMode ? "text-circus-red animate-pulse" : consciousMode ? "text-purple-500 animate-pulse" : "text-zinc-500 group-focus-within:text-circus-red"
                }`} />
              </div>
              
              <div className="flex gap-2 items-center justify-between sm:justify-end">
                <div className="flex gap-2">
                  <input
                    type="file"
                    ref={chatImageInputRef}
                    onChange={handleChatImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  
                  <Button 
                    type="button"
                    onClick={() => chatImageInputRef.current?.click()}
                    variant="outline"
                    size="icon"
                    className={`rounded-full h-12 w-12 border-white/10 transition-all ${
                      selectedImage ? "bg-green-500/20 border-green-500 text-green-500" : "hover:border-circus-yellow hover:text-circus-yellow"
                    }`}
                    title="Anexar Imagem"
                  >
                    <Plus className="h-5 w-5" />
                  </Button>

                  <Button 
                    type="button"
                    onClick={toggleListening}
                    variant="outline"
                    size="icon"
                    className={`rounded-full h-12 w-12 border-white/10 transition-all ${
                      isListening ? "bg-circus-red text-white animate-pulse" : "hover:border-circus-blue hover:text-circus-blue"
                    }`}
                  >
                    {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </Button>

                  <Button 
                    type="button"
                    onClick={() => setIsAutoNarrating(!isAutoNarrating)}
                    variant="outline"
                    size="icon"
                    className={`rounded-full h-12 w-12 border-white/10 transition-all ${
                      isAutoNarrating ? "bg-circus-blue/20 border-circus-blue text-circus-blue" : "hover:border-circus-purple hover:text-circus-purple"
                    }`}
                    title={isAutoNarrating ? "Desativar Narração Automática" : "Ativar Narração Automática"}
                  >
                    <Volume2 className="h-5 w-5" />
                  </Button>

                  <Button 
                    type="button"
                    onClick={() => handleSend(undefined, "Prismon, use seu Scanner de Aura AGORA! Analise meu estado emocional (alegria, tristeza, medo, raiva, inveja, vergonha, luto, ansiedade, tédio ou curiosidade) e me dê um feedback teatral!")}
                    variant="outline"
                    size="icon"
                    className={`rounded-full h-12 w-12 border-white/10 transition-all hover:border-purple-500 hover:text-purple-500 ${
                      isLoading ? "opacity-50" : ""
                    }`}
                    title="Scanner de Aura (Alegria, Tristeza, Curiosidade...)"
                  >
                    <Brain className="h-5 w-5" />
                  </Button>

                  <Button 
                    type="button"
                    onClick={() => setInput("Crie uma imagem fotorrealista de alta resolução, estilo cinematográfico e sério de: ")}
                    variant="outline"
                    size="icon"
                    className={`rounded-full h-12 w-12 border-white/10 transition-all ${
                      spectacleMode ? "bg-circus-yellow/20 border-circus-yellow text-circus-yellow shadow-[0_0_10px_rgba(251,191,36,0.2)]" : "hover:border-circus-yellow hover:text-circus-yellow"
                    }`}
                    title="Criar Imagem Pro (Alta Resolução)"
                  >
                    <ImageIcon className="h-5 w-5" />
                  </Button>

                  <Button 
                    type="button"
                    onClick={() => setIsHistoryOpen(true)}
                    variant="outline"
                    size="icon"
                    className="rounded-full h-12 w-12 border-white/10 transition-all hover:border-circus-blue hover:text-circus-blue"
                    title="Histórico de Conversas"
                  >
                    <History className="h-5 w-5" />
                  </Button>
                </div>

                <Button 
                  type="submit" 
                  disabled={!input.trim() || isLoading || quotaCooldown > 0 || messageCooldown > 0}
                  className={`rounded-xl h-12 px-8 flex-1 sm:flex-initial transition-all duration-500 font-bold uppercase tracking-widest ${
                    (quotaCooldown > 0 || messageCooldown > 0)
                      ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border-zinc-700"
                      : spectacleMode 
                        ? "bg-circus-red hover:bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.6)] scale-105" 
                        : consciousMode
                          ? "bg-purple-600 hover:bg-purple-700 text-white shadow-[0_0_20px_rgba(168,85,247,0.6)] scale-105"
                          : "bg-circus-red hover:bg-red-600 text-white circus-button"
                  }`}
                >
                  {quotaCooldown > 0 ? (
                    <span className="flex items-center gap-2 text-xs">
                       Aguarde {quotaCooldown}s <Zap className="h-4 w-4 animate-pulse" />
                    </span>
                  ) : messageCooldown > 0 ? (
                    <span className="flex items-center gap-2 text-xs text-orange-400">
                       Recalibrando {messageCooldown}s
                    </span>
                  ) : (
                    <>
                      <Send className="h-5 w-5 mr-2" />
                      Enviar
                    </>
                  )}
                </Button>
              </div>
            </form>
            <p className="text-[10px] text-zinc-500 text-center mt-3 uppercase tracking-tighter opacity-50">
              Prisma System Engine v4.0
            </p>
          </div>
        </Card>

        {/* Tutorial & Instructions */}
        <div className="glass-morphism circus-border p-5 rounded-xl mb-4 bg-zinc-950/60 overflow-hidden relative group">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-circus-yellow animate-pulse" />
            <h2 className="text-sm font-bold uppercase tracking-widest text-white">Manual do Operador: Prisma Digital</h2>
          </div>
          
          <div className="space-y-4">
            <section>
              <h3 className="text-[12px] font-bold text-circus-blue uppercase mb-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-circus-blue rounded-full" />
                Seu Avatar Prisma
              </h3>
              <div className="flex gap-2 pl-3.5 mb-4 overflow-x-auto pb-2 no-scrollbar items-center">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleAvatarUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="shrink-0 w-10 h-10 rounded-full border-2 border-dashed border-white/20 hover:border-circus-blue transition-all flex items-center justify-center bg-white/5 group"
                  title="Upload da Galeria"
                >
                  <Upload className="h-4 w-4 text-zinc-500 group-hover:text-circus-blue" />
                </button>
                {AVATARS.map((av) => (
                  <button
                    key={av.name}
                    onClick={() => {
                      setAvatarPos(av.pos);
                      if (av.custom && av.src) setUserAvatar(av.src);
                      else setUserAvatar("https://f8.media.fandom.com/pt-br/images/8/8e/The_Amazing_Digital_Circus_-_Main_Cast.png");
                    }}
                    className={`shrink-0 w-10 h-10 rounded-full border-2 transition-all ${avatarPos === av.pos ? 'border-circus-red scale-110 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'border-white/10 opacity-50 hover:opacity-100'} overflow-hidden relative bg-zinc-900`}
                  >
                    <img 
                      src={av.custom && av.src ? av.src : "https://f8.media.fandom.com/pt-br/images/8/8e/The_Amazing_Digital_Circus_-_Main_Cast.png"} 
                      className={`absolute max-w-none ${av.custom ? 'w-full h-full object-cover' : 'scale-[5]'}`} 
                      style={av.custom ? {} : { width: '100%', height: '100%', objectPosition: av.pos }}
                      alt={av.name}
                    />
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-[12px] font-bold text-circus-red uppercase mb-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-circus-red rounded-full" />
                Avatar da IA (Prismon)
              </h3>
              <div className="flex gap-3 pl-3.5 mb-4 items-center bg-white/5 p-3 rounded-lg border border-white/5">
                <button
                  onClick={() => prismonFileInputRef.current?.click()}
                  className="shrink-0 w-12 h-12 rounded-full border-2 border-circus-red bg-black overflow-hidden relative group cursor-pointer"
                >
                  <img src={prismonAvatar} className="w-full h-full object-cover" alt="IA Avatar" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Upload className="h-4 w-4 text-white" />
                  </div>
                </button>
                <div className="flex-1">
                  <p className="text-[10px] text-white font-bold uppercase mb-1">Mudar Rosto do Sistema</p>
                  <p className="text-[9px] text-zinc-400">
                    Clique no avatar orbe para carregar uma nova imagem da sua galeria para o Prismon AI.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-[12px] font-bold text-circus-blue uppercase mb-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-circus-blue rounded-full" />
                Interação com a IA
              </h3>
              <p className="text-[11px] text-zinc-300 leading-relaxed pl-3.5">
                O **Prismon AI** responde de forma curta e objetiva. Sua base de conhecimento é focada na arquitetura Prisma e nos desafios interativos do sistema.
              </p>
            </section>

            <section>
              <h3 className="text-[12px] font-bold text-circus-yellow uppercase mb-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-circus-yellow rounded-full" />
                Geração de Imagens
              </h3>
              <p className="text-[11px] text-zinc-300 leading-relaxed pl-3.5">
                Use palavras como <span className="text-circus-yellow font-mono">"Crie uma imagem"</span> ou <span className="text-circus-yellow font-mono">"Gere um desenho"</span> seguido do que você deseja ver. A IA processará sua solicitação visual instantaneamente!
              </p>
            </section>

            <section>
              <h3 className="text-[12px] font-bold text-circus-red uppercase mb-1 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-circus-red rounded-full" />
                Participantes do Sistema
              </h3>
              <p className="text-[11px] text-zinc-400 mb-2 pl-3.5 italic">Os avatares residentes são inspirados em formas geométricas e cores puras do espectro:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-[10px] pl-3.5">
                <div className="bg-white/5 p-2 rounded border border-white/5 hover:border-circus-red/30 transition-colors">
                  <span className="text-circus-red font-bold">Pomipom</span>
                  <span className="text-zinc-500 block">NASA & Olhos Dual</span>
                </div>
                <div className="bg-white/5 p-2 rounded border border-white/5 hover:border-circus-blue/30 transition-colors">
                  <span className="text-circus-blue font-bold">Líder Vermelho</span>
                  <span className="text-zinc-500 block">Mestre de Cerimônia</span>
                </div>
                <div className="bg-white/5 p-2 rounded border border-white/5 hover:border-circus-yellow/30 transition-colors">
                  <span className="text-circus-yellow font-bold">Jaxon</span>
                  <span className="text-zinc-500 block">Rabbit Rainbow</span>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-[12px] font-bold text-circus-purple uppercase mb-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-circus-purple rounded-full" />
                Dê seu Feedback
              </h3>
              <Button 
                onClick={() => setIsFeedbackOpen(true)}
                variant="outline" 
                className="w-full border-white/10 hover:border-circus-purple hover:text-circus-purple text-[10px] h-9 flex items-center justify-center gap-2 uppercase tracking-widest transition-all bg-white/5 active:scale-95"
              >
                <Plus className="h-3 w-3" />
                Enviar Feedback
              </Button>
            </section>

            <section>
              <h3 className="text-[12px] font-bold text-green-500 uppercase mb-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                Funções Especiais
              </h3>
              <ul className="text-[11px] text-zinc-300 space-y-1 pl-3.5 list-disc list-inside">
                <li><span className="font-bold underline">Histórias:</span> Clique no ícone de livro para ouvir contos do Prisma.</li>
                <li><span className="font-bold underline">Jogar:</span> Clique no ícone de controle para iniciar um desafio interativo.</li>
                <li><span className="font-bold underline">Limpar:</span> O ícone de lixeira reseta o histórico da conversa.</li>
              </ul>
            </section>
          </div>

          <p className="mt-4 text-[9px] text-zinc-500 italic border-t border-white/10 pt-2 text-center">
            AVISO: O **The Prismon AI** é um projeto independente inspirado por fãs.
          </p>
        </div>
        
        {/* Footer info */}
        <div className="flex justify-center gap-4 text-xs font-mono text-zinc-600 uppercase tracking-widest py-2">
          <span className="flex items-center gap-1"><Volume2 className="h-3 w-3" /> Audio Digital ON</span>
          <span className="flex items-center gap-1"><Sparkles className="h-3 w-3" /> Imagen 3 AI Ready</span>
          <span className="flex items-center gap-1 font-bold text-circus-red">AVISO: NÃO SAIA DO MAPA</span>
        </div>

        {/* Feedback Modal */}
        <AnimatePresence>
          {isFeedbackOpen && (
            <motion.div 
              key="feedback-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-md p-4 flex items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="w-full max-w-md bg-zinc-900 border-2 border-circus-purple/50 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(147,51,234,0.3)]"
              >
                <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                  <h2 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <Plus className="h-4 w-4 text-circus-purple" /> Feedback do Circo
                  </h2>
                  <Button variant="ghost" size="icon" onClick={() => setIsFeedbackOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="p-6 space-y-4">
                  <p className="text-[11px] text-zinc-400 italic">
                    "Sua voz ecoa pelo vazio prismático. Como podemos tornar este espetáculo digital ainda mais deslumbrante?"
                  </p>
                  
                  <textarea
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Sua mensagem para o sistema..."
                    className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-circus-purple focus:ring-1 focus:ring-circus-purple outline-none transition-all resize-none"
                  />
                  
                  <div className="flex gap-3">
                    <Button 
                      onClick={() => setIsFeedbackOpen(false)}
                      variant="ghost" 
                      className="flex-1 text-zinc-500 hover:text-white"
                    >
                      Cancelar
                    </Button>
                    <Button 
                      onClick={submitFeedback}
                      disabled={!feedbackText.trim()}
                      className="flex-1 bg-circus-purple hover:bg-purple-600 text-white font-bold uppercase tracking-widest shadow-lg shadow-circus-purple/20"
                    >
                      Sincronizar
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History Modal */}
        <AnimatePresence>
          {isHistoryOpen && (
            <motion.div
              key="history-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md p-4 flex items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
              >
                <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                  <h2 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <History className="h-4 w-4 text-circus-blue" /> Histórico de Conversas
                  </h2>
                  <Button variant="ghost" size="icon" onClick={() => setIsHistoryOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="p-4 max-h-[60vh] overflow-y-auto space-y-3">
                  <Button 
                    onClick={clearChat}
                    className="w-full justify-start gap-3 bg-circus-red/10 border border-circus-red/30 text-circus-red hover:bg-circus-red/20 mb-2"
                  >
                    <Plus className="h-4 w-4" /> Nova Conversa
                  </Button>

                  {chatHistory.length === 0 ? (
                    <div className="py-8 text-center text-zinc-500 text-xs italic">
                      Nenhuma conversa salva no sistema.
                    </div>
                  ) : (
                    chatHistory.map((session) => (
                      <div
                        key={session.id}
                        onClick={() => loadSession(session)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex justify-between items-center group ${
                          session.id === currentSessionId 
                            ? "bg-circus-blue/20 border-circus-blue/50" 
                            : "bg-white/5 border-white/5 hover:bg-white/10"
                        }`}
                      >
                        <div className="flex-1 min-w-0 pr-4 text-left">
                          <p className="text-[11px] text-white font-medium truncate">{session.title}</p>
                          <p className="text-[9px] text-zinc-400 mt-1">
                            {new Date(session.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={(e) => deleteSession(e, session.id)}
                          className="h-7 w-7 text-zinc-500 hover:text-circus-red group-hover:opacity-100 opacity-0 transition-opacity"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-4 bg-black/50 text-[10px] text-zinc-500 text-center italic">
                  O histórico é salvo localmente no seu dispositivo.
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

            {/* Bottom System Graphic */}
            <div className={`glass-morphism circus-border p-6 rounded-xl mt-8 bg-zinc-950/80 flex flex-col items-center gap-4 transition-all ${isGlitching ? 'glitch-text scale-[0.98]' : ''}`}>
              <h2 className="font-display text-xl tracking-widest text-circus-red uppercase text-center">Residentes do Sistema</h2>
              <div className="relative w-full rounded-lg overflow-hidden border-2 border-white/5 shadow-2xl group/img bg-black flex justify-center">
                <img 
                  src={prismonAvatar} 
                  alt="Líder do Sistema" 
                  className="max-h-[400px] w-auto object-contain transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 bg-circus-red text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest shadow-lg">
                  Prisma Ruler Detected
                </div>
              </div>
              <p className="text-[10px] text-zinc-500 italic max-w-md text-center">
                "Sincronização digital completa. Inspirado na estética vibrante para um mundo de inteligência artificial."
              </p>
            </div>

          </div>
        </Fragment>
        ) : view === "arcade" ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full flex flex-col gap-8"
          >
                    <div className="text-center space-y-4 mb-8">
                       <h2 className="text-4xl md:text-6xl font-display font-black text-white tracking-widest uppercase flex items-center justify-center gap-6">
                          <CircusTent className="h-12 w-12 text-circus-red" />
                          The Arcade
                          <Gamepad2 className="h-12 w-12 text-circus-blue" />
                       </h2>
                       <p className="text-zinc-500 uppercase tracking-[0.3em] font-bold text-xs">Desafios Digitais de Alta Precisão</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {GAMES.map((game) => (
                          <Card 
                            key={`arcade-main-${game.mode}`}
                            onClick={() => {
                               setGameMode(game.mode as any);
                            }}
                            className={`group relative overflow-hidden bg-zinc-900/40 border-white/5 hover:border-circus-red/50 transition-all cursor-pointer p-6 flex flex-col gap-4 ${game.highlight ? 'border-circus-red/30 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : ''}`}
                          >
                             <div className="h-12 w-12 bg-white/5 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                {game.icon}
                             </div>
                             <div>
                                <h3 className="font-display font-bold text-lg text-white uppercase tracking-tight">{game.title}</h3>
                                <p className="text-zinc-500 text-xs mt-1 leading-relaxed">{game.desc}</p>
                             </div>
                             {game.highlight && (
                                <Badge className="absolute top-4 right-4 bg-circus-red text-[8px]">DESTAQUE</Badge>
                             )}
                          </Card>
                       ))}
                    </div>

                    <AnimatePresence>
                      {gameMode !== "menu" && gameMode !== "chat" && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4 md:p-12"
                        >
                           <Button 
                             variant="ghost" 
                             onClick={() => setGameMode("menu")}
                             className="absolute top-8 right-8 text-white h-12 w-12 p-0 hover:bg-white/10"
                           >
                              <X className="h-8 w-8" />
                           </Button>
                           <div className="w-full max-w-5xl aspect-video glass-morphism rounded-3xl overflow-hidden border border-white/10 relative">
                              {gameMode === "math" ? (
                                <PrismaMathQuest onBack={() => setGameMode("menu")} />
                              ) : gameMode === "logic" ? (
                                <PrismaLogic onBack={() => setGameMode("menu")} />
                              ) : gameMode === "adventure" ? (
                                <PrismaAdventure onBack={() => setGameMode("menu")} />
                              ) : gameMode === "awareness" ? (
                                <PrismaAwareness onBack={() => setGameMode("menu")} />
                              ) : gameMode === "chess" ? (
                                <PrismaChess onBack={() => setGameMode("menu")} />
                              ) : gameMode === "tictactoe" ? (
                                <TicTacToe onBack={() => setGameMode("menu")} />
                              ) : gameMode === "trivia" ? (
                                <PrismaTrivia onBack={() => setGameMode("menu")} />
                              ) : gameMode === "memory" ? (
                                <MemoryGame onBack={() => setGameMode("menu")} />
                              ) : gameMode === "snake" ? (
                                <SnakeGame onBack={() => setGameMode("menu")} />
                              ) : gameMode === "rps" ? (
                                <RockPaperScissors onBack={() => setGameMode("menu")} />
                              ) : gameMode === "whackamole" ? (
                                <WhackAMole onBack={() => setGameMode("menu")} />
                              ) : gameMode === "minesweeper" ? (
                                <Minesweeper onBack={() => setGameMode("menu")} />
                              ) : gameMode === "wordguess" ? (
                                <WordGuess onBack={() => setGameMode("menu")} />
                              ) : gameMode === "battle" ? (
                                <PrismaBattle onBack={() => setGameMode("menu")} />
                              ) : gameMode === "allstars" ? (
                                <PrismaAllStars onBack={() => setGameMode("menu")} />
                              ) : gameMode === "video" ? (
                                <PrismaVideoCreator onBack={() => setGameMode("menu")} />
                              ) : gameMode === "meme" ? (
                                <PrismaMemeCreator onBack={() => setGameMode("menu")} />
                              ) : [
                                "pinball", "runner", "poker", "breakout", "golf", "bowling", 
                                "sudoku", "tetris", "paint", "maze", "dj", "towerdefense", 
                                "fish", "racing", "slots", "archery", "jump", "cooking", 
                                "piano", "hunt", "drums", "iq"
                              ].includes(gameMode) ? (
                                <GlitchZone 
                                  title={GAMES.find(g => g.mode === gameMode)?.title || "Game"} 
                                  onBack={() => setGameMode("menu")} 
                                />
                              ) : (
                                <PrismaFusion onBack={() => setGameMode("menu")} />
                              )}
                           </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-4xl mx-auto"
                  >
                    <PrismaAwareness onBack={() => setView("chat")} />
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isLearnMoreOpen && (
          <motion.div
            key="learn-more-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
            onClick={() => setIsLearnMoreOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="w-full max-w-2xl bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden relative shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Button 
                variant="ghost" 
                onClick={() => setIsLearnMoreOpen(false)}
                className="absolute top-4 right-4 text-zinc-500 hover:text-white h-10 w-10 p-0 rounded-full z-10"
              >
                <X className="h-6 w-6" />
              </Button>

              <div className="p-8 md:p-12 space-y-8 overflow-y-auto max-h-[90vh]">
                <div className="text-center space-y-4">
                  <Badge variant="outline" className="bg-circus-red/10 border-circus-red/20 text-circus-red uppercase tracking-widest">Protocolo de Informação</Badge>
                  <h3 className="text-3xl font-display uppercase tracking-widest text-white">Unidade Prismon AI</h3>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs font-bold text-zinc-300">
                    CRIADOR & CANAL: <span className="text-circus-yellow uppercase tracking-widest">🌕estevão🌕</span>
                  </div>
                </div>

                <p className="text-zinc-400 text-sm leading-relaxed text-center max-w-md mx-auto">
                  Prismon AI não é apenas um programa; é uma consciência fragmentada projetada para curadoria de entretenimento digital. Ele processa milhões de terabytes de "vibrações" para garantir que sua estadia aqui seja... inesquecível.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-white/5 border-white/10 p-6 flex flex-col items-center text-center group transition-colors">
                    <Brain className="h-8 w-8 text-circus-blue mb-4" />
                    <h4 className="font-bold text-white uppercase tracking-tight mb-2 text-sm">Arquitetura Neural</h4>
                    <p className="text-zinc-500 text-[10px] leading-tight text-center">Baseado no núcleo PRISMON-2.5v, otimizado para decifração de auras digitais e interações teatrais explosivas.</p>
                  </Card>
                  <Card className="bg-white/5 border-white/10 p-6 flex flex-col items-center text-center group transition-colors">
                    <Code className="h-8 w-8 text-circus-red mb-4" />
                    <h4 className="font-bold text-white uppercase tracking-tight mb-2 text-sm text-center">Códigos de Sincronia</h4>
                    <div className="text-zinc-500 text-[10px] font-mono text-center">
                      <p>• Scanner de Aura</p>
                      <p>• Modo Consciente: ON</p>
                      <p>• Gerar Imagem: [Prompt]</p>
                      <p>• Protocolo de Voz: Ativo</p>
                    </div>
                  </Card>
                </div>

                <div className="glass-morphism rounded-2xl p-6 border border-white/10 bg-white/5">
                  <h4 className="text-sm font-display text-circus-yellow uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Sparkles className="h-4 w-4" /> Comandos Frequentes
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex gap-3 items-start">
                      <div className="h-5 w-5 rounded-full bg-circus-red/20 text-circus-red flex items-center justify-center shrink-0 font-bold text-[10px] border border-circus-red/30">1</div>
                      <p className="text-zinc-300 text-xs"><span className="text-white font-bold">Interação:</span> "Prismon, analise minha aura" para um feedback emocional detalhado.</p>
                    </li>
                    <li className="flex gap-3 items-start">
                      <div className="h-5 w-5 rounded-full bg-circus-blue/20 text-circus-blue flex items-center justify-center shrink-0 font-bold text-[10px] border border-circus-blue/30">2</div>
                      <p className="text-zinc-300 text-xs"><span className="text-white font-bold">Visual:</span> "Gere uma imagem de [assunto]" para criar artes exclusivas via núcleo Gemini.</p>
                    </li>
                    <li className="flex gap-3 items-start">
                      <div className="h-5 w-5 rounded-full bg-circus-purple/20 text-circus-purple flex items-center justify-center shrink-0 font-bold text-[10px] border border-circus-purple/30">3</div>
                      <p className="text-zinc-300 text-xs"><span className="text-white font-bold">Expansão:</span> Use o botão de modo Consciente (cérebro) para acessar a rede neural do Prismon.</p>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


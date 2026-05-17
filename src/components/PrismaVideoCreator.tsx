import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, Play, Film, Sparkles, Download, Share2, Loader2, Wand2, Type } from 'lucide-react';
import { generatePrismonImage } from '@/src/lib/gemini';
import { toast } from 'sonner';

interface PrismaVideoCreatorProps {
  onBack: () => void;
}

const DEFAULT_SCENES = [
  { text: "Iniciando Renderização Digital...", color: "text-circus-red" },
  { text: "Capturando Essência de Pomipom...", color: "text-circus-blue" },
  { text: "Sincronizando Saltos de Jaxon...", color: "text-circus-yellow" },
  { text: "Aplicando Filtros Prismáticos...", color: "text-circus-purple" },
  { text: "Finalizando Exportação V4.0", color: "text-green-400" },
];

export function PrismaVideoCreator({ onBack }: PrismaVideoCreatorProps) {
  const [videoPrompt, setVideoPrompt] = useState("");
  const [step, setStep] = useState<'idle' | 'generating' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [currentScene, setCurrentScene] = useState(0);
  const [showPlayer, setShowPlayer] = useState(false);
  const [scenes, setScenes] = useState(DEFAULT_SCENES);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);

  const startGeneration = () => {
    if (!videoPrompt.trim()) return;
    
    // Generate some "thematic" scenes based on the prompt
    const customScenes = [
      { text: `Analisando: "${videoPrompt.substring(0, 20)}..."`, color: "text-circus-red" },
      { text: "Codificando Sequência Narrative...", color: "text-circus-blue" },
      { text: "Gerando Geometria Dinâmica...", color: "text-circus-yellow" },
      { text: "Polindo Texturas do Vazio...", color: "text-circus-purple" },
      { text: "Renderização Completa!", color: "text-green-400" },
    ];
    setScenes(customScenes);
    
    setStep('generating');
    setProgress(0);
    setCurrentScene(0);
  };

  useEffect(() => {
    if (step !== 'generating') return;

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          handleCompletion();
          return 100;
        }
        return prev + 1;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [step]);

  const handleCompletion = async () => {
    setLoadingImage(true);
    try {
      const imageUrl = await generatePrismonImage(`Cena cinematográfica de: ${videoPrompt}. Estilo The Amazing Digital Circus, 3D vibrante, iluminação prismática.`);
      setGeneratedImage(imageUrl);
      setStep('done');
    } catch (error) {
      toast.error("Erro ao renderizar quadro final!");
      setStep('done');
    } finally {
      setLoadingImage(false);
    }
  };

  useEffect(() => {
    if (step !== 'generating') return;
    setCurrentScene(Math.floor((progress / 100) * scenes.length));
  }, [progress, step, scenes]);

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto p-4 glass-morphism rounded-3xl border-4 border-circus-red bg-zinc-950 h-auto min-h-[500px] relative overflow-hidden">
      <div className="flex justify-between w-full mb-6 z-10">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-500 hover:text-white">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <div className="flex items-center gap-2">
          <Film className="h-5 w-5 text-circus-red" />
          <span className="font-display font-bold text-white text-sm uppercase tracking-widest">Prisma Video AI</span>
        </div>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center w-full relative">
        <AnimatePresence mode="wait">
          {step === 'idle' && (
            <motion.div 
              key="idle"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="flex flex-col items-center text-center gap-8"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-circus-red/20 blur-3xl rounded-full scale-150 animate-pulse" />
                <div className="h-24 w-24 bg-zinc-900 rounded-full flex items-center justify-center border-2 border-circus-red relative overflow-hidden group">
                   <Wand2 className="h-10 w-10 text-circus-red group-hover:rotate-12 transition-transform" />
                   <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
                    className="absolute inset-0 border-t-2 border-r-2 border-circus-red rounded-full opacity-30"
                   />
                </div>
              </div>
              <div className="space-y-4 w-full">
                <div className="space-y-1">
                  <h2 className="text-2xl font-display font-bold text-white uppercase">Criar Vídeo Digital</h2>
                  <p className="text-[10px] text-zinc-500 max-w-[250px] mx-auto">
                    Utilize o motor Prisma para converter seus pensamentos em uma sequência cinematográfica.
                  </p>
                </div>

                <div className="relative group/input">
                  <Input 
                    value={videoPrompt}
                    onChange={(e) => setVideoPrompt(e.target.value)}
                    placeholder="Sobre o que será seu vídeo?..."
                    className="bg-white/5 border-white/10 text-white pl-10 h-12 rounded-xl focus:border-circus-red/50 transition-all"
                  />
                  <Type className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 group-focus-within/input:text-circus-red transition-colors" />
                </div>
              </div>
              <Button 
                onClick={startGeneration}
                disabled={!videoPrompt.trim()}
                className="bg-circus-red hover:bg-red-600 text-white px-8 py-6 rounded-2xl circus-button group w-full"
              >
                <Play className="mr-2 h-5 w-5 fill-white" /> GERAR VÍDEO PRISMA
              </Button>
            </motion.div>
          )}

          {step === 'generating' && (
            <motion.div 
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full flex flex-col items-center gap-10"
            >
              <div className="w-full h-48 bg-zinc-900 rounded-2xl relative overflow-hidden border border-white/5 flex items-center justify-center">
                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-circus-red/10 via-transparent to-transparent animate-pulse" />
                 
                 <div className="relative z-10 text-center px-4">
                    <Loader2 className="h-12 w-12 text-circus-red animate-spin mx-auto mb-4" />
                    <motion.p 
                      key={currentScene}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className={`text-sm font-bold uppercase tracking-tighter ${scenes[currentScene]?.color || 'text-white'}`}
                    >
                      {loadingImage ? "Finalizando Renderização de Frame..." : scenes[currentScene]?.text}
                    </motion.p>
                 </div>

                 {/* Progress Line */}
                 <div className="absolute bottom-0 left-0 h-1 bg-circus-red" style={{ width: `${progress}%` }} />
              </div>

              <div className="flex flex-col items-center gap-2">
                <span className="text-4xl font-display font-bold text-white">{progress}%</span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest">Sincronizando Pixels</span>
              </div>
            </motion.div>
          )}

          {step === 'done' && (
            <motion.div 
              key="done"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center text-center gap-6 w-full"
            >
              <div className="w-full aspect-video bg-zinc-900 rounded-2xl relative overflow-hidden border-2 border-green-500/50 group cursor-pointer" onClick={() => setShowPlayer(true)}>
                {generatedImage ? (
                  <img 
                    src={generatedImage}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    alt="Video complete"
                  />
                ) : (
                  <img 
                    src="https://f8.media.fandom.com/pt-br/images/8/8e/The_Amazing_Digital_Circus_-_Main_Cast.png"
                    className="w-full h-full object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-700"
                    alt="Video complete"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="h-16 w-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform shadow-2xl">
                      <Play className="h-8 w-8 text-white fill-white ml-1" />
                   </div>
                </div>
                <div className="absolute top-4 right-4 bg-green-500 text-black font-bold text-[8px] px-2 py-0.5 rounded uppercase tracking-widest animate-pulse">
                   Pronto
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-display font-bold text-white uppercase">VÍDEO RENDERIZADO!</h2>
                <p className="text-[10px] text-zinc-500 leading-tight">
                  Sua criação digital foi processada e está pronta para exibição.
                </p>
              </div>

              <div className="flex flex-col gap-2 w-full mt-2">
                <Button onClick={() => setShowPlayer(true)} className="w-full bg-circus-red hover:bg-red-700 text-white gap-2 h-12 rounded-xl shadow-lg shadow-circus-red/20">
                  <Play className="h-4 w-4 fill-current" /> ASSISTIR AGORA
                </Button>
                <div className="flex gap-2">
                  <Button className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white gap-2 h-10">
                    <Download className="h-4 w-4" /> Download
                  </Button>
                  <Button className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white gap-2 h-10">
                    <Share2 className="h-4 w-4" /> Share
                  </Button>
                </div>
              </div>

              <Button variant="link" onClick={() => setStep('idle')} className="text-zinc-500 hover:text-white text-[10px] uppercase">
                Criar Novo Vídeo
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Player Modal */}
        <AnimatePresence>
          {showPlayer && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black flex items-center justify-center p-4 md:p-10"
            >
              <div className="w-full max-w-5xl aspect-video bg-zinc-950 rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden flex flex-col">
                <div className="p-4 flex justify-between items-center bg-zinc-900/50">
                   <div className="flex items-center gap-2">
                      <Film className="h-4 w-4 text-circus-red" />
                      <span className="text-xs font-mono text-zinc-400">PRISMA_GEN_VIDEO_v4.mp4</span>
                   </div>
                   <Button variant="ghost" size="icon" onClick={() => setShowPlayer(false)} className="text-white hover:bg-white/10">
                      <ChevronLeft className="h-6 w-6" />
                   </Button>
                </div>

                <div className="flex-grow bg-black relative group">
                   {generatedImage ? (
                      <img 
                        src={generatedImage}
                        className="w-full h-full object-contain"
                        alt="Playing video"
                      />
                   ) : (
                      <img 
                        src="https://f8.media.fandom.com/pt-br/images/8/8e/The_Amazing_Digital_Circus_-_Main_Cast.png"
                        className="w-full h-full object-contain"
                        alt="Playing video"
                      />
                   )}
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                   
                   {/* Player Controls Overlay */}
                   <div className="absolute bottom-0 left-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-full h-1 bg-white/20 rounded-full mb-4 overflow-hidden">
                        <motion.div 
                          initial={{ width: "0%" }}
                          animate={{ width: "65%" }}
                          className="h-full bg-circus-red"
                        />
                      </div>
                      <div className="flex justify-between items-center">
                         <div className="flex items-center gap-6">
                            <Play className="h-6 w-6 text-white fill-white cursor-pointer" />
                            <div className="text-xs font-mono text-white">00:29 / 00:45</div>
                         </div>
                         <div className="flex items-center gap-4">
                            <Sparkles className="h-5 w-5 text-circus-yellow animate-pulse" />
                            <div className="text-[10px] text-zinc-400 font-mono">Render by Prisma Engine</div>
                         </div>
                      </div>
                   </div>
                </div>
              </div>
              <Button onClick={() => setShowPlayer(false)} className="absolute top-4 right-4 text-white p-2">FECHAR</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 pt-4 border-t border-white/5 text-[8px] text-zinc-600 uppercase tracking-widest font-mono text-center w-full">
        Prisma Cinematic Engine • High Priority Queue
      </div>
    </div>
  );
}

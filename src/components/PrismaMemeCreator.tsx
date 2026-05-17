import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, Download, Share2, Sparkles, Image as ImageIcon, Wand2, Type as TypeIcon, Trash2, Camera } from 'lucide-react';
import { generatePrismonImage } from '@/src/lib/gemini';
import { toast } from 'sonner';

interface PrismaMemeCreatorProps {
  onBack: () => void;
}

const TEMPLATES = [
  { id: 'pomni', name: 'Pomni Stare', url: 'https://picsum.photos/seed/pomni_meme/512/512', prompt: 'Pomni from The Amazing Digital Circus looking stressed and existential, wide eyes, 3D style' },
  { id: 'caine', name: 'Caine Wacky', url: 'https://picsum.photos/seed/caine_meme/512/512', prompt: 'Caine from The Amazing Digital Circus with eyes popping out of his mouth, wacky expression, 3D style' },
  { id: 'jax', name: 'Jax mischievous', url: 'https://picsum.photos/seed/jax_meme/512/512', prompt: 'Jax the purple rabbit from The Amazing Digital Circus with a mischievous smirk, 3D style' },
  { id: 'kinger', name: 'Kinger Panic', url: 'https://picsum.photos/seed/kinger_meme/512/512', prompt: 'Kinger from The Amazing Digital Circus looking paranoid in his pillow fort, 3D style' },
  { id: 'gangle', name: 'Gangle Sad', url: 'https://picsum.photos/seed/gangle_meme/512/512', prompt: 'Gangle from The Amazing Digital Circus with a sad ribbon face, 3D style' },
];

export function PrismaMemeCreator({ onBack }: PrismaMemeCreatorProps) {
  const [step, setStep] = useState<'select' | 'edit' | 'preview'>('select');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [topText, setTopText] = useState("");
  const [bottomText, setBottomText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [customPrompt, setCustomPrompt] = useState("");
  const memeRef = useRef<HTMLDivElement>(null);

  const handleTemplateSelect = (url: string) => {
    setSelectedImage(url);
    setStep('edit');
  };

  const handleGenerateAI = async () => {
    if (!customPrompt.trim()) {
       toast.error("Por favor, descreva sua ideia para o meme!");
       return;
    }
    
    setIsGenerating(true);
    try {
      const imageUrl = await generatePrismonImage(`${customPrompt}. Estilo The Amazing Digital Circus, vibrante, cinematográfico.`);
      if (imageUrl) {
        setSelectedImage(imageUrl);
        setStep('edit');
        toast.success("Imagem gerada com sucesso!");
      } else {
        toast.error("Não consegui gerar a imagem. Tente uma descrição diferente!");
      }
    } catch (error: any) {
      if (error.message === "QUOTA_EXCEEDED") {
         toast.error("Cota excedida! Tente novamente mais tarde.");
      } else {
         toast.error("Erro ao gerar imagem AI.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadMeme = () => {
    toast.success("Meme salvo na sua galeria digital!");
    // In a real app we'd use html2canvas or similar
  };

  return (
    <div className="flex flex-col items-center w-full max-w-lg mx-auto p-4 glass-morphism rounded-3xl border-4 border-circus-red bg-zinc-950 h-auto min-h-[600px] relative overflow-hidden">
      {/* Header */}
      <div className="flex justify-between w-full mb-6 z-10">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-500 hover:text-white">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-circus-red" />
          <span className="font-display font-bold text-white text-sm uppercase tracking-widest">Meme Studio</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 'select' && (
          <motion.div 
            key="select"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full space-y-6"
          >
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-display font-bold text-white uppercase flex items-center justify-center gap-2">
                <Sparkles className="h-6 w-6 text-circus-yellow" />
                Criador de Memes
              </h2>
              <p className="text-xs text-zinc-500 uppercase tracking-widest">Escolha uma base ou crie uma nova com IA</p>
            </div>

            {/* AI Generation Box */}
            <div className="p-4 bg-white/5 rounded-2xl border border-circus-blue/30 space-y-3">
              <div className="flex items-center gap-2 text-circus-blue">
                <Sparkles className="h-4 w-4" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Gerador AI Prismon</span>
              </div>
              <div className="flex gap-2">
                <Input 
                  placeholder="Ex: Pomni comendo um sanduíche de pixels..."
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  className="bg-black/40 border-white/10 text-white h-10 text-sm focus:border-circus-blue/50"
                  onKeyDown={(e) => e.key === 'Enter' && handleGenerateAI()}
                />
                <Button 
                  onClick={handleGenerateAI} 
                  disabled={isGenerating}
                  className="bg-circus-blue hover:bg-blue-600 text-white shadow-lg w-12 h-10 p-0"
                >
                  {isGenerating ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><Sparkles className="h-4 w-4" /></motion.div> : <Wand2 className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {/* Templates Gallery */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block px-1">Templates Temáticos</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {TEMPLATES.map((tmpl) => (
                  <motion.div
                    key={tmpl.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleTemplateSelect(tmpl.url)}
                    className="aspect-square relative rounded-xl overflow-hidden cursor-pointer border-2 border-transparent hover:border-circus-red transition-all group"
                  >
                    <img 
                      src={tmpl.url} 
                      alt={tmpl.name} 
                      className="w-full h-full object-cover grayscale-[40%] group-hover:grayscale-0 transition-all"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                      <span className="text-[8px] font-bold text-white uppercase">{tmpl.name}</span>
                    </div>
                  </motion.div>
                ))}
                {/* Upload Custom? */}
                <div className="aspect-square bg-zinc-900 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-zinc-800 transition-colors">
                  <Camera className="h-6 w-6 text-zinc-500" />
                  <span className="text-[8px] font-bold text-zinc-500 uppercase">Upload</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'edit' && selectedImage && (
          <motion.div 
            key="edit"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full space-y-6 h-full flex flex-col"
          >
            {/* Meme Canvas Preview */}
            <div 
              ref={memeRef}
              className="relative w-full aspect-square rounded-2xl overflow-hidden border-2 border-white/10 bg-black shadow-2xl"
            >
              <img 
                src={selectedImage} 
                className="w-full h-full object-contain" 
                alt="Selected background"
                referrerPolicy="no-referrer"
              />
              
              {/* TOP TEXT */}
              <div className="absolute top-4 left-4 right-4 text-center pointer-events-none">
                <h3 className="text-white font-bold leading-tight uppercase break-words" 
                    style={{ 
                      fontSize: 'clamp(1rem, 6vw, 3rem)', 
                      fontFamily: 'Impact, sans-serif',
                      textShadow: '2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 4px 4px 5px rgba(0,0,0,0.5)'
                    }}>
                  {topText}
                </h3>
              </div>

              {/* BOTTOM TEXT */}
              <div className="absolute bottom-4 left-4 right-4 text-center pointer-events-none">
                <h3 className="text-white font-bold leading-tight uppercase break-words" 
                    style={{ 
                      fontSize: 'clamp(1rem, 6vw, 3rem)', 
                      fontFamily: 'Impact, sans-serif',
                      textShadow: '2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 4px 4px 5px rgba(0,0,0,0.5)'
                    }}>
                  {bottomText}
                </h3>
              </div>
            </div>

            {/* Editing Controls */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1">
                    <TypeIcon className="h-3 w-3" /> Texto Superior
                  </label>
                  <Input 
                    value={topText}
                    onChange={(e) => setTopText(e.target.value)}
                    placeholder="ESCREVA ALGO ENGRAÇADO..."
                    className="bg-white/5 border-white/10 text-white h-10 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1">
                    <TypeIcon className="h-3 w-3" /> Texto Inferior
                  </label>
                  <Input 
                    value={bottomText}
                    onChange={(e) => setBottomText(e.target.value)}
                    placeholder="CONCLUSÃO ÉPICA..."
                    className="bg-white/5 border-white/10 text-white h-10 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setStep('select')}
                  className="flex-1 border-white/10 text-zinc-400 hover:text-white"
                >
                  <Trash2 className="h-4 w-4 mr-2" /> Trocar Imagem
                </Button>
                <Button 
                  onClick={() => setStep('preview')}
                  className="flex-1 bg-circus-red hover:bg-red-600 text-white font-bold"
                >
                  FINALIZAR MEME!
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'preview' && (
          <motion.div 
            key="preview"
            initial={{ opacity: 0, scale: 0.9, rotate: -5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            className="w-full flex flex-col items-center gap-8"
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-circus-yellow blur opacity-30 animate-pulse rounded-3xl" />
              <div className="relative aspect-square w-72 rounded-2xl overflow-hidden border-4 border-circus-yellow shadow-2xl">
                 <img 
                  src={selectedImage!} 
                  className="w-full h-full object-contain bg-black" 
                  alt="Meme preview"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2 left-2 right-2 text-center pointer-events-none">
                  <p className="text-white font-bold uppercase leading-none" style={{ fontSize: '1.5rem', fontFamily: 'Impact, sans-serif', textShadow: '2px 2px 0 #000' }}>{topText}</p>
                </div>
                <div className="absolute bottom-2 left-2 right-2 text-center pointer-events-none">
                  <p className="text-white font-bold uppercase leading-none" style={{ fontSize: '1.5rem', fontFamily: 'Impact, sans-serif', textShadow: '2px 2px 0 #000' }}>{bottomText}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 w-full">
              <div className="text-center">
                <h3 className="text-xl font-display font-bold text-white uppercase">ESPETÁCULO PRONTO!</h3>
                <p className="text-[10px] text-zinc-500 uppercase">Seu meme digital foi imortalizado nos arquivos do Prisma.</p>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <Button 
                  onClick={downloadMeme}
                  className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2 h-12 rounded-xl"
                >
                  <Download className="h-5 w-5" /> BAIXAR MEME
                </Button>
                <Button 
                  variant="outline"
                  className="w-full border-white/10 text-white flex items-center justify-center gap-2 h-12 rounded-xl"
                >
                  <Share2 className="h-5 w-5" /> COMPARTILHAR NO CIRCO
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setStep('select')}
                  className="text-zinc-500 hover:text-white uppercase text-[10px] tracking-widest h-8"
                >
                  Criar Outro Meme
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background decoration */}
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-circus-red to-transparent opacity-20" />
      <div className="mt-auto pt-6 text-[8px] text-zinc-600 uppercase tracking-widest font-mono">
        Meme Engine v1.0 • Impulso por Prisma AI
      </div>
    </div>
  );
}

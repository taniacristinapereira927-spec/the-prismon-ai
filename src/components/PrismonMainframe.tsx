import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Cpu, Database, Activity, Zap, Shield, ChevronLeft, Layout, Sparkles, Terminal, Users, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getSystemHealth, SystemStatus, PRISMON_MAINFRAME_SCHEMA, PRISMON_PROTECTION_SYSTEM, PRISMON_AGENT_MODULES } from "../prismon-core";

interface PrismonMainframeProps {
  onBack: () => void;
}

export const PrismonMainframe: React.FC<PrismonMainframeProps> = ({ onBack }) => {
  const [status, setStatus] = useState<SystemStatus>(getSystemHealth());
  const [logs, setLogs] = useState<string[]>([
    "Curtains lifted.",
    "Empathy engine initialized.",
    "Prisma Shield active.",
    "Scanning for stars...",
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setStatus(getSystemHealth());
      if (Math.random() > 0.7) {
        const newLog = `ACTUALIZING: ${Math.random() > 0.5 ? "Enhancing Charisma" : "Optimizing Spectacle"}...`;
        setLogs(prev => [newLog, ...prev].slice(0, 5));
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-5xl mx-auto space-y-6 pb-20"
    >
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="text-zinc-400">
          <ChevronLeft className="mr-2 h-4 w-4" /> Voltar ao Show
        </Button>
        <div className="flex gap-2">
          <Badge className="bg-circus-red text-white">MAINFRAME v2.5</Badge>
          <Badge variant="outline" className="text-circus-blue border-circus-blue">PROTEÇÃO ATIVA</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Stats */}
        <Card className="p-6 bg-zinc-950/80 border-circus-red/30 space-y-6">
          <div className="flex items-center gap-2">
            <Cpu className="text-circus-red h-5 w-5" />
            <h3 className="font-display font-bold text-white uppercase tracking-wider text-xs">Unidade de Criatividade (CPU)</h3>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] uppercase text-zinc-500">
                <span>Carga de Espetáculo</span>
                <span>{status.cpuUsage}%</span>
              </div>
              <Progress value={status.cpuUsage} className="bg-white/5 h-1.5 [&>div]:bg-circus-red" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] uppercase text-zinc-500">
                <span>RAM Emocional</span>
                <span>{status.memoryUsage}%</span>
              </div>
              <Progress value={status.memoryUsage} className="bg-white/5 h-1.5 [&>div]:bg-circus-blue" />
            </div>
          </div>
        </Card>

        {/* Protection System */}
        <Card className="p-6 bg-zinc-900/40 border-circus-blue/20">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="text-circus-blue h-5 w-5" />
            <h3 className="font-display font-bold text-white uppercase tracking-wider text-xs">Prisma Shield</h3>
          </div>
          <div className="space-y-3">
            {PRISMON_PROTECTION_SYSTEM.protocols.map(p => (
              <div key={p.id} className="flex items-start gap-3 p-2 bg-white/5 rounded-lg border border-white/5">
                <Shield className={`h-3 w-3 mt-1 ${p.status === 'ACTIVE' ? 'text-green-400' : 'text-zinc-500'}`} />
                <div>
                  <p className="text-[10px] font-bold text-white">{p.name}</p>
                  <p className="text-[8px] text-zinc-500">{p.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Agent Modules */}
        <Card className="p-6 bg-zinc-900/60 border-circus-yellow/20">
          <div className="flex items-center gap-2 mb-4">
            <Users className="text-circus-yellow h-5 w-5" />
            <h3 className="font-display font-bold text-white uppercase tracking-wider text-xs">Módulos Agentes</h3>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {PRISMON_AGENT_MODULES.map(agent => (
              <div key={agent.id} className="flex justify-between items-center p-2 bg-white/5 rounded-lg">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-white">{agent.role}</span>
                  <span className="text-[8px] text-zinc-500">{agent.specialty.split(' ')[0]}...</span>
                </div>
                <div className={`h-1.5 w-1.5 rounded-full ${agent.active ? 'bg-circus-yellow animate-pulse' : 'bg-zinc-600'}`} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Console / Logs */}
        <Card className="p-6 bg-zinc-900/40 border-white/5 flex flex-col h-48">
          <div className="flex items-center gap-2 mb-4">
            <Terminal className="text-circus-blue h-5 w-5" />
            <h3 className="font-display font-bold text-white uppercase tracking-wider text-xs">Console do Picadeiro</h3>
          </div>
          <div className="flex-1 font-mono text-[10px] text-zinc-400 space-y-2 overflow-hidden px-2">
            <AnimatePresence mode="popLayout">
              {logs.map((log, i) => (
                <motion.div
                  key={log + i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex gap-2"
                >
                  <span className="text-circus-blue">{">"}</span>
                  {log}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </Card>

        {/* Infrastructure Layers */}
        <div className="grid grid-cols-2 gap-4">
          {PRISMON_MAINFRAME_SCHEMA.layers.map((layer, i) => (
            <motion.div
              key={layer.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-4 bg-white/5 border border-white/10 rounded-xl hover:border-circus-red/50 transition-colors group"
            >
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-3 w-3 text-circus-yellow group-hover:animate-pulse" />
                <span className="text-[10px] font-bold text-white uppercase tracking-tight">{layer.name}</span>
              </div>
              <p className="text-[9px] text-zinc-500 leading-tight">{layer.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

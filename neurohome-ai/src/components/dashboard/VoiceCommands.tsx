import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Mic, Zap, Lightbulb, Fan, Shield, Radio, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface VoiceCommand {
  command: string;
  action: string;
  category: 'Lighting' | 'Climate' | 'Security' | 'General';
}

export const COMMANDS: VoiceCommand[] = [
  { command: "Turn on the main light", action: "Activates living room main light node", category: 'Lighting' },
  { command: "Illuminate the kitchen", action: "Powers smart bulb in kitchen region", category: 'Lighting' },
  { command: "Increase primary ventilation", action: "Activates ceiling fan at max RPM", category: 'Climate' },
  { command: "Disable all lighting", action: "Broadcasts kill signal to all light-class nodes", category: 'Lighting' },
  { command: "Secure the perimeter", action: "Engages bio-security lockdowns", category: 'Security' },
  { command: "Initiate night mode", action: "Dims all lighting and engages silent security", category: 'General' },
  { command: "System status report", action: "NeuroHome verbalizes core system health", category: 'General' },
  { command: "Scan for anomalies", action: "triggers localized biometric sweep", category: 'Security' },
];

export default function VoiceCommands() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const categories = ['Lighting', 'Climate', 'Security', 'General'];

  const filteredCommands = COMMANDS.filter(cmd => {
    const matchesSearch = cmd.command.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          cmd.action.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory ? cmd.category === activeCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-[#111111] rounded-2xl sm:rounded-3xl border border-white/5 p-4 sm:p-8 shadow-xl flex flex-col h-full">
      <div className="flex justify-between items-center mb-4 sm:mb-8">
        <div>
          <h3 className="text-sm sm:text-lg font-light tracking-tight text-white mb-0.5 sm:mb-1">Trigger Protocols</h3>
          <p className="text-[7px] sm:text-[10px] uppercase tracking-[0.2em] text-prestige-ink/20 font-bold italic italic">Semantic Logic</p>
        </div>
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white/5 rounded-lg flex items-center justify-center border border-white/5">
          <Mic className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-amber-500/60" />
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:gap-6 mb-4 sm:mb-8">
        <div className="relative group">
          <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-3 sm:w-4 h-3 sm:h-4 text-white/20 group-hover:text-amber-500 transition-colors" />
          <input 
            type="text" 
            placeholder="FILTER..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 px-9 sm:px-12 py-2 sm:py-3 rounded-lg text-[9px] sm:text-[11px] font-mono focus:outline-none focus:border-amber-500/30 transition-all placeholder:text-white/10 text-white"
          />
        </div>

        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1.5 sm:pb-2 scrollbar-none">
          <button 
            onClick={() => setActiveCategory(null)}
            className={cn(
              "px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-[7px] sm:text-[9px] uppercase tracking-widest font-bold transition-all border",
              !activeCategory ? "bg-amber-500 text-black border-amber-500" : "bg-white/5 text-prestige-ink/30 border-white/5 hover:border-white/10"
            )}
          >
            All
          </button>
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-[7px] sm:text-[9px] uppercase tracking-widest font-bold transition-all border whitespace-nowrap",
                activeCategory === cat ? "bg-amber-500 text-black border-amber-500" : "bg-white/5 text-prestige-ink/30 border-white/5 hover:border-white/10"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 sm:space-y-3 pr-2 scrollbar-thin scrollbar-thumb-white/5">
        <AnimatePresence mode="popLayout">
          {filteredCommands.length > 0 ? (
            filteredCommands.map((cmd) => (
              <motion.div
                key={cmd.command}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group cursor-default"
              >
                <div className="flex justify-between items-start mb-1 sm:mb-2">
                  <span className="text-[10px] sm:text-xs font-serif italic text-prestige-ink group-hover:text-amber-500 transition-colors">
                    "{cmd.command}"
                  </span>
                  <div className="text-[6px] sm:text-[8px] uppercase tracking-widest px-1.5 py-0.5 bg-white/5 rounded border border-white/5 text-white/30">
                    {cmd.category}
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 opacity-30 group-hover:opacity-100 transition-opacity">
                  <div className="w-0.5 sm:w-1 h-0.5 sm:h-1 rounded-full bg-amber-500" />
                  <p className="text-[8px] sm:text-[10px] uppercase tracking-[0.1em] font-medium leading-none">
                    {cmd.action}
                  </p>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center p-6 sm:p-10 opacity-20"
            >
              <Zap className="w-6 h-6 sm:w-8 sm:h-8 mb-2 sm:mb-4" />
              <p className="text-[7px] sm:text-[10px] uppercase tracking-widest font-bold">No Match</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

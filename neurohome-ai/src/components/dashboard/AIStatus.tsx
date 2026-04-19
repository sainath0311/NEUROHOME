import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Terminal, Search, Zap, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { COMMANDS } from './VoiceCommands';

interface AIStatusProps {
  transcript: string;
  isListening: boolean;
  isProcessing: boolean;
}

export default function AIStatus({ transcript, isListening, isProcessing }: AIStatusProps) {
  const [showLibrary, setShowLibrary] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const categories = ['Lighting', 'Climate', 'Security', 'General'];

  const filteredLibrary = useMemo(() => {
    return COMMANDS.filter(cmd => {
      const matchesSearch = cmd.command.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            cmd.action.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory ? cmd.category === activeCategory : true;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  return (
    <div className="bg-[#111111] rounded-2xl sm:rounded-3xl border border-white/5 p-4 sm:p-6 shadow-xl relative overflow-hidden flex-1 flex flex-col justify-center min-h-[140px] sm:min-h-[220px] h-full">
      <div className="absolute top-0 right-0 p-4 sm:p-5 opacity-5 pointer-events-none">
        <Mic className="w-10 sm:w-16 h-10 sm:h-16 text-amber-500" />
      </div>

      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div>
          <h3 className="text-sm sm:text-base font-light tracking-tight text-white mb-0.5">Acoustic Probe</h3>
          <p className="text-[7px] sm:text-[9px] uppercase tracking-[0.2em] text-prestige-ink/20 font-bold italic">Neural Decryption</p>
        </div>
        <div className="flex gap-2 items-center">
          <button 
            onClick={() => setShowLibrary(true)}
            className="p-1.5 sm:p-2 bg-white/5 border border-white/5 rounded-lg hover:bg-amber-500/10 transition-colors group"
          >
            <Terminal className="w-3 sm:w-4 h-3 sm:h-4 text-amber-500/40 group-hover:text-amber-500" />
          </button>
          <div className="flex gap-1 items-end h-4 sm:h-6">
            {[0.5, 0.8, 0.4, 1.0, 0.6, 0.7].map((h, i) => (
              <motion.div
                key={i}
                animate={{ 
                  height: isListening ? `${h * 100}%` : '20%',
                  opacity: isListening ? 1 : 0.1
                }}
                transition={{ repeat: Infinity, repeatType: 'reverse', duration: 0.4 + i * 0.1 }}
                className="w-0.5 bg-amber-500 rounded-full"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="relative min-h-[2rem] sm:min-h-[2.5rem] mb-3 sm:mb-4">
        <AnimatePresence mode="wait">
          <motion.p 
            key={transcript || (isListening ? 'listening' : 'idle')}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="text-base sm:text-lg lg:text-xl font-serif italic text-prestige-ink leading-tight"
          >
            {transcript || (isListening ? "Listening..." : "Standby...")}
          </motion.p>
        </AnimatePresence>
        
        {isProcessing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-x-0 -inset-y-1 sm:-inset-y-2 bg-black/60 backdrop-blur-sm flex items-center justify-center rounded-lg z-10"
          >
            <div className="flex items-center gap-2">
              <span className="w-1 h-1 bg-amber-500 rounded-full animate-pulse" />
              <span className="text-[7px] sm:text-[9px] uppercase tracking-[0.4em] font-bold text-amber-500">Decoding</span>
            </div>
          </motion.div>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 sm:pt-4 border-t border-white/5 mt-auto">
        <div className="flex items-center gap-2 sm:gap-3">
           <div className={cn("w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full transition-all duration-700", isListening ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" : "bg-white/5")} />
           <span className="text-[7px] sm:text-[9px] uppercase tracking-widest text-prestige-ink/20 font-bold">{isListening ? 'Link Stable' : 'Standby'}</span>
        </div>
        <div className="text-[7px] font-mono opacity-10 uppercase tracking-tighter italic">V-P4.28</div>
      </div>

      {/* Voice Library Overlay */}
      <AnimatePresence>
        {showLibrary && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="absolute inset-0 z-50 bg-[#0a0a0a] p-4 sm:p-5 flex flex-col"
          >
             <div className="flex justify-between items-center mb-3 sm:mb-4">
               <h4 className="text-[10px] uppercase tracking-[0.3em] font-bold text-amber-500/80">Trigger Library</h4>
               <button onClick={() => setShowLibrary(false)} className="p-1.5 text-white/20 hover:text-white"><X className="w-3 h-3" /></button>
             </div>

             <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-white/20" />
                <input 
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="FILTER..."
                  className="w-full bg-white/5 border border-white/5 pl-9 pr-4 py-1.5 sm:py-2 rounded-xl text-[9px] sm:text-[10px] font-mono focus:outline-none focus:border-amber-500/20 text-white"
                />
             </div>

             <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-none">
                <button 
                  onClick={() => setActiveCategory(null)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-[8px] uppercase tracking-widest font-bold transition-all border whitespace-nowrap",
                    !activeCategory ? "bg-amber-500 text-black border-amber-500" : "bg-white/5 text-white/20 border-white/5"
                  )}
                >
                  All
                </button>
                {categories.map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[8px] uppercase tracking-widest font-bold transition-all border whitespace-nowrap",
                      activeCategory === cat ? "bg-amber-500 text-black border-amber-500" : "bg-white/5 text-white/20 border-white/5"
                    )}
                  >
                    {cat}
                  </button>
                ))}
             </div>

             <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-none">
                {filteredLibrary.map((cmd) => (
                  <div key={cmd.command} className="p-3 bg-white/[0.02] border border-white/5 rounded-xl group hover:border-amber-500/20 transition-all">
                    <p className="text-[10px] sm:text-xs text-white/80 font-serif italic mb-1 group-hover:text-amber-500">"{cmd.command}"</p>
                    <div className="flex items-center gap-2 opacity-30">
                      <Zap className="w-2 sm:w-3 h-2 sm:h-3 text-amber-500" />
                      <span className="text-[7px] sm:text-[9px] uppercase tracking-wider font-bold">{cmd.action}</span>
                    </div>
                  </div>
                ))}
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

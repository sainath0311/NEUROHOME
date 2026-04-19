import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Device } from '../../types';
import { Power, Lightbulb, Fan, Zap, Radio, Edit3, History, Save, X, Activity } from 'lucide-react';
import { cn } from '../../lib/utils';
import { doc, updateDoc, collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { toast } from 'sonner';

interface DeviceCardProps {
  device: Device;
  onToggle: (id: string, status: boolean) => void;
  isFullView?: boolean;
  key?: string | number;
}

export default function DeviceCard({ device, onToggle, isFullView }: DeviceCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(device.name);
  const [showHistory, setShowHistory] = useState(false);
  const [lastSync, setLastSync] = useState(Date.now());
  const [history, setHistory] = useState<{ status: boolean, timestamp: number }[]>([]);

  // Listen for status history
  useEffect(() => {
    const q = query(
      collection(db, 'device_history'), 
      where('deviceId', '==', device.id),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
    return onSnapshot(q, (snapshot) => {
      setHistory(snapshot.docs.map(d => d.data() as any));
    });
  }, [device.id]);

  // Flash sync indicator when device status changes
  useEffect(() => {
    setLastSync(Date.now());
  }, [device.status]);

  const handleRename = async () => {
    if (!newName.trim() || newName === device.name) {
      setIsEditing(false);
      return;
    }
    try {
      await updateDoc(doc(db, 'devices', device.id), { name: newName });
      setIsEditing(false);
      toast.success(`Node re-indexed`);
    } catch (e) {
      toast.error("Re-indexing failed");
    }
  };

  const Icon = {
    light: Lightbulb,
    fan: Fan,
    bulb: Lightbulb,
    socket: Zap,
    led: Radio
  }[device.type] || Zap;

  return (
    <>
      <motion.div
        layout
        className={cn(
          "p-3 sm:p-5 rounded-xl sm:rounded-2xl border transition-all duration-700 text-left relative",
          device.status 
            ? "bg-amber-500 border-amber-400 text-black shadow-[0_15px_30px_rgba(245,158,11,0.2)]" 
            : "bg-white/5 border-white/5 text-prestige-ink/60 hover:bg-white/10"
        )}
      >
        {/* Sync Indicator */}
        <div className="absolute top-2 left-2 flex items-center gap-1.5 pointer-events-none">
          <motion.div 
            key={lastSync}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
            className="w-1.5 h-1.5 bg-white rounded-full blur-[1px]"
          />
          <span className={cn("text-[6px] uppercase tracking-widest font-bold opacity-0 transition-opacity", Date.now() - lastSync < 2000 && "opacity-100")}>Live</span>
        </div>

        <div className="flex justify-between items-start mb-3 sm:mb-10">
          <div 
            onClick={() => onToggle(device.id, !device.status)}
            className={cn(
              "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center transition-colors duration-700 cursor-pointer z-10",
              device.status ? "bg-white/30" : "bg-white/5"
            )}
          >
            <Icon className={cn("w-4 h-4 sm:w-5 sm:h-5", device.status ? "text-white" : "text-amber-500/40")} />
          </div>
          
          <div className="flex gap-0.5 sm:gap-1 z-10">
            <button 
              onClick={() => setShowHistory(true)}
              className={cn("p-1.5 transition-colors", device.status ? "text-black/30 hover:text-black" : "text-white/5 hover:text-white/20")}
            >
              <History className="w-3 sm:w-4 h-3 sm:h-4" />
            </button>
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className={cn("p-1.5 transition-colors", device.status ? "text-black/30 hover:text-black" : "text-white/5 hover:text-white/20")}
            >
              <Edit3 className="w-3 sm:w-4 h-3 sm:h-4" />
            </button>
          </div>
        </div>
        
        <div onClick={isEditing ? undefined : () => setShowHistory(true)} className="cursor-pointer">
          <p className={cn("text-[7px] sm:text-[9px] font-bold uppercase tracking-[0.2em] mb-0.5 sm:mb-1", device.status ? "text-black/50" : "text-prestige-ink/20")}>
            {device.room}
          </p>
          
          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.div 
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                className="flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <input 
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="bg-black/10 border-b border-black/20 text-[11px] sm:text-sm font-semibold w-full focus:outline-none"
                  onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                />
                <button onClick={handleRename}><Save className="w-3 h-3" /></button>
                <button onClick={() => setIsEditing(false)}><X className="w-3 h-3" /></button>
              </motion.div>
            ) : (
              <h4 className="text-[11px] sm:text-sm font-semibold tracking-tight leading-tight transition-colors">
                {device.name}
              </h4>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* History Modal */}
      <AnimatePresence>
        {showHistory && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 backdrop-blur-xl bg-black/80">
            <div className="absolute inset-0" onClick={() => setShowHistory(false)} />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#0a0a0a] border border-white/5 p-6 sm:p-10 rounded-2xl sm:rounded-[30px] w-full max-w-sm relative shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-lg font-light text-white mb-0.5">Node History</h3>
                  <p className="text-[8px] uppercase tracking-widest text-prestige-ink/20 font-bold">Chronological Logs</p>
                </div>
                <button onClick={() => setShowHistory(false)} className="p-2 text-white/10 hover:text-white"><X className="w-4 h-4" /></button>
              </div>

              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 scrollbar-none">
                {history.length > 0 ? history.map((h, i) => (
                  <div key={i} className="flex justify-between items-center p-3 sm:p-4 bg-white/[0.02] rounded-xl border border-white/5">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-1 h-1 rounded-full", h.status ? "bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]" : "bg-white/10")} />
                      <span className="text-[10px] sm:text-xs font-light text-prestige-ink/60">{h.status ? 'ENGAGED' : 'OFF'}</span>
                    </div>
                    <span className="text-[8px] sm:text-[10px] font-mono text-prestige-ink/10">{new Date(h.timestamp).toLocaleTimeString()}</span>
                  </div>
                )) : (
                  <div className="py-10 text-center opacity-5 uppercase tracking-widest text-[8px] font-bold">No Sync Logs</div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

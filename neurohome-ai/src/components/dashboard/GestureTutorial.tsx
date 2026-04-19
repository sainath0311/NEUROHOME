import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Hand, Lightbulb, Fan, Lamp, Power, Cpu, ChevronRight, ChevronLeft } from 'lucide-react';
import { cn } from '../../lib/utils';

const STEPS = [
  {
    fingers: 1,
    title: "Light Protocol",
    desc: "Extend one finger to toggle primary illumination nodes.",
    icon: Lightbulb,
    color: "text-amber-400"
  },
  {
    fingers: 2,
    title: "Climate Control",
    desc: "Two fingers active to engage secondary ventilation or fans.",
    icon: Fan,
    color: "text-blue-400"
  },
  {
    fingers: 3,
    title: "Atmosphere Sync",
    desc: "Three fingers for tertiary lighting and ambiance bulbs.",
    icon: Lamp,
    color: "text-purple-400"
  },
  {
    fingers: 4,
    title: "Utility Mesh",
    desc: "Four fingers to toggle smart sockets and power units.",
    icon: Power,
    color: "text-green-400"
  },
  {
    fingers: 5,
    title: "Neural Override",
    desc: "Full palm gesture to toggle core system status or all active nodes.",
    icon: Cpu,
    color: "text-red-400"
  }
];

export default function GestureTutorial() {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => setCurrentStep((prev) => (prev + 1) % STEPS.length);
  const prevStep = () => setCurrentStep((prev) => (prev - 1 + STEPS.length) % STEPS.length);

  return (
    <div className="bg-[#111111] rounded-3xl border border-white/5 p-10 shadow-xl overflow-hidden relative min-h-[500px] flex flex-col">
      <div className="flex justify-between items-start mb-12">
        <div>
          <h3 className="text-3xl font-light tracking-tight text-white mb-1">Kinetic Guide</h3>
          <p className="text-[10px] uppercase tracking-[0.2em] text-prestige-ink/20 font-bold italic">Neural Gesture Calibration</p>
        </div>
        <div className="flex gap-4">
           <button onClick={prevStep} className="p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-all">
             <ChevronLeft className="w-4 h-4" />
           </button>
           <button onClick={nextStep} className="p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-all">
             <ChevronRight className="w-4 h-4" />
           </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row items-center gap-16">
        <div className="flex-1 w-full flex justify-center perspective-1000">
           <AnimatePresence mode="wait">
             <motion.div
               key={currentStep}
               initial={{ opacity: 0, rotateY: -30, scale: 0.8 }}
               animate={{ opacity: 1, rotateY: 0, scale: 1 }}
               exit={{ opacity: 0, rotateY: 30, scale: 0.8 }}
               transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
               className="relative"
             >
                {/* Hand Animation */}
                <div className="relative w-48 h-64 bg-white/[0.02] border border-white/5 rounded-[3rem] flex items-center justify-center overflow-hidden">
                   <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent" />
                   
                   <Hand className={cn("w-24 h-24 transition-all duration-700", STEPS[currentStep].color)} />
                   
                   {/* Animated Finger Points */}
                   {[...Array(STEPS[currentStep].fingers)].map((_, i) => (
                     <motion.div
                       key={i}
                       initial={{ scale: 0 }}
                       animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                       transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }}
                       className={cn("absolute w-6 h-6 rounded-full blur-md opacity-20", STEPS[currentStep].color.replace('text', 'bg'))}
                       style={{ 
                         top: `${20 + i * 15}%`, 
                         left: `${30 + (i % 2) * 40}%` 
                       }}
                     />
                   ))}
                </div>
                
                {/* Pulse ring */}
                <motion.div 
                  animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0, 0.1] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="absolute -inset-10 border border-white/10 rounded-full pointer-events-none"
                />
             </motion.div>
           </AnimatePresence>
        </div>

        <div className="flex-1 space-y-8">
           <AnimatePresence mode="wait">
             <motion.div
               key={currentStep}
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="space-y-6"
             >
                <div className={cn("w-16 h-16 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center", STEPS[currentStep].color)}>
                   {(() => {
                      const Icon = STEPS[currentStep].icon;
                      return <Icon className="w-8 h-8" />;
                   })()}
                </div>
                
                <div>
                   <div className="flex items-center gap-3 mb-4">
                      <span className="text-4xl font-mono opacity-10">{(currentStep + 1).toString().padStart(2, '0')}</span>
                      <h4 className="text-2xl font-light tracking-tight">{STEPS[currentStep].title}</h4>
                   </div>
                   <p className="text-prestige-ink/40 leading-relaxed font-light text-lg">
                      {STEPS[currentStep].desc}
                   </p>
                </div>
             </motion.div>
           </AnimatePresence>

           <div className="flex gap-2">
              {STEPS.map((_, i) => (
                <button 
                  key={i}
                  onClick={() => setCurrentStep(i)}
                  className={cn(
                    "h-1 transition-all duration-500 rounded-full",
                    currentStep === i ? "w-12 bg-amber-500" : "w-6 bg-white/5 hover:bg-white/10"
                  )}
                />
              ))}
           </div>
        </div>
      </div>
    </div>
  );
}

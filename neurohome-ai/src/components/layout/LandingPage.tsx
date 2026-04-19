import React, { useState } from 'react';
import { motion, AnimatePresence, useTransform, useScroll, useSpring } from 'motion/react';
import { Bot, Cpu, Eye, Mic, Shield, Hand, Zap, Globe, Lock, Layout, User, Mail, MessageSquare, Phone, Wifi, Tablet, Home, ChevronDown } from 'lucide-react';
import Navbar from './Navbar';
import { cn } from '../../lib/utils';
import { useMouseParallax } from '../../hooks/useParallax';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const { scrollY } = useScroll();

  // Advanced Parallax Physics
  const springConfig = { stiffness: 100, damping: 30, restDelta: 0.001 };
  
  // Background Layer (0.2x)
  const bgY = useSpring(useTransform(scrollY, [0, 1000], [0, 200]), springConfig);
  
  // Mid Layer (0.5x) - Movement + Opacity
  const midY = useSpring(useTransform(scrollY, [0, 800], [0, 400]), springConfig);
  const midOpacity = useTransform(scrollY, [0, 500], [1, 0.4]);
  
  // Foreground Layer (0.8x) - Floating + Scale
  const fgY = useSpring(useTransform(scrollY, [0, 800], [0, 640]), springConfig);
  const fgScale = useSpring(useTransform(scrollY, [0, 1000], [1, 1.02]), springConfig);

  // Mouse Parallax Layers
  const headingMouse = useMouseParallax(10);
  const buttonMouse = useMouseParallax(5);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.4,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.8, 
        ease: [0.22, 1, 0.36, 1] 
      } 
    },
  };

  return (
    <div className="min-h-screen bg-prestige-bg text-prestige-ink selection:bg-prestige-accent selection:text-black focus:outline-none overflow-x-hidden">
      <Navbar onLogin={onGetStarted} />
      
      {/* Hero Section */}
      <section className="relative h-[90dvh] flex flex-col items-center justify-center px-6 overflow-hidden mt-[10dvh]">
        {/* Layer A: Background (Slowest 0.2x) */}
        <motion.div 
          style={{ y: bgY }}
          className="absolute inset-0 pointer-events-none"
        >
          {/* Noise/Grain Overlay */}
          <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none" 
               style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] bg-blue-600/5 rounded-full blur-[200px]" />
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-prestige-accent/5 rounded-full blur-[150px] -translate-y-1/2" />
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative z-10 text-center max-w-5xl flex flex-col items-center justify-center h-full max-h-[88dvh]"
        >
          {/* Mid Layer Element */}
          <motion.div variants={itemVariants} className="mb-2 sm:mb-4 lg:mb-6 inline-block">
            <span className="text-prestige-accent text-[8px] sm:text-[10px] lg:text-[11px] uppercase tracking-[0.6em] font-bold opacity-80">
              Intelligent Neural Core
            </span>
          </motion.div>
          
          {/* Layer C: Foreground (Fastest 0.8x + Mouse Parallax + Scale) */}
          <motion.div
            style={{ 
              y: fgY,
              scale: fgScale,
              x: headingMouse.x,
              rotateX: useTransform(headingMouse.y, [-10, 10], [1.5, -1.5]),
              rotateY: useTransform(headingMouse.x, [-10, 10], [-1.5, 1.5]),
            }}
            variants={itemVariants}
            className="perspective-1000"
          >
            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-[5.5rem] font-light leading-[0.9] lg:leading-[0.85] tracking-tight mb-4 lg:mb-8">
              Automated Luxury,<br />
              <motion.span 
                className="font-serif italic text-prestige-accent/80 inline-block"
              >
                Personified.
              </motion.span>
            </h1>
          </motion.div>
          
          {/* Layer B: Mid Layer (Medium 0.5x + Opacity) */}
          <motion.div style={{ y: midY, opacity: midOpacity }} className="w-full">
            <motion.p 
              variants={itemVariants}
              className="max-w-xl mx-auto text-[10px] sm:text-base md:text-lg lg:text-xl text-prestige-ink/40 font-light leading-relaxed mb-4 lg:mb-12"
            >
              NeuroHome AI integrates vision, voice, and every subtlest gesture into a single, cohesive neural network.
            </motion.p>
            
            <motion.div 
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 lg:gap-8"
              style={{ x: buttonMouse.x, y: buttonMouse.y }}
            >
              <motion.button 
                onClick={onGetStarted}
                whileHover={{ scale: 1.03 }}
                className="px-6 md:px-10 lg:px-14 py-3 md:py-4 lg:py-6 bg-prestige-ink text-prestige-bg rounded-xl lg:rounded-2xl font-bold uppercase tracking-[0.2em] text-[9px] lg:text-[11px] shadow-sm hover:shadow-xl transition-all duration-500 relative group overflow-hidden"
              >
                <span className="relative z-10">Get Started</span>
              </motion.button>

              <motion.button 
                whileHover={{ scale: 1.03 }}
                className="px-6 md:px-10 lg:px-14 py-3 md:py-4 lg:py-6 border border-prestige-border rounded-xl lg:rounded-2xl font-bold uppercase tracking-[0.2em] text-[9px] lg:text-[11px] hover:bg-prestige-surface transition-all text-prestige-ink/60 hover:text-prestige-ink shadow-sm"
              >
                Learn More
              </motion.button>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

    {/* System Features Section */}
    <section id="features" className="h-[100dvh] pt-[10dvh] px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-prestige-border overflow-hidden">
      <div className="h-full flex flex-col justify-center py-2 sm:py-4 lg:py-2 max-h-[88dvh]">
        <div className="mb-3 sm:mb-6 lg:mb-4">
          <span className="text-prestige-accent text-[8px] sm:text-[10px] lg:text-[10px] uppercase tracking-[0.2em] mb-1 sm:mb-2 lg:mb-2 block font-semibold text-center sm:text-left">System Features</span>
          <h2 className="text-xl sm:text-3xl md:text-4xl lg:text-4xl font-light mb-2 lg:mb-4 max-w-2xl leading-tight tracking-tight text-center sm:text-left">
            NeuroHome AI is <span className="text-prestige-ink/30 italic">sentient environment.</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4 md:gap-6 lg:gap-4 flex-grow overflow-hidden">
          <FeatureCard 
            icon={<Zap className="w-4 h-4" />}
            title="Neural"
            description="Anticipatory AI brain."
          />
          <FeatureCard 
            icon={<Lock className="w-4 h-4" />}
            title="Bio-Shield"
            description="DNA biometric locks."
          />
          <FeatureCard 
            icon={<Globe className="w-4 h-4" />}
            title="Kinetic"
            description="Quantum energy grid."
          />
          <FeatureCard 
            icon={<Cpu className="w-4 h-4" />}
            title="Edge"
            description="Zero-latency sync."
          />
          <FeatureCard 
            icon={<Layout className="w-4 h-4" />}
            title="Holistic"
            description="Immersive living UI."
          />
          <FeatureCard 
            icon={<Shield className="w-4 h-4" />}
            title="Privacy"
            description="Total data sovereignty."
          />
        </div>
      </div>
    </section>

    {/* Evolution Process Section */}
    <section id="process" className="h-[100dvh] pt-[10dvh] px-4 sm:px-6 lg:px-8 bg-prestige-surface/20 border-y border-prestige-border overflow-hidden">
      <div className="max-w-7xl mx-auto w-full h-full flex flex-col justify-center py-2 sm:py-4 lg:py-8 max-h-[88dvh]">
        <div className="mb-4 sm:mb-10 lg:mb-20 text-center">
          <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-2 tracking-tight">
            The <span className="text-blue-500 italic font-serif text-xl sm:text-4xl md:text-5xl lg:text-6xl">Evolution</span> Path
          </h2>
          <p className="text-prestige-ink/40 max-w-2xl mx-auto font-light text-[9px] sm:text-sm md:text-lg">
            Transition into a higher state.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-6 md:gap-8 lg:gap-12 flex-grow">
          {[
            { num: '01', title: 'Connect', desc: 'Activate mesh.', icon: Wifi },
            { num: '02', title: 'Identity', desc: 'Biometric scan.', icon: Tablet },
            { num: '03', title: 'Sync', desc: 'AI learning.', icon: Cpu },
            { num: '04', title: 'Live', desc: 'Active living.', icon: Home }
          ].map((step, i) => (
            <div key={i} className="flex flex-col items-center sm:items-start text-center sm:text-left gap-1 sm:gap-4 md:gap-6 lg:gap-8 group">
              <div className="relative">
                <div className="w-10 h-10 sm:w-14 md:w-16 lg:w-20 sm:h-14 md:h-16 lg:h-20 bg-prestige-surface rounded-lg sm:rounded-xl lg:rounded-2xl border border-blue-500/30 flex items-center justify-center shadow-sm group-hover:border-blue-500 transition-colors">
                  <step.icon className="w-5 h-5 sm:w-8 md:w-9 lg:w-10 h-5 sm:h-8 md:h-9 lg:h-10 text-blue-500" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 sm:w-7 md:w-8 lg:w-8 bg-blue-600 rounded-full flex items-center justify-center text-[7px] sm:text-[9px] lg:text-[10px] font-bold text-white border border-prestige-bg shadow-lg">
                  {step.num}
                </div>
              </div>
              <div className="w-full">
                <h3 className="text-[11px] sm:text-xl md:text-2xl font-bold mb-1 sm:mb-2 lg:mb-4 tracking-tight whitespace-nowrap">{step.title}</h3>
                <p className="text-prestige-ink/40 text-[8px] sm:text-xs md:text-sm lg:text-[15px] font-light leading-tight">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Architects Section */}
    <section id="architects" className="h-[100dvh] pt-[10dvh] px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      <div className="h-full flex flex-col justify-center py-2 sm:py-4 lg:py-2 max-h-[88dvh]">
        <div className="flex flex-col md:flex-row justify-between items-center mb-1 sm:mb-8 lg:mb-16 gap-1 sm:gap-4 lg:gap-10 text-center sm:text-left">
          <div className="max-w-xl">
             <span className="text-prestige-accent text-[7px] sm:text-[9px] lg:text-[11px] uppercase tracking-[0.2em] mb-0.5 sm:mb-2 lg:mb-4 block font-semibold">The Visionaries</span>
             <h2 className="text-lg sm:text-3xl md:text-4xl lg:text-5xl font-light tracking-tight mb-0.5 sm:mb-2 lg:mb-6">The Architects</h2>
             <p className="text-[9px] sm:text-sm md:text-base lg:text-lg text-prestige-ink/40 font-light leading-tight">
                Redefining the boundaries of coexistence.
             </p>
          </div>
          <button className="px-4 py-1.5 sm:px-8 lg:px-10 sm:py-2 lg:py-4 border border-prestige-border rounded-full hover:bg-prestige-surface transition-all text-[7px] sm:text-[9px] lg:text-[11px] font-bold uppercase tracking-widest text-prestige-ink/60 hover:text-prestige-ink whitespace-nowrap">Join</button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-6 lg:gap-8 flex-grow">
          {[1, 2, 3, 4].map((id) => (
            <motion.div 
              key={id}
              whileHover={{ y: -8 }}
              className="group relative h-40 sm:h-64 md:h-80 lg:h-[450px] rounded-lg sm:rounded-2xl lg:rounded-3xl overflow-hidden border border-prestige-border"
            >
              <img 
                src={`https://picsum.photos/seed/architect${id}/800/1200`} 
                alt={`Architect ${id}`}
                className="w-full h-full object-cover grayscale transition-all duration-1000 group-hover:grayscale-0 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-x-0 bottom-0 p-2 sm:p-4 lg:p-8 bg-gradient-to-t from-black/80 via-black/20 to-transparent">
                 <p className="text-prestige-accent text-[6px] sm:text-[8px] lg:text-[10px] uppercase font-bold tracking-widest mb-0 opacity-0 group-hover:opacity-100 transition-opacity translate-y-1 group-hover:translate-y-0 duration-500">Design</p>
                 <h4 className="text-[9px] sm:text-lg lg:text-xl font-medium tracking-tight text-white/90">Visionary {id}</h4>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* FAQ & Enquiries Section */}
    <section id="enquiries" className="h-[100dvh] pt-[10dvh] px-4 sm:px-6 lg:px-8 bg-prestige-surface/40 overflow-hidden relative">
      <div className="max-w-5xl mx-auto w-full h-full flex flex-col justify-center py-2 sm:py-4 lg:py-2 max-h-[88dvh]">
        <div className="text-center mb-1 sm:mb-4 lg:mb-8">
           <h2 className="text-lg sm:text-3xl md:text-4xl lg:text-6xl font-bold tracking-tight">
              General <span className="text-blue-500">Inquiries</span>
           </h2>
           <p className="text-prestige-ink/40 text-[8px] sm:text-xs md:text-base lg:text-lg font-light leading-tight">
              Future of human living.
           </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 mb-3 sm:mb-6 lg:mb-12 flex-grow overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
             {[
               { q: 'Compatible?', a: 'Supports Matter/Zigbee.' },
               { q: 'Internet?', a: 'Local encrypted mesh.' },
               { q: 'Privacy?', a: 'Local processing only.' },
               { q: 'Manual?', a: 'Gesture, voice, panels.' }
             ].map((faq, i) => (
               <div key={i} className="bg-prestige-surface border border-prestige-border rounded-lg p-2 sm:p-3 md:p-4 cursor-pointer hover:border-blue-500/30 transition-colors" onClick={() => setActiveFaq(activeFaq === i ? null : i)}>
                  <div className="flex justify-between items-center">
                    <h4 className="text-[9px] sm:text-sm md:text-base lg:text-lg font-medium">{faq.q}</h4>
                    <ChevronDown className={cn("w-2 h-2 sm:w-4 md:w-5 h-2 sm:h-4 md:h-5 text-prestige-ink/40 transition-transform", activeFaq === i && "rotate-180")} />
                  </div>
                  <AnimatePresence>
                    {activeFaq === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="pt-1 text-[7px] sm:text-xs md:text-sm lg:text-base text-prestige-ink/40 leading-tight font-light">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
               </div>
             ))}
          </div>

          <div className="flex-1 bg-prestige-surface border border-prestige-border p-2 sm:p-4 md:p-6 lg:p-8 rounded-lg sm:rounded-2xl lg:rounded-[2.5rem] shadow-xl">
             <form className="space-y-1 sm:space-y-2 md:space-y-3 lg:space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-4">
                   <input type="text" placeholder="Name" className="w-full text-[9px] sm:text-[10px] md:text-xs bg-prestige-bg/50 border border-prestige-border px-2 py-1.5 sm:py-2 md:py-3 rounded-md sm:rounded-lg lg:rounded-xl focus:outline-none focus:border-blue-500/30 font-light" />
                   <input type="email" placeholder="Email" className="w-full text-[9px] sm:text-[10px] md:text-xs bg-prestige-bg/50 border border-prestige-border px-2 py-1.5 sm:py-2 md:py-3 rounded-md sm:rounded-lg lg:rounded-xl focus:outline-none focus:border-blue-500/30 font-light" />
                </div>
                <button type="button" className="w-full py-1.5 sm:py-2 md:py-3 lg:py-4 bg-blue-600 text-white rounded-md sm:rounded-lg lg:rounded-xl font-bold uppercase tracking-widest text-[7px] sm:text-[10px] lg:text-xs hover:bg-blue-500 transition-all">Broadcast</button>
             </form>
          </div>
        </div>
        
        <div className="flex justify-between items-center pt-1 border-t border-prestige-border/30 opacity-40">
           <div className="flex items-center gap-2">
             <div className="w-2.5 h-2.5 bg-blue-600 rounded-full flex items-center justify-center font-bold text-[5px] text-white">N</div>
             <span className="text-[7px] font-bold tracking-widest uppercase text-prestige-ink">NeuroHome</span>
           </div>
           <p className="text-[5px] font-medium tracking-widest">© 2026 NEUROHOME SYSTEMS INC.</p>
        </div>
      </div>
    </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className="p-4 sm:p-5 md:p-6 lg:p-6 rounded-xl sm:rounded-2xl md:rounded-3xl lg:rounded-2xl bg-prestige-surface border border-prestige-border hover:border-blue-500/20 transition-all duration-700 group shadow-sm hover:shadow-xl"
    >
      <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 lg:w-10 sm:h-10 md:h-12 lg:h-10 rounded-lg sm:rounded-xl lg:rounded-xl bg-blue-500/5 flex items-center justify-center mb-3 sm:mb-4 md:mb-6 lg:mb-4 group-hover:bg-blue-500/10 transition-colors border border-blue-500/10 group-hover:border-blue-500/20">
        <div className="text-blue-500">{icon}</div>
      </div>
      <h3 className="text-sm sm:text-base md:text-lg lg:text-lg font-light mb-1 sm:mb-2 lg:mb-2 tracking-tight text-prestige-ink whitespace-nowrap">{title}</h3>
      <p className="text-prestige-ink/30 font-light leading-tight text-[9px] sm:text-xs lg:text-xs">
        {description}
      </p>
    </motion.div>
  );
}

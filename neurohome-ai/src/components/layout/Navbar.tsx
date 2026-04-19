import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Menu, X } from 'lucide-react';
import ThemeToggle from '../ThemeToggle';
import { cn } from '../../lib/utils';

interface NavbarProps {
  onLogin: () => void;
}

export default function Navbar({ onLogin }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsOpen(false);
    }
  };

  const navLinks = [
    { id: 'features', label: 'Features' },
    { id: 'process', label: 'How it Works' },
    { id: 'architects', label: 'Team' },
    { id: 'enquiries', label: 'FAQ' },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-[10dvh] flex items-center justify-between px-6 sm:px-10 bg-prestige-bg/20 backdrop-blur-md border-b border-prestige-border/10">
        <div 
          className="flex items-center gap-3 cursor-pointer z-50" 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.4)]">
             <Cpu className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl sm:text-2xl font-bold tracking-[0.1em] text-prestige-ink uppercase">NeuroHome</span>
        </div>
        
        <div className="flex items-center gap-4 sm:gap-10">
          <div className="hidden lg:flex gap-10 text-[11px] uppercase tracking-widest font-semibold opacity-60">
             {navLinks.map((link) => (
               <button 
                 key={link.id} 
                 onClick={() => scrollTo(link.id)} 
                 className="hover:opacity-100 transition-opacity hover:text-blue-500"
               >
                 {link.label}
               </button>
             ))}
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden sm:block">
               <ThemeToggle />
             </div>
             <button 
               onClick={onLogin}
               className="hidden sm:block px-8 py-3 bg-blue-600 text-white text-[11px] font-bold uppercase tracking-widest rounded-xl hover:bg-blue-500 transition-all duration-300 shadow-lg shadow-blue-600/20"
             >
               Get Started
             </button>
             
             {/* Mobile Menu Toggle */}
             <button 
               onClick={() => setIsOpen(!isOpen)}
               className="lg:hidden p-2 text-prestige-ink hover:bg-prestige-surface rounded-lg transition-colors z-50"
             >
               {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
             </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-40 bg-prestige-bg lg:hidden flex flex-col items-center justify-center p-8 pt-24"
          >
            <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none" 
                 style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} 
            />
            
            <div className="w-full flex flex-col gap-8 text-center">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollTo(link.id)}
                  className="text-3xl font-light tracking-tight text-prestige-ink hover:text-blue-500 transition-colors"
                >
                  {link.label}
                </button>
              ))}
              <div className="h-px bg-prestige-border w-1/4 mx-auto my-4" />
              <div className="flex flex-col gap-6 items-center">
                <ThemeToggle />
                <button 
                  onClick={() => { onLogin(); setIsOpen(false); }}
                  className="w-full max-w-xs py-5 bg-blue-600 text-white text-[13px] font-bold uppercase tracking-widest rounded-2xl shadow-xl"
                >
                  Get Started
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

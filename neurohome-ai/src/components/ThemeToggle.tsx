import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-prestige-accent/20 transition-all group relative overflow-hidden"
      aria-label="Toggle theme"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={theme}
          initial={{ y: 20, opacity: 0, rotate: -20 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: -20, opacity: 0, rotate: 20 }}
          transition={{ duration: 0.3, ease: 'backOut' }}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-prestige-accent drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
          ) : (
            <Moon className="w-5 h-5 text-slate-700" />
          )}
        </motion.div>
      </AnimatePresence>
      
      {/* Subtle background glow effect */}
      <div className="absolute inset-0 bg-prestige-accent/0 group-hover:bg-prestige-accent/5 transition-colors pointer-events-none" />
    </button>
  );
}

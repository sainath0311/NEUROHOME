import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, Radio, Activity, Users, Settings, LogOut, Shield, X, HelpCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  isOpen?: boolean;
  onClose?: () => void;
  userProfile?: any;
}

export default function Sidebar({ activeTab, setActiveTab, onLogout, isOpen, onClose, userProfile }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'System', icon: LayoutDashboard },
    { id: 'devices', label: 'Nodes', icon: Radio },
    { id: 'data', label: 'Biometrics', icon: Activity },
    { id: 'users', label: 'Access', icon: Users, adminOnly: true },
    { id: 'help', label: 'Guide', icon: HelpCircle },
    { id: 'settings', label: 'Core', icon: Settings },
  ];

  const isAdmin = userProfile?.role === 'admin';
  const visibleItems = menuItems.filter(item => !item.adminOnly || isAdmin);

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
          />
        )}
      </AnimatePresence>

      <div className={cn(
        "h-screen w-72 bg-prestige-bg border-r border-white/5 flex flex-col p-6 sm:p-8 fixed left-0 top-0 overflow-hidden z-[70] transition-transform duration-500 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between mb-8 sm:mb-10 px-2">
          <div className="flex items-center gap-3 transition-transform hover:scale-105 duration-500">
            <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.3)]">
              <span className="text-black font-bold text-xs">N</span>
            </div>
            <span className="text-xl font-light tracking-[0.3em] uppercase text-prestige-ink">NeuroHome AI</span>
          </div>
          <button onClick={onClose} className="lg:hidden p-2 text-prestige-ink/20 hover:text-prestige-ink transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-2 sm:space-y-3">
          {visibleItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); onClose?.(); }}
              className={cn(
                "w-full flex items-center gap-5 px-5 py-3 sm:py-4 rounded-xl transition-all duration-700 relative overflow-hidden group",
                activeTab === item.id 
                  ? "text-black bg-white" 
                  : "text-prestige-ink/30 hover:text-prestige-ink hover:bg-white/5"
              )}
            >
              <item.icon className={cn("w-4 h-4", activeTab === item.id ? "text-black" : "opacity-40 group-hover:opacity-100 transition-opacity")} />
              <span className="text-[11px] uppercase tracking-[0.2em] font-medium">{item.label}</span>
              {activeTab === item.id && (
                <motion.div 
                  layoutId="active-nav-dot"
                  className="ml-auto w-1 h-1 rounded-full bg-black"
                  transition={{ type: 'spring', stiffness: 400, damping: 40 }}
                />
              )}
            </button>
          ))}
        </nav>

        <button 
          onClick={onLogout}
          className="mt-auto flex items-center gap-5 px-5 py-4 rounded-xl text-red-500/40 hover:text-red-500 hover:bg-red-500/5 transition-all duration-500 group"
        >
          <LogOut className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-opacity" />
          <span className="text-[11px] uppercase tracking-[0.2em] font-medium">Deactivate</span>
        </button>
      </div>
    </>
  );
}

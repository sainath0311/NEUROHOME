import { useState, useCallback, useEffect } from 'react';
import { Device, RoomStats } from '../../types';
import Sidebar from './Sidebar';
import LiveCamera from './LiveCamera';
import SystemMonitor from './SystemMonitor';
import AIStatus from './AIStatus';
import DeviceCard from './DeviceCard';
import RegistrationFlow from './RegistrationFlow';
import UserManagement from './UserManagement';
import VoiceCommands from './VoiceCommands';
import NodeManagement from './NodeManagement';
import GestureTutorial from './GestureTutorial';
import { processHomeCommand } from '../../services/geminiService';
import { useVoice } from '../../hooks/useVoice';
import { LayoutDashboard, Radio, Activity, Users, Settings, Bell, Search, User, HelpCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../../lib/firebase';
import { collection, onSnapshot, doc, updateDoc, writeBatch, getDocs } from 'firebase/firestore';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';

const INITIAL_DEVICES: Omit<Device, 'id'>[] = [
  { name: 'Main Light', type: 'light', room: 'Living Room', status: false, pin: 4, lastUpdated: Date.now() },
  { name: 'Ceiling Fan', type: 'fan', room: 'Living Room', status: true, pin: 5, lastUpdated: Date.now() },
  { name: 'Smart Bulb', type: 'bulb', room: 'Kitchen', status: false, pin: 6, lastUpdated: Date.now() },
  { name: 'Power Socket', type: 'socket', room: 'Office', status: true, pin: 7, lastUpdated: Date.now() },
];

interface DashboardProps {
  onLogout: () => void;
}

export default function MainDashboard({ onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [devices, setDevices] = useState<Device[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [stats, setStats] = useState<RoomStats>({
    temperature: 0,
    humidity: 0,
    motionDetected: false,
    lastUpdated: Date.now()
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Seed initial data and handle sync
  useEffect(() => {
    const seedData = async () => {
      // Only admin can seed the devices
      if (userProfile?.role !== 'admin') return;

      try {
        const snapshot = await getDocs(collection(db, 'devices'));
        if (snapshot.empty) {
          const batch = writeBatch(db);
          INITIAL_DEVICES.forEach((d) => {
            const ref = doc(collection(db, 'devices'));
            batch.set(ref, d);
          });
          await batch.commit();
        }
      } catch (error) {
        console.warn("Auto-seeding skipped:", error);
      }
    };
    seedData();

    // Sync current user profile
    const currentUser = auth.currentUser;
    if (currentUser) {
      const unsubUser = onSnapshot(doc(db, 'users', currentUser.uid), (doc) => {
        if (doc.exists()) {
          setUserProfile(doc.data());
        }
      }, (error) => {
        console.error("Profile Sync Error:", error);
      });
      return () => unsubUser();
    }
  }, [userProfile?.role]);

  useEffect(() => {
    if (!auth.currentUser) return;

    const unsubDevices = onSnapshot(collection(db, 'devices'), (snapshot) => {
      const deviceList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Device[];
      setDevices(deviceList);
    }, (error) => {
      console.error("Device Sync Error:", error);
      if (error.code !== 'permission-denied') {
        toast.error("Neural Node Mesh desynchronized");
      }
    });

    const unsubRooms = onSnapshot(doc(db, 'rooms', 'livingroom'), (doc) => {
      if (doc.exists()) {
        setStats(doc.data() as RoomStats);
      }
    }, (error) => {
      console.error("Room Sync Error:", error);
      if (error.code !== 'permission-denied') {
        toast.error("Environmental scan failure");
      }
    });

    return () => {
      unsubDevices();
      unsubRooms();
    };
  }, []);

  const onToggleDevice = useCallback(async (id: string, status: boolean) => {
    try {
      const device = devices.find(d => d.id === id);
      const batch = writeBatch(db);
      
      // Update Device
      batch.update(doc(db, 'devices', id), {
        status,
        lastUpdated: Date.now()
      });

      // Log History
      const historyRef = doc(collection(db, 'device_history'));
      batch.set(historyRef, {
        deviceId: id,
        status,
        timestamp: Date.now(),
        deviceName: device?.name || 'Unknown'
      });

      await batch.commit();

      toast.success(`${device?.name || 'Node'} state synchronized`, {
        description: `Operational status: ${status ? 'ENGAGED' : 'DISENGAGED'}`
      });
    } catch (error) {
      console.error("Toggle Error:", error);
      toast.error("Node synchronization failure", {
        description: "Check neural link connectivity"
      });
    }
  }, [devices]);

  const onWake = useCallback(() => {
    console.log("NeuroHome Awake");
  }, []);

  const onVoiceCommand = useCallback(async (text: string) => {
    setIsProcessing(true);
    try {
      const result = await processHomeCommand(text, devices);
      if (result) {
        onToggleDevice(result.deviceId, result.status);
      } else {
        toast.info("Linguistic ambiguity detected", {
          description: "Refine voice trigger for neural match"
        });
      }
    } catch (error) {
      toast.error("Neural decoding error");
    } finally {
      setIsProcessing(false);
    }
  }, [devices, onToggleDevice]);

  const { transcript, isListening, startListening } = useVoice(onWake, onVoiceCommand);

  useEffect(() => {
    if (activeTab === 'dashboard') startListening();
  }, [startListening, activeTab]);

  const onGesture = (fingers: number) => {
    const typeMap: Record<number, Device['type']> = {
      1: 'light',
      2: 'fan',
      3: 'bulb',
      4: 'socket',
      5: 'led'
    };

    const targetType = typeMap[fingers];
    if (targetType) {
      const device = devices.find(d => d.type === targetType);
      if (device) {
        onToggleDevice(device.id, !device.status);
      }
    }
  };

  const onFaceResult = (orientation: string | null) => {};

  const [showTutorial, setShowTutorial] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-4 sm:space-y-8 lg:space-y-6">
            <section className="grid grid-cols-12 gap-4 sm:gap-6 h-full">
              <div className="col-span-12 xl:col-span-8 space-y-4 sm:space-y-8 lg:space-y-6">
                 {/* Live Feed - Compact on Mobile */}
                 <div className="min-h-[160px] sm:h-[35dvh] lg:h-auto lg:min-h-0 bg-[#111111] rounded-2xl sm:rounded-3xl border border-white/5 p-4 sm:p-5 shadow-2xl overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <div className="flex gap-3 sm:gap-4">
                        <div className="px-2 py-0.5 sm:px-3 sm:py-1 bg-green-500/10 border border-green-500/20 rounded-md flex items-center gap-1.5 sm:gap-2">
                          <div className="w-1 sm:w-1.5 h-1 sm:h-1.5 bg-green-500 rounded-full" />
                          <span className="text-[8px] sm:text-[10px] uppercase tracking-wider text-green-500 font-semibold italic">Live</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-4">
                        <button 
                          onClick={() => setShowTutorial(true)}
                          className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-0.5 sm:py-1 bg-amber-500/10 border border-amber-500/20 rounded-md hover:bg-amber-500/20 transition-all group"
                        >
                          <HelpCircle className="w-2.5 sm:w-3 h-2.5 sm:h-3 text-amber-500" />
                          <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.2em] text-amber-500 font-bold">Guide</span>
                        </button>
                      </div>
                    </div>
                    <div className="flex-1 relative min-h-0">
                      <LiveCamera onGesture={onGesture} onFaceResult={onFaceResult} />
                    </div>
                 </div>

                 {/* Environment & Biometrics - Compact on Mobile */}
                 <div className="min-h-0 lg:min-h-0">
                    <SystemMonitor stats={stats} />
                 </div>
              </div>
              
              <div className="col-span-12 xl:col-span-4 space-y-4 sm:space-y-8 lg:space-y-6">
                 {/* Acoustic Probe - Compact on Mobile */}
                 <div className="min-h-0 lg:min-h-0">
                    <AIStatus transcript={transcript} isListening={isListening} isProcessing={isProcessing} />
                 </div>
                 
                 {/* Node Control - Compact on Mobile */}
                 <div className="min-h-[160px] md:h-auto bg-[#111111] rounded-2xl sm:rounded-3xl border border-white/5 p-4 sm:p-6 shadow-xl flex flex-col justify-center overflow-hidden">
                    <div className="flex justify-between items-center mb-3 sm:mb-4">
                      <div>
                        <h3 className="text-sm sm:text-base font-light tracking-tight text-white uppercase italic">Node Control</h3>
                        <p className="text-[7px] sm:text-[8px] uppercase tracking-[0.2em] text-prestige-ink/30 font-bold">Mesh Link</p>
                      </div>
                      <div className="w-1 h-1 bg-amber-500 rounded-full animate-pulse opacity-50" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 overflow-y-auto scrollbar-none pb-1">
                      {devices.map((device: Device) => (
                        <DeviceCard key={device.id} device={device} onToggle={onToggleDevice} />
                      ))}
                    </div>
                 </div>
              </div>
            </section>

            {/* Voice Protocols - Compact on Mobile */}
            <section className="min-h-0 lg:min-h-0 flex flex-col justify-center">
               <VoiceCommands />
            </section>

            {/* Gesture Tutorial Toggle */}
            <AnimatePresence>
               {showTutorial && (
                 <motion.div 
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xl flex items-center justify-center p-8"
                 >
                    <div className="absolute inset-0" onClick={() => setShowTutorial(false)} />
                    <motion.div 
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      className="w-full max-w-5xl relative"
                    >
                       <GestureTutorial />
                       <button 
                         onClick={() => setShowTutorial(false)}
                         className="absolute top-8 right-8 text-prestige-ink/20 hover:text-prestige-ink transition-colors text-[10px] font-bold tracking-widest"
                       >
                         CLOSE PROTOCOL
                       </button>
                    </motion.div>
                 </motion.div>
               )}
            </AnimatePresence>
          </div>
        );
      case 'users':
        return (
          <div className="space-y-12">
             <UserManagement userProfile={userProfile} />
             <div className="p-6 sm:p-10 border border-white/5 border-dashed rounded-3xl bg-white/[0.01]">
                <div className="mb-8">
                  <h3 className="text-xl font-light text-white mb-2 tracking-tight">Identity Registration</h3>
                  <p className="text-xs text-prestige-ink/30 font-light max-w-xl">
                    Enroll new neural identities into the local mesh. Biometric and acoustic signatures are processed locally and encrypted via quantum protocols.
                  </p>
                </div>
                <RegistrationFlow />
             </div>
          </div>
        );
      case 'devices':
        return <NodeManagement devices={devices} onToggle={onToggleDevice} />;
      case 'help':
        return (
          <div className="max-w-4xl mx-auto py-10">
            <GestureTutorial />
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center p-20 sm:p-40 bg-white/5 rounded-3xl border border-dashed border-white/5 text-center">
            <span className="text-[11px] uppercase tracking-[0.6em] font-light text-prestige-ink/20">Module Initialization Required</span>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-prestige-bg text-prestige-ink flex selection:bg-amber-500 selection:text-black relative overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={onLogout} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        userProfile={userProfile}
      />
      
      <main className="flex-1 lg:ml-72 h-screen overflow-y-auto max-w-full lg:snap-none scrollbar-none space-y-6 sm:space-y-12">
        <header className="sticky top-0 z-40 h-[10dvh] bg-prestige-bg/95 backdrop-blur-2xl border-b border-white/5 flex flex-row justify-between items-center px-4 sm:px-10 gap-3 shadow-2xl lg:shadow-none lg:bg-transparent lg:border-none lg:mb-4">
          <div className="flex items-center justify-between w-full lg:w-auto gap-3">
             <div>
                <span className="text-amber-500 text-[6px] sm:text-[9px] uppercase tracking-[0.4em] font-bold block italic opacity-70">NEURAL_OS_B4.9</span>
                <h2 className="text-lg sm:text-2xl lg:text-5xl font-light tracking-tighter capitalize flex items-center gap-2 leading-none">
                  {activeTab}
                  <div className="w-1 h-1 bg-amber-500 rounded-full animate-pulse lg:hidden" />
                </h2>
             </div>
             
             {/* Mobile Sidebar Toggle */}
             <button 
               onClick={() => setIsSidebarOpen(true)}
               className="lg:hidden p-1.5 sm:p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/20 transition-all text-amber-500 shadow-lg"
             >
               <LayoutDashboard className="w-4 h-4 sm:w-5 sm:h-5" />
             </button>
          </div>
          
          <div className="flex flex-row items-center gap-2 sm:gap-6 text-prestige-ink lg:w-auto shrink-0">
            <div className="relative group flex-initial w-[120px] sm:w-[200px] hidden xs:block">
              <Search className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 w-2.5 sm:w-4 h-2.5 sm:h-4 text-white/20 group-hover:text-amber-500 transition-colors" />
              <input 
                type="text" 
                placeholder="CMD..." 
                className="bg-white/5 border border-white/10 pl-7 sm:pl-12 pr-3 py-1 sm:py-2.5 rounded-full text-[8px] sm:text-xs font-mono focus:outline-none focus:border-amber-500/40 transition-all w-full placeholder:text-white/10 text-white"
              />
            </div>
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
               <button className="p-1.5 sm:p-2.5 bg-white/5 border border-white/10 rounded-full hover:bg-white/20 transition-all relative group shadow-inner">
                 <Bell className="w-3 sm:w-4 h-3 sm:w-4 text-white/40 group-hover:text-amber-500 transition-colors" />
                 <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 w-1 sm:w-1.5 h-1 sm:h-1.5 bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,1)]" />
               </button>
               <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full p-[1px] bg-gradient-to-tr from-amber-500/30 to-amber-200/30">
                  <div className="w-full h-full rounded-full bg-prestige-bg flex items-center justify-center overflow-hidden">
                    <User className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-amber-500/60" />
                  </div>
               </div>
            </div>
          </div>
        </header>

        <div className="px-3 sm:px-10">
          {renderContent()}
        </div>
        
        <footer className="mt-8 sm:mt-24 py-4 sm:py-10 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center px-6 gap-4 sm:gap-6">
           <p className="text-[6px] sm:text-[9px] uppercase tracking-[0.5em] opacity-10 font-bold text-center sm:text-left">SYSTEM_BUILD_4.92 // PROPRIETARY</p>
           <div className="flex gap-4 sm:gap-10 opacity-10">
              {['P-A', 'X-N', 'N-M', 'S-L'].map(item => (
                <span key={item} className="text-[6px] sm:text-[9px] uppercase tracking-[0.2em] font-bold">{item}</span>
              ))}
           </div>
        </footer>
      </main>
    </div>
  );
}

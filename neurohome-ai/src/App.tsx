import { useState, useEffect } from 'react';
import LandingPage from './components/layout/LandingPage';
import MainDashboard from './components/dashboard/MainDashboard';
import { AnimatePresence, motion } from 'motion/react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { Toaster } from 'sonner';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        // Ensure user exists in Firestore
        const userRef = doc(db, 'users', u.uid);
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) {
          await setDoc(userRef, {
            uid: u.uid,
            email: u.email,
            displayName: u.displayName,
            voiceRegistered: false,
            faceRegistered: false,
            role: 'user', // Added role field
            status: 'active'
          });
        }
        setUser(u);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });
    return () => unsub();
  }, []);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login Error:", error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (isLoading) {
    return (
      <div className="h-screen bg-black flex flex-col items-center justify-center gap-6">
        <div className="w-16 h-16 border-4 border-white/10 border-t-amber-500 rounded-full animate-spin shadow-[0_0_20px_rgba(245,158,11,0.2)]" />
        <div className="text-center">
          <h1 className="text-2xl font-light tracking-[0.5em] text-white uppercase italic">NEUROHOME AI</h1>
          <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.5em] mt-2 animate-pulse">Initializing Neural Core</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster 
        position="top-right" 
        expand={false} 
        richColors 
        theme="dark"
        toastOptions={{
          style: {
            background: '#111111',
            border: '1px solid rgba(255,255,255,0.05)',
            color: '#E0D8D0',
            fontFamily: 'Inter, sans-serif',
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.1em'
          }
        }}
      />
      <AnimatePresence mode="wait">
      {user ? (
        <motion.div
           key="dashboard"
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           exit={{ opacity: 0 }}
           transition={{ duration: 0.8 }}
        >
          <MainDashboard onLogout={handleLogout} />
        </motion.div>
      ) : (
        <motion.div
           key="landing"
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           exit={{ opacity: 0 }}
           transition={{ duration: 0.8 }}
        >
          <LandingPage onGetStarted={handleLogin} />
        </motion.div>
      )}
      </AnimatePresence>
    </>
  );
}

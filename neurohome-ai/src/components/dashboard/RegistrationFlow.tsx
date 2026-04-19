import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Eye, CheckCircle2, ChevronRight, AlertCircle, Loader2 } from 'lucide-react';
import { AIService } from '../../services/aiService';
import { Results as FaceResults } from '@mediapipe/face_mesh';
import { db, auth } from '../../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { toast } from 'sonner';

export default function RegistrationFlow() {
  const [step, setStep] = useState<'intro' | 'face' | 'voice' | 'done'>('intro');
  const [faceOrientation, setFaceOrientation] = useState<'center' | 'left' | 'right' | null>(null);
  const [completedOrientations, setCompletedOrientations] = useState<string[]>([]);
  const [voiceSamples, setVoiceSamples] = useState(0);
  const [currentText, setCurrentText] = useState("EDITH, initialize smart home core systems.");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const onFaceResult = (results: FaceResults) => {
    const orientation = AIService.detectFaceOrientation(results);
    setFaceOrientation(orientation);
    if (orientation && !completedOrientations.includes(orientation)) {
      setCompletedOrientations(prev => [...prev, orientation]);
    }
  };

  useEffect(() => {
    if (completedOrientations.length === 3 && step === 'face') {
       setTimeout(() => setStep('voice'), 1500);
    }
  }, [completedOrientations, step]);

  const handleVoiceRecord = async () => {
    if (voiceSamples < 5) {
      setVoiceSamples(v => v + 1);
      // Simulate highlighting text
      let i = 0;
      const words = currentText.split(' ');
      const interval = setInterval(() => {
        setHighlightedIndex(i);
        i++;
        if (i >= words.length) {
          clearInterval(interval);
          setHighlightedIndex(-1);
        }
      }, 200);
    } else {
      setIsSaving(true);
      try {
        const currentUser = auth.currentUser;
        if (currentUser) {
          await updateDoc(doc(db, 'users', currentUser.uid), {
            voiceRegistered: true,
            faceRegistered: true
          });
        }
        setStep('done');
      } catch (error) {
        toast.error("Stochastic registration failure");
      } finally {
        setIsSaving(false);
      }
    }
  };

  const [isSaving, setIsSaving] = useState(false);

  return (
    <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-12 h-full flex flex-col justify-center items-center text-center">
      <AnimatePresence mode="wait">
        {step === 'intro' && (
          <motion.div 
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-md"
          >
            <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-8">
               <Eye className="w-10 h-10 text-blue-500" />
            </div>
            <h2 className="text-3xl font-bold mb-4 uppercase tracking-tighter">AI Identity Setup</h2>
            <p className="text-white/40 mb-10 leading-relaxed font-light">
              We need to register your biometric and acoustic profile to enable secure controls.
            </p>
            <button 
              onClick={() => setStep('face')}
              className="w-full py-4 bg-white text-black rounded-2xl font-bold uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              Start Registration <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {step === 'face' && (
          <motion.div 
             key="face"
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             className="w-full max-w-lg"
          >
            <h2 className="text-2xl font-bold mb-8 uppercase tracking-tighter">Visual Identification</h2>
            <div className="relative aspect-video bg-black rounded-3xl mb-10 overflow-hidden border border-white/10">
               <div className="absolute inset-0 flex items-center justify-center border-4 border-blue-500/20 rounded-[50%] scale-75 border-dashed animate-[spin_20s_linear_infinite]" />
               <p className="absolute bottom-6 left-0 w-full text-xs font-bold uppercase tracking-[0.4em] text-blue-400">
                  {completedOrientations.length < 3 ? `Follow Instruction: ${['center', 'left', 'right'].find(o => !completedOrientations.includes(o))}` : 'Visual Capture Complete'}
               </p>
            </div>
            <div className="flex justify-center gap-4">
               {['center', 'left', 'right'].map(o => (
                 <div key={o} className={`px-4 py-2 rounded-full border text-[10px] uppercase font-bold tracking-widest transition-all ${completedOrientations.includes(o) ? 'bg-blue-500 border-blue-500 text-white' : 'bg-white/5 border-white/10 text-white/20'}`}>
                    {o}
                 </div>
               ))}
            </div>
          </motion.div>
        )}

        {step === 'voice' && (
          <motion.div 
             key="voice"
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             className="max-w-lg"
          >
            <div className="mb-10">
               <h2 className="text-2xl font-bold mb-2 uppercase tracking-tighter">Acoustic Profile</h2>
               <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Sample {voiceSamples + 1} / 5</p>
            </div>

            <div className="bg-black/40 p-8 rounded-3xl border border-white/5 mb-10">
               <p className="text-xl font-medium tracking-tight mb-4">
                 {currentText.split(' ').map((word, i) => (
                   <span key={i} className={`mr-2 transition-colors ${i === highlightedIndex ? 'text-blue-500' : 'text-white'}`}>
                     {word}
                   </span>
                 ))}
               </p>
               <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div className="h-full bg-blue-500" initial={{ width: "0%" }} animate={{ width: `${(voiceSamples / 5) * 100}%` }} />
               </div>
            </div>

            <button 
              onClick={handleVoiceRecord}
              disabled={isSaving}
              className="group w-24 h-24 rounded-full bg-red-500/10 border-2 border-red-500/20 flex flex-col items-center justify-center mx-auto hover:bg-red-500 hover:border-red-500 transition-all disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
              ) : (
                <Mic className="w-8 h-8 text-red-500 group-hover:text-white mb-1" />
              )}
              <span className="text-[8px] font-bold uppercase tracking-widest text-red-500 group-hover:text-white">
                {isSaving ? 'Analyzing' : 'Record'}
              </span>
            </button>
            <p className="mt-6 text-[10px] text-white/20 uppercase tracking-widest">Say "EDITH" followed by the text above</p>
          </motion.div>
        )}

        {step === 'done' && (
          <motion.div 
             key="done"
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             className="max-w-md"
          >
            <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8">
               <CheckCircle2 className="w-12 h-12 text-emerald-500" />
            </div>
            <h2 className="text-3xl font-bold mb-4 uppercase tracking-tighter">Core Integrated</h2>
            <p className="text-white/40 mb-10 leading-relaxed font-light">
               Your biometric profile is now synced across the neural network. Access granted.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold uppercase tracking-widest hover:bg-emerald-600 transition-all"
            >
              Continue to Dashboard
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

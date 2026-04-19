import { useState, useEffect, useCallback, useRef } from 'react';

export function useVoice(onWake: () => void, onCommand: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech Recognition not supported');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          const text = event.results[i][0].transcript.toLowerCase().trim();
          console.log("Final Transcript:", text);
          if (text.includes('edith')) {
            onWake();
            const command = text.replace(/.*edith\s*/, '').trim();
            if (command) onCommand(command);
          } else {
            // Check if we were already "awake" in some state?
            // For now, only respond to "EDITH <command>"
          }
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setTranscript(interimTranscript);
    };

    recognition.onerror = (event: any) => {
      console.error('Recognition error', event.error);
      if (event.error === 'not-allowed') {
        setIsListening(false);
        recognitionRef.current = null;
      } else {
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      if (isListening && recognitionRef.current) {
        try {
          recognition.start();
        } catch (e) {
          console.error("Auto-restart failed:", e);
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [onWake, onCommand, isListening]);

  const startListening = useCallback(() => {
    setIsListening(true);
    recognitionRef.current?.start();
  }, []);

  const stopListening = useCallback(() => {
    setIsListening(false);
    recognitionRef.current?.stop();
  }, []);

  return { isListening, transcript, startListening, stopListening };
}

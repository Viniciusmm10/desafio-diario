
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

interface SoundContextType {
  isMuted: boolean;
  toggleMute: () => void;
  ensureAudioStarted: () => void;
}

const SoundContext = createContext<SoundContextType | null>(null);

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    return localStorage.getItem('desafio_dia_muted') === 'true';
  });
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const isInitialized = useRef(false);

  // Update volume when mute state changes
  useEffect(() => {
    localStorage.setItem('desafio_dia_muted', String(isMuted));
    
    if (audioContextRef.current && masterGainRef.current) {
        const ctx = audioContextRef.current;
        
        // Safety check if state is closed
        if (ctx.state === 'closed') return;

        const now = ctx.currentTime;
        // Increase target volume slightly
        const targetVol = isMuted ? 0 : 0.25; 
        
        try {
            masterGainRef.current.gain.cancelScheduledValues(now);
            masterGainRef.current.gain.setTargetAtTime(targetVol, now, 0.5);
        } catch(e) {
            console.warn("Audio gain update failed", e);
        }
        
        if (!isMuted && ctx.state === 'suspended') {
          ctx.resume().catch(e => console.error("Resume failed", e));
        }
    }
  }, [isMuted]);

  const initAudio = () => {
    if (isInitialized.current) return;

    try {
        const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
        if (!AudioContextClass) return;

        const ctx = new AudioContextClass();
        audioContextRef.current = ctx;

        const masterGain = ctx.createGain();
        masterGain.gain.value = 0; // Start silent
        masterGain.connect(ctx.destination);
        masterGainRef.current = masterGain;

        // Create ambient drone
        const frequencies = [130.81, 196.00, 246.94, 293.66, 329.63];
        
        frequencies.forEach(freq => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = freq;
            osc.detune.value = (Math.random() * 8) - 4;

            const oscGain = ctx.createGain();
            oscGain.gain.value = 0.15; 

            osc.connect(oscGain);
            oscGain.connect(masterGain);
            osc.start();
        });

        isInitialized.current = true;
        console.log("Audio Context Created");

        if (!isMuted) {
             const now = ctx.currentTime;
             masterGain.gain.setTargetAtTime(0.25, now, 2);
        }

    } catch (e) {
        console.error("Web Audio API error", e);
    }
  };

  const unlockAudio = () => {
      // Crucial for iOS: Play a silent buffer to unlock the audio engine
      if (audioContextRef.current) {
          const ctx = audioContextRef.current;
          if (ctx.state === 'suspended') {
              ctx.resume().then(() => {
                  const buffer = ctx.createBuffer(1, 1, 22050);
                  const source = ctx.createBufferSource();
                  source.buffer = buffer;
                  source.connect(ctx.destination);
                  source.start(0);
                  console.log("Audio Unlocked");
              });
          }
      }
  };

  const ensureAudioStarted = () => {
      if (!isInitialized.current) {
          initAudio();
      }
      unlockAudio();
  };

  const toggleMute = () => {
    ensureAudioStarted(); 
    setIsMuted(prev => !prev);
  };

  return (
    <SoundContext.Provider value={{ isMuted, toggleMute, ensureAudioStarted }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => {
  const context = useContext(SoundContext);
  if (!context) throw new Error("useSound must be used within SoundProvider");
  return context;
};

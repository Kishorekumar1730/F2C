import { useEffect, useState } from 'react';
import { CheckCircle, X } from 'lucide-react';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  withSoundAndConfetti?: boolean;
  confirmText?: string;
}

export function SuccessModal({ isOpen, onClose, title, message, withSoundAndConfetti = false, confirmText = 'Continue' }: SuccessModalProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (withSoundAndConfetti) {
        // Play success sound
        try {
          // A short, positive magical chime using Web Audio API so we don't need external files
          const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContext) {
            const ctx = new AudioContext();
            
            // Create oscillators for a pleasant chord (C major: C4, E4, G4)
            const playNote = (freq: number, startTime: number, duration: number) => {
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              
              osc.type = 'sine';
              osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
              
              gain.gain.setValueAtTime(0, ctx.currentTime + startTime);
              gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + startTime + 0.1);
              gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + startTime + duration);
              
              osc.connect(gain);
              gain.connect(ctx.destination);
              
              osc.start(ctx.currentTime + startTime);
              osc.stop(ctx.currentTime + startTime + duration);
            };

            // Magic chime sequence
            playNote(523.25, 0, 0.4); // C5
            playNote(659.25, 0.1, 0.4); // E5
            playNote(783.99, 0.2, 0.6); // G5
            playNote(1046.50, 0.3, 1.0); // C6
          }
        } catch (e) {
          console.warn("Audio context failed: ", e);
        }

        // Trigger confetti
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }
      
      // Auto-close after a few seconds
      const timer = setTimeout(() => {
        onClose();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, withSoundAndConfetti, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Dark overlay with backdrop blur */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Confetti Elements */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden flex justify-center">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute top-0 w-3 h-3 rounded-sm animate-confetti-fall"
              style={{
                left: `${Math.random() * 100}%`,
                backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'][Math.floor(Math.random() * 5)],
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
                transform: `rotate(${Math.random() * 360}deg)`
              }}
            />
          ))}
        </div>
      )}

      {/* Floating Glossy Modal Card */}
      <div className="relative w-full max-w-sm bg-white/70 backdrop-blur-2xl border border-white/80 rounded-[2rem] shadow-[0_30px_60px_rgba(0,0,0,0.15)] p-8 text-center animate-in fade-in zoom-in-95 duration-500 overflow-hidden transform hover:-translate-y-2 transition-transform shadow-emerald-500/10">
        
        {/* Subtle decorative glow inside card */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-emerald-400/20 rounded-full blur-3xl" />

        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-white/50 hover:bg-white rounded-full p-2 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full shadow-lg shadow-emerald-500/40 flex items-center justify-center mb-6 animate-bounce-slow">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          
          <h2 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-700 tracking-tight mb-2">
            {title}
          </h2>
          <p className="text-gray-600 font-medium">
            {message}
          </p>

          <button
            onClick={onClose}
            className="mt-8 w-full py-3.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

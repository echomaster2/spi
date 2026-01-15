
import React, { useEffect, useState } from 'react';
import { audioService } from '../services/audioService';

interface IntroAnimationProps {
  onComplete: () => void;
}

export const IntroAnimation: React.FC<IntroAnimationProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    
    // Sequence of cinematic events
    const timeline = [
      setTimeout(() => { audioService.playHarveySync(); setStep(1); }, 500),   // Signal Origin
      setTimeout(() => { audioService.playTick(); setStep(2); }, 1800),       // Wave Analysis
      setTimeout(() => { audioService.playTick(); setStep(3); }, 3000),       // Logic Calibration
      setTimeout(() => { 
        audioService.playSystemAlert(); 
        setStep(4); 
        setGlitch(true);
        setTimeout(() => setGlitch(false), 200);
      }, 4500), // Identity Sync
    ];

    return () => {
      timeline.forEach(clearTimeout);
      document.body.style.overflow = '';
    };
  }, []);

  const handleEnterMatrix = () => {
    audioService.playLevelUp();
    setExiting(true);
    setTimeout(() => {
      document.body.style.overflow = '';
      onComplete();
    }, 1200);
  };

  return (
    <div className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black overflow-hidden transition-all duration-1000 ${exiting ? 'scale-150 opacity-0' : 'opacity-100'}`}>
      
      {/* Background Neural Grid */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#0ea5e9 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
      </div>

      {/* Cinematic Scanning Line */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className="w-full h-1 bg-medical-500 shadow-[0_0_30px_#0ea5e9] animate-scan-matrix"></div>
      </div>

      {/* Floating Particle Depth */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <div 
            key={i}
            className="absolute w-0.5 h-0.5 bg-white rounded-full animate-float-slow"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDuration: `${5 + Math.random() * 10}s`,
              animationDelay: `${Math.random() * 5}s`,
              opacity: Math.random() * 0.3
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-10 w-full max-w-4xl px-8 flex flex-col items-center">
        
        {/* Step 1-3: Technical Visualizers */}
        <div className="h-48 flex items-center justify-center mb-12 w-full relative">
          {step === 1 && (
            <div className="animate-in zoom-in-50 fade-in duration-1000 flex flex-col items-center">
              <svg className="w-64 h-32 text-medical-500" viewBox="0 0 200 100">
                <path d="M 0 50 Q 25 10 50 50 T 100 50 T 150 50 T 200 50" fill="none" stroke="currentColor" strokeWidth="2" className="animate-wave-offset" />
              </svg>
              <p className="text-[10px] font-black text-medical-400 uppercase tracking-[0.8em] mt-8 animate-pulse">Scanning Acoustic Variable</p>
            </div>
          )}
          
          {step === 2 && (
            <div className="animate-in slide-in-from-bottom-8 fade-in duration-700 flex flex-col items-center">
              <div className="grid grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-12 h-1 bg-teal-500/40 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-400 animate-fill-progress" style={{ animationDelay: `${i * 0.2}s` }}></div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] font-black text-teal-400 uppercase tracking-[0.8em] mt-12 animate-pulse">Resolving Logic Nodes</p>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in fade-in duration-1000 flex flex-col items-center">
              <div className="w-24 h-24 border-4 border-dashed border-medical-500/30 rounded-full animate-spin-slow flex items-center justify-center">
                <i className="fas fa-microchip text-4xl text-medical-400 animate-pulse"></i>
              </div>
              <p className="text-[10px] font-black text-medical-400 uppercase tracking-[0.8em] mt-12 animate-pulse">Syncing Neural Core</p>
            </div>
          )}

          {step >= 4 && (
            <div className={`transition-all duration-1000 flex flex-col items-center ${glitch ? 'skew-x-12 opacity-50 scale-110' : ''}`}>
              <div className="relative mb-12">
                <div className="absolute -inset-12 bg-medical-500/20 blur-[60px] rounded-full animate-pulse-slow"></div>
                <div className="w-24 h-24 md:w-32 md:h-32 bg-slate-900 border-2 border-medical-500 rounded-[3rem] flex items-center justify-center shadow-[0_0_60px_rgba(14,165,233,0.3)] relative z-10">
                   <i className="fas fa-wave-square text-4xl md:text-6xl text-white"></i>
                </div>
              </div>
              
              <h1 className="text-4xl md:text-7xl font-display font-black text-white mb-4 tracking-tighter uppercase italic">
                SPIPHYSIC<span className="text-medical-500">.COM</span>
              </h1>
              <div className="flex items-center gap-4 text-slate-500">
                <div className="h-[1px] w-8 bg-slate-800"></div>
                <p className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.5em] opacity-70">Registry Readiness Protocol 2026</p>
                <div className="h-[1px] w-8 bg-slate-800"></div>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        {step >= 4 && (
          <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500 flex flex-col items-center space-y-8">
            <button 
              onClick={handleEnterMatrix}
              className="group relative px-16 py-6 bg-medical-500 text-white rounded-3xl font-black uppercase text-xs tracking-[0.4em] shadow-[0_20px_50px_rgba(14,165,233,0.3)] hover:scale-105 active:scale-95 transition-all overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
              <span className="relative z-10 flex items-center">
                Initialize Matrix <i className="fas fa-arrow-right ml-6 group-hover:translate-x-3 transition-transform"></i>
              </span>
            </button>
            <p className="text-[8px] font-mono text-slate-700 uppercase tracking-widest">Security Link Verified: AES-256 SYNC</p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes scan-matrix {
          0% { transform: translateY(-100vh); }
          100% { transform: translateY(100vh); }
        }
        @keyframes wave-offset {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -100; }
        }
        @keyframes fill-progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        .animate-scan-matrix { animation: scan-matrix 4s linear infinite; }
        .animate-wave-offset { stroke-dasharray: 10; animation: wave-offset 2s linear infinite; }
        .animate-fill-progress { animation: fill-progress 1.5s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
        .animate-spin-slow { animation: spin 8s linear infinite; }
        .animate-pulse-slow { animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
      `}</style>
    </div>
  );
};

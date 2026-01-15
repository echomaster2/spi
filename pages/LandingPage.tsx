
import React, { useState, useEffect } from 'react';
import { audioService } from '../services/audioService';
import { initiateCheckout } from '../services/stripeService';
import { HarveyAvatar } from '../components/HarveyAvatar';

interface LandingPageProps {
  onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  const [scrolled, setScrolled] = useState(false);
  const [syncPercent, setSyncPercent] = useState(0);
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    
    const interval = setInterval(() => {
      setSyncPercent(prev => (prev >= 100 ? 0 : prev + Math.floor(Math.random() * 5)));
    }, 150);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(interval);
    };
  }, []);

  const handleBegin = () => {
    audioService.playHarveySync();
    onStart();
  };

  const handleTierSelection = async (tier: string, price: string) => {
    if (price === "$0") {
      handleBegin();
      return;
    }

    setLoadingTier(tier);
    const success = await initiateCheckout(tier);
    if (!success) setLoadingTier(null);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      audioService.playClick();
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-medical-500/30 overflow-x-hidden">
      
      {/* Navigation Header */}
      <nav className={`fixed top-0 w-full z-[1000] transition-all duration-500 px-6 md:px-12 py-6 ${scrolled ? 'bg-slate-950/80 backdrop-blur-xl border-b border-white/5 py-4' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <div className="w-10 h-10 bg-medical-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.4)] group-hover:scale-110 transition-transform">
              <i className="fas fa-wave-square text-white"></i>
            </div>
            <span className="font-display font-black text-xl tracking-tighter uppercase italic">SPIPHYSIC<span className="text-medical-500">.COM</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <button onClick={() => scrollToSection('curriculum')} className="hover:text-medical-400 transition-colors uppercase">Curriculum</button>
            <button onClick={() => scrollToSection('pricing')} className="hover:text-medical-400 transition-colors uppercase">Pricing</button>
            <button onClick={handleBegin} className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-medical-500 hover:text-white transition-all uppercase">Portal Access</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-44 pb-32 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none z-0">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-medical-500/10 blur-[120px] rounded-full animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-teal-500/5 blur-[150px] rounded-full animate-pulse-slow"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <div className="flex-1 text-center lg:text-left space-y-10">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-medical-500/10 border border-medical-500/20 rounded-full">
                <span className="w-2 h-2 bg-medical-500 rounded-full animate-ping"></span>
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-medical-400">2026 Registry Protocol Active</span>
              </div>
              
              <h1 className="text-6xl md:text-[7.5rem] font-display font-black leading-[0.85] tracking-tighter uppercase italic">
                Master <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-medical-400 to-teal-400">Ultrasound</span> <br/>
                Physics.
              </h1>
              
              <p className="text-slate-400 text-xl md:text-2xl font-serif italic max-w-2xl leading-relaxed mx-auto lg:mx-0">
                The world's first neural-sync study guide. High-fidelity simulations, AI-driven diagnostics, and 1-on-1 voice consultation with Harvey.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-6 justify-center lg:justify-start pt-4">
                <button 
                  onClick={handleBegin}
                  className="group relative px-12 py-6 bg-medical-500 text-white rounded-3xl font-black uppercase text-xs tracking-[0.3em] shadow-2xl shadow-medical-500/30 hover:scale-105 active:scale-95 transition-all overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                  <span className="relative z-10 flex items-center">Initiate Sync <i className="fas fa-arrow-right ml-4 group-hover:translate-x-2 transition-transform"></i></span>
                </button>
                <div className="flex items-center gap-4 px-8 py-6 bg-slate-900/50 border border-white/5 rounded-3xl backdrop-blur-xl">
                  <div className="text-right">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Neural Load</p>
                    <p className="text-xs font-mono font-black text-teal-400">{syncPercent}% SYNCED</p>
                  </div>
                  <div className="w-12 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 transition-all duration-300" style={{ width: `${syncPercent}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 relative">
              <div className="relative z-10 animate-float">
                <HarveyAvatar level={50} size="lg" activeSkin="Medical" isThinking={true} />
              </div>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none scale-150">
                <div className="w-[300px] h-[300px] border border-white/5 rounded-full animate-spin-slow"></div>
                <div className="absolute w-[400px] h-[400px] border border-medical-500/10 rounded-full animate-reverse-spin"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Grid */}
      <section id="curriculum" className="py-32 bg-black/40 border-y border-white/5 relative scroll-mt-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-20 text-center lg:text-left">
            <h2 className="text-[10px] font-black text-medical-500 uppercase tracking-[0.5em] mb-4">The Syllabus</h2>
            <h3 className="text-4xl md:text-6xl font-display font-black uppercase italic tracking-tight">Technical Mastery Nodes</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <LandingCard 
              icon="fa-wave-square" 
              title="Wave Foundations" 
              desc="Compression, rarefaction, and the longitudinal dance of acoustic variables."
            />
            <LandingCard 
              icon="fa-microchip" 
              title="Transducer Logic" 
              desc="Piezoelectric conversion, PZT architecture, and electronic beam steering."
            />
            <LandingCard 
              icon="fa-heartbeat" 
              title="Doppler Effect" 
              desc="Shift equations, aliasing limits, and cosine theta angle correction."
            />
            <LandingCard 
              icon="fa-ghost" 
              title="Artifact Audit" 
              desc="Identifying propagation errors, reverberation, and mirror image logic."
            />
            <LandingCard 
              icon="fa-shield-alt" 
              title="Bioeffects & ALARA" 
              desc="Thermal indices, mechanical cavitation, and patient safety protocols."
            />
            <LandingCard 
              icon="fa-flask" 
              title="Interactive Labs" 
              desc="Real-time physics engines to visualize Snell's Law and LARRD resolution."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 bg-slate-950 relative overflow-hidden scroll-mt-24">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none opacity-30">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-medical-500/5 blur-[120px] rounded-full"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-24">
            <h2 className="text-[10px] font-black text-teal-400 uppercase tracking-[0.5em] mb-4">Subscription Protocol</h2>
            <h3 className="text-4xl md:text-6xl font-display font-black uppercase italic tracking-tight">Neural Sync Plans</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            <PricingCard 
              tier="Free" 
              price="$0" 
              desc="Baseline calibration for students testing the system."
              features={["First 2 Modules", "Limited Flashcards", "Community Support", "Manual Sync Only"]}
              onClick={() => handleTierSelection("Free", "$0")}
              isLoading={loadingTier === "Free"}
            />
            <PricingCard 
              tier="Monthly" 
              price="$26" 
              unit="/mo"
              desc="Full system access for high-intensity registry prep."
              features={["All 11 Modules", "Unlimited Flashcards", "Harvey Voice Link", "Lab Simulation Access"]}
              onClick={() => handleTierSelection("Monthly", "$26")}
              isLoading={loadingTier === "Monthly"}
            />
            <PricingCard 
              tier="Yearly" 
              price="$143" 
              unit="/yr"
              popular
              desc="Long-term synchronization for deep physics mastery."
              features={["Everything in Monthly", "Neural Roadmap Tool", "Registry Readiness Report", "Priority Logic Sync"]}
              onClick={() => handleTierSelection("Yearly", "$143")}
              isLoading={loadingTier === "Yearly"}
            />
            <PricingCard 
              tier="Lifetime" 
              price="$350" 
              unit="once"
              desc="Permanent archive access and future feature node updates."
              features={["Permanent Access", "Exclusive Chassis Skins", "All Future Lab Nodes", "Cloud Matrix Backup"]}
              onClick={() => handleTierSelection("Lifetime", "$350")}
              isLoading={loadingTier === "Lifetime"}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-white/5 bg-slate-950">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-slate-900 border border-white/10 rounded-lg flex items-center justify-center">
                <i className="fas fa-wave-square text-medical-500 text-xs"></i>
              </div>
              <span className="font-display font-black tracking-tighter uppercase">SPIPHYSIC<span className="text-medical-500">.COM</span></span>
            </div>
            <p className="text-slate-500 text-xs font-medium">© 2026 ARDMS SPI Readiness Protocol. All rights reserved.</p>
          </div>
          <div className="flex gap-8">
            <button onClick={handleBegin} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Start Protocol</button>
            <a href="#" className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Privacy</a>
            <a href="#" className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Support</a>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes reverse-spin { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        .animate-reverse-spin { animation: reverse-spin 25s linear infinite; }
        .animate-spin-slow { animation: spin 35s linear infinite; }
      `}</style>
    </div>
  );
};

const LandingCard: React.FC<{ icon: string; title: string; desc: string }> = ({ icon, title, desc }) => (
  <div className="group p-10 bg-slate-900/40 border border-white/5 rounded-[3rem] hover:border-medical-500/40 transition-all duration-500 hover:-translate-y-2 relative overflow-hidden">
    <div className="absolute top-0 right-0 p-10 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
      <i className={`fas ${icon} text-8xl`}></i>
    </div>
    <div className="w-14 h-14 bg-medical-500/10 border border-medical-500/20 rounded-2xl flex items-center justify-center text-medical-400 mb-8 group-hover:scale-110 transition-transform">
      <i className={`fas ${icon} text-xl`}></i>
    </div>
    <h4 className="text-xl font-black text-white uppercase mb-4 tracking-tight">{title}</h4>
    <p className="text-slate-500 text-sm leading-relaxed font-serif italic">"{desc}"</p>
  </div>
);

const PricingCard: React.FC<{ tier: string; price: string; unit?: string; desc: string; features: string[]; popular?: boolean; onClick: () => void; isLoading?: boolean }> = ({ tier, price, unit, desc, features, popular, onClick, isLoading }) => (
  <div className={`relative flex flex-col p-10 rounded-[3.5rem] border transition-all duration-500 hover:-translate-y-3 overflow-hidden ${popular ? 'bg-medical-500/10 border-medical-500 shadow-2xl shadow-medical-500/20' : 'bg-slate-900/40 border-white/5 hover:border-white/20'}`}>
    {popular && (
      <div className="absolute top-8 -right-12 rotate-45 bg-medical-500 text-white text-[8px] font-black uppercase tracking-widest py-1.5 px-12 shadow-xl">
        High Performance
      </div>
    )}
    
    <div className="mb-10">
      <h5 className={`text-[10px] font-black uppercase tracking-[0.3em] mb-4 ${popular ? 'text-medical-400' : 'text-slate-500'}`}>{tier} Tier</h5>
      <div className="flex items-baseline gap-1">
        <span className="text-5xl font-display font-black italic">{price}</span>
        {unit && <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">{unit}</span>}
      </div>
      <p className="mt-4 text-slate-400 text-sm font-serif italic leading-snug">"{desc}"</p>
    </div>

    <ul className="flex-1 space-y-4 mb-10">
      {features.map((f, i) => (
        <li key={i} className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-300">
          <i className={`fas fa-check-circle text-[10px] ${popular ? 'text-medical-400' : 'text-slate-600'}`}></i>
          {f}
        </li>
      ))}
    </ul>

    <button 
      onClick={onClick}
      disabled={isLoading}
      className={`w-full py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all flex items-center justify-center gap-3
        ${popular ? 'bg-medical-500 text-white shadow-xl hover:bg-medical-400 active:scale-95' : 'bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-white active:scale-95'}
      `}
    >
      {isLoading ? <i className="fas fa-circle-notch fa-spin"></i> : null}
      {isLoading ? 'ESTABLISHING LINK...' : tier === 'Free' ? 'Launch Portal' : 'Synchronize'}
    </button>
  </div>
);


import React, { useState } from 'react';
import { audioService } from '../services/audioService';
import { HarveyAvatar } from '../components/HarveyAvatar';
import { getGameState } from '../services/persistenceService';

export const AffiliatePage: React.FC = () => {
  const [formState, setFormState] = useState({ name: '', email: '', reach: 'social', message: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const game = getGameState();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    audioService.playSuccess();
    setIsSubmitted(true);
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-950 relative custom-scrollbar selection:bg-teal-500/30">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-[600px] pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -left-24 w-[500px] h-[500px] bg-teal-500/10 blur-[120px] rounded-full"></div>
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(20,184,166,0.05),transparent_50%)]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 space-y-24 pb-44 relative z-10">
        
        {/* Massive Hero Header */}
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-3 px-6 py-2 bg-teal-500/10 border border-teal-500/20 rounded-full mb-4 animate-bounce">
            <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-teal-400">Expansion Protocol: Open Enrollment 2026</span>
          </div>
          <h1 className="text-6xl md:text-[9rem] font-display font-black text-white leading-[0.8] tracking-tighter uppercase italic">
            Become a <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-white to-medical-400">Partner.</span>
          </h1>
          <p className="text-slate-400 text-xl md:text-3xl font-serif italic leading-relaxed">
            "Join the neural network. Distribute the gold-standard of SPI prep and earn industry-leading rewards."
          </p>
          
          <div className="flex justify-center pt-8">
             <button 
                onClick={() => document.getElementById('signup-node')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-12 py-6 bg-white text-slate-950 rounded-2xl font-black uppercase text-xs tracking-[0.3em] hover:bg-teal-400 hover:scale-105 active:scale-95 transition-all shadow-[0_20px_50px_rgba(255,255,255,0.1)]"
             >
                Jump to Application
             </button>
          </div>
        </div>

        {/* The Offer Tiers - High Prominence */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <OfferTier 
            level="01"
            title="The Initiate"
            revenue="30% Commission"
            perks={["Personal Referral Link", "Basic Creative Kit", "Monthly Payouts"]}
            color="border-slate-800 bg-slate-900/40"
          />
          <OfferTier 
            level="02"
            title="The Navigator"
            revenue="40% Commission"
            perks={["Exclusive 'Neon' Bot Skin", "Custom Promo Codes", "Early Feature Access"]}
            color="border-teal-500/50 bg-teal-500/5"
            featured
          />
          <OfferTier 
            level="03"
            title="Core Admin"
            revenue="50% Commission"
            perks={["White-label Capabilities", "Direct Support Line", "Custom Bot Voice Link"]}
            color="border-medical-500/50 bg-medical-500/5"
          />
        </div>

        {/* Featured Signup Section */}
        <div id="signup-node" className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center scroll-mt-24">
          <div className="lg:col-span-6 space-y-12">
            <div className="space-y-6">
               <h3 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter">Secure your <br/><span className="text-teal-400">Logic Node.</span></h3>
               <p className="text-slate-400 text-lg leading-relaxed font-serif italic">
                 We are looking for sonography influencers, clinical instructors, and dedicated students. Our partnership protocol ensures you're rewarded for growing the most advanced learning matrix in the field.
               </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
               <Feature icon="fa-wallet" title="Passive Revenue" desc="Recurring cuts for the lifetime of the user's subscription." />
               <Feature icon="fa-fingerprint" title="Unique ID" desc="Your own tracking signal verified by Stripe architecture." />
               <Feature icon="fa-paint-brush" title="Brand Assets" desc="High-fidelity 2026 marketing nodes ready for deployment." />
               <Feature icon="fa-headset" title="Priority Sync" desc="Admin level support for all your referred users." />
            </div>
          </div>

          <div className="lg:col-span-6">
            {!isSubmitted ? (
              <div className="bg-white p-1 md:p-2 rounded-[4rem] shadow-[0_40px_100px_rgba(20,184,166,0.2)]">
                <div className="bg-slate-900 rounded-[3.8rem] p-10 md:p-16 border border-white/5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none scale-150">
                    <HarveyAvatar level={99} size="lg" activeSkin="Neon" />
                  </div>
                  
                  <h3 className="text-3xl font-black text-white uppercase mb-2 tracking-tighter italic">Application Node</h3>
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mb-12">Registry Expansion Request</p>
                  
                  <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2">Identity Signature</label>
                        <input 
                          required
                          type="text" 
                          placeholder="Full Name"
                          className="w-full bg-slate-950 border border-white/10 rounded-2xl p-5 text-white focus:border-teal-500 outline-none transition-all font-bold"
                          value={formState.name}
                          onChange={e => setFormState({...formState, name: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2">Contact Signal</label>
                        <input 
                          required
                          type="email" 
                          placeholder="Email Address"
                          className="w-full bg-slate-950 border border-white/10 rounded-2xl p-5 text-white focus:border-teal-500 outline-none transition-all font-bold"
                          value={formState.email}
                          onChange={e => setFormState({...formState, email: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2">Primary Reach Node</label>
                      <select 
                        className="w-full bg-slate-950 border border-white/10 rounded-2xl p-5 text-white focus:border-teal-500 outline-none transition-all appearance-none cursor-pointer font-bold"
                        value={formState.reach}
                        onChange={e => setFormState({...formState, reach: e.target.value})}
                      >
                        <option value="social">Social Media Influence</option>
                        <option value="school">Educational Institution</option>
                        <option value="clinic">Clinical / Hospital Network</option>
                        <option value="blog">Digital Community / Publication</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2">Partnership Logic (Optional)</label>
                      <textarea 
                        rows={3}
                        placeholder="Tell us about your audience..."
                        className="w-full bg-slate-950 border border-white/10 rounded-2xl p-5 text-white focus:border-teal-500 outline-none transition-all font-serif italic"
                        value={formState.message}
                        onChange={e => setFormState({...formState, message: e.target.value})}
                      />
                    </div>
                    
                    <button 
                      type="submit"
                      className="w-full py-8 bg-teal-500 text-white rounded-3xl font-black uppercase text-xs tracking-[0.3em] shadow-2xl hover:bg-teal-400 active:scale-95 transition-all group"
                    >
                      Initialize Partnership <i className="fas fa-arrow-right ml-4 group-hover:translate-x-2 transition-transform"></i>
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="bg-teal-500/10 border-2 border-teal-500 rounded-[4rem] p-20 text-center animate-in zoom-in-95 duration-700 shadow-2xl">
                <div className="w-24 h-24 bg-teal-500 text-white rounded-[2.5rem] flex items-center justify-center text-4xl mx-auto mb-10 shadow-lg shadow-teal-500/40">
                  <i className="fas fa-satellite"></i>
                </div>
                <h3 className="text-4xl font-black text-white uppercase mb-4 tracking-tighter">Signal Broadcasted</h3>
                <p className="text-slate-300 font-serif italic text-xl leading-relaxed mb-12">
                  "Protocol engaged. Our expansion team is reviewing your telemetry. We will synchronize via {formState.email} within 24 standard hours."
                </p>
                <button 
                  onClick={() => setIsSubmitted(false)}
                  className="px-10 py-4 bg-white/5 border border-white/10 rounded-2xl text-teal-400 text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white/10 transition-all"
                >
                  Return to Matrix
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

const OfferTier: React.FC<{ level: string, title: string, revenue: string, perks: string[], color: string, featured?: boolean }> = ({ level, title, revenue, perks, color, featured }) => (
  <div className={`relative p-10 rounded-[3.5rem] border-2 transition-all duration-500 hover:-translate-y-4 group overflow-hidden ${color} ${featured ? 'shadow-[0_40px_80px_-20px_rgba(20,184,166,0.2)]' : 'shadow-2xl'}`}>
    {featured && (
      <div className="absolute top-8 -right-12 rotate-45 bg-teal-500 text-white text-[9px] font-black uppercase tracking-widest py-1.5 px-12 shadow-xl">
        Most Popular
      </div>
    )}
    <div className="mb-12">
      <span className="text-[10px] font-mono font-bold text-slate-500 block mb-4">NODE_{level}</span>
      <h4 className="text-2xl font-black text-white uppercase mb-2 tracking-tight italic">{title}</h4>
      <p className="text-3xl font-display font-black text-teal-400 tracking-tighter">{revenue}</p>
    </div>
    <ul className="space-y-5 mb-12">
      {perks.map((p, i) => (
        <li key={i} className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-300">
           <i className="fas fa-check-circle text-teal-500/60"></i> {p}
        </li>
      ))}
    </ul>
    <div className="pt-6 border-t border-white/5">
       <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest group-hover:text-teal-500 transition-colors">Tier Status: Available</span>
    </div>
  </div>
);

const Feature: React.FC<{ icon: string, title: string, desc: string }> = ({ icon, title, desc }) => (
  <div className="flex gap-6 items-start group">
    <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center text-teal-500 text-xl shrink-0 group-hover:bg-teal-500 group-hover:text-white transition-all shadow-lg">
      <i className={`fas ${icon}`}></i>
    </div>
    <div>
      <h5 className="text-sm font-black text-white uppercase tracking-widest mb-1">{title}</h5>
      <p className="text-slate-500 text-xs font-serif italic leading-relaxed">"{desc}"</p>
    </div>
  </div>
);


import React, { useState } from 'react';
import { audioService } from '../services/audioService';

export const DocumentsPage: React.FC = () => {
  const [activeDoc, setActiveDoc] = useState<'TOS' | 'PRIVACY' | 'AFFILIATE'>('TOS');

  const docs = {
    TOS: {
      title: "Terms of Service",
      subtitle: "Operational Protocol v1.4",
      content: `
        <h3>1. Acceptance of Neural Interface</h3>
        <p>By accessing SPIPHYSIC.COM (The "System"), you agree to abide by all calibration protocols and registry readiness standards. This system is an educational tool and does not guarantee medical certification.</p>
        
        <h3>2. Logic Node Usage</h3>
        <p>User access to logic nodes (Modules) is provided on a subscription basis. Reverse engineering of the Harvey AI Navigator or procedural audio engine is strictly prohibited by digital architecture laws.</p>
        
        <h3>3. Account Integrity</h3>
        <p>You are responsible for maintaining the stability of your login signal. Unauthorized sharing of neural links will result in immediate protocol termination.</p>
        
        <h3>4. Intellectual Property</h3>
        <p>All simulations, Harvey chassis designs, and study materials are the property of SPIPHYSIC.COM. Any unauthorized replication of the "Neural Matrix" will be audited.</p>
      `
    },
    PRIVACY: {
      title: "Privacy Policy",
      subtitle: "Data Shielding Protocol",
      content: `
        <h3>1. Signal Collection</h3>
        <p>We collect telemetry on your learning patterns, quiz scores, and simulation interactions to optimize the Harvey Navigator's response matrix.</p>
        
        <h3>2. Biometric Metadata</h3>
        <p>Identity markers (Name, Origin Date) are stored in the Local Memory Vault. We do not transmit clinical images uploaded to the Neuro Deck to third-party archives without explicit logic consent.</p>
        
        <h3>3. Cookie Encryption</h3>
        <p>We use encrypted tokens to maintain your session streak and neural bits balance. No third-party tracking beacons are deployed within the portal.</p>
      `
    },
    AFFILIATE: {
      title: "Affiliate Agreement",
      subtitle: "Expansion Network Terms",
      content: `
        <h3>1. Link Distribution</h3>
        <p>Partners are granted a unique signal ID (Affiliate Link). Misrepresentation of System capabilities or Harvey's AI accuracy is grounds for link decommissioning.</p>
        
        <h3>2. Commission Protocol</h3>
        <p>Standard commission is 30% of processed subscription revenue. Payouts are triggered every 30 terrestrial days upon reaching the $50 threshold.</p>
        
        <h3>3. Brand Fidelity</h3>
        <p>Partners must use provided chassis skins and branding assets. Do not modify the SPIPHYSIC.COM sonic signature or visual palette.</p>
      `
    }
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-950 p-6 md:p-16 custom-scrollbar selection:bg-medical-500/30">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="flex items-center gap-6 border-b border-white/5 pb-10">
          <div className="w-14 h-14 bg-slate-900 border border-white/10 rounded-2xl flex items-center justify-center text-medical-500 text-2xl shadow-lg">
            <i className="fas fa-file-contract"></i>
          </div>
          <div>
            <h1 className="text-4xl font-black text-white uppercase tracking-tighter italic">System <span className="text-medical-500">Legal</span></h1>
            <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.4em]">Operational Compliance & Governance</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(docs).map(([key, doc]) => (
            <button
              key={key}
              onClick={() => { audioService.playClick(); setActiveDoc(key as any); }}
              className={`px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all ${activeDoc === key ? 'bg-medical-500 text-white shadow-xl shadow-medical-500/20' : 'bg-white/5 text-slate-500 border border-white/5 hover:bg-white/10'}`}
            >
              {doc.title}
            </button>
          ))}
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-[3.5rem] p-10 md:p-16 animate-in slide-in-from-bottom-4 duration-700 shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none"><i className="fas fa-gavel text-[200px]"></i></div>
           
           <div className="mb-12">
             <h2 className="text-3xl font-black text-white uppercase mb-2 italic">{docs[activeDoc].title}</h2>
             <p className="text-medical-400 text-[10px] font-black uppercase tracking-[0.3em]">{docs[activeDoc].subtitle}</p>
           </div>

           <div 
             className="prose prose-invert prose-medical max-w-none prose-h3:text-white prose-h3:uppercase prose-h3:text-sm prose-h3:tracking-widest prose-p:text-slate-400 prose-p:text-lg prose-p:font-serif prose-p:italic prose-p:leading-relaxed"
             dangerouslySetInnerHTML={{ __html: docs[activeDoc].content }}
           />

           <div className="mt-16 pt-10 border-t border-white/5 flex justify-between items-center">
             <p className="text-[8px] font-black text-slate-700 uppercase tracking-widest">Last Calibration Update: JAN 2026</p>
             <button onClick={() => window.print()} className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-slate-500 hover:text-white transition-all text-[9px] font-black uppercase tracking-widest flex items-center gap-3">
               <i className="fas fa-print"></i> Local Archive Export
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

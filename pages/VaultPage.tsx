
import React, { useState, useEffect, useMemo } from 'react';
import { AppView, VaultItem, Topic, GamificationState, UserProfile, UserProgress } from '../types';
import { getVault, removeFromVault, getGameState, updateSkin, getProgress, saveUserProfile, getUserProfile, saveGameState } from '../services/persistenceService';
import { generateNeuralRepair, generateConsolidatedBriefing } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { HarveyAvatar } from '../components/HarveyAvatar';
import { audioService } from '../services/audioService';
import { AudioNarrator } from '../components/AudioNarrator';
import { FormulaLab } from '../components/FormulaLab';
import { ReadinessPredictor } from '../components/ReadinessPredictor';
import { TOPICS } from '../constants';

export const VaultPage: React.FC<{ onNavigate: (view: AppView, topic?: Topic) => void }> = ({ onNavigate }) => {
  const [vault, setVault] = useState<VaultItem[]>([]);
  const [game, setGame] = useState<GamificationState>(getGameState());
  const [profile, setProfile] = useState<UserProfile>(getUserProfile());
  const [progress, setProgress] = useState<UserProgress>(getProgress());
  const [activeTab, setActiveTab] = useState<'RECORDS' | 'PROFILE' | 'REPAIR' | 'FORMULAS' | 'READINESS'>('RECORDS');
  const [filter, setFilter] = useState<Topic | 'ALL'>('ALL');
  
  const [isConsolidating, setIsConsolidating] = useState(false);
  const [consolidatedBriefing, setConsolidatedBriefing] = useState<string | null>(null);

  const AVAILABLE_SKINS = [
    { id: 'Default', label: 'Default Sync', cost: 0, desc: 'Original registry-grade chassis.' },
    { id: 'Medical', label: 'Clinical Blue', cost: 250, desc: 'Professional aesthetic for labs.' },
    { id: 'Stealth', label: 'Silent Pulse', cost: 500, desc: 'Minimalist for late-night study.' },
    { id: 'Neon', label: 'Flow State', cost: 750, desc: 'High-energy fuchsia particles.' },
    { id: 'Golden', label: 'Board Certified', cost: 1500, desc: 'The mark of a physics veteran.' },
  ];

  useEffect(() => {
    setVault(getVault());
    setGame(getGameState());
    setProfile(getUserProfile());
    setProgress(getProgress());
  }, []);

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updates };
    setProfile(newProfile);
    saveUserProfile(newProfile);
  };

  const handleSkinAction = (skinId: string, cost: number) => {
    const isOwned = game.unlockedSkins.includes(skinId);
    if (isOwned) {
      audioService.playClick();
      const state = updateSkin(skinId);
      setGame(state);
    } else if (game.bits >= cost) {
      audioService.playLevelUp();
      const state = getGameState();
      state.unlockedSkins.push(skinId);
      state.bits -= cost;
      state.activeSkin = skinId;
      saveGameState(state);
      setGame({ ...state });
    } else {
      audioService.playError();
    }
  };

  const handleConsolidate = async () => {
      if (vault.length === 0) return;
      setIsConsolidating(true);
      audioService.playHarveySync();
      try {
          const briefing = await generateConsolidatedBriefing(vault);
          setConsolidatedBriefing(briefing);
      } catch (e) {
          console.error(e);
      } finally {
          setIsConsolidating(false);
      }
  };

  const filteredItems = useMemo(() => 
    filter === 'ALL' ? vault : vault.filter(i => i.topic === filter),
  [vault, filter]);

  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-950 relative custom-scrollbar">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24 space-y-12 pb-44">
        
        {/* Navigation HUD */}
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8">
           <div className="flex items-center gap-6">
              <HarveyAvatar level={game.level} size="sm" activeSkin={game.activeSkin} />
              <div>
                  <h1 className="text-4xl md:text-7xl font-display font-black text-white uppercase italic tracking-tighter">
                    Neural <span className="text-medical-500 not-italic">Archive</span>
                  </h1>
              </div>
           </div>

           <div className="flex flex-wrap gap-2 p-1.5 bg-white/5 border border-white/10 rounded-2xl w-full lg:w-auto">
              {[
                { id: 'RECORDS', label: 'Records', icon: 'fa-database' },
                { id: 'PROFILE', label: 'Profile', icon: 'fa-user-circle' },
                { id: 'REPAIR', label: 'Repair', icon: 'fa-tools' },
                { id: 'FORMULAS', label: 'Lab', icon: 'fa-flask' },
                { id: 'READINESS', label: 'Status', icon: 'fa-id-card' }
              ].map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => { audioService.playClick(); setActiveTab(tab.id as any); }} 
                  className={`flex-1 md:flex-none px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2
                    ${activeTab === tab.id ? 'bg-medical-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  <i className={`fas ${tab.icon}`}></i>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
           </div>
        </div>

        {activeTab === 'RECORDS' && (
          <div className="space-y-10 animate-in fade-in duration-500">
             
             {/* Records Control Bar */}
             <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-slate-900/40 p-6 rounded-[2rem] border border-white/5">
                <div className="flex items-center gap-4 overflow-x-auto no-scrollbar w-full md:w-auto pb-2 md:pb-0">
                    <button 
                        onClick={() => setFilter('ALL')}
                        className={`px-4 py-2 rounded-lg text-[8px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${filter === 'ALL' ? 'bg-white/10 text-white border border-white/20' : 'text-slate-500 hover:text-white'}`}
                    >All Sectors</button>
                    {Object.keys(TOPICS).slice(0, 6).map((t) => (
                        <button 
                            key={t}
                            onClick={() => setFilter(t as Topic)}
                            className={`px-4 py-2 rounded-lg text-[8px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${filter === t ? 'bg-medical-500/20 text-medical-400 border border-medical-500/30' : 'text-slate-500 hover:text-white'}`}
                        >{t}</button>
                    ))}
                </div>
                <button 
                    onClick={handleConsolidate}
                    disabled={isConsolidating || vault.length === 0}
                    className="w-full md:w-auto px-6 py-3 bg-teal-500 text-white rounded-xl font-black uppercase text-[9px] tracking-widest shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                    <i className={`fas ${isConsolidating ? 'fa-spinner fa-spin' : 'fa-brain'}`}></i>
                    Consolidate Briefing
                </button>
             </div>

             {consolidatedBriefing && (
                <div className="bg-teal-500/5 border border-teal-500/20 p-10 rounded-[3rem] animate-in zoom-in-95 duration-500 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.05]"><i className="fas fa-brain text-[150px] text-teal-400"></i></div>
                    <div className="flex items-center justify-between mb-8">
                        <h4 className="text-[10px] font-black text-teal-400 uppercase tracking-[0.3em] flex items-center gap-3"><i className="fas fa-satellite-dish"></i> Matrix Briefing</h4>
                        <button onClick={() => setConsolidatedBriefing(null)} className="text-slate-600 hover:text-white transition-colors"><i className="fas fa-times"></i></button>
                    </div>
                    <div className="prose prose-invert prose-teal max-w-none font-serif italic text-xl md:text-3xl text-slate-200 leading-relaxed relative z-10">
                        <ReactMarkdown>{consolidatedBriefing}</ReactMarkdown>
                    </div>
                    <div className="mt-10 pt-6 border-t border-white/5 flex items-center gap-4">
                        <AudioNarrator text={consolidatedBriefing} voiceName={game.preferredVoice || 'Zephyr'} />
                    </div>
                </div>
             )}

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map(item => (
                   <div key={item.id} className="bg-slate-900/60 p-8 rounded-[2.5rem] border border-white/5 flex flex-col group hover:border-medical-500/30 transition-all">
                      <div className="flex justify-between items-start mb-6">
                        <span className="px-2.5 py-1 bg-medical-500/10 rounded-lg text-[7px] font-black text-medical-400 uppercase tracking-widest">{item.topic}</span>
                        <button onClick={() => { audioService.playError(); removeFromVault(item.id); setVault(getVault()); }} className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-slate-600 hover:text-red-400">
                            <i className="fas fa-trash-alt text-[10px]"></i>
                        </button>
                      </div>
                      <h5 className="text-xl font-black text-white uppercase mb-4 leading-tight">{item.title}</h5>
                      <div className="text-slate-400 text-sm font-serif italic mb-8 flex-1 line-clamp-4">
                        <ReactMarkdown>{item.content}</ReactMarkdown>
                      </div>
                      <div className="mt-auto flex justify-between items-center pt-6 border-t border-white/5">
                        <div className="flex items-center gap-2">
                            <i className="far fa-clock text-[8px] text-slate-700"></i>
                            <span className="text-[7px] text-slate-700 font-mono uppercase">{new Date(item.date).toLocaleDateString()}</span>
                        </div>
                        <AudioNarrator text={item.content} voiceName={game.preferredVoice || 'Zephyr'} />
                      </div>
                   </div>
                ))}
                {filteredItems.length === 0 && (
                    <div className="col-span-full py-32 text-center bg-slate-900/20 rounded-[3rem] border border-dashed border-white/5">
                        <i className="fas fa-box-open text-5xl text-slate-800 mb-6"></i>
                        <p className="text-slate-600 font-black uppercase tracking-[0.3em] text-[10px]">Archive node empty</p>
                    </div>
                )}
             </div>
          </div>
        )}

        {activeTab === 'PROFILE' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in slide-in-from-bottom-8 duration-700">
             <div className="lg:col-span-5 space-y-8">
                <div className="bg-slate-900/60 p-10 rounded-[3rem] border border-white/5 shadow-2xl">
                   <h3 className="text-xl font-black text-white uppercase tracking-widest mb-8 flex items-center gap-3">
                      <i className="fas fa-id-badge text-medical-500"></i> Identity Config
                   </h3>
                   <div className="space-y-6">
                      <div>
                         <label className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] block mb-3">Sync Name</label>
                         <input 
                            value={profile.name} 
                            onChange={(e) => handleUpdateProfile({ name: e.target.value })}
                            className="w-full bg-slate-950 border border-white/10 rounded-2xl p-5 text-white focus:border-medical-500 transition-all outline-none text-lg font-bold"
                         />
                      </div>
                      <div>
                         <label className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] block mb-3">Origin Marker</label>
                         <input 
                            type="date"
                            value={profile.birthdate} 
                            onChange={(e) => handleUpdateProfile({ birthdate: e.target.value })}
                            className="w-full bg-slate-950 border border-white/10 rounded-2xl p-5 text-white focus:border-medical-500 transition-all outline-none"
                         />
                      </div>
                   </div>
                </div>

                <div className="bg-white/5 p-10 rounded-[3rem] border border-white/5">
                   <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6">Neural Metrics</h3>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="p-6 bg-black/40 rounded-2xl border border-white/5 flex flex-col items-center">
                         <p className="text-[8px] font-black text-teal-400 uppercase tracking-widest mb-2">Level</p>
                         <p className="text-4xl font-black text-white leading-none">{game.level}</p>
                      </div>
                      <div className="p-6 bg-black/40 rounded-2xl border border-white/5 flex flex-col items-center">
                         <p className="text-[8px] font-black text-medical-400 uppercase tracking-widest mb-2">Bits</p>
                         <p className="text-4xl font-black text-white leading-none">{game.bits}</p>
                      </div>
                   </div>
                </div>
             </div>

             <div className="lg:col-span-7 bg-slate-900/60 p-10 rounded-[3rem] border border-white/5 shadow-2xl">
                <h3 className="text-xl font-black text-white uppercase tracking-widest mb-10 flex items-center gap-3">
                   <i className="fas fa-palette text-medical-500"></i> Chassis Evolution
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                   {AVAILABLE_SKINS.map(skin => {
                      const isOwned = game.unlockedSkins.includes(skin.id);
                      const isActive = game.activeSkin === skin.id;
                      return (
                        <button 
                           key={skin.id}
                           onClick={() => handleSkinAction(skin.id, skin.cost)}
                           className={`p-6 rounded-[2.5rem] border-2 flex flex-col items-center text-center transition-all group relative overflow-hidden
                             ${isActive ? 'border-medical-500 bg-medical-500/10' : 'border-white/5 bg-white/5 hover:border-white/20'}`}
                        >
                           <div className="scale-75 mb-4 group-hover:scale-90 transition-transform"><HarveyAvatar level={game.level} size="sm" activeSkin={skin.id} /></div>
                           <h6 className="text-[10px] font-black text-white uppercase mb-1">{skin.label}</h6>
                           <p className="text-[8px] text-slate-500 mb-4 h-8 overflow-hidden">{skin.desc}</p>
                           {!isOwned && (
                              <div className="px-4 py-1.5 bg-amber-500/20 text-amber-500 rounded-full text-[8px] font-black">
                                 <i className="fas fa-coins mr-1"></i> {skin.cost} BITS
                              </div>
                           )}
                           {isOwned && !isActive && <span className="text-[8px] font-black text-slate-600 uppercase">Equip</span>}
                           {isActive && <span className="text-[8px] font-black text-medical-400 uppercase">Active</span>}
                        </button>
                      );
                   })}
                </div>
             </div>
          </div>
        )}

        {activeTab === 'REPAIR' && <div className="animate-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto"><ReadinessPredictor /></div>}
        {activeTab === 'FORMULAS' && <div className="animate-in slide-in-from-bottom-4 duration-700 max-w-5xl mx-auto"><FormulaLab /></div>}
        {activeTab === 'READINESS' && <div className="animate-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto"><ReadinessPredictor /></div>}

      </div>
    </div>
  );
};

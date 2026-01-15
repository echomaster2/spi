
import React, { useState, useEffect } from 'react';
import { AppView, Topic, UserProgress, QuizMode, GamificationState } from '../types';
import { TOPICS, CURRICULUM_ORDER } from '../constants';
import { audioService } from '../services/audioService';
import { getGameState, syncAllDataWithCloud } from '../services/persistenceService';
import { HarveyAvatar } from './HarveyAvatar';
import { checkCloudStatus } from '../services/supabaseClient';

interface SidebarProps {
  currentView: AppView;
  currentTopic: Topic | null;
  onNavigate: (view: AppView, topic?: Topic, mode?: QuizMode) => void;
  userProgress?: UserProgress;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, currentTopic, onNavigate, userProgress = {} }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [game, setGame] = useState<GamificationState>(getGameState());
  const [cloudActive, setCloudActive] = useState(false);
  const [showNavMenu, setShowNavMenu] = useState(false);
  const [showCurriculum, setShowCurriculum] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const updateGame = () => setGame(getGameState());
    window.addEventListener('storage', updateGame);
    
    const initCloud = async () => {
      const active = await checkCloudStatus();
      setCloudActive(active);
      if (active) await syncAllDataWithCloud();
    };
    initCloud();

    return () => window.removeEventListener('storage', updateGame);
  }, []);

  const handleNav = (view: AppView, topic?: Topic, mode?: QuizMode) => {
    audioService.playClick();
    setShowNavMenu(false);
    setShowCurriculum(false);
    onNavigate(view, topic, mode);
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    audioService.setMute(next);
    if (!next) audioService.playClick();
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-20 xl:w-24 bg-slate-950 border-r border-white/5 h-full relative z-[200] overflow-visible shrink-0">
        
        {/* Top Section: Harvey Navigator */}
        <div className="flex flex-col items-center py-10 border-b border-white/5 space-y-8 relative">
           <div 
              className="relative group cursor-pointer"
              onMouseEnter={() => setShowNavMenu(true)}
              onMouseLeave={() => setShowNavMenu(false)}
           >
              <div className="absolute inset-0 bg-medical-500/20 blur-xl rounded-full scale-150 animate-pulse-slow"></div>
              
              <div className="scale-75 hover:scale-90 transition-transform duration-500 z-10 relative">
                 <HarveyAvatar level={game.level} size="sm" activeSkin={game.activeSkin} isThinking={showNavMenu || isRefreshing} />
              </div>

              {/* Bot Navigation Overlay Menu */}
              {showNavMenu && (
                <div className="absolute left-full ml-4 top-0 w-64 bg-slate-900/95 border border-white/10 rounded-[2.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.8)] backdrop-blur-3xl p-6 animate-in slide-in-from-left-4 fade-in duration-300 z-[300]">
                   <h5 className="text-[10px] font-black text-medical-500 uppercase tracking-[0.3em] mb-6 border-b border-white/5 pb-2">Neural Shortcuts</h5>
                   <div className="space-y-2">
                      <NavShortcut icon="fa-microphone" label="Voice Link" color="text-fuchsia-400" onClick={() => handleNav(AppView.TOPIC, currentTopic || Topic.PHYSICS)} />
                      <NavShortcut icon="fa-bolt" label="Full Mock" color="text-orange-400" onClick={() => handleNav(AppView.QUIZ, Topic.ALL, QuizMode.REGISTRY_SIM)} />
                      <NavShortcut icon="fa-microchip" label="Neuro Deck" color="text-teal-400" onClick={() => handleNav(AppView.NEURO_DECK)} />
                      <NavShortcut icon="fa-file-signature" label="Operational Docs" color="text-slate-400" onClick={() => handleNav(AppView.DOCUMENTS)} />
                      <NavShortcut icon="fa-rocket" label="Become a Partner" color="text-teal-500" onClick={() => handleNav(AppView.AFFILIATE)} />
                      <NavShortcut icon="fa-home" label="Portal" color="text-white" onClick={() => handleNav(AppView.HOME)} />
                   </div>
                </div>
              )}
           </div>
           
           <div className="flex flex-col items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${cloudActive ? 'bg-teal-500 shadow-[0_0_10px_#14b8a6] animate-pulse' : 'bg-slate-800'}`}></div>
              <span className="text-[7px] font-black text-slate-700 uppercase tracking-tighter">{cloudActive ? 'SYNCED' : 'LOCAL'}</span>
           </div>
        </div>

        {/* Main Nav Cluster */}
        <div className="flex-1 overflow-y-auto no-scrollbar py-6 flex flex-col items-center space-y-4">
           <NavIcon icon="fa-th-large" label="Portal" active={currentView === AppView.HOME} onClick={() => handleNav(AppView.HOME)} />
           
           <div className="w-10 h-[1px] bg-white/5 my-2"></div>

           {/* CORE TOPIC NAV BUTTONS WITH PROGRESS */}
           <div className="flex flex-col items-center space-y-3 px-2">
              {CURRICULUM_ORDER.map((topicId) => {
                const topic = TOPICS[topicId];
                const mastery = userProgress[topicId]?.bestScore || 0;
                const isActive = currentTopic === topicId && (currentView === AppView.TOPIC || currentView === AppView.QUIZ || currentView === AppView.FLASHCARDS);
                
                // SVG Progress Circle calculation
                const radius = 22;
                const circumference = 2 * Math.PI * radius;
                const offset = circumference - (mastery / 100) * circumference;

                return (
                  <button 
                    key={topicId}
                    onClick={() => handleNav(AppView.TOPIC, topicId)}
                    className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300
                      ${isActive ? 'bg-medical-500 text-white shadow-lg' : 'bg-white/5 text-slate-500 hover:text-slate-300 hover:bg-white/10'}`}
                  >
                    {/* Mastery Ring Background */}
                    <div className="absolute inset-[-4px] opacity-40 group-hover:opacity-100 transition-opacity">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="28" cy="28" r={radius}
                          stroke="currentColor"
                          strokeWidth="2"
                          fill="transparent"
                          className="text-white/5"
                        />
                        <circle
                          cx="28" cy="28" r={radius}
                          stroke="currentColor"
                          strokeWidth="2"
                          fill="transparent"
                          strokeDasharray={circumference}
                          strokeDashoffset={offset}
                          strokeLinecap="round"
                          className={`transition-all duration-1000 ${mastery >= 75 ? 'text-teal-400' : 'text-medical-400'}`}
                        />
                      </svg>
                    </div>

                    <i className={`fas ${topic.icon} text-xs relative z-10`}></i>
                    
                    {/* Hover Label with Description */}
                    <div className="absolute left-full ml-4 px-4 py-3 bg-slate-900 border border-white/10 rounded-2xl text-[8px] font-black text-white uppercase tracking-widest opacity-0 group-hover:opacity-100 pointer-events-none transition-all transform translate-x-2 group-hover:translate-x-0 whitespace-normal shadow-2xl z-[400] flex flex-col items-start min-w-[220px]">
                        <div className="flex justify-between w-full items-center mb-1">
                          <span className="text-medical-400 text-[7px] uppercase tracking-[0.2em]">Node Sync</span>
                          <span className={`text-[10px] ${mastery >= 75 ? 'text-teal-400' : 'text-medical-400'}`}>{mastery}%</span>
                        </div>
                        <span className="text-[11px] italic normal-case font-bold leading-tight mb-2 text-white/90">{topicId}</span>
                        <p className="text-[9px] normal-case font-medium text-slate-400 italic mb-3 leading-relaxed border-t border-white/5 pt-2">
                           {topic.description}
                        </p>
                        <div className="w-full h-1 bg-black/40 rounded-full overflow-hidden">
                           <div className={`h-full ${mastery >= 75 ? 'bg-teal-500' : 'bg-medical-500'}`} style={{ width: `${mastery}%` }}></div>
                        </div>
                    </div>
                  </button>
                );
              })}
           </div>

           <div className="w-10 h-[1px] bg-white/5 my-2"></div>

           <NavIcon icon="fa-brain" label="Neuro" active={currentView === AppView.NEURO_DECK} onClick={() => handleNav(AppView.NEURO_DECK)} />
           <NavIcon icon="fa-rocket" label="Partners" active={currentView === AppView.AFFILIATE} onClick={() => handleNav(AppView.AFFILIATE)} />
           <NavIcon icon="fa-vault" label="Archive" active={currentView === AppView.VAULT} onClick={() => handleNav(AppView.VAULT)} />
        </div>

        <div className="py-6 border-t border-white/5 flex flex-col items-center space-y-6">
           <NavIcon icon={isMuted ? "fa-volume-xmark" : "fa-volume-high"} label="Signal" active={false} onClick={toggleMute} />
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-[500] bg-slate-950/95 border-t border-white/10 flex justify-around items-center backdrop-blur-3xl px-2 py-4 pb-safe shadow-[0_-20px_40px_rgba(0,0,0,0.5)]">
        <MobileNavButton icon="fa-home-alt" label="Home" active={currentView === AppView.HOME} onClick={() => handleNav(AppView.HOME)} />
        
        <button 
          onClick={() => setShowCurriculum(true)}
          className={`flex flex-col items-center gap-1.5 transition-all flex-1 py-1 ${showCurriculum ? 'text-medical-400' : 'text-slate-600'}`}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all bg-transparent relative">
            <i className="fas fa-layer-group"></i>
            {Object.values(userProgress).some((p: any) => p.bestScore > 0) && (
              <div className="absolute top-1 right-1 w-2 h-2 bg-medical-500 rounded-full border border-slate-950"></div>
            )}
          </div>
          <span className="text-[8px] font-black uppercase tracking-[0.2em] leading-none">Modules</span>
        </button>
        
        <div className="relative -mt-12 group">
          <div className="absolute inset-0 bg-medical-500/20 blur-xl rounded-full scale-125 animate-pulse"></div>
          <button 
            onClick={() => handleNav(AppView.NEURO_DECK)}
            className={`w-16 h-16 bg-slate-900 border-4 rounded-[2rem] flex items-center justify-center relative z-10 shadow-2xl active:scale-90 transition-all ${currentView === AppView.NEURO_DECK ? 'border-teal-500' : 'border-medical-500'}`}
          >
            <HarveyAvatar level={game.level} size="sm" activeSkin={game.activeSkin} />
          </button>
        </div>

        <button 
          onClick={() => handleNav(AppView.AFFILIATE)}
          className={`flex flex-col items-center gap-1.5 transition-all flex-1 py-1 ${currentView === AppView.AFFILIATE ? 'text-teal-400' : 'text-slate-600'}`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all ${currentView === AppView.AFFILIATE ? 'bg-teal-500/10' : 'bg-transparent'}`}>
            <i className="fas fa-rocket"></i>
          </div>
          <span className="text-[8px] font-black uppercase tracking-[0.2em] leading-none">Partners</span>
        </button>

        <MobileNavButton icon="fa-archive" label="Vault" active={currentView === AppView.VAULT} onClick={() => handleNav(AppView.VAULT)} />
      </nav>

      {/* Mobile Curriculum Overlay Drawer */}
      {showCurriculum && (
        <div className="lg:hidden fixed inset-0 z-[600] animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setShowCurriculum(false)}></div>
          <div className="absolute bottom-0 left-0 right-0 bg-slate-900 border-t border-white/10 rounded-t-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom-full duration-500 max-h-[85vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center mb-8 px-2">
              <div>
                <h4 className="text-sm font-black text-medical-500 uppercase tracking-[0.3em]">Protocol Matrix</h4>
                <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">Select Physics Sector</p>
              </div>
              <button onClick={() => setShowCurriculum(false)} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-slate-500"><i className="fas fa-times"></i></button>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {CURRICULUM_ORDER.map((topicId) => {
                const topic = TOPICS[topicId];
                const isActive = currentTopic === topicId && currentView === AppView.TOPIC;
                const mastery = userProgress[topicId]?.bestScore || 0;

                return (
                  <button 
                    key={topicId}
                    onClick={() => handleNav(AppView.TOPIC, topicId)}
                    className={`flex items-center gap-4 p-5 rounded-2xl transition-all border ${isActive ? 'bg-medical-500 border-medical-400 text-white' : 'bg-white/5 border-transparent text-slate-300'}`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isActive ? 'bg-white/20' : 'bg-slate-800 text-medical-400'}`}>
                      <i className={`fas ${topic.icon} text-lg`}></i>
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-xs font-black uppercase tracking-tight">{topicId}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex-1 h-1.5 bg-black/20 rounded-full overflow-hidden">
                          <div className={`h-full ${isActive ? 'bg-white' : 'bg-medical-500 shadow-[0_0_8px_rgba(14,165,233,0.5)]'}`} style={{ width: `${mastery}%` }}></div>
                        </div>
                        <span className="text-[8px] font-mono font-bold opacity-60">{mastery}%</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-10 pb-10">
              <button 
                onClick={() => handleNav(AppView.QUIZ, Topic.ALL, QuizMode.REGISTRY_SIM)}
                className="w-full py-5 bg-orange-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl flex items-center justify-center gap-3"
              >
                <i className="fas fa-lock"></i> Full Registry Mock Exam
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const NavShortcut: React.FC<{ icon: string; label: string; color: string; onClick: () => void }> = ({ icon, label, color, onClick }) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center space-x-4 p-4 bg-white/5 rounded-2xl hover:bg-medical-500 transition-all group border border-transparent hover:border-white/20"
  >
    <div className={`w-8 h-8 rounded-xl bg-slate-950 flex items-center justify-center ${color} group-hover:text-white transition-colors shadow-lg`}>
      <i className={`fas ${icon} text-xs`}></i>
    </div>
    <span className="text-[10px] font-black uppercase text-slate-300 group-hover:text-white tracking-widest">{label}</span>
  </button>
);

const NavIcon: React.FC<{ icon: string; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`group relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300
      ${active ? 'bg-medical-500 text-white shadow-[0_0_20px_rgba(14,165,233,0.4)]' : 'text-slate-600 hover:text-slate-300 hover:bg-white/5'}`}
  >
    <i className={`fas ${icon} text-lg`}></i>
    <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-900 border border-white/10 rounded-lg text-[8px] font-black text-white uppercase tracking-widest opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap shadow-xl z-[400]">
        {label}
    </div>
  </button>
);

const MobileNavButton: React.FC<{ icon: string; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick} 
    className={`flex flex-col items-center gap-1.5 transition-all flex-1 py-1 ${active ? 'text-medical-400' : 'text-slate-600'}`}
  >
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all ${active ? 'bg-medical-500/10' : 'bg-transparent'}`}>
      <i className={`fas ${icon}`}></i>
    </div>
    <span className="text-[8px] font-black uppercase tracking-[0.2em] leading-none">{label}</span>
  </button>
);

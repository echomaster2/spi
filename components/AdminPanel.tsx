
import React, { useState, useEffect } from 'react';
import { getGameState, saveGameState, getProgress, getVault, clearAllCaches, syncAllDataWithCloud, getMediaOverrides, setMediaOverride } from '../services/persistenceService';
import { checkCloudStatus } from '../services/supabaseClient';
import { audioService } from '../services/audioService';

export const AdminPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [game, setGame] = useState(getGameState());
  const [cloudStatus, setCloudStatus] = useState<'Checking' | 'Online' | 'Offline'>('Checking');
  const [stats, setStats] = useState({ vault: 0, progress: 0 });
  
  // Media Injection State
  const [mediaId, setMediaId] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [overrides, setOverrides] = useState(getMediaOverrides());

  useEffect(() => {
    const init = async () => {
      const active = await checkCloudStatus();
      setCloudStatus(active ? 'Online' : 'Offline');
      setStats({
        vault: getVault().length,
        progress: Object.keys(getProgress()).length
      });
    };
    init();
  }, []);

  const handleUpdateBits = (amount: number) => {
    audioService.playLevelUp();
    const newState = { ...game, bits: game.bits + amount };
    setGame(newState);
    saveGameState(newState);
  };

  const handleReset = async () => {
    if (confirm("CRITICAL: This will erase ALL local neural data. Proceed?")) {
      await clearAllCaches();
      window.location.reload();
    }
  };

  const handleManualSync = async () => {
    audioService.playHarveySync();
    const success = await syncAllDataWithCloud();
    alert(success ? "Cloud Synchronization Complete" : "Sync Failed: Check Connection");
  };

  const handleApplyMedia = () => {
    if (!mediaId.trim()) return;
    setMediaOverride(mediaId.toLowerCase().trim(), mediaUrl);
    setOverrides(getMediaOverrides());
    setMediaId('');
    setMediaUrl('');
    audioService.playSuccess();
  };

  const handleRemoveOverride = (id: string) => {
    setMediaOverride(id, '');
    setOverrides(getMediaOverrides());
    audioService.playError();
  };

  return (
    <div className="fixed inset-0 z-[6000] bg-black/95 backdrop-blur-2xl p-6 md:p-12 flex items-center justify-center animate-in zoom-in-95 duration-300">
      <div className="w-full max-w-5xl bg-slate-900 border-2 border-red-500/30 rounded-[3rem] shadow-[0_0_100px_rgba(239,68,68,0.2)] overflow-hidden flex flex-col h-[85vh]">
        
        {/* Admin Header */}
        <div className="p-8 bg-red-500/10 border-b border-red-500/20 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500 flex items-center justify-center text-white shadow-lg">
              <i className="fas fa-terminal"></i>
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-widest">Root Command Center</h2>
              <p className="text-red-400 text-[9px] font-bold uppercase tracking-[0.4em]">Administrative Access: LEVEL 0</p>
            </div>
          </div>
          <button onClick={onClose} className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar">
          
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard label="Cloud Link" value={cloudStatus} color={cloudStatus === 'Online' ? 'text-teal-400' : 'text-red-500'} />
            <MetricCard label="Vault Records" value={stats.vault} color="text-medical-400" />
            <MetricCard label="Active Modules" value={stats.progress} color="text-fuchsia-400" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Column: Media Injection */}
            <div className="lg:col-span-7 bg-white/5 p-8 rounded-[3rem] border border-white/5">
                <h3 className="text-[10px] font-black text-red-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
                   <i className="fas fa-photo-video"></i> Media Overlay Injector
                </h3>
                
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-2">Target Asset ID</label>
                            <input 
                                value={mediaId}
                                onChange={e => setMediaId(e.target.value)}
                                placeholder="e.g. wavelength"
                                className="w-full bg-black border border-white/10 rounded-xl p-4 text-xs text-white focus:border-red-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-2">Image URL / Base64</label>
                            <input 
                                value={mediaUrl}
                                onChange={e => setMediaUrl(e.target.value)}
                                placeholder="https://..."
                                className="w-full bg-black border border-white/10 rounded-xl p-4 text-xs text-white focus:border-red-500 outline-none"
                            />
                        </div>
                    </div>
                    <button 
                        onClick={handleApplyMedia}
                        className="w-full py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all shadow-lg"
                    >
                        Inject Media Override
                    </button>
                    
                    <div className="mt-8 border-t border-white/5 pt-6">
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-4">Active Overrides</p>
                        <div className="space-y-2">
                            {Object.entries(overrides).map(([id, url]) => (
                                <div key={id} className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 border border-red-500/20">
                                            <i className="fas fa-image text-[10px]"></i>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-white uppercase">{id}</p>
                                            <p className="text-[7px] text-slate-500 truncate max-w-[200px]">{url}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => handleRemoveOverride(id)} className="text-slate-600 hover:text-red-500 transition-colors p-2">
                                        <i className="fas fa-trash-alt text-[10px]"></i>
                                    </button>
                                </div>
                            ))}
                            {Object.keys(overrides).length === 0 && (
                                <p className="text-center py-4 text-[8px] text-slate-700 uppercase italic">No overrides detected</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Column: Economy & System */}
            <div className="lg:col-span-5 space-y-8">
                <div className="bg-white/5 p-8 rounded-[3rem] border border-white/5">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Economy Injection</h3>
                <div className="flex flex-wrap gap-4">
                    <button onClick={() => handleUpdateBits(1000)} className="px-6 py-3 bg-teal-500/20 text-teal-400 rounded-xl font-black text-[10px] uppercase border border-teal-500/30">+1K BITS</button>
                    <button onClick={() => handleUpdateBits(5000)} className="px-6 py-3 bg-teal-500/20 text-teal-400 rounded-xl font-black text-[10px] uppercase border border-teal-500/30">+5K BITS</button>
                    <button onClick={() => handleUpdateBits(-game.bits)} className="px-6 py-3 bg-red-500/20 text-red-400 rounded-xl font-black text-[10px] uppercase border border-red-500/30 text-red-500">RESET BITS</button>
                </div>
                </div>

                <div className="bg-white/5 p-8 rounded-[3rem] border border-white/5">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">System Operations</h3>
                <div className="flex flex-wrap gap-4">
                    <button onClick={handleManualSync} className="flex-1 px-6 py-3 bg-medical-500 text-white rounded-xl font-black text-[10px] uppercase shadow-lg">Force Cloud Sync</button>
                    <button onClick={handleReset} className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-black text-[10px] uppercase shadow-lg">Purge All Data</button>
                </div>
                </div>
            </div>
          </div>

          {/* Database Log */}
          <div className="bg-black/40 p-8 rounded-[2.5rem] border border-white/5 font-mono">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 font-sans">Storage Manifest</h3>
            <div className="space-y-2 text-[10px] text-slate-500">
              <p><span className="text-teal-500">LOCAL_STORAGE:</span> {JSON.stringify(localStorage).length} bytes</p>
              <p><span className="text-teal-500">SESSION_STORAGE:</span> {JSON.stringify(sessionStorage).length} bytes</p>
              <p><span className="text-teal-500">USER_AGENT:</span> {navigator.userAgent}</p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-black/60 border-t border-white/5 text-center">
          <p className="text-[8px] font-black text-slate-700 uppercase tracking-[0.5em]">Warning: Direct database manipulation may cause synchronization drift</p>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string, value: string | number, color: string }> = ({ label, value, color }) => (
  <div className="bg-black/40 p-6 rounded-3xl border border-white/5">
    <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-2">{label}</p>
    <p className={`text-2xl font-black ${color}`}>{value}</p>
  </div>
);


import React, { useState, useRef, useEffect } from 'react';
import { PersonalizedStudyPlan, VisionAnalysis, SolverResult, SolverDiagnosticResponses, Topic, AppView } from '../types';
import { analyzeUltrasoundFrame, generatePersonalizedStudyPlan, generateSolverReport } from '../services/geminiService';
import { getProgress, vaultItem, getGameState } from '../services/persistenceService';
import { audioService } from '../services/audioService';
import { HarveyAvatar } from './HarveyAvatar';
import { AudioNarrator } from './AudioNarrator';

export const NeuroDeck: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'VISION' | 'SCHEDULE' | 'SOLVER'>('VISION');
    const [loading, setLoading] = useState(false);
    const [visionResult, setVisionResult] = useState<VisionAnalysis | null>(null);
    const [plan, setPlan] = useState<PersonalizedStudyPlan | null>(null);
    const [solverResult, setSolverResult] = useState<SolverResult | null>(null);
    const [solverForm, setSolverForm] = useState<SolverDiagnosticResponses>({ primaryIssue: '', imagingMode: 'B-Mode', currentKnobSettings: '' });
    const game = getGameState();

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleVisionAudit = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setLoading(true);
        audioService.playHarveySync();
        
        try {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = async () => {
                const base64 = (reader.result as string).split(',')[1];
                const result = await analyzeUltrasoundFrame(base64, file.type);
                setVisionResult(result);
                setLoading(false);
            };
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleGeneratePlan = async () => {
        setLoading(true);
        audioService.playHarveySync();
        try {
            const freshPlan = await generatePersonalizedStudyPlan(getProgress());
            setPlan(freshPlan);
            vaultItem({ topic: Topic.PHYSICS, title: "Neural Study Protocol", content: freshPlan.overview, type: 'study_plan' });
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSolve = async () => {
        if (!solverForm.primaryIssue.trim()) return;
        setLoading(true);
        audioService.playHarveySync();
        try {
            const result = await generateSolverReport(solverForm);
            setSolverResult(result);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col bg-slate-950 text-white overflow-hidden relative">
            
            {/* Header HUD */}
            <div className="pt-12 px-6 md:px-12 flex flex-col md:flex-row items-center justify-between border-b border-white/5 bg-black/20 shrink-0 gap-6">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400 border border-teal-500/20">
                        <i className="fas fa-microchip"></i>
                    </div>
                    <h2 className="text-xl font-black uppercase tracking-widest italic">Neuro <span className="text-teal-400">Deck</span></h2>
                </div>

                <div className="flex gap-1 p-1 bg-white/5 border border-white/10 rounded-2xl mb-4 md:mb-0">
                    {[
                        { id: 'VISION', label: 'Vision', icon: 'fa-eye' },
                        { id: 'SCHEDULE', label: 'Schedule', icon: 'fa-calendar-alt' },
                        { id: 'SOLVER', label: 'Solver', icon: 'fa-brain' }
                    ].map(tab => (
                        <button 
                            key={tab.id}
                            onClick={() => { audioService.playClick(); setActiveTab(tab.id as any); }}
                            className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-3
                                ${activeTab === tab.id ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            <i className={`fas ${tab.icon}`}></i>
                            <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-12 pb-32">
                <div className="max-w-4xl mx-auto space-y-12">
                    
                    {loading ? (
                        <div className="flex flex-col items-center py-24 animate-pulse">
                            <HarveyAvatar level={game.level} size="md" isThinking={true} />
                            <h3 className="mt-8 text-xl font-black text-teal-400 uppercase tracking-[0.4em]">Processing Logic Nodes</h3>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                            {activeTab === 'VISION' && (
                                <div className="space-y-10">
                                    <div className="bg-slate-900/60 p-10 md:p-16 rounded-[3.5rem] border border-white/5 text-center relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none"><i className="fas fa-camera text-[150px]"></i></div>
                                        <h2 className="text-3xl md:text-5xl font-display font-black tracking-tight mb-4 uppercase italic">Vision Audit</h2>
                                        <p className="text-slate-500 font-serif italic text-lg mb-10 max-w-xl mx-auto">
                                            "Submit a clinical frame or diagram. My vision matrix will audit for artifacts and physics errors."
                                        </p>
                                        <input type="file" ref={fileInputRef} onChange={handleVisionAudit} className="hidden" accept="image/*" />
                                        <button onClick={() => fileInputRef.current?.click()} className="group relative px-12 py-6 bg-teal-500 text-white rounded-3xl font-black uppercase text-xs tracking-widest shadow-2xl hover:scale-105 transition-all">
                                            <span className="relative z-10 flex items-center gap-4">Upload Target Node <i className="fas fa-upload"></i></span>
                                        </button>
                                    </div>

                                    {visionResult && (
                                        <div className="bg-white/5 rounded-[3rem] p-10 md:p-16 border border-teal-500/20 space-y-10">
                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-8">
                                                <div>
                                                    <p className="text-[10px] font-black text-teal-400 uppercase tracking-[0.3em] mb-2">Audit Identified</p>
                                                    <h3 className="text-3xl md:text-5xl font-black text-white uppercase italic">{visionResult.artifact}</h3>
                                                </div>
                                                <div className="bg-black/40 px-8 py-5 rounded-[2rem] border border-white/5 text-center">
                                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Matrix Confidence</p>
                                                    <p className="text-2xl font-mono text-teal-400 font-black">{Math.round(visionResult.confidence * 100)}%</p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="bg-black/60 p-8 rounded-[2.5rem] border border-white/5">
                                                    <h5 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Physics Core</h5>
                                                    <p className="text-slate-200 text-base leading-relaxed font-serif italic">"{visionResult.physicsPrinciple}"</p>
                                                </div>
                                                <div className="bg-teal-500/10 p-8 rounded-[2.5rem] border border-teal-500/20">
                                                    <h5 className="text-[9px] font-black text-teal-400 uppercase tracking-[0.4em] mb-4">Tactical Correction</h5>
                                                    <p className="text-teal-50 text-base leading-relaxed font-bold">{visionResult.knobFix}</p>
                                                </div>
                                            </div>
                                            <div className="p-8 bg-white/5 rounded-[2.5rem]">
                                                <p className="text-slate-400 text-xl font-serif italic leading-relaxed selection:bg-teal-500/30">
                                                    "{visionResult.explanation}"
                                                </p>
                                            </div>
                                            <div className="flex justify-center">
                                                <AudioNarrator text={visionResult.explanation} voiceName={game.preferredVoice || 'Zephyr'} />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'SCHEDULE' && (
                                <div className="space-y-10">
                                     <div className="bg-slate-900/60 p-10 md:p-16 rounded-[3.5rem] border border-white/5 flex flex-col md:flex-row items-center gap-12 text-center md:text-left">
                                        <div className="shrink-0 scale-125"><HarveyAvatar level={game.level} size="sm" /></div>
                                        <div className="flex-1">
                                            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-4 italic">Neural Roadmap</h2>
                                            <p className="text-slate-500 font-serif italic text-lg mb-10 max-w-lg">"Calculated from your current synchronization status across all 11 physics nodes."</p>
                                            <button onClick={handleGeneratePlan} className="px-12 py-6 bg-teal-500 text-white rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-2xl hover:scale-105 transition-all">Generate New Protocol</button>
                                        </div>
                                     </div>

                                     {plan && (
                                        <div className="space-y-12">
                                            <div className="bg-teal-500/5 p-12 rounded-[3.5rem] border border-teal-500/20 relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-12 opacity-[0.03]"><i className="fas fa-satellite-dish text-[100px] text-teal-400"></i></div>
                                                <h4 className="text-[10px] font-black text-teal-400 uppercase tracking-[0.4em] mb-6">Briefing Script</h4>
                                                <p className="text-slate-200 text-2xl font-serif italic leading-relaxed relative z-10">"{plan.briefingScript}"</p>
                                            </div>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {plan.days.map(d => (
                                                    <div key={d.day} className="bg-slate-900/40 p-8 rounded-[2.5rem] border border-white/5 hover:border-teal-500/20 transition-all group">
                                                        <div className="flex justify-between items-center mb-6">
                                                            <span className="w-12 h-12 bg-teal-500/10 rounded-2xl flex items-center justify-center text-teal-500 font-black text-lg shadow-inner">0{d.day}</span>
                                                            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest bg-black/40 px-4 py-1.5 rounded-full">{d.estimatedTime}</span>
                                                        </div>
                                                        <h4 className="text-xl font-black text-white uppercase mb-3 tracking-tight">{d.focusTopic}</h4>
                                                        <p className="text-slate-500 text-xs font-serif italic mb-6 leading-relaxed">"{d.rationale}"</p>
                                                        <ul className="space-y-3">
                                                            {d.tasks.map((t, idx) => (
                                                                <li key={idx} className="flex items-start gap-4 text-[10px] font-bold text-slate-300">
                                                                    <i className="fas fa-check-circle text-teal-500 mt-0.5"></i> {t}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                     )}
                                </div>
                            )}

                            {activeTab === 'SOLVER' && (
                                <div className="space-y-10">
                                     <div className="bg-slate-900/60 p-10 md:p-16 rounded-[3.5rem] border border-white/5">
                                        <div className="flex items-center gap-6 mb-12">
                                            <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center text-red-500 text-2xl shadow-lg">
                                                <i className="fas fa-bug"></i>
                                            </div>
                                            <div>
                                                <h3 className="text-3xl font-black uppercase tracking-tight italic leading-none">Logic Anomaly Solver</h3>
                                                <p className="text-slate-600 text-[9px] font-black uppercase tracking-[0.3em] mt-2">Neural Repair System v4.2</p>
                                            </div>
                                        </div>
                                        <div className="space-y-8">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Describe the Anomaly</label>
                                                <input 
                                                    value={solverForm.primaryIssue}
                                                    onChange={e => setSolverForm({...solverForm, primaryIssue: e.target.value})}
                                                    placeholder="e.g. My B-mode image is uniformly too dark but my output power is max..."
                                                    className="w-full bg-black/60 border border-white/10 rounded-2xl p-6 text-white text-lg placeholder-slate-800 focus:border-red-500/50 transition-all outline-none"
                                                />
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Active Modality</label>
                                                    <select 
                                                        value={solverForm.imagingMode}
                                                        onChange={e => setSolverForm({...solverForm, imagingMode: e.target.value})}
                                                        className="w-full bg-black/60 border border-white/10 rounded-2xl p-6 text-white focus:border-red-500/50 transition-all appearance-none cursor-pointer uppercase font-black text-[10px] tracking-widest"
                                                    >
                                                        <option>B-Mode</option>
                                                        <option>Color Doppler</option>
                                                        <option>Spectral Doppler</option>
                                                        <option>M-Mode</option>
                                                    </select>
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Knob Settings</label>
                                                    <input 
                                                        value={solverForm.currentKnobSettings}
                                                        onChange={e => setSolverForm({...solverForm, currentKnobSettings: e.target.value})}
                                                        placeholder="e.g. High PRF, Gain 50dB"
                                                        className="w-full bg-black/60 border border-white/10 rounded-2xl p-6 text-white focus:border-red-500/50 transition-all outline-none"
                                                    />
                                                </div>
                                            </div>
                                            <button 
                                                onClick={handleSolve} 
                                                disabled={!solverForm.primaryIssue.trim()}
                                                className="w-full py-6 bg-red-600 hover:bg-red-500 text-white rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-2xl active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all"
                                            >
                                                Execute Synthetic Resolution
                                            </button>
                                        </div>
                                     </div>

                                     {solverResult && (
                                        <div className="bg-white/5 p-12 rounded-[3.5rem] border border-white/10 animate-in slide-in-from-bottom-6 duration-700">
                                             <div className="flex items-center gap-4 mb-10 border-b border-white/5 pb-8">
                                                 <i className="fas fa-terminal text-red-400"></i>
                                                 <h4 className="text-[10px] font-black text-red-400 uppercase tracking-widest">Diagnostic Correction Protocol</h4>
                                             </div>
                                             <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
                                                <div className="md:col-span-4 bg-black/40 p-10 rounded-[3rem] border border-white/5 text-center flex flex-col items-center">
                                                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-6">Archetype</p>
                                                    <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center text-4xl text-red-500 mb-6 shadow-lg border border-red-500/20">
                                                        <i className={`fas ${solverResult.l3_archetypes.primary.icon}`}></i>
                                                    </div>
                                                    <h5 className="text-2xl font-black text-white uppercase italic tracking-tight">{solverResult.l3_archetypes.primary.name}</h5>
                                                    <p className="text-slate-500 text-[10px] mt-4 font-serif italic leading-relaxed">"{solverResult.l3_archetypes.primary.desc}"</p>
                                                </div>
                                                <div className="md:col-span-8 space-y-8">
                                                    <div className="bg-teal-500/10 p-10 rounded-[3rem] border border-teal-500/20">
                                                        <h5 className="text-[10px] font-black text-teal-400 uppercase tracking-widest mb-4 flex items-center gap-2"><i className="fas fa-magic"></i> Clinical Fix</h5>
                                                        <p className="text-teal-50 text-xl md:text-2xl font-serif italic leading-relaxed">"{solverResult.l1_l2_summary.text}"</p>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        {solverResult.l1_l2_summary.topProblems.map((p, i) => (
                                                            <div key={i} className="px-6 py-4 bg-white/5 rounded-2xl border border-white/10 text-slate-300 text-[10px] font-bold flex items-center gap-3">
                                                                <i className="fas fa-chevron-right text-red-500"></i> {p}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                             </div>
                                             <div className="p-10 bg-red-500/5 rounded-[3rem] border border-red-500/10 relative overflow-hidden group">
                                                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity"><i className="fas fa-exclamation-triangle text-[120px]"></i></div>
                                                <h5 className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-4 flex items-center gap-3"><i className="fas fa-radiation"></i> Shadow Warning</h5>
                                                <p className="text-slate-400 text-lg font-serif italic leading-relaxed relative z-10">"{solverResult.l3_archetypes.shadow.warning}"</p>
                                             </div>
                                        </div>
                                     )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

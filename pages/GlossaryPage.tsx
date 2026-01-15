
import React, { useState, useMemo } from 'react';
import { AppView, Topic } from '../types';
import { audioService } from '../services/audioService';
import { chatWithTutor } from '../services/geminiService';
import { VisualAid } from '../components/VisualAid';

interface GlossaryTerm {
  term: string;
  definition: string;
  mnemonic?: string;
  topic: Topic;
  visualId?: string;
  visualPreviewDesc?: string;
  initialParams?: Record<string, number>;
}

const GLOSSARY_DATA: GlossaryTerm[] = [
  {
    term: "Axial Resolution",
    definition: "The ability of a system to display two structures that are very close together when the structures are parallel to the sound beam's main axis.",
    mnemonic: "LARRD: Longitudinal, Axial, Range, Radial, Depth.",
    topic: Topic.RESOLUTION,
    visualId: "resolution",
    visualPreviewDesc: "Simulate depth resolution logic using SPL variables."
  },
  {
    term: "Lateral Resolution",
    definition: "The ability to distinctly identify two structures that are very close together when they are side by side or perpendicular to the sound beam's main axis.",
    mnemonic: "LATA: Lateral, Angular, Transverse, Azimuthal.",
    topic: Topic.RESOLUTION,
    visualId: "resolution",
    visualPreviewDesc: "Visualize beam width impact on side-by-side targets."
  },
  {
    term: "Snell's Law",
    definition: "A physics principle that defines the physics of refraction—the bending of a sound wave as it passes from one medium into another.",
    topic: Topic.PHYSICS,
    visualId: "refraction",
    visualPreviewDesc: "Interactive refraction lab: Tuning angles and propagation speeds.",
    initialParams: { incidence: 30, speed1: 1540, speed2: 1450 }
  },
  {
    term: "Nyquist Limit",
    definition: "The highest Doppler frequency or velocity that can be measured without the appearance of aliasing.",
    mnemonic: "Limit = 1/2 PRF.",
    topic: Topic.DOPPLER,
    visualId: "doppler",
    visualPreviewDesc: "Spectral analyzer simulation with PRF calibration."
  },
  {
    term: "Aliasing",
    definition: "An artifact that occurs when the Doppler shift exceeds the Nyquist limit, causing the spectral display or color Doppler to 'wrap around'.",
    topic: Topic.DOPPLER,
    visualId: "doppler",
    visualPreviewDesc: "Visualize the 'wrap-around' logic of velocity limits."
  },
  {
    term: "Mechanical Index (MI)",
    definition: "A calculation used to estimate the potential for bioeffects resulting from cavitation.",
    topic: Topic.SAFETY
  },
  {
    term: "Thermal Index (TI)",
    definition: "A calculation used to estimate the potential for a rise in tissue temperature resulting from ultrasound exposure.",
    topic: Topic.SAFETY
  },
  {
    term: "ALARA",
    definition: "As Low As Reasonably Achievable; a safety principle that states ultrasound exposure should be kept to the minimum necessary for a diagnosis.",
    topic: Topic.SAFETY
  },
  {
    term: "Duty Factor",
    definition: "The percentage or fraction of time that the system transmits a pulse.",
    topic: Topic.PULSED_WAVE,
    visualId: "wave",
    visualPreviewDesc: "Pulse cycle analyzer: Visualize transmit vs listen time."
  },
  {
    term: "Pulse Repetition Frequency (PRF)",
    definition: "The number of pulses that an ultrasound system transmits into the body each second.",
    topic: Topic.PULSED_WAVE,
    visualId: "wave",
    visualPreviewDesc: "Calibrate pulse frequency nodes across depth."
  },
  {
    term: "Piezoelectric Effect",
    definition: "The property of certain materials to create a voltage when they are mechanically deformed or when pressure is applied to them.",
    topic: Topic.TRANSDUCERS,
    visualId: "pzt",
    visualPreviewDesc: "Crystal lattice distortion and voltage conversion map."
  },
  {
    term: "Curie Point",
    definition: "The temperature at which PZT is polarized. Heating the transducer above this point results in depolarization (loss of piezoelectric properties).",
    topic: Topic.TRANSDUCERS,
    visualId: "pzt",
    visualPreviewDesc: "Thermal polarization status and crystal failure logic."
  },
  {
    term: "Matching Layer",
    definition: "The component of the transducer that has an impedance between those of the active element and the skin to increase the efficiency of sound transmission.",
    topic: Topic.TRANSDUCERS,
    visualId: "pzt",
    visualPreviewDesc: "Impedance gradient lab: Optimizing transmission nodes."
  },
  {
    term: "Attenuation",
    definition: "The decrease in intensity, power, and amplitude as sound travels through a medium.",
    topic: Topic.PHYSICS,
    visualId: "wavelength",
    visualPreviewDesc: "The dB loss law: Waveform decay across frequency."
  },
  {
    term: "Rayleigh Scattering",
    definition: "A special form of scattering that occurs when the structure's dimensions are much smaller than the beam's wavelength (e.g., red blood cells).",
    topic: Topic.PHYSICS,
    visualId: "wave",
    visualPreviewDesc: "Small particle interaction map: Red blood cell scattering."
  },
  {
    term: "Bernoulli's Principle",
    definition: "Describes the relationship between pressure and velocity in moving fluid—where velocity increases, pressure decreases.",
    topic: Topic.HEMODYNAMICS
  },
  {
    term: "Poiseuille's Law",
    definition: "Relationship between pressure, viscosity, and flow in a vessel.",
    topic: Topic.HEMODYNAMICS
  },
  {
    term: "Harmonic Frequency",
    definition: "Twice the fundamental (transmitted) frequency; created by non-linear propagation of sound waves in tissue.",
    topic: Topic.HARMONICS,
    visualId: "wave",
    visualPreviewDesc: "Non-linear wave distortion and 2nd harmonic creation."
  }
];

interface GlossaryPageProps {
  onNavigate: (view: AppView, topic?: Topic) => void;
}

export const GlossaryPage: React.FC<GlossaryPageProps> = ({ onNavigate }) => {
  const [search, setSearch] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<Topic | 'ALL'>('ALL');
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);
  const [activeVisual, setActiveVisual] = useState<string | null>(null);
  const [hoveredVisual, setHoveredVisual] = useState<string | null>(null);
  const [harveyInsight, setHarveyInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const filteredTerms = useMemo(() => {
    return GLOSSARY_DATA.filter(t => {
      const matchesSearch = t.term.toLowerCase().includes(search.toLowerCase()) || 
                           t.definition.toLowerCase().includes(search.toLowerCase());
      const matchesTopic = selectedTopic === 'ALL' || t.topic === selectedTopic;
      return matchesSearch && matchesTopic;
    }).sort((a, b) => a.term.localeCompare(b.term));
  }, [search, selectedTopic]);

  const handleDeepSync = async (term: string) => {
    audioService.playClick();
    setLoadingInsight(true);
    setExpandedTerm(term);
    setActiveVisual(null);
    setHarveyInsight(null);
    try {
      const insight = await chatWithTutor(Topic.PHYSICS, `Can you give me a more detailed, expert explanation of the term "${term}" as it relates to the SPI exam? Use a good clinical analogy.`, []);
      setHarveyInsight(insight);
    } catch (e) {
      setHarveyInsight("Connection lost. Try syncing again later, student.");
    } finally {
      setLoadingInsight(false);
    }
  };

  const toggleVisual = (term: string) => {
    audioService.playClick();
    if (activeVisual === term) {
        setActiveVisual(null);
    } else {
        setActiveVisual(term);
        setExpandedTerm(null);
        setHoveredVisual(null);
    }
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-950 p-6 md:p-16 custom-scrollbar selection:bg-medical-500/30">
      <div className="max-w-6xl mx-auto flex flex-col space-y-12 pb-32">
        
        <div className="space-y-4">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-medical-500/10 border border-medical-500/20 rounded-full">
              <span className="w-2 h-2 bg-medical-500 rounded-full animate-pulse"></span>
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-medical-400">Lexicon Database v1.4</span>
            </div>
            <h1 className="text-4xl md:text-7xl font-display font-black text-white tracking-tighter uppercase italic">
              Physics <span className="text-medical-500 not-italic">Glossary</span>
            </h1>
            <p className="text-slate-400 font-serif italic text-lg md:text-2xl">"Quick reference node for the essential SPI terminology."</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-slate-600"></i>
            <input 
              type="text" 
              placeholder="Search for terms or keywords..." 
              className="w-full pl-16 pr-8 py-5 bg-slate-900 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-medical-500 transition-all shadow-inner font-bold"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex overflow-x-auto w-full md:w-auto space-x-2 pb-2 md:pb-0 no-scrollbar">
            <button 
              onClick={() => { audioService.playClick(); setSelectedTopic('ALL'); }}
              className={`px-6 py-4 rounded-xl font-black uppercase text-[9px] tracking-widest transition-all whitespace-nowrap border ${selectedTopic === 'ALL' ? 'bg-white text-slate-950 border-white shadow-xl' : 'bg-slate-900 text-slate-500 border-white/5 hover:border-white/20'}`}
            >
              All Sectors
            </button>
            {[Topic.PHYSICS, Topic.TRANSDUCERS, Topic.RESOLUTION, Topic.DOPPLER, Topic.SAFETY, Topic.HEMODYNAMICS].map(topic => (
              <button 
                key={topic}
                onClick={() => { audioService.playClick(); setSelectedTopic(topic); }}
                className={`px-6 py-4 rounded-xl font-black uppercase text-[9px] tracking-widest transition-all whitespace-nowrap border ${selectedTopic === topic ? 'bg-medical-500 text-white border-medical-400 shadow-xl' : 'bg-slate-900 text-slate-500 border-white/5 hover:border-white/20'}`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {filteredTerms.length > 0 ? (
            filteredTerms.map((item) => (
              <div key={item.term} className="bg-slate-900/60 rounded-[3rem] border border-white/5 overflow-hidden transition-all hover:border-medical-500/30 group">
                <div className="p-8 md:p-12">
                  <div className="flex flex-wrap items-start justify-between gap-6 mb-8">
                    <div>
                      <span className="text-[9px] font-black uppercase text-medical-500 tracking-[0.4em] mb-3 block">Neural Segment: {item.topic}</span>
                      <h3 className="text-3xl md:text-4xl font-black text-white tracking-tight uppercase italic">{item.term}</h3>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {item.visualId && (
                          <div className="relative group/btn">
                              <button 
                                  onMouseEnter={() => { audioService.playTick(); setHoveredVisual(item.term); }}
                                  onMouseLeave={() => setHoveredVisual(null)}
                                  onClick={() => toggleVisual(item.term)}
                                  className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border flex items-center gap-3 ${activeVisual === item.term ? 'bg-medical-500 text-white border-medical-400 shadow-lg' : 'bg-white/5 text-medical-400 border-medical-500/20 hover:bg-medical-500/10'}`}
                              >
                                  <i className={`fas ${activeVisual === item.term ? 'fa-eye-slash' : 'fa-wave-square'} ${activeVisual !== item.term ? 'animate-pulse' : ''}`}></i> 
                                  {activeVisual === item.term ? 'Bypass Visual' : 'Simulate Logic'}
                              </button>

                              {/* Hover Preview Tooltip */}
                              {hoveredVisual === item.term && activeVisual !== item.term && (
                                <div className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 w-64 p-5 bg-slate-900 border-2 border-medical-500/30 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-2xl z-[100] animate-in zoom-in-95 duration-200 pointer-events-none">
                                   <div className="flex items-center gap-3 mb-4">
                                      <div className="w-8 h-8 rounded-xl bg-medical-500/10 flex items-center justify-center text-medical-400 border border-medical-500/20">
                                         <i className="fas fa-satellite"></i>
                                      </div>
                                      <span className="text-[8px] font-black text-white uppercase tracking-widest">Visual Preview</span>
                                   </div>
                                   <div className="aspect-video bg-black/40 rounded-2xl border border-white/5 mb-3 flex flex-col items-center justify-center overflow-hidden">
                                       <div className="w-full h-0.5 bg-medical-500/20 animate-scan"></div>
                                       <i className="fas fa-wave-square text-medical-500/20 text-3xl animate-pulse"></i>
                                   </div>
                                   <p className="text-[10px] text-slate-400 leading-relaxed font-serif italic text-center">
                                      "{item.visualPreviewDesc || 'No technical preview available.'}"
                                   </p>
                                   <div className="absolute top-full left-1/2 -translate-x-1/2 border-[10px] border-transparent border-t-slate-900"></div>
                                </div>
                              )}
                          </div>
                      )}
                      <button 
                        onClick={() => handleDeepSync(item.term)}
                        className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border ${expandedTerm === item.term ? 'bg-white text-slate-900 border-white shadow-lg' : 'bg-white/5 text-slate-500 border-white/5 hover:border-white/10 hover:text-white'}`}
                      >
                        <i className="fas fa-robot mr-2"></i> Harvey Calibration
                      </button>
                      <button 
                        onClick={() => onNavigate(AppView.TOPIC, item.topic)}
                        className="px-5 py-2.5 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-teal-500 hover:text-white transition-all shadow-inner"
                      >
                        <i className="fas fa-link mr-2"></i> Sync Module
                      </button>
                    </div>
                  </div>

                  <p className="text-slate-300 text-xl md:text-2xl font-serif italic mb-8 leading-relaxed selection:bg-medical-500/30">
                    "{item.definition}"
                  </p>

                  {item.mnemonic && (
                    <div className="bg-amber-500/5 p-8 rounded-[2.5rem] border border-amber-500/20 flex items-start space-x-6 mb-8 animate-in slide-in-from-left-4 duration-300 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity"><i className="fas fa-lightbulb text-[80px] text-amber-500"></i></div>
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                         <i className="fas fa-brain"></i>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2">Memory Protocol</p>
                        <p className="text-amber-100/90 text-lg font-bold">"{item.mnemonic}"</p>
                      </div>
                    </div>
                  )}

                  {/* Interactive Visual Section */}
                  {activeVisual === item.term && item.visualId && (
                    <div className="mt-8 pt-10 border-t border-white/5 animate-in zoom-in-95 duration-500">
                       <div className="bg-black/40 rounded-[3rem] p-6 md:p-10 border border-medical-500/20 shadow-inner">
                          <div className="flex items-center justify-between mb-8">
                              <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-2xl bg-medical-500/10 flex items-center justify-center text-medical-500 border border-medical-500/20 shadow-lg">
                                      <i className="fas fa-vial"></i>
                                  </div>
                                  <div>
                                     <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Neural Workbench: {item.term}</h5>
                                     <p className="text-[7px] font-bold text-medical-500 uppercase">Interactive Calibration Active</p>
                                  </div>
                              </div>
                              <div className="flex gap-1.5">
                                  <div className="w-1.5 h-1.5 bg-medical-500 rounded-full animate-ping"></div>
                                  <div className="w-1.5 h-1.5 bg-medical-500/20 rounded-full"></div>
                              </div>
                          </div>
                          <VisualAid id={item.visualId} caption={`High-fidelity interactive visual for ${item.term}. Logic validated for 2026 registry standards.`} initialParams={item.initialParams} />
                       </div>
                    </div>
                  )}

                  {/* AI Deep Sync Section */}
                  {expandedTerm === item.term && (
                    <div className="mt-8 pt-10 border-t border-white/5 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="flex items-center space-x-4 mb-6">
                          <div className="w-10 h-10 rounded-2xl bg-slate-950 flex items-center justify-center text-medical-400 border border-white/5">
                              <i className="fas fa-robot"></i>
                          </div>
                          <div>
                            <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Harvey's Extended Calibration</h5>
                            <p className="text-[7px] font-bold text-teal-400 uppercase tracking-widest">Logic Stream Secured</p>
                          </div>
                      </div>
                      
                      {loadingInsight ? (
                        <div className="flex items-center space-x-4 py-8 bg-black/20 rounded-[2rem] px-8">
                          <div className="w-3 h-3 bg-medical-500 rounded-full animate-ping"></div>
                          <span className="text-[10px] font-black text-medical-500/50 uppercase tracking-[0.4em]">Querying Knowledge Matrix...</span>
                        </div>
                      ) : (
                        <div className="prose prose-invert prose-medical max-w-none text-slate-300 bg-black/40 p-10 rounded-[3rem] border border-white/5 leading-relaxed font-sans text-lg italic shadow-inner">
                          {harveyInsight}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-32 bg-slate-900/20 rounded-[4rem] border-2 border-dashed border-white/5">
              <i className="fas fa-search text-slate-800 text-6xl mb-8"></i>
              <h3 className="text-2xl font-black text-slate-600 uppercase tracking-widest">Logic Pattern Not Found</h3>
              <p className="text-slate-700 font-medium mt-2">Adjust search identity or select a different sector.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

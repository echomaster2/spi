
import React, { useState, useEffect } from 'react';
import { AppView, Flashcard, Topic, QuizMode } from '../types';
import { generateFlashcards } from '../services/geminiService';
import { audioService } from '../services/audioService';
import { getGameState, addXP } from '../services/persistenceService';

interface FlashcardsPageProps {
  topic: Topic;
  onNavigate: (view: AppView, topic?: Topic, mode?: QuizMode) => void;
}

interface MasteryData {
  flipCount: number;
  mastered: boolean;
}

export const FlashcardsPage: React.FC<FlashcardsPageProps> = ({ topic, onNavigate }) => {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Mastery state: maps card index to flip count and mastery status
  const [masteryMap, setMasteryMap] = useState<Record<number, MasteryData>>({});
  
  const game = getGameState();

  useEffect(() => {
    const loadCards = async () => {
      setLoading(true);
      try {
        const data = await generateFlashcards(topic);
        setCards(data);
        // Initialize mastery map
        const initialMap: Record<number, MasteryData> = {};
        data.forEach((_, i) => {
          initialMap[i] = { flipCount: 0, mastered: false };
        });
        setMasteryMap(initialMap);
      } catch (e) {
        console.error("Failed to load cards", e);
      } finally {
        setLoading(false);
      }
    };
    loadCards();
  }, [topic]);

  const handleFlip = () => {
    audioService.playClick();
    const currentMastery = masteryMap[currentIndex];
    
    // Only increment flip count when looking at the back for the first time in a viewing session
    if (!isFlipped) {
      setMasteryMap(prev => ({
        ...prev,
        [currentIndex]: { ...currentMastery, flipCount: currentMastery.flipCount + 1 }
      }));
    }
    
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    audioService.playClick();
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 200);
  };

  const handlePrev = () => {
    audioService.playClick();
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 200);
  };

  const toggleMastery = (e: React.MouseEvent) => {
    e.stopPropagation();
    const current = masteryMap[currentIndex];
    const isNowMastered = !current.mastered;

    if (isNowMastered) {
      audioService.playLogicSuccess();
      addXP(25, 2);
    } else {
      audioService.playIncorrect();
    }

    setMasteryMap(prev => ({
      ...prev,
      [currentIndex]: { ...current, mastered: isNowMastered }
    }));
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-950">
        <div className="relative mb-12">
          <div className="w-24 h-24 border-4 border-slate-900 border-t-medical-500 rounded-full animate-spin"></div>
          <i className="fas fa-layer-group absolute inset-0 flex items-center justify-center text-2xl text-medical-500/50"></i>
        </div>
        <h2 className="text-xl font-black text-white uppercase tracking-[0.3em] mb-2">Neural Strengthening</h2>
        <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest">Generating high-yield cards for {topic}...</p>
      </div>
    );
  }

  const currentCard = cards[currentIndex];
  const cardMastery = masteryMap[currentIndex] || { flipCount: 0, mastered: false };
  // Fixed: explicitly typed the array values to MasteryData to resolve 'unknown' property access error
  const masteredCount = (Object.values(masteryMap) as MasteryData[]).filter(m => m.mastered).length;
  const progress = (masteredCount / cards.length) * 100;

  // Calculate "Stability" based on flips vs mastery
  const stability = cardMastery.mastered ? Math.min(100, 70 + cardMastery.flipCount * 5) : Math.min(60, cardMastery.flipCount * 10);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 relative bg-slate-950 overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-medical-500/10 blur-[120px] rounded-full animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 blur-[120px] rounded-full animate-pulse-slow delay-1000"></div>
      </div>

      {/* Header HUD */}
      <div className="absolute top-8 left-0 w-full px-8 flex flex-col md:flex-row justify-between items-center gap-6 z-10">
        <button onClick={() => { audioService.playClick(); onNavigate(AppView.TOPIC, topic); }} className="px-6 py-2.5 bg-white/5 text-slate-400 hover:text-white border border-white/10 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all">
          <i className="fas fa-arrow-left mr-3"></i> Exit Loop
        </button>
        
        <div className="text-center">
          <p className="text-[10px] font-black text-medical-500 uppercase tracking-[0.3em] mb-1">Knowledge Strengthening</p>
          <h2 className="font-display font-black text-2xl text-white tracking-tight">{topic}</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-white/5 border border-white/10 px-6 py-2.5 rounded-xl flex items-center space-x-3">
            <i className="fas fa-brain text-teal-400 text-xs"></i>
            <span className="text-white font-black text-[10px] tracking-widest">{masteredCount} / {cards.length} SYNCED</span>
          </div>
        </div>
      </div>

      {/* Main Card Container */}
      <div className="w-full max-w-2xl h-[480px] relative z-10 perspective-1000 group">
        
        {/* Per-Card Mastery Indicator HUD */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-full max-w-md flex justify-between items-center px-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
           <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full ${cardMastery.mastered ? 'bg-teal-500 shadow-[0_0_8px_#14b8a6]' : 'bg-slate-700'}`}></div>
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Logic Stability: {stability}%</span>
           </div>
           <div className="flex items-center gap-2">
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Flipped {cardMastery.flipCount}x</span>
              <div className={`w-1.5 h-1.5 rounded-full ${cardMastery.flipCount > 0 ? 'bg-medical-500' : 'bg-slate-700'}`}></div>
           </div>
        </div>

        <div 
          onClick={handleFlip}
          className={`relative w-full h-full transition-all duration-700 transform-style-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}
        >
          {/* Card Front */}
          <div className={`absolute inset-0 bg-slate-900 border-2 rounded-[3.5rem] shadow-2xl flex flex-col items-center justify-center p-12 backface-hidden transition-all duration-500 ${cardMastery.mastered ? 'border-teal-500/50 bg-teal-500/5 shadow-[0_0_40px_rgba(20,184,166,0.1)]' : 'border-slate-800'}`}>
            <div className="absolute top-10 left-10 flex items-center space-x-3">
              <div className={`w-2 h-2 rounded-full animate-pulse ${cardMastery.mastered ? 'bg-teal-400' : 'bg-medical-500'}`}></div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Protocol Query</span>
            </div>
            
            {cardMastery.mastered && (
              <div className="absolute top-10 right-10 flex items-center gap-2 text-teal-500 animate-in fade-in zoom-in duration-500">
                 <i className="fas fa-check-circle text-xs"></i>
                 <span className="text-[8px] font-black uppercase tracking-widest">Mastery Achieved</span>
              </div>
            )}
            
            <h3 className="text-3xl md:text-4xl font-black text-white text-center leading-tight tracking-tight italic">
              {currentCard?.front}
            </h3>
            
            <div className="absolute bottom-12 w-full flex flex-col items-center px-12 gap-4">
              <div className="w-full h-1 bg-black/40 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-1000 ${cardMastery.mastered ? 'bg-teal-500' : 'bg-medical-500/40'}`} style={{ width: `${stability}%` }}></div>
              </div>
              <div className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] flex items-center">
                <i className="fas fa-hand-pointer mr-3 animate-bounce"></i> Tap to reveal logic
              </div>
            </div>
          </div>

          {/* Card Back */}
          <div className={`absolute inset-0 bg-slate-900 border-2 rounded-[3.5rem] shadow-2xl flex flex-col items-center justify-center p-12 rotate-y-180 backface-hidden transition-all duration-500 ${cardMastery.mastered ? 'border-teal-500/50 bg-teal-500/5' : 'border-medical-500/30'}`}>
            <div className="absolute top-10 left-10 flex items-center space-x-3">
              <div className="w-2 h-2 bg-teal-400 rounded-full shadow-[0_0_10px_#14b8a6]"></div>
              <span className="text-[10px] font-black text-teal-400 uppercase tracking-widest">Neural Answer</span>
            </div>
            
            <div className="flex-1 flex items-center justify-center w-full">
              <p className="text-xl md:text-2xl font-serif italic text-slate-200 text-center leading-relaxed">
                "{currentCard?.back}"
              </p>
            </div>
            
            <button 
              onClick={toggleMastery}
              className={`mt-8 px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all
                ${cardMastery.mastered 
                  ? 'bg-teal-500 text-white shadow-xl shadow-teal-500/20' 
                  : 'bg-white/5 text-slate-400 border border-white/10 hover:border-teal-500 hover:text-teal-400'}`}
            >
              {cardMastery.mastered ? <><i className="fas fa-check-circle mr-2"></i> Synced to Core</> : 'Sync to Core'}
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar HUD */}
      <div className="w-full max-w-2xl mt-12 px-1 relative z-10">
        <div className="flex justify-between items-center mb-3">
           <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Overall Sync Efficiency</span>
           <span className="text-[9px] font-black text-teal-500 uppercase tracking-widest">{Math.round(progress)}% Complete</span>
        </div>
        <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
           <div className="h-full bg-gradient-to-r from-medical-500 to-teal-400 transition-all duration-1000 shadow-[0_0_10px_rgba(20,184,166,0.5)]" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="mt-12 flex items-center space-x-10 z-10">
        <button onClick={handlePrev} className="w-16 h-16 rounded-3xl bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-white flex items-center justify-center text-xl transition-all active:scale-90 shadow-xl">
          <i className="fas fa-chevron-left"></i>
        </button>
        
        <div className="bg-slate-900 px-10 py-4 rounded-3xl border border-white/5 shadow-inner">
          <span className="text-white font-mono font-black text-sm tracking-[0.4em]">
            {String(currentIndex + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}
          </span>
        </div>

        <button onClick={handleNext} className="w-16 h-16 rounded-3xl bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-white flex items-center justify-center text-xl transition-all active:scale-90 shadow-xl">
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};

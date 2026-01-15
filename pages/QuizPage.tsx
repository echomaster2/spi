
import React, { useEffect, useState, useRef } from 'react';
import { AppView, QuizQuestion, Topic, QuizMode, MissedQuestion, GamificationState } from '../types';
import { generateQuizQuestions, generateCommonMistakesMock, generateHarveyHint, generateWeightedMock } from '../services/geminiService';
import { saveQuizResult, saveActiveQuiz, getActiveQuiz, clearActiveQuiz, getGameState, deductBits, addXP } from '../services/persistenceService';
import { audioService } from '../services/audioService';
import { HarveyAvatar } from '../components/HarveyAvatar';

interface QuizPageProps {
  topic: Topic;
  mode?: QuizMode;
  onNavigate: (view: AppView, topic?: Topic, mode?: QuizMode) => void;
}

type QuizPhase = 'BRIEFING' | 'LOADING' | 'ACTIVE' | 'REVIEW';

export const QuizPage: React.FC<QuizPageProps> = ({ topic, mode = QuizMode.STANDARD, onNavigate }) => {
  const [phase, setPhase] = useState<QuizPhase>('BRIEFING');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [game, setGame] = useState<GamificationState>(getGameState());
  const [syncStatus, setSyncStatus] = useState<string[]>([]);
  const [hints, setHints] = useState<Record<number, string>>({});
  const [hintLoading, setHintLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120 * 60);
  const [streak, setStreak] = useState(0);
  const [showFeedback, setShowFeedback] = useState<'CORRECT' | 'INCORRECT' | null>(null);
  const [confetti, setConfetti] = useState(false);

  const timerRef = useRef<number | null>(null);
  const isRegistryMode = mode === QuizMode.REGISTRY_SIM;

  const startMission = async () => {
    setPhase('LOADING');
    audioService.playHarveySync();
    try {
      let data: QuizQuestion[];
      if (mode === QuizMode.MISTAKE_ANALYSIS) {
         setSyncStatus(['Scanning Missed Patterns', 'Synthesizing Traps']);
         data = await generateCommonMistakesMock();
      } else if (isRegistryMode) {
         setSyncStatus(['Establishing Registry Link', 'Blueprinting Weighted Domains']);
         data = await generateWeightedMock();
      } else {
         setSyncStatus(['Connecting Node Path', 'Verifying Logic Gates']);
         data = await generateQuizQuestions(topic, 10);
      }
      
      const cleaned = data.map(q => ({
          ...q,
          question: q.question.replace(/[*#`]/g, ''),
          explanation: q.explanation.replace(/[*#`]/g, ''),
          options: q.options.map(o => o.replace(/[*#`]/g, ''))
      }));

      setQuestions(cleaned);
      setUserAnswers(new Array(cleaned.length).fill(-1));
      setCurrentQIndex(0);
      setPhase('ACTIVE');
    } catch (err) { 
      console.error(err); 
      setPhase('BRIEFING');
    }
  };

  useEffect(() => {
    if (phase === 'ACTIVE') audioService.toggleFocusAmbience?.('GAMMA');
    if (isRegistryMode && phase === 'ACTIVE') {
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => { if (prev <= 0) { finishQuiz(); return 0; } return prev - 1; });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase, isRegistryMode]);

  const handleOptionSelect = (idx: number) => {
    if (showFeedback) return;
    
    const isCorrect = idx === questions[currentQIndex].correctAnswerIndex;
    const next = [...userAnswers];
    next[currentQIndex] = idx;
    setUserAnswers(next);

    if (isCorrect) {
      audioService.playCorrect();
      setStreak(prev => prev + 1);
      setShowFeedback('CORRECT');
      addXP(50, 2);
    } else {
      audioService.playIncorrect();
      setStreak(0);
      setShowFeedback('INCORRECT');
    }

    setTimeout(() => {
      setShowFeedback(null);
      if (currentQIndex < questions.length - 1) {
        setCurrentQIndex(prev => prev + 1);
      } else {
        finishQuiz();
      }
    }, 1200);

    saveActiveQuiz({ topic, mode, questions, userAnswers: next, currentQIndex });
  };

  const useHint = async () => {
    if (hints[currentQIndex] || hintLoading) return;
    const success = deductBits(100);
    if (success) {
      setGame(getGameState());
      audioService.playHarveySync();
      setHintLoading(true);
      try {
        const hint = await generateHarveyHint(questions[currentQIndex].question);
        setHints({ ...hints, [currentQIndex]: hint.replace(/[*#`]/g, '') });
      } finally { setHintLoading(false); }
    }
  };

  const finishQuiz = () => {
    const score = userAnswers.reduce((acc, ans, idx) => ans === questions[idx].correctAnswerIndex ? acc + 1 : acc, 0);
    const percentage = Math.round((score / questions.length) * 100);
    
    if (percentage === 100) {
      setConfetti(true);
      audioService.playLevelUp();
    } else {
      audioService.playSuccess();
    }

    saveQuizResult({ 
      topic, score, total: questions.length, date: new Date().toISOString(), 
      missedQuestions: questions.map((q, i) => userAnswers[i] !== q.correctAnswerIndex ? { question: q.question, userAnswer: q.options[userAnswers[i]], correctAnswer: q.options[q.correctAnswerIndex], topic, timestamp: new Date().toISOString() } : null).filter(Boolean) as MissedQuestion[]
    });
    setPhase('REVIEW');
    clearActiveQuiz();
  };

  if (phase === 'BRIEFING') return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-6 text-center relative overflow-y-auto py-24 pb-44">
      <div className="absolute inset-0 bg-medical-500/5 blur-[120px] rounded-full animate-pulse-slow"></div>
      <div className="max-w-2xl w-full space-y-12 relative z-10">
          <div className="flex justify-center scale-110 mb-6">
              <HarveyAvatar level={game.level} size="md" activeSkin={game.activeSkin} />
          </div>
          <div className="space-y-4">
              <h2 className="text-[10px] font-black text-medical-500 uppercase tracking-[0.5em]">Neural Briefing Active</h2>
              <h1 className="text-4xl md:text-7xl font-display font-black text-white leading-none uppercase tracking-tighter italic">
                Sector: {topic}
              </h1>
          </div>
          <p className="text-slate-400 text-lg md:text-2xl font-serif italic leading-relaxed">
            "Entering the validation phase. I've compiled high-yield targets to ensure your resonance is absolute. Prepare for synchronization."
          </p>
          <div className="flex flex-col gap-4 justify-center pt-8">
              <button 
                onClick={startMission}
                className="group relative px-12 py-6 bg-medical-500 text-white rounded-3xl font-black uppercase text-[10px] md:text-xs tracking-[0.3em] shadow-2xl overflow-hidden active:scale-95 transition-all"
              >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>
                  <span className="relative z-10">Initiate Sync Mission</span>
              </button>
              <button 
                onClick={() => onNavigate(AppView.HOME)}
                className="px-12 py-6 bg-slate-900 text-slate-500 rounded-3xl font-black uppercase text-[10px] tracking-[0.3em] border border-white/5 active:scale-95 transition-all"
              >
                  Abort Protocol
              </button>
          </div>
      </div>
    </div>
  );

  if (phase === 'LOADING') return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-950 p-10">
      <div className="relative mb-12">
          <div className="w-20 h-20 border-2 border-slate-900 border-t-medical-500 rounded-full animate-spin"></div>
          <i className="fas fa-satellite absolute inset-0 flex items-center justify-center text-xl text-medical-500 animate-pulse"></i>
      </div>
      <div className="text-center space-y-4">
        <h2 className="text-sm font-black text-white uppercase tracking-[0.5em]">Establishing Protocol</h2>
        <div className="space-y-1">
            {syncStatus.map((s, i) => (
                <p key={i} className="text-[8px] font-mono text-slate-600 uppercase tracking-widest animate-pulse">{s}</p>
            ))}
        </div>
      </div>
    </div>
  );

  if (phase === 'REVIEW') {
      const score = userAnswers.reduce((acc, ans, idx) => ans === questions[idx].correctAnswerIndex ? acc + 1 : acc, 0);
      const percent = Math.round((score / questions.length) * 100);
      return (
        <div className="flex-1 flex flex-col bg-slate-950 overflow-y-auto custom-scrollbar p-6 md:p-20 pb-56">
            {confetti && <NeuralConfetti />}
            <div className="max-w-5xl mx-auto w-full space-y-16">
                <div className="text-center space-y-8 pt-10">
                    <div className="flex justify-center">
                        <div className="relative">
                          <div className={`absolute -inset-10 blur-3xl opacity-30 rounded-full animate-pulse ${percent >= 70 ? 'bg-teal-500' : 'bg-red-500'}`}></div>
                          <HarveyAvatar level={game.level} size="md" isSmiling={percent > 70} activeSkin={game.activeSkin} />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-[10px] font-black text-medical-500 uppercase tracking-[0.4em] mb-4">Diagnostic Debriefing Complete</h2>
                        <div className="relative inline-block">
                          <h1 className={`text-7xl md:text-[10rem] font-display font-black tracking-tighter leading-none ${percent >= 70 ? 'text-teal-400' : 'text-red-400'}`}>
                            {percent}%
                          </h1>
                          {percent === 100 && <span className="absolute -top-10 -right-20 bg-amber-400 text-black text-[10px] font-black px-4 py-2 rounded-full rotate-12 shadow-2xl animate-bounce">PERFECT SYNC</span>}
                        </div>
                    </div>
                    <div className="flex flex-col md:flex-row gap-4 justify-center">
                        <button onClick={() => onNavigate(AppView.HOME)} className="px-12 py-5 bg-medical-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:scale-105 transition-all">Archive Sync & Portal Home</button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-8">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] text-center mb-4">Logic Breakdown</h3>
                    {questions.map((q, i) => {
                        const isCorrect = userAnswers[i] === q.correctAnswerIndex;
                        return (
                          <div key={i} className={`group relative p-8 md:p-14 rounded-[3rem] border-2 transition-all duration-700 ${isCorrect ? 'bg-teal-500/5 border-teal-500/20 hover:bg-teal-500/10' : 'bg-red-500/5 border-red-500/20 hover:bg-red-500/10'}`}>
                               <div className="absolute top-8 right-8">
                                  {isCorrect ? (
                                    <div className="flex items-center gap-2 text-teal-400">
                                      <span className="text-[8px] font-black uppercase tracking-widest">Logic Solidified</span>
                                      <i className="fas fa-check-circle"></i>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2 text-red-400">
                                      <span className="text-[8px] font-black uppercase tracking-widest">Sync Error</span>
                                      <i className="fas fa-times-circle"></i>
                                    </div>
                                  )}
                               </div>
                               <div className="flex flex-col md:flex-row gap-8 items-start">
                                  <span className={`w-12 h-12 md:w-20 md:h-20 shrink-0 rounded-2xl md:rounded-[2rem] flex items-center justify-center font-black text-xl md:text-3xl text-white shadow-2xl ${isCorrect ? 'bg-teal-500 shadow-teal-500/20' : 'bg-red-500 shadow-red-500/20'}`}>
                                      {i+1}
                                  </span>
                                  <div className="flex-1 space-y-6">
                                      <h4 className="text-xl md:text-3xl font-bold text-white leading-tight pr-20">{q.question}</h4>
                                      
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className={`p-6 rounded-2xl border ${isCorrect ? 'bg-black/40 border-teal-500/10' : 'bg-red-500/10 border-red-500/20'}`}>
                                          <p className="text-[8px] font-black text-slate-500 uppercase mb-2">Student Choice</p>
                                          <p className={`text-sm font-bold ${isCorrect ? 'text-teal-400' : 'text-red-400'}`}>{q.options[userAnswers[i]] || 'No Selection'}</p>
                                        </div>
                                        {!isCorrect && (
                                          <div className="p-6 rounded-2xl bg-teal-500/10 border border-teal-500/20">
                                            <p className="text-[8px] font-black text-teal-500 uppercase mb-2">Physics Corrective</p>
                                            <p className="text-sm font-bold text-white">{q.options[q.correctAnswerIndex]}</p>
                                          </div>
                                        )}
                                      </div>

                                      <div className="bg-white/5 p-8 rounded-3xl border border-white/5">
                                          <p className="text-[9px] font-black text-medical-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <i className="fas fa-brain"></i> Harvey's Diagnostic
                                          </p>
                                          <p className="text-slate-300 text-sm md:text-lg font-serif italic leading-relaxed">
                                            "{q.explanation}"
                                          </p>
                                      </div>
                                  </div>
                               </div>
                          </div>
                        );
                    })}
                </div>
            </div>
        </div>
      );
  }

  const activeQ = questions[currentQIndex];

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-white overflow-hidden relative h-full">
        
        {/* HUD Progress Event Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 flex gap-1 z-50 p-1.5 bg-black/40">
            {questions.map((_, i) => (
                <div key={i} className={`flex-1 h-full rounded-full transition-all duration-700 relative overflow-hidden ${i === currentQIndex ? 'bg-medical-500 shadow-[0_0_20px_#0ea5e9]' : userAnswers[i] !== -1 ? (userAnswers[i] === questions[i].correctAnswerIndex ? 'bg-teal-500 shadow-[0_0_10px_#14b8a6]' : 'bg-red-500') : 'bg-white/5'}`}>
                   {i === currentQIndex && <div className="absolute inset-0 bg-white/40 animate-pulse"></div>}
                </div>
            ))}
        </div>

        {/* Feedback Overlay */}
        {showFeedback && (
          <div className={`fixed inset-0 z-[1000] flex items-center justify-center pointer-events-none transition-all duration-300 ${showFeedback === 'CORRECT' ? 'bg-teal-500/10' : 'bg-red-500/10'}`}>
              <div className={`px-10 py-6 rounded-[2rem] border-2 flex items-center gap-6 animate-in zoom-in-95 duration-200
                ${showFeedback === 'CORRECT' ? 'bg-slate-900 border-teal-500 text-teal-400 shadow-[0_0_100px_rgba(20,184,166,0.4)]' : 'bg-slate-900 border-red-500 text-red-400 shadow-[0_0_100px_rgba(239,68,68,0.4)]'}`}>
                  <i className={`fas ${showFeedback === 'CORRECT' ? 'fa-check-circle' : 'fa-times-circle'} text-4xl`}></i>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest">{showFeedback === 'CORRECT' ? 'Sync Established' : 'Sync Dropout'}</p>
                    <p className="text-2xl font-black italic">{showFeedback === 'CORRECT' ? 'LOGIC SOLIDIFIED' : 'CALIBRATION ERROR'}</p>
                  </div>
              </div>
          </div>
        )}

        {/* Tactical Header */}
        <div className="pt-10 px-8 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-medical-500/10 border border-medical-500/20 rounded-2xl flex items-center justify-center text-medical-400 shadow-inner">
                    <i className="fas fa-wave-square text-lg"></i>
                </div>
                <div>
                    <p className="text-[8px] font-black text-medical-500 uppercase tracking-[0.4em] mb-1">Sequence Node</p>
                    <h3 className="text-xl font-black italic uppercase tracking-tighter">0{currentQIndex + 1} / 0{questions.length}</h3>
                </div>
            </div>
            {streak > 1 && (
              <div className="flex items-center gap-3 bg-orange-500/10 border border-orange-500/20 px-6 py-2 rounded-full animate-bounce">
                <i className="fas fa-fire text-orange-500"></i>
                <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest">{streak}x Sync Streak</span>
              </div>
            )}
        </div>

        {/* The Node (Question Stage) */}
        <div className="flex-1 flex flex-col items-center justify-start px-6 md:px-20 py-8 overflow-y-auto custom-scrollbar pb-56">
            <div className="max-w-4xl w-full text-center space-y-12 mb-16">
                <div className="relative inline-block px-12 py-4">
                  <div className="absolute inset-0 bg-medical-500/5 blur-3xl opacity-50"></div>
                  <h2 className="text-2xl md:text-5xl font-display font-black tracking-tighter uppercase leading-tight relative z-10">
                      {activeQ.question}
                  </h2>
                </div>

                {hints[currentQIndex] && (
                    <div className="bg-teal-600/10 border border-teal-500/30 p-8 rounded-[3rem] animate-in zoom-in-95 duration-500 text-left relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity"><i className="fas fa-brain text-[100px] text-teal-400"></i></div>
                        <p className="text-[9px] font-black text-teal-400 uppercase tracking-widest mb-3">Navigator Bypass Engaged</p>
                        <p className="text-teal-50 text-base md:text-2xl font-serif italic leading-relaxed relative z-10">
                            "{hints[currentQIndex]}"
                        </p>
                    </div>
                )}
            </div>

            {/* Answer Options Grid */}
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                {activeQ.options.map((opt, idx) => (
                    <button 
                        key={idx}
                        onClick={() => handleOptionSelect(idx)}
                        disabled={showFeedback !== null}
                        className={`group flex items-center gap-6 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border-2 transition-all duration-300 text-left relative overflow-hidden
                        ${userAnswers[currentQIndex] === idx 
                           ? (idx === activeQ.correctAnswerIndex ? 'bg-teal-500 border-white text-white shadow-[0_0_40px_rgba(20,184,166,0.3)] scale-[1.02]' : 'bg-red-500 border-white text-white shadow-xl') 
                           : 'bg-slate-900/50 border-white/5 text-slate-400 hover:border-medical-500/40 hover:bg-slate-900'}`}
                    >
                        <span className={`w-10 h-10 md:w-16 md:h-16 shrink-0 rounded-2xl border-2 flex items-center justify-center font-black text-lg md:text-2xl transition-all
                          ${userAnswers[currentQIndex] === idx ? 'bg-white text-medical-950 border-white' : 'border-slate-800 bg-black/40 text-slate-600 group-hover:border-medical-500/60'}`}>
                            {String.fromCharCode(65+idx)}
                        </span>
                        <span className="font-bold text-base md:text-2xl leading-tight relative z-10">{opt}</span>
                    </button>
                ))}
            </div>
        </div>

        {/* Action Tray */}
        <div className="absolute bottom-20 left-0 right-0 bg-black/90 border-t border-white/5 p-4 md:p-8 shrink-0 backdrop-blur-3xl z-[400]">
            <div className="max-w-4xl mx-auto flex items-center justify-between gap-6">
                <button 
                    onClick={useHint}
                    disabled={hintLoading || !!hints[currentQIndex]}
                    className="flex items-center gap-4 px-8 py-5 bg-white/5 border border-white/10 text-slate-500 hover:text-teal-400 hover:border-teal-500/40 rounded-2xl font-black uppercase text-[9px] tracking-widest transition-all"
                >
                    <i className={`fas ${hintLoading ? 'fa-circle-notch fa-spin' : 'fa-brain'} text-sm`}></i>
                    <span>Neural Hint</span>
                    {!hints[currentQIndex] && <span className="text-[7px] bg-amber-500/20 text-amber-500 px-2 py-0.5 rounded-full">100 BITS</span>}
                </button>

                <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5 relative">
                   <div className="absolute inset-0 bg-gradient-to-r from-medical-500/10 to-teal-500/10"></div>
                   <div className="h-full bg-gradient-to-r from-medical-500 to-teal-400 transition-all duration-1000 shadow-[0_0_10px_rgba(20,184,166,0.5)]" style={{ width: `${((currentQIndex + 1) / questions.length) * 100}%` }}></div>
                </div>
            </div>
        </div>
    </div>
  );
};

const NeuralConfetti = () => (
  <div className="fixed inset-0 pointer-events-none z-[2000] overflow-hidden">
    {[...Array(50)].map((_, i) => (
      <div 
        key={i} 
        className="absolute font-mono font-black text-[10px] text-teal-400 animate-fall"
        style={{
          left: `${Math.random() * 100}%`,
          top: `-20px`,
          animationDuration: `${2 + Math.random() * 3}s`,
          animationDelay: `${Math.random() * 2}s`,
          opacity: Math.random() * 0.7 + 0.3
        }}
      >
        {Math.round(Math.random())}
      </div>
    ))}
    <style>{`
      @keyframes fall {
        to { transform: translateY(100vh) rotate(360deg); }
      }
      .animate-fall { animation: fall linear infinite; }
    `}</style>
  </div>
);

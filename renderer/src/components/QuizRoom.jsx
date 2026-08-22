import React, { useState, useEffect, useRef } from 'react';
import {
  Brain,
  Sparkles,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  ArrowRight,
  Trophy,
  BookOpen,
  Award,
  Loader2,
  X
} from 'lucide-react';
import { quizApi } from '../api';

/**
 * Animated Talking Avatar Component
 * Renders an AI Tutor Avatar whose mouth moves dynamically while audio is playing,
 * with natural eye blinks, dynamic aura, and mood expressions.
 */
function TalkingAvatar({ isSpeaking, mood = 'neutral', audioLevel = 0 }) {
  const [blink, setBlink] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(0);

  // Natural eye blinking timer
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 180);
    }, 3500);
    return () => clearInterval(blinkInterval);
  }, []);

  // Mouth animation while audio is speaking
  useEffect(() => {
    if (!isSpeaking) {
      setMouthOpen(0);
      return;
    }

    const mouthInterval = setInterval(() => {
      setMouthOpen(prev => (prev > 0.3 ? 0.1 : 0.85));
    }, 140);

    return () => clearInterval(mouthInterval);
  }, [isSpeaking]);

  return (
    <div className="relative flex flex-col items-center justify-center w-full py-2 select-none">
      
      {/* Primary Dynamic Glowing Aura Background */}
      <div
        className={`absolute rounded-full pointer-events-none transition-all duration-500 ease-out ${
          isSpeaking ? 'w-60 h-60 opacity-100 scale-125' : 'w-48 h-48 opacity-30 scale-95'
        }`}
        style={{
          background: isSpeaking
            ? mood === 'happy'
              ? 'radial-gradient(circle, rgba(16, 185, 129, 0.7) 0%, rgba(52, 211, 153, 0.45) 45%, rgba(16, 185, 129, 0) 72%)'
              : mood === 'sad'
              ? 'radial-gradient(circle, rgba(239, 68, 68, 0.6) 0%, rgba(248, 113, 113, 0.35) 45%, rgba(239, 68, 68, 0) 72%)'
              : 'radial-gradient(circle, rgba(16, 185, 129, 0.65) 0%, rgba(45, 212, 191, 0.4) 45%, rgba(16, 185, 129, 0) 72%)'
            : 'radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0) 65%)',
          filter: isSpeaking ? 'blur(26px)' : 'blur(22px)',
        }}
      />

      {/* Secondary Dynamic Pulsing Outer Glow Aura when Speaking */}
      {isSpeaking && (
        <div
          className="absolute w-72 h-72 rounded-full pointer-events-none animate-pulse transition-all duration-700"
          style={{
            background: 'radial-gradient(circle, rgba(52, 211, 153, 0.5) 0%, rgba(16, 185, 129, 0.25) 45%, transparent 70%)',
            filter: 'blur(36px)',
          }}
        />
      )}

      {/* SVG Animated Avatar Head */}
      <div 
        className={`relative transition-all duration-300 ${isSpeaking ? 'animate-bounce-slight scale-[1.02]' : ''}`}
        style={{
          filter: isSpeaking
            ? 'drop-shadow(0 0 24px rgba(16, 185, 129, 0.55)) drop-shadow(0 8px 20px rgba(0, 0, 0, 0.15))'
            : 'drop-shadow(0 10px 22px rgba(0, 0, 0, 0.1))',
        }}
      >
        <svg width="195" height="195" viewBox="0 0 200 200">
          <defs>
            {/* Hair / Headset Gradient */}
            <linearGradient id="headsetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>

            {/* Eye Glow */}
            <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </radialGradient>
          </defs>

          {/* Headset Arc */}
          <path
            d="M 35 100 A 65 65 0 0 1 165 100"
            fill="none"
            stroke="url(#headsetGrad)"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Headset Earcups */}
          <rect x="24" y="85" width="16" height="36" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="2.5" />
          <rect x="160" y="85" width="16" height="36" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="2.5" />

          {/* Head Base */}
          <circle cx="100" cy="105" r="58" fill="#1e293b" stroke="#334155" strokeWidth="2" />
          <circle cx="100" cy="105" r="54" fill="#0f172a" />

          {/* AI Faceplate */}
          <rect x="58" y="74" width="84" height="62" rx="20" fill="#090d16" stroke={isSpeaking ? '#10b981' : '#1e293b'} strokeWidth="2" />

          {/* Left Eye */}
          {blink ? (
            <line x1="72" y1="95" x2="88" y2="95" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          ) : (
            <ellipse cx="80" cy="95" rx="8" ry={mood === 'happy' ? '5' : '9'} fill="url(#eyeGlow)" className="transition-all duration-150" />
          )}

          {/* Right Eye */}
          {blink ? (
            <line x1="112" y1="95" x2="128" y2="95" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          ) : (
            <ellipse cx="120" cy="95" rx="8" ry={mood === 'happy' ? '5' : '9'} fill="url(#eyeGlow)" className="transition-all duration-150" />
          )}

          {/* Animated Mouth */}
          {isSpeaking ? (
            <ellipse
              cx="100"
              cy="120"
              rx={10 + mouthOpen * 6}
              ry={3 + mouthOpen * 8}
              fill="#38bdf8"
              className="transition-all duration-100"
            />
          ) : mood === 'happy' ? (
            <path d="M 90 118 Q 100 128 110 118" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          ) : (
            <line x1="93" y1="120" x2="107" y2="120" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          )}

          {/* Headset Microphone Arm */}
          <path d="M 32 105 Q 45 140 82 135" fill="none" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="85" cy="135" r="5" fill={isSpeaking ? '#10b981' : '#64748b'} className={isSpeaking ? 'animate-pulse' : ''} />
        </svg>
      </div>

      {/* Dynamic Status Indicator */}
      <div className="mt-4 flex items-center gap-2.5 px-4.5 py-2 rounded-full bg-white border border-black/[0.08] shadow-xs">
        <span className={`w-2.5 h-2.5 rounded-full ${isSpeaking ? 'bg-emerald-500 animate-ping' : 'bg-emerald-500'}`} />
        <span className="text-xs font-semibold text-[#0A0A0A]">
          {isSpeaking ? 'Speaking Question...' : 'AI Tutor Idle'}
        </span>
      </div>
    </div>
  );
}

export default function QuizRoom({ sessionData, onClose }) {
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [quizData, setQuizData] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [userAnswers, setUserAnswers] = useState([]);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentMood, setCurrentMood] = useState('neutral');
  const [errorMsg, setErrorMsg] = useState(null);
  const [ttsLoading, setTtsLoading] = useState(false);

  const audioRef = useRef(null);
  const audioCacheRef = useRef({});

  // ─── 1. Fetch Quiz Questions (Gemini) ──────────────────────
  useEffect(() => {
    let isMounted = true;

    async function fetchQuiz() {
      try {
        setLoadingQuiz(true);
        setErrorMsg(null);

        const res = await quizApi.generate(
          sessionData?.id,
          {
            tag: sessionData?.tagId || 'General Study',
            goal: sessionData?.goal || 'Study Session'
          },
          sessionData?.events || sessionData?.browserTabs || []
        );

        if (isMounted && res.ok && res.quiz?.questions?.length > 0) {
          setQuizData(res.quiz);
          setLoadingQuiz(false);
        } else {
          throw new Error(res.error || 'Could not generate quiz questions');
        }
      } catch (err) {
        console.error('[QuizRoom] Failed to load quiz:', err);
        if (isMounted) {
          setErrorMsg(err.message || 'Failed to generate quiz');
          setLoadingQuiz(false);
        }
      }
    }

    fetchQuiz();

    return () => {
      isMounted = false;
    };
  }, [sessionData]);

  // ─── 2. Play Audio via ElevenLabs ──────────────────────────
  const playSpeech = async (text, mood = 'neutral') => {
    if (!soundEnabled || !text) return;

    try {
      setCurrentMood(mood);
      setTtsLoading(true);

      // Stop any ongoing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      // Check cache first
      let base64Audio = audioCacheRef.current[text];
      if (!base64Audio) {
        const speechRes = await quizApi.speak(text);
        if (speechRes && speechRes.audioBase64) {
          base64Audio = speechRes.audioBase64;
          audioCacheRef.current[text] = base64Audio;
        }
      }

      if (base64Audio) {
        const audioSrc = `data:audio/mp3;base64,${base64Audio}`;
        const audio = new Audio(audioSrc);
        audioRef.current = audio;

        audio.onplay = () => {
          setIsSpeaking(true);
          setTtsLoading(false);
        };

        audio.onended = () => {
          setIsSpeaking(false);
          setCurrentMood('neutral');
        };

        audio.onerror = (e) => {
          console.warn('[QuizRoom] Audio playback error:', e);
          setIsSpeaking(false);
          setTtsLoading(false);
        };

        await audio.play();
      } else {
        setTtsLoading(false);
      }
    } catch (err) {
      console.warn('[QuizRoom] Speech error:', err.message);
      setIsSpeaking(false);
      setTtsLoading(false);
    }
  };

  // Play question audio on question change
  useEffect(() => {
    if (quizData && quizData.questions && quizData.questions[currentIndex] && !isFinished) {
      const q = quizData.questions[currentIndex];
      const speechPrompt = `Question ${currentIndex + 1}. ${q.question}`;
      playSpeech(speechPrompt, 'neutral');
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [currentIndex, quizData, isFinished]);

  // ─── 3. Answer Selection & Submission ──────────────────────
  const handleSelectOption = (index) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;

    const currentQ = quizData.questions[currentIndex];
    const isCorrect = selectedOption === currentQ.correctAnswer;
    setIsAnswerSubmitted(true);

    const newScore = isCorrect ? score + 1 : score;
    setScore(newScore);

    const answerRecord = {
      questionId: currentQ.id,
      question: currentQ.question,
      selectedOption,
      correctAnswer: currentQ.correctAnswer,
      isCorrect,
      explanation: currentQ.explanation
    };
    setUserAnswers(prev => [...prev, answerRecord]);

    // Spoken feedback
    if (isCorrect) {
      playSpeech(`Correct! Great job. ${currentQ.explanation || ''}`, 'happy');
    } else {
      const correctText = currentQ.options[currentQ.correctAnswer];
      playSpeech(`Not quite. The correct answer is: ${correctText}. ${currentQ.explanation || ''}`, 'sad');
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < quizData.questions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    setIsFinished(true);
    const finalScore = score + (selectedOption === quizData.questions[currentIndex].correctAnswer ? 1 : 0);
    const total = quizData.questions.length;

    if (finalScore >= 4) {
      playSpeech(`Outstanding work! You scored ${finalScore} out of ${total}. Your deep work session really paid off!`, 'happy');
    } else {
      playSpeech(`Good review! You scored ${finalScore} out of ${total}. Reviewing key concepts will reinforce your memory!`, 'neutral');
    }

    try {
      await quizApi.save(sessionData?.id, finalScore, total, userAnswers);
    } catch (_) {}
  };

  // ─── Render Loading State ─────────────────────────────────
  if (loadingQuiz) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
        <div className="bg-white border border-black/10 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl flex flex-col items-center">
          <div className="relative mb-6">
            <div className="w-16 h-16 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin" />
            <Brain className="w-8 h-8 text-emerald-600 absolute inset-0 m-auto animate-pulse" />
          </div>
          <h3 className="text-xl font-bold text-[#0A0A0A] mb-2">Generating AI Review Quiz</h3>
          <p className="text-sm text-[#6B6B65] leading-relaxed">
            Gemini is analyzing what you studied during this session to create 5 personalized questions...
          </p>
        </div>
      </div>
    );
  }

  // ─── Render Error State ───────────────────────────────────
  if (errorMsg || !quizData || !quizData.questions) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
        <div className="bg-white border border-black/10 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl">
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-[#0A0A0A] mb-2">Quiz Notice</h3>
          <p className="text-sm text-[#6B6B65] mb-6">{errorMsg || 'Could not load questions.'}</p>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-[#0A0A0A] hover:bg-black text-white rounded-xl font-medium transition shadow-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const currentQ = quizData.questions[currentIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 sm:p-6 lg:p-8">
      {/* Centered Modal Card with Safe Viewport Constraints */}
      <div className="relative w-full max-w-5xl lg:max-w-6xl bg-white border border-black/10 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] flex flex-col max-h-[84vh] h-[84vh] overflow-hidden">
        
        {/* Header Bar (Fixed shrink-0 with generous safe inset padding) */}
        <div 
          style={{ paddingLeft: '36px', paddingRight: '36px', paddingTop: '18px', paddingBottom: '18px' }}
          className="border-b border-black/[0.07] bg-[#F9F8F6] flex items-center justify-between shrink-0"
        >
          <div className="flex items-center gap-3.5" style={{ marginLeft: '4px' }}>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 shadow-xs">
              <Brain className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                  AI Quiz
                </span>
                <h2 className="text-base sm:text-lg font-bold text-[#0A0A0A] leading-tight">
                  {quizData.quizTitle || 'Post-Session Mastery Quiz'}
                </h2>
              </div>
              <p className="text-xs text-[#6B6B65] font-medium mt-0.5">
                {!isFinished ? `Question ${currentIndex + 1} of ${quizData.questions.length}` : 'Quiz Complete'}
              </p>
            </div>
          </div>

          {/* Controls Group (With generous right spacing and white oval Close button) */}
          <div className="flex items-center gap-2.5 shrink-0" style={{ marginRight: '8px' }}>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Mute avatar voice' : 'Enable avatar voice'}
              className={`w-9 h-9 rounded-full border transition-all flex items-center justify-center cursor-pointer shadow-xs active:scale-95 ${
                soundEnabled
                  ? 'text-emerald-700 bg-white border-black/15 hover:bg-gray-50'
                  : 'text-gray-400 bg-white border-black/15 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              style={{
                paddingLeft: '24px',
                paddingRight: '24px',
                paddingTop: '8px',
                paddingBottom: '8px'
              }}
              className="bg-white hover:bg-gray-50 border border-black/15 text-[#0A0A0A] font-semibold text-xs sm:text-sm rounded-full transition shadow-xs hover:border-black/30 hover:shadow-sm flex items-center gap-2 cursor-pointer active:scale-95 whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5 text-[#0A0A0A]" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Progress Bar (Fixed shrink-0) */}
        {!isFinished && (
          <div className="w-full bg-gray-100 h-1.5 shrink-0">
            <div
              className="bg-emerald-500 h-full transition-all duration-300"
              style={{ width: `${((currentIndex + (isAnswerSubmitted ? 1 : 0)) / quizData.questions.length) * 100}%` }}
            />
          </div>
        )}

        {/* Main Content Grid (Scrollable flex-1 min-h-0) */}
        {!isFinished ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 flex-1 overflow-y-auto min-h-0">
            
            {/* Left Column: Animated AI Tutor Talking Avatar */}
            <div className="lg:col-span-4 relative bg-[#F5F4F0] flex flex-col items-center justify-center p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-black/[0.07]">
              
              <TalkingAvatar
                isSpeaking={isSpeaking}
                mood={currentMood}
              />

              {/* Speech Controls Bar */}
              <div className="w-full mt-3 flex items-center justify-center">
                <button
                  onClick={() => playSpeech(`Question ${currentIndex + 1}. ${currentQ.question}`, 'neutral')}
                  disabled={ttsLoading}
                  className="px-4.5 py-2 rounded-full bg-white hover:bg-gray-50 border border-black/10 text-emerald-700 text-xs font-semibold flex items-center gap-2 transition shadow-xs cursor-pointer active:scale-95"
                >
                  {ttsLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                  <span>{isSpeaking ? 'Speaking...' : '🔊 Replay Voice'}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Question & Options */}
            <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-white overflow-y-auto">
              <div className="max-w-3xl w-full">
                {/* Question Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-semibold mb-5 tracking-wide shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Question {currentIndex + 1} of {quizData.questions.length}
                </div>

                {/* Question Text */}
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#0A0A0A] leading-snug tracking-tight mb-6">
                  {currentQ.question}
                </h3>

                {/* Options List with Guaranteed Explicit Flex Gap */}
                <div className="flex flex-col gap-3 sm:gap-3.5 w-full" style={{ gap: '12px' }}>
                  {currentQ.options.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentQ.correctAnswer;
                    
                    let btnStyle = 'border-black/[0.08] bg-white text-[#0A0A0A] hover:bg-[#F9F8F6] hover:border-black/20 hover:shadow-xs';
                    
                    if (isAnswerSubmitted) {
                      if (isCorrect) {
                        btnStyle = 'border-emerald-500 bg-emerald-50/90 text-emerald-950 font-medium ring-2 ring-emerald-500/25 shadow-xs';
                      } else if (isSelected && !isCorrect) {
                        btnStyle = 'border-red-400 bg-red-50/90 text-red-950 font-medium ring-2 ring-red-400/25 shadow-xs';
                      } else {
                        btnStyle = 'border-black/[0.06] bg-gray-50/50 text-gray-400 opacity-60';
                      }
                    } else if (isSelected) {
                      btnStyle = 'border-emerald-600 bg-emerald-50/80 text-emerald-950 font-medium ring-2 ring-emerald-500/30 shadow-xs';
                    }

                    const optionLetters = ['A', 'B', 'C', 'D'];

                    return (
                      <button
                        key={idx}
                        disabled={isAnswerSubmitted}
                        onClick={() => handleSelectOption(idx)}
                        style={{
                          padding: '14px 18px',
                          borderRadius: '14px',
                          transition: 'all 0.2s ease',
                        }}
                        className={`w-full text-left border flex items-start gap-3.5 sm:gap-4 cursor-pointer ${btnStyle}`}
                      >
                        <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-xs sm:text-sm font-bold shrink-0 mt-0.5 transition-colors shadow-xs ${
                          isAnswerSubmitted && isCorrect
                            ? 'bg-emerald-600 text-white'
                            : isAnswerSubmitted && isSelected && !isCorrect
                            ? 'bg-red-500 text-white'
                            : isSelected
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#F0EFEB] text-[#0A0A0A]'
                        }`}>
                          {optionLetters[idx]}
                        </span>
                        <span className="text-sm sm:text-[15px] leading-relaxed flex-1 pt-0.5 text-[#1F2937] font-normal">{option}</span>
                        {isAnswerSubmitted && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-1" />
                        )}
                        {isAnswerSubmitted && isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-1" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Box */}
                {isAnswerSubmitted && currentQ.explanation && (
                  <div className="mt-6 p-4.5 rounded-2xl bg-[#F8F7F4] border border-black/[0.08] text-xs sm:text-sm leading-relaxed text-[#374151] flex items-start gap-3.5 shadow-xs animate-fadeIn">
                    <BookOpen className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-[#0A0A0A] block mb-1">Explanation:</span>
                      <p className="text-[#4B5563] leading-relaxed">{currentQ.explanation}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ─── Quiz Finished Screen ──────────────────────────── */
          <div className="p-8 sm:p-12 text-center max-w-xl mx-auto my-auto flex flex-col items-center bg-white">
            <div className="w-18 h-18 rounded-3xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 mb-6">
              <Trophy className="w-9 h-9 text-white" />
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-[#0A0A0A] mb-2.5">Quiz Complete!</h3>
            <p className="text-sm sm:text-base text-[#6B6B65] leading-relaxed mb-6">
              You scored <span className="text-emerald-600 font-bold text-base sm:text-lg">{score}</span> out of{' '}
              <span className="text-[#0A0A0A] font-semibold text-base sm:text-lg">{quizData.questions.length}</span> on your post-session review.
            </p>

            {/* Score Percentage Pill */}
            <div className="px-5 py-2.5 rounded-2xl bg-[#F5F4F0] border border-black/8 text-xs sm:text-sm font-semibold text-gray-700 mb-8 flex items-center gap-2.5 shadow-xs">
              <Award className="w-4.5 h-4.5 text-emerald-600" />
              <span>Retention Mastery: <strong className="text-emerald-600 text-sm sm:text-base">{Math.round((score / quizData.questions.length) * 100)}%</strong></span>
            </div>

            {/* Done button */}
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-8 py-3 bg-[#0A0A0A] hover:bg-black text-white text-sm font-semibold rounded-xl transition shadow-md cursor-pointer active:scale-95"
            >
              Return to Dashboard
            </button>
          </div>
        )}

        {/* Action Buttons Footer (Fixed shrink-0 with generous safe inset padding) */}
        {!isFinished && (
          <div 
            style={{ paddingLeft: '36px', paddingRight: '36px', paddingTop: '18px', paddingBottom: '20px' }}
            className="border-t border-black/[0.07] bg-[#FAF9F6] flex items-center justify-between shrink-0"
          >
            {/* Stylized Score Badge (With generous left clearance so green dot is 100% visible) */}
            <div className="flex items-center gap-2.5 px-4.5 py-2 rounded-xl bg-white border border-black/[0.08] shadow-xs" style={{ marginLeft: '6px' }}>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-[11px] font-semibold text-[#6B6B65] uppercase tracking-wider">Score</span>
              <div className="h-3.5 w-px bg-black/10" />
              <span className="text-xs sm:text-sm font-bold text-[#0A0A0A]">
                <span className="text-emerald-600">{score}</span> / {quizData.questions.length}
              </span>
            </div>

            {/* Submit / Next Question Action Buttons (Generous 32px padding so oval ends never clip text) */}
            {!isAnswerSubmitted ? (
              <button
                disabled={selectedOption === null}
                onClick={handleSubmitAnswer}
                style={{ 
                  paddingLeft: '32px', 
                  paddingRight: '32px', 
                  paddingTop: '10px', 
                  paddingBottom: '10px', 
                  marginRight: '6px' 
                }}
                className="bg-white hover:bg-gray-50 border border-black/15 text-[#0A0A0A] disabled:opacity-40 disabled:hover:bg-white text-xs sm:text-sm font-semibold rounded-full transition shadow-xs hover:border-black/30 hover:shadow-sm cursor-pointer active:scale-95 whitespace-nowrap"
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                style={{ 
                  paddingLeft: '30px', 
                  paddingRight: '30px', 
                  paddingTop: '10px', 
                  paddingBottom: '10px', 
                  marginRight: '6px' 
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-full transition flex items-center gap-2 shadow-sm hover:shadow-emerald-600/20 cursor-pointer active:scale-95 whitespace-nowrap"
              >
                <span>{currentIndex + 1 < quizData.questions.length ? 'Next Question' : 'Complete Quiz'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
}



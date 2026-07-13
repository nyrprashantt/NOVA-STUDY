import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { QuizChapter, QuizQuestion } from "../types";
import { ArrowRight, CheckCircle2, XCircle, Award, RotateCcw, AlertCircle, Save, BookOpen, ChevronRight, HelpCircle, Clock, Flame, Shield, Bookmark, Star, Download } from "lucide-react";

interface QuizRunnerProps {
  quiz: QuizChapter;
  onClose: () => void;
  user: any | null;
  onSaveProgress: (score: number, xp: number) => Promise<void>;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  quiz,
  onClose,
  user,
  onSaveProgress,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isQuizCompleted, setIsQuizCompleted] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [progressSaved, setProgressSaved] = useState(false);

  // Gamification state variables
  const [timeLeft, setTimeLeft] = useState(60);
  const [totalTimeSpent, setTotalTimeSpent] = useState(0);
  const [answersHistory, setAnswersHistory] = useState<(number | null)[]>(() => Array(quiz.questions.length).fill(null));
  const [showReviewList, setShowReviewList] = useState(false);
  
  // Mark for review status
  const [markedForReview, setMarkedForReview] = useState<boolean[]>(() => Array(quiz.questions.length).fill(false));

  const toggleMarkForReview = (idx: number) => {
    setMarkedForReview((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      return next;
    });
  };

  const currentQuestion: QuizQuestion = quiz.questions[currentIdx];

  // Timer effect
  useEffect(() => {
    if (isQuizCompleted || isAnswered) return;
    
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time's up! Submit with no answer (-1)
          setAnswersHistory((hist) => {
            const next = [...hist];
            next[currentIdx] = -1;
            return next;
          });
          setIsAnswered(true);
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
      setTotalTimeSpent((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentIdx, isAnswered, isQuizCompleted]);

  // Reset timer on question change
  useEffect(() => {
    if (answersHistory[currentIdx] !== null) {
      setIsAnswered(true);
      setSelectedOption(answersHistory[currentIdx] === -1 ? null : answersHistory[currentIdx]);
    } else {
      setIsAnswered(false);
      setSelectedOption(null);
      setTimeLeft(60);
    }
  }, [currentIdx, answersHistory]);

  const handleOptionClick = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
  };

  const handleVerifyAnswer = () => {
    if (selectedOption === null || isAnswered) return;
    
    const correct = selectedOption === currentQuestion.correctAnswerIndex;
    if (correct) {
      setScore((prev) => prev + 1);
    }
    setAnswersHistory((hist) => {
      const next = [...hist];
      next[currentIdx] = selectedOption;
      return next;
    });
    setIsAnswered(true);
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < quiz.questions.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setIsQuizCompleted(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsQuizCompleted(false);
    setProgressSaved(false);
    setTimeLeft(60);
    setTotalTimeSpent(0);
    setAnswersHistory(Array(quiz.questions.length).fill(null));
    setShowReviewList(false);
  };

  const totalQuestions = quiz.questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);
  const xpEarned = score * 20; // 20 XP per correct answer

  // Confetti effect on completion
  useEffect(() => {
    if (isQuizCompleted && percentage >= 50) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
    }
  }, [isQuizCompleted, percentage]);

  // Performance analysis memo
  const performanceAnalysis = React.useMemo(() => {
    const isStrong = percentage >= 80;
    return {
      strongTopic: isStrong ? quiz.title : "Basic NCERT Foundation",
      weakTopic: isStrong ? "None" : quiz.title,
      recommendation: isStrong 
        ? "Superb accuracy! You have solid command of this syllabus section. Move to advanced board practice." 
        : `Read the revision notes for "${quiz.title}" and ask the AI Study Assistant to clarify core terms.`
    };
  }, [percentage, quiz.title]);

  const handleDownloadResult = () => {
    const text = `========================================
       NOVA LEARN GENIUS REPORT
========================================
Quiz: ${quiz.title}
Difficulty: ${quiz.difficulty}
Date: ${new Date().toLocaleDateString()}

----------------------------------------
YOUR PERFORMANCE DETAILS
----------------------------------------
Score: ${score} / ${totalQuestions}
Accuracy: ${percentage}%
XP Gained: ${xpEarned} XP
Time Spent: ${totalTimeSpent} seconds

----------------------------------------
TOPIC STRENGTHS & WEAKNESSES
----------------------------------------
Strong Area: ${performanceAnalysis.strongTopic}
Focus Area: ${performanceAnalysis.weakTopic}
Recommendation: ${performanceAnalysis.recommendation}

----------------------------------------
Nova Learn Genius - India's Smartest CBSE Companion
========================================`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `CBSE_Quiz_Report_${quiz.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveResult = async () => {
    if (!user) return;
    setSavingProgress(true);
    try {
      await onSaveProgress(percentage, xpEarned);
      setProgressSaved(true);
    } catch (err) {
      console.error("Error saving progress:", err);
    } finally {
      setSavingProgress(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900">
      
      {/* Header */}
      <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/30">
        <div className="flex items-center justify-between">
          <div>
            <span className="rounded-lg bg-blue-100 px-2.5 py-1 text-[11px] font-bold text-blue-700 uppercase dark:bg-blue-900/40 dark:text-blue-300">
              {quiz.difficulty}
            </span>
            <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">
              {quiz.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            Quit
          </button>
        </div>
      </div>

      {!isQuizCompleted ? (
        <div className="p-6">
          {/* Question Navigation Numbers */}
          <div className="flex flex-wrap gap-2 mb-6 items-center justify-center border-b border-slate-100 pb-4 dark:border-slate-800">
            {quiz.questions.map((_, idx) => {
              const isCurrent = currentIdx === idx;
              const hasAnswered = answersHistory[idx] !== null;
              const isCorrect = hasAnswered && answersHistory[idx] === quiz.questions[idx].correctAnswerIndex;
              const isMarked = markedForReview[idx];
              
              let btnStyle = "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700";
              if (isCurrent) {
                btnStyle = "bg-blue-600 text-white border-blue-600 scale-105 shadow-md shadow-blue-500/20";
              } else if (isMarked) {
                btnStyle = "bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-500/10";
              } else if (hasAnswered) {
                if (isCorrect) {
                  btnStyle = "bg-emerald-500 text-white border-emerald-500";
                } else {
                  btnStyle = "bg-rose-500 text-white border-rose-500";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentIdx(idx);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border text-xs font-black transition-all ${btnStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Progress bar and Timer */}
          <div className="mb-6 flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span className="flex items-center space-x-1">
              <Clock className={`h-4.5 w-4.5 ${timeLeft < 15 ? "text-rose-500 animate-pulse" : "text-blue-500"}`} />
              <span className={timeLeft < 15 ? "text-rose-500 font-extrabold" : ""}>{timeLeft}s Left</span>
            </span>
            <span className="text-blue-600 dark:text-blue-400">{Math.round(((currentIdx + 1) / totalQuestions) * 100)}% Done</span>
          </div>

          <div className="mb-8 h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / totalQuestions) * 100}%` }}
            />
          </div>

          {/* Question Text */}
          <div className="mb-6 rounded-2xl bg-slate-50/70 p-5 dark:bg-slate-800/30">
            <h4 className="text-sm font-bold text-slate-950 md:text-base dark:text-white leading-relaxed flex items-start space-x-2">
              <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
              <span>{currentQuestion.question}</span>
            </h4>
          </div>

          {/* Options List */}
          <div className="space-y-3.5">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correctAnswerIndex;
              
              let optionStyle = "border-slate-200/80 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:hover:bg-slate-800/40";
              if (isSelected && !isAnswered) {
                optionStyle = "border-blue-500 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/20";
              } else if (isAnswered) {
                if (isCorrect) {
                  optionStyle = "border-emerald-500 bg-emerald-50/40 text-emerald-900 dark:border-emerald-500/80 dark:bg-emerald-950/20 dark:text-emerald-400";
                } else if (isSelected) {
                  optionStyle = "border-rose-500 bg-rose-50/40 text-rose-900 dark:border-rose-500/80 dark:bg-rose-950/20 dark:text-rose-400";
                } else {
                  optionStyle = "border-slate-100 opacity-60 dark:border-slate-800";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionClick(idx)}
                  disabled={isAnswered}
                  className={`flex w-full items-center justify-between rounded-xl border p-4 text-left text-xs md:text-sm font-medium transition-all min-h-[48px] ${optionStyle}`}
                >
                  <div className="flex items-center space-x-3">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-lg border text-xs font-bold ${
                      isSelected 
                        ? "bg-blue-600 border-blue-600 text-white" 
                        : "border-slate-300 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-800"
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </div>
                  {isAnswered && isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                  {isAnswered && isSelected && !isCorrect && <XCircle className="h-5 w-5 text-rose-500" />}
                </button>
              );
            })}
          </div>

          {/* Verification Box & Explanations */}
          {isAnswered && (
            <div className={`mt-6 rounded-2xl p-5 ${
              answersHistory[currentIdx] === currentQuestion.correctAnswerIndex
                ? "bg-emerald-50/40 border border-emerald-100 dark:bg-emerald-950/10 dark:border-emerald-900/30"
                : "bg-rose-50/40 border border-rose-100 dark:bg-rose-950/10 dark:border-rose-900/30"
            }`}>
              <div className="flex items-start space-x-3">
                {answersHistory[currentIdx] === currentQuestion.correctAnswerIndex ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                )}
                <div className="space-y-1">
                  <h5 className={`text-xs font-bold uppercase tracking-wider ${
                    answersHistory[currentIdx] === currentQuestion.correctAnswerIndex ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"
                  }`}>
                    {answersHistory[currentIdx] === currentQuestion.correctAnswerIndex ? "Correct Answer!" : answersHistory[currentIdx] === -1 ? "Question Timed Out" : "Incorrect Answer"}
                  </h5>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Explanation:</span> {currentQuestion.explanation}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Actions */}
          <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
            {/* Left aligned Mark for review button */}
            <button
              onClick={() => toggleMarkForReview(currentIdx)}
              className={`rounded-2xl border px-4.5 py-2.5 text-xs font-black min-h-[48px] transition-all flex items-center space-x-1.5 ${
                markedForReview[currentIdx]
                  ? "border-purple-200 bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:border-purple-900/30 dark:text-purple-400"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <Star className={`h-4 w-4 ${markedForReview[currentIdx] ? "fill-purple-600 text-purple-600 dark:fill-purple-400" : ""}`} />
              <span>{markedForReview[currentIdx] ? "Marked for Review" : "Mark for Review"}</span>
            </button>

            {/* Right aligned actions */}
            <div className="flex items-center space-x-3 sm:ml-auto">
              {!isAnswered ? (
                <>
                  <button
                    onClick={() => {
                      setAnswersHistory((hist) => {
                        const next = [...hist];
                        next[currentIdx] = -1; // skipped
                        return next;
                      });
                      setIsAnswered(true);
                    }}
                    className="rounded-2xl border border-slate-250/70 px-4.5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-850 min-h-[48px]"
                  >
                    Skip Question
                  </button>
                  <button
                    onClick={handleVerifyAnswer}
                    disabled={selectedOption === null}
                    className="flex items-center space-x-2 rounded-2xl bg-slate-900 text-white px-6 py-3 text-xs md:text-sm font-bold shadow-md hover:bg-slate-800 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 min-h-[48px]"
                  >
                    <span>Verify Answer</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="flex items-center space-x-2 rounded-2xl bg-slate-900 text-white px-6 py-3 text-xs md:text-sm font-bold shadow-md hover:bg-slate-800 active:scale-95 transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 min-h-[48px]"
                >
                  <span>{currentIdx + 1 === totalQuestions ? "Finish Quiz" : "Next Question"}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Results View */
        <div className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 text-slate-900 dark:bg-slate-800 dark:text-white animate-bounce">
            <Award className="h-10 w-10" />
          </div>
          
          <h4 className="text-lg font-black text-slate-900 md:text-xl dark:text-white font-display">
            Quiz Completed!
          </h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Great effort! Let's see your results.
          </p>

          <div className="my-8 grid grid-cols-2 gap-4 max-w-sm mx-auto">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40 font-display">
              <span className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                Score
              </span>
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {score} / {totalQuestions}
              </span>
              <span className="block text-xs font-semibold text-slate-500 mt-1 dark:text-slate-400">
                ({percentage}% Accuracy)
              </span>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40 font-display">
              <span className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                XP Earned
              </span>
              <span className="text-xl font-black text-amber-500">
                +{xpEarned} XP
              </span>
              <span className="block text-xs font-semibold text-slate-500 mt-1 dark:text-slate-400">
                Nova Points
              </span>
            </div>
          </div>

          {/* Achievement Badges */}
          <div className="mb-6 p-4 rounded-3xl bg-amber-50/50 border border-amber-100 dark:bg-amber-950/10 dark:border-amber-900/30 max-w-sm mx-auto flex items-center space-x-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/40">
              <Award className="h-6 w-6" />
            </span>
            <div className="text-left">
              <span className="block text-[9px] font-black text-amber-700 uppercase tracking-wider dark:text-amber-400">Quiz Award Earned</span>
              <span className="block text-xs font-black text-slate-900 dark:text-white">
                {percentage === 100 ? "🏆 CBSE Syllabus Master" : totalTimeSpent / totalQuestions < 12 && percentage >= 80 ? "⚡ Speed Demon Badge" : percentage >= 50 ? "🎓 Passing Scholar Badge" : "🛡️ Resilient Learner Badge"}
              </span>
              <span className="block text-[10px] text-slate-500 font-semibold leading-relaxed">
                {percentage === 100 ? "Answered all CBSE questions perfectly!" : totalTimeSpent / totalQuestions < 12 && percentage >= 80 ? "Super fast and masterfully correct!" : percentage >= 50 ? "Well prepared for CBSE 2026 Exams!" : "Keep trying! Practice makes perfect."}
              </span>
            </div>
          </div>

          {/* Performance Analysis Box */}
          <div className="mb-8 max-w-sm mx-auto text-left rounded-2xl border border-slate-100 bg-slate-50/30 p-5 space-y-4 dark:border-slate-800 dark:bg-slate-800/20">
            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-display flex items-center space-x-1.5">
              <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>CBSE Performance Analytics</span>
            </h5>
            
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-0.5">
                <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Strong Syllabus Focus</span>
                <span className="block text-[11px] font-black text-emerald-600 dark:text-emerald-400 truncate">
                  {performanceAnalysis.strongTopic}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Requires Focus</span>
                <span className="block text-[11px] font-black text-rose-500 truncate">
                  {performanceAnalysis.weakTopic}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
              <span className="font-extrabold text-slate-800 dark:text-slate-200">Study Roadmap:</span> {performanceAnalysis.recommendation}
            </div>
          </div>

          {/* Action buttons with minimum height of 48px for touch friendliness */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
            <button
              onClick={handleRestart}
              className="flex w-full sm:w-auto items-center justify-center space-x-1.5 rounded-2xl border border-slate-200/85 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:scale-95 transition-all dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 min-h-[48px]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Retry Quiz</span>
            </button>

            {user ? (
              <button
                onClick={handleSaveResult}
                disabled={savingProgress || progressSaved}
                className="flex w-full sm:w-auto items-center justify-center space-x-1.5 rounded-2xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-slate-800 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 min-h-[48px]"
              >
                <Save className="h-4 w-4" />
                <span>{progressSaved ? "Progress Saved!" : savingProgress ? "Saving..." : "Save Progress"}</span>
              </button>
            ) : (
              <div className="flex items-center space-x-1 text-slate-400 text-xs py-2 bg-slate-50 dark:bg-slate-800/30 rounded-xl px-4 w-full justify-center">
                <AlertCircle className="h-4 w-4 shrink-0 text-slate-500" />
                <span>Login to save scores and level up!</span>
              </div>
            )}

            <button
              onClick={handleDownloadResult}
              className="flex w-full sm:w-auto items-center justify-center space-x-1.5 rounded-2xl border border-slate-200/85 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:scale-95 transition-all dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 min-h-[48px]"
            >
              <Download className="h-4 w-4" />
              <span>Export Report</span>
            </button>

            <button
              onClick={onClose}
              className="flex w-full sm:w-auto items-center justify-center rounded-2xl bg-slate-100 px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-200 active:scale-95 transition-all dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 min-h-[48px]"
            >
              <span>Back to Quizzes</span>
            </button>
          </div>

          {/* Review Answers Collapse Section */}
          <div className="mt-8 border-t border-slate-150 pt-6 dark:border-slate-850 text-left">
            <button
              onClick={() => setShowReviewList(!showReviewList)}
              className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-5 py-3.5 text-xs font-black text-slate-800 hover:bg-slate-100 transition-colors dark:bg-slate-800/50 dark:text-slate-200 min-h-[48px]"
            >
              <span>{showReviewList ? "Hide Answer Explanations" : "Review All Answers & Explanations"}</span>
              <ChevronRight className={`h-4 w-4 transition-transform ${showReviewList ? "rotate-90" : ""}`} />
            </button>
            
            {showReviewList && (
              <div className="mt-4 space-y-4 max-h-96 overflow-y-auto pr-1">
                {quiz.questions.map((q, qIdx) => {
                  const userAnswerIdx = answersHistory[qIdx];
                  const isUserCorrect = userAnswerIdx === q.correctAnswerIndex;
                  return (
                    <div key={qIdx} className="rounded-2xl border border-slate-100 bg-white p-4.5 space-y-3 dark:border-slate-850 dark:bg-slate-900/40">
                      <div className="flex items-start justify-between gap-3">
                        <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-relaxed">
                          Q{qIdx + 1}: {q.question}
                        </h5>
                        <span className={`shrink-0 rounded-lg px-2 py-0.5 text-[9px] font-black uppercase ${
                          isUserCorrect 
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                            : "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400"
                        }`}>
                          {isUserCorrect ? "Correct" : userAnswerIdx === -1 ? "Timeout" : "Wrong"}
                        </span>
                      </div>
                      
                      <div className="space-y-1 text-xs">
                        <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                          ✓ Correct option: {String.fromCharCode(65 + q.correctAnswerIndex)}. {q.options[q.correctAnswerIndex]}
                        </p>
                        {!isUserCorrect && userAnswerIdx !== -1 && userAnswerIdx !== null && (
                          <p className="font-semibold text-rose-500">
                            ✗ Your choice: {String.fromCharCode(65 + userAnswerIdx)}. {q.options[userAnswerIdx]}
                          </p>
                        )}
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed pt-1.5 border-t border-slate-100 dark:border-slate-850 mt-1">
                          <span className="font-bold text-slate-700 dark:text-slate-350">Explanation:</span> {q.explanation}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mock Leaderboard */}
          <div className="mt-6 rounded-3xl bg-slate-50 p-5 dark:bg-slate-850/40 max-w-sm mx-auto text-left space-y-3">
            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-display flex items-center space-x-1.5">
              <Flame className="h-4 w-4 text-orange-500" />
              <span>Syllabus Leaderboard (Class {quiz.questions[0] ? "8-10" : ""})</span>
            </h5>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-350">
                <span className="flex items-center space-x-1">
                  <span className="font-black text-amber-500">1.</span>
                  <span>Pratik Maurya</span>
                </span>
                <span className="font-extrabold text-slate-900 dark:text-white">100% (45s)</span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-350">
                <span className="flex items-center space-x-1">
                  <span className="font-black text-slate-400">2.</span>
                  <span>Sneha Sharma</span>
                </span>
                <span className="font-extrabold text-slate-900 dark:text-white">100% (52s)</span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-350">
                <span className="flex items-center space-x-1">
                  <span className="font-black text-amber-700">3.</span>
                  <span>You</span>
                </span>
                <span className="font-extrabold text-blue-600 dark:text-blue-400">{percentage}% ({totalTimeSpent}s)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

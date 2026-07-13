import React, { useState } from "react";
import { QUIZ_CHAPTERS, SUBJECTS } from "../data/cbseData";
import { QuizChapter, CBSEClass, SubjectId } from "../types";
import { Trophy, Search, Play, Award, RotateCcw, ShieldAlert, GraduationCap, Zap } from "lucide-react";
import { QuizRunner } from "../components/QuizRunner";
import { AdSenseMock } from "../components/AdSenseMock";

interface QuizProps {
  selectedClass: CBSEClass;
  setSelectedClass: (c: CBSEClass) => void;
  user: any | null;
  onSaveProgress: (quizId: string, quizTitle: string, score: number, xp: number) => Promise<void>;
  completedQuizzes: { quizId: string; score: number }[];
  setActiveTab: (tab: string) => void;
  quizzes: QuizChapter[];
}

export const Quiz: React.FC<QuizProps> = ({
  selectedClass,
  setSelectedClass,
  user,
  onSaveProgress,
  completedQuizzes,
  setActiveTab,
  quizzes = [],
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeQuiz, setActiveQuiz] = useState<QuizChapter | null>(null);

  // Filter quizzes from Firestore
  const filteredQuizzes = quizzes.filter((quiz) => {
    const matchesClass = quiz.classNum === selectedClass;
    const matchesSubject = selectedSubject === "all" || quiz.subjectId === selectedSubject;
    const matchesSearch =
      quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quiz.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesSubject && matchesSearch;
  });

  const getSubjectName = (subId: SubjectId) => {
    return SUBJECTS.find((s) => s.id === subId)?.name || subId;
  };

  const isCompleted = (quizId: string) => {
    const comp = completedQuizzes.find((q) => q.quizId === quizId);
    return comp ? comp.score : null;
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {!activeQuiz ? (
        /* Quiz list */
        <div className="space-y-8 animate-in fade-in duration-300">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 md:text-2xl dark:text-white">
                CBSE Smart Quizzes
              </h2>
              <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">
                Chapterwise multiple choice revision tests with instant explanations. Save scores & level up!
              </p>
            </div>

            {/* Quick Class Selector */}
            <div className="flex items-center space-x-1.5 rounded-2xl bg-slate-100/80 p-1 dark:bg-slate-800">
              {[8, 9, 10].map((num) => (
                <button
                  key={num}
                  onClick={() => setSelectedClass(num as CBSEClass)}
                  className={`rounded-xl px-4 py-2 text-xs font-extrabold transition-all active:scale-95 duration-150 ${
                    selectedClass === num
                      ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950"
                      : "text-slate-500 hover:text-slate-850 dark:hover:text-slate-300"
                  }`}
                >
                  Class {num}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Challenge Widget */}
          <div className="rounded-3xl border border-amber-100 bg-amber-50/40 p-5 dark:border-amber-950/20 dark:bg-amber-950/10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start space-x-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                  <Zap className="h-5 w-5 fill-amber-500" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider">
                    Today's Active Study Challenge
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Test your understanding in Mathematics Quadratic Equations! Complete the challenge and earn +100 bonus XP.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  const challengeQuiz = quizzes.find((q) => q.id === "quiz-maths-10-quad") || QUIZ_CHAPTERS.find((q) => q.id === "quiz-maths-10-quad");
                  if (challengeQuiz) setActiveQuiz(challengeQuiz);
                }}
                className="rounded-2xl bg-slate-900 text-white px-5 py-2.5 text-xs font-extrabold hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 transition-all active:scale-95 shrink-0"
              >
                Start Challenge
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid gap-3 sm:grid-cols-3">
            {/* Search Input */}
            <div className="relative sm:col-span-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search chapters or topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs focus:border-slate-900 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>

            {/* Subject Filters scroll */}
            <div className="sm:col-span-2 flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedSubject("all")}
                className={`rounded-2xl px-4 py-2 text-xs font-bold shrink-0 transition-all ${
                  selectedSubject === "all"
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                }`}
              >
                All Subjects
              </button>
              {SUBJECTS.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setSelectedSubject(sub.id)}
                  className={`rounded-2xl px-4 py-2 text-xs font-bold shrink-0 transition-all ${
                    selectedSubject === sub.id
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>

          {/* Quizzes List Cards */}
          {filteredQuizzes.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredQuizzes.map((quiz) => {
                const previousScore = isCompleted(quiz.id);
                const isDiffEasy = quiz.difficulty === "Easy";
                const isDiffMedium = quiz.difficulty === "Medium";

                return (
                  <div
                    key={quiz.id}
                    className="group relative flex flex-col justify-between rounded-3xl border border-slate-100 bg-white p-6 shadow-xs hover:border-slate-350 hover:shadow-xl transition-all duration-300 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-600 uppercase dark:bg-blue-950/40 dark:text-blue-400 font-display">
                          {getSubjectName(quiz.subjectId)}
                        </span>
                        
                        <span className={`rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                          isDiffEasy 
                            ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400" 
                            : isDiffMedium 
                            ? "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400" 
                            : "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400"
                        }`}>
                          {quiz.difficulty}
                        </span>
                      </div>

                      <h3 className="mt-4 text-sm font-extrabold text-slate-950 md:text-base dark:text-white leading-snug font-display">
                        {quiz.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {quiz.description}
                      </p>

                      <div className="mt-4 flex items-center space-x-4 text-xs font-semibold text-slate-400 uppercase tracking-wide">
                        <span>• {quiz.questions.length} MCQ Questions</span>
                        <span>• +{quiz.questions.length * 20} Max XP</span>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-50 pt-4 dark:border-slate-800/60">
                      <div>
                        {previousScore !== null ? (
                          <div className="flex items-center space-x-1">
                            <Award className="h-4 w-4 text-emerald-500" />
                            <span className="text-[10px] font-black text-emerald-600 uppercase">
                              Best Score: {previousScore}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400 uppercase">
                            Not taken yet
                          </span>
                        )}
                      </div>
                      
                      <button
                        onClick={() => setActiveQuiz(quiz)}
                        className="flex items-center space-x-1.5 rounded-2xl bg-slate-900 text-white px-5 py-2.5 text-xs font-bold shadow-xs hover:bg-slate-850 active:scale-95 transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>{previousScore !== null ? "Retake Quiz" : "Start Quiz"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Empty State */
            <div className="rounded-3xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800">
              <Trophy className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-700 animate-pulse" />
              <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">No Quizzes Found</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                We are actively uploading quizzes for Class {selectedClass}. Tell Nova Study Genius AI to build a custom test for you right now!
              </p>
              <button
                onClick={() => setActiveTab("assistant")}
                className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                Tell AI Tutor to Create Quiz
              </button>
            </div>
          )}

          {/* AdSense Placement */}
          <AdSenseMock slot="quizzes-list" />

        </div>
      ) : (
        /* Interactive Quiz Runner */
        <div className="animate-in fade-in duration-300">
          <QuizRunner
            quiz={activeQuiz}
            onClose={() => setActiveQuiz(null)}
            user={user}
            onSaveProgress={async (percentage, xpEarned) => {
              await onSaveProgress(activeQuiz.id, activeQuiz.title, percentage, xpEarned);
            }}
          />
        </div>
      )}
    </div>
  );
};

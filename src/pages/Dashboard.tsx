import React, { useState } from "react";
import { UserProgress, CBSEClass, NoteChapter, PdfDocument } from "../types";
import { NOTE_CHAPTERS, PDF_DOCUMENTS, SUBJECTS } from "../data/cbseData";
import { Trophy, Calendar, Award, BookOpen, Clock, Heart, ArrowRight, Library, FileText, CheckCircle2, User, ChevronRight, Zap, Sparkles } from "lucide-react";
import { AdSenseMock } from "../components/AdSenseMock";

interface DashboardProps {
  user: any | null;
  progress: UserProgress | null;
  setActiveTab: (tab: string) => void;
  onClearProgress: () => void;
  notes?: NoteChapter[];
  pdfs?: PdfDocument[];
}

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  progress,
  setActiveTab,
  onClearProgress,
  notes = [],
  pdfs = [],
}) => {
  const [selectedDashboardClass, setSelectedDashboardClass] = useState<CBSEClass>(10);
  const [dailyTasks, setDailyTasks] = useState([
    { id: "task-1", label: "Solve Mathematics Quadratic Equations Quiz", done: false },
    { id: "task-2", label: "Read Social Science Nationalism in Europe chapter", done: false },
    { id: "task-3", label: "Ask Nova Study Genius AI 2 questions", done: false },
  ]);

  const toggleTask = (id: string) => {
    setDailyTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  // Load completed sections from localStorage
  const completedSections = React.useMemo(() => {
    try {
      const saved = localStorage.getItem("nova_completed_sections");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }, []);

  // Calculate learning progress parameters
  const progressStats = React.useMemo(() => {
    const allNotes = notes.length > 0 ? notes : NOTE_CHAPTERS;
    const classChapters = allNotes.filter((chap) => chap.classNum === selectedDashboardClass);
    if (classChapters.length === 0) return { percent: 0, completedCount: 0, totalCount: 0 };

    let totalSections = 0;
    let completedSectionsCount = 0;
    let completedChaptersCount = 0;

    classChapters.forEach((chap) => {
      const totalSect = chap.sections?.length || 0;
      totalSections += totalSect;

      const list = completedSections[chap.id];
      if (list) {
        const completedSect = list.slice(0, totalSect).filter(Boolean).length;
        completedSectionsCount += completedSect;
        if (completedSect === totalSect && totalSect > 0) {
          completedChaptersCount++;
        }
      }
    });

    const percent = totalSections > 0 ? Math.round((completedSectionsCount / totalSections) * 100) : 0;
    return {
      percent,
      completedCount: completedChaptersCount,
      totalCount: classChapters.length,
    };
  }, [selectedDashboardClass, completedSections, notes]);

  // Recommended chapters for the selected Class that are not 100% completed
  const recommendedChapters = React.useMemo(() => {
    const allNotes = notes.length > 0 ? notes : NOTE_CHAPTERS;
    const classChapters = allNotes.filter((chap) => chap.classNum === selectedDashboardClass);
    return classChapters
      .filter((chap) => {
        const list = completedSections[chap.id];
        if (!list) return true;
        const totalSect = chap.sections?.length || 0;
        const completedSect = list.slice(0, totalSect).filter(Boolean).length;
        return completedSect < totalSect;
      })
      .slice(0, 3); // show top 3 suggestions
  }, [selectedDashboardClass, completedSections, notes]);

  // Recently Viewed notes tracking (Continue Learning)
  const recentlyReadNotes = React.useMemo(() => {
    try {
      const saved = localStorage.getItem("nova_recent_notes");
      if (!saved) return [];
      const ids: string[] = JSON.parse(saved);
      // Filter chapters that have been viewed and match the selected class
      const allNotes = notes.length > 0 ? notes : NOTE_CHAPTERS;
      return allNotes.filter((chap) => ids.includes(chap.id) && chap.classNum === selectedDashboardClass);
    } catch {
      return [];
    }
  }, [selectedDashboardClass, notes]);

  // Unlockable Badges list
  const achievementsList = React.useMemo(() => {
    if (!progress) return [];
    
    // total completed sections count
    let totalCompletedSect = 0;
    Object.values(completedSections).forEach((list: any) => {
      if (Array.isArray(list)) {
        totalCompletedSect += list.filter(Boolean).length;
      }
    });

    return [
      {
        id: "badge-1",
        title: "First Step",
        desc: "Active account initialized on Nova",
        unlocked: true,
        icon: "🎓",
        color: "bg-emerald-500",
      },
      {
        id: "badge-2",
        title: "Streak Starter",
        desc: "Study active for 3+ days",
        unlocked: progress.streak >= 3,
        icon: "⚡",
        color: "bg-blue-500",
      },
      {
        id: "badge-3",
        title: "Quiz Champion",
        desc: "Achieved 100% score on any quiz",
        unlocked: progress.completedQuizzes.some((q) => q.score === 100),
        icon: "🏆",
        color: "bg-amber-500",
      },
      {
        id: "badge-4",
        title: "Avid Reader",
        desc: "Read 3+ chapter sections",
        unlocked: totalCompletedSect >= 3,
        icon: "📚",
        color: "bg-purple-500",
      },
      {
        id: "badge-5",
        title: "Math Whiz",
        desc: "Scored 80%+ on any math quiz",
        unlocked: progress.completedQuizzes.some(
          (q) => q.score >= 80 && q.quizTitle.toLowerCase().includes("math")
        ),
        icon: "🛡️",
        color: "bg-rose-500",
      },
      {
        id: "badge-6",
        title: "Science Explorer",
        desc: "Scored 80%+ on any science quiz",
        unlocked: progress.completedQuizzes.some(
          (q) => q.score >= 80 && q.quizTitle.toLowerCase().includes("science")
        ),
        icon: "🔬",
        color: "bg-cyan-500",
      },
    ];
  }, [progress, completedSections]);

  if (!progress) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center animate-in fade-in duration-300">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-900 dark:bg-slate-800 dark:text-white animate-bounce">
          <User className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-sm font-black text-slate-900 dark:text-white font-display">Active Student Account Required</h3>
        <p className="mt-1.5 text-xs text-slate-500 max-w-sm mx-auto dark:text-slate-400">
          Create an account or login to track your daily streaks, log quiz histories, and bookmark CBSE study materials.
        </p>
        <button
          onClick={() => setActiveTab("auth")}
          className="mt-6 rounded-2xl bg-slate-900 text-white px-6 py-2.5 text-xs font-bold shadow-md hover:bg-slate-850 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 transition-all"
        >
          Sign In Now
        </button>
      </div>
    );
  }

  // Get Rank based on XP
  const getRank = (xp: number) => {
    if (xp >= 1000) return { title: "Supernova Scholar", badge: "Gold Diamond", bg: "from-amber-500 to-orange-600" };
    if (xp >= 500) return { title: "Star Achiever", badge: "Platinum Star", bg: "from-slate-900 to-slate-800" };
    if (xp >= 200) return { title: "Bright Scholar", badge: "Silver Badge", bg: "from-slate-850 to-slate-750" };
    return { title: "Aspiring Genius", badge: "Bronze Badge", bg: "from-slate-500 to-slate-750" };
  };

  const rank = getRank(progress.xp);

  // Map saved notes and PDFs
  const savedChapters = (notes.length > 0 ? notes : NOTE_CHAPTERS).filter((c) => progress.savedNotes.includes(c.id));
  const savedPdfs = (pdfs.length > 0 ? pdfs : PDF_DOCUMENTS).filter((p) => progress.savedPdfs.includes(p.id));

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-6 sm:px-6 lg:px-8 animate-in fade-in duration-300 space-y-8">
      
      {/* Class Switch Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mr-2">Track Class:</span>
        {([8, 9, 10] as CBSEClass[]).map((cNum) => (
          <button
            key={cNum}
            onClick={() => setSelectedDashboardClass(cNum)}
            className={`rounded-2xl px-5 py-2.5 text-xs font-black transition-all active:scale-95 min-h-[44px] flex items-center justify-center ${
              selectedDashboardClass === cNum
                ? "bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-900"
                : "bg-slate-150/55 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-350 dark:hover:bg-slate-750"
            }`}
          >
            Class {cNum} CBSE
          </button>
        ))}
      </div>

      {/* Student Intro card */}
      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr ${rank.bg} text-white text-lg font-black shadow-md`}>
              {user.displayName ? user.displayName.slice(0, 2).toUpperCase() : "NG"}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="text-base font-black text-slate-950 md:text-lg dark:text-white font-display">
                  {user.displayName || "Novian Student"}
                </h2>
                <span className={`rounded-md bg-gradient-to-tr ${rank.bg} px-2 py-0.5 text-[9px] font-black text-white uppercase`}>
                  {rank.badge}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {user.email || "Guest Scholar Account"} • CBSE Class Aspirant
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 sm:text-right">
            <div>
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rank Status</span>
              <span className="text-sm font-black text-slate-900 dark:text-white font-display">{rank.title}</span>
            </div>
          </div>
        </div>
      </div>

      {/* CBSE Learning Progress Bar & Summary */}
      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase block">NCERT Chapter Tracker</span>
            <h3 className="text-base font-black text-slate-950 dark:text-white font-display mt-0.5">
              Class {selectedDashboardClass} Syllabus Completion
            </h3>
          </div>
          <div className="sm:text-right">
            <span className="text-xl font-black text-slate-950 dark:text-white font-display">{progressStats.percent}%</span>
            <span className="block text-[10px] text-slate-400 font-bold uppercase mt-0.5">
              {progressStats.completedCount} / {progressStats.totalCount} Chapters Read
            </span>
          </div>
        </div>
        <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-500"
            style={{ width: `${progressStats.percent}%` }}
          />
        </div>
      </div>

      {/* Recommended Notes / Chapters Section */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div>
          <h3 className="text-sm font-black text-slate-950 uppercase tracking-wide dark:text-white flex items-center space-x-1.5 font-display">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>Recommended CBSE Chapters</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            High-yield NCERT notes and textbook solutions selected for Class {selectedDashboardClass} CBSE exam prep.
          </p>
        </div>

        {recommendedChapters.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-3 pt-1">
            {recommendedChapters.map((chap) => {
              const subName = SUBJECTS.find(s => s.id === chap.subjectId)?.name || chap.subjectId;
              return (
                <div
                  key={chap.id}
                  onClick={() => {
                    setActiveTab("notes");
                  }}
                  className="group flex flex-col justify-between cursor-pointer rounded-2xl border border-slate-100 p-4 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-850/50 hover:bg-white dark:hover:bg-slate-800/60 transition-all hover:shadow-sm"
                >
                  <div>
                    <span className="inline-block rounded-md bg-slate-200/60 dark:bg-slate-750 px-2 py-0.5 text-[9px] font-black text-slate-700 dark:text-slate-300 uppercase mb-2">
                      {subName}
                    </span>
                    <h4 className="text-xs font-black text-slate-850 dark:text-slate-200 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                      {chap.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                      {chap.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[10px] font-bold text-slate-500">
                    <span className="flex items-center space-x-1">
                      <Clock className="h-3 w-3 shrink-0" />
                      <span>{chap.readingTime || "12 min"}</span>
                    </span>
                    <span className="text-blue-600 dark:text-blue-400 flex items-center space-x-0.5 group-hover:translate-x-0.5 transition-transform">
                      <span>Study</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50/55 p-4 text-center dark:bg-slate-850/30">
            <span className="text-xs text-slate-400 font-bold">🎉 Brilliant! You've read all available chapters for CBSE Class {selectedDashboardClass}!</span>
          </div>
        )}
      </div>

      {/* Achievements & Badges */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div>
          <h3 className="text-sm font-black text-slate-950 uppercase tracking-wide dark:text-white flex items-center space-x-1.5 font-display">
            <Award className="h-4 w-4 text-purple-500" />
            <span>CBSE Learning Achievements</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Study notes and complete chapterwise quizzes to unlock special recognition badges.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6 pt-1">
          {achievementsList.map((badge) => (
            <div
              key={badge.id}
              className={`relative overflow-hidden rounded-2xl border p-4 text-center transition-all flex flex-col items-center justify-center ${
                badge.unlocked
                  ? "bg-slate-50/50 border-slate-200/80 dark:bg-slate-850/40 dark:border-slate-850 opacity-100"
                  : "bg-slate-100/30 border-slate-100 dark:bg-slate-900/10 dark:border-slate-900 opacity-40 select-none"
              }`}
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl text-xl shadow-xs mb-2.5 ${badge.unlocked ? badge.color : "bg-slate-200 dark:bg-slate-850"}`}>
                {badge.icon}
              </div>
              <span className="block text-xs font-black text-slate-850 dark:text-slate-200 leading-tight">
                {badge.title}
              </span>
              <span className="block text-[8.5px] font-medium text-slate-400 mt-1 leading-snug">
                {badge.desc}
              </span>
              {!badge.unlocked && (
                <div className="absolute inset-0 bg-slate-900/5 dark:bg-slate-950/20 flex items-center justify-center">
                  <span className="bg-slate-900/80 text-white rounded-md text-[9px] font-extrabold uppercase px-1.5 py-0.5 tracking-wider backdrop-blur-xs">Locked</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {/* Streak card */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 font-display">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Daily Streak</span>
          <div className="mt-1 flex items-baseline space-x-1.5">
            <span className="text-xl font-black text-slate-900 dark:text-white">{progress.streak}</span>
            <span className="text-xs font-semibold text-slate-500">Days Active</span>
          </div>
          <div className="mt-2.5 flex items-center space-x-1 text-[10px] font-bold text-slate-600 uppercase dark:text-slate-450">
            <Clock className="h-3.5 w-3.5" />
            <span>Keep it up!</span>
          </div>
        </div>

        {/* XP card */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 font-display">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Study XP</span>
          <div className="mt-1 flex items-baseline space-x-1.5">
            <span className="text-xl font-black text-slate-900 dark:text-white">{progress.xp}</span>
            <span className="text-xs font-semibold text-slate-500">Points</span>
          </div>
          <div className="mt-2.5 flex items-center space-x-1 text-[10px] font-bold text-amber-500 uppercase">
            <Trophy className="h-3.5 w-3.5" />
            <span>Rank: {rank.title}</span>
          </div>
        </div>

        {/* Quizzes card */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 font-display">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Quizzes Done</span>
          <div className="mt-1 flex items-baseline space-x-1.5">
            <span className="text-xl font-black text-slate-900 dark:text-white">{progress.completedQuizzes.length}</span>
            <span className="text-xs font-semibold text-slate-500">Chapters</span>
          </div>
          <div className="mt-2.5 flex items-center space-x-1 text-[10px] font-bold text-slate-600 uppercase dark:text-slate-450">
            <Award className="h-3.5 w-3.5" />
            <span>Success Rate</span>
          </div>
        </div>

        {/* Bookmarks count */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 font-display">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">My Library</span>
          <div className="mt-1 flex items-baseline space-x-1.5">
            <span className="text-xl font-black text-slate-900 dark:text-white">
              {progress.savedNotes.length + progress.savedPdfs.length}
            </span>
            <span className="text-xs font-semibold text-slate-500">Saved</span>
          </div>
          <div className="mt-2.5 flex items-center space-x-1 text-[10px] font-bold text-slate-600 uppercase dark:text-slate-450">
            <Heart className="h-3.5 w-3.5" />
            <span>Offline Ready</span>
          </div>
        </div>
      </div>

      {/* Daily Study Checklists & Bookmarks */}
      <div className="grid gap-6 md:grid-cols-3">
        
        {/* Daily Study Target Tasks */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs md:col-span-2 dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div>
            <h3 className="text-sm font-black text-slate-950 uppercase tracking-wide dark:text-white font-display">
              Daily Study Targets
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Achieve high marks by structuring everyday micro milestones.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {dailyTasks.map((t) => (
              <div
                key={t.id}
                onClick={() => toggleTask(t.id)}
                className="flex cursor-pointer items-start space-x-3 rounded-xl border border-slate-100 p-3.5 hover:bg-slate-50/50 transition-colors dark:border-slate-850 dark:hover:bg-slate-800/20"
              >
                <div className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border transition-all ${
                  t.done
                    ? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900"
                    : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800"
                }`}>
                  {t.done && <CheckCircle2 className="h-4.5 w-4.5" />}
                </div>
                <span className={`text-xs font-semibold leading-relaxed ${
                  t.done ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-300"
                }`}>
                  {t.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Level Up progress card */}
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-6 text-white space-y-4 relative overflow-hidden">
          <div className="absolute right-0 top-0 h-48 w-48 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
            <Zap className="h-5 w-5 fill-white" />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider font-display">Level Up Path</h4>
            <p className="text-xs text-slate-300 mt-1">
              You are currently an **{rank.title}**. Reach **500 XP** to unlock **Star Achiever** rank and earn the premium badge of CBSE prep!
            </p>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold text-slate-300">
              <span>Progress to Next Rank</span>
              <span>{progress.xp} / 500 XP</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-amber-500"
                style={{ width: `${Math.min((progress.xp / 500) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

      </div>

      {/* Bookmarked/Saved items lists */}
      <div className="grid gap-6 md:grid-cols-2">
        
        {/* Bookmarked notes list */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h3 className="text-sm font-black text-slate-950 uppercase tracking-wide dark:text-white flex items-center space-x-1.5 font-display">
            <BookOpen className="h-4 w-4 text-slate-800 dark:text-slate-350" />
            <span>Bookmarked Chapters</span>
          </h3>

          {savedChapters.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {savedChapters.map((chap) => (
                <div
                  key={chap.id}
                  onClick={() => setActiveTab("notes")}
                  className="flex cursor-pointer items-center justify-between py-3 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group"
                >
                  <div>
                    <span className="block text-xs font-bold text-slate-850 dark:text-slate-200">
                      {chap.title}
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">
                      Class {chap.classNum} CBSE Notes
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 group-hover:translate-x-0.5 transition-transform" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4 dark:text-slate-500 leading-relaxed">
              No bookmarked chapters yet. While reading study notes, click the Bookmark icon to save them here for offline access!
            </p>
          )}
        </div>

        {/* Downloaded PDFs */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h3 className="text-sm font-black text-slate-950 uppercase tracking-wide dark:text-white flex items-center space-x-1.5">
            <Library className="h-4 w-4 text-purple-500" />
            <span>Saved Mock Sample Papers</span>
          </h3>

          {savedPdfs.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {savedPdfs.map((pdf) => (
                <div
                  key={pdf.id}
                  onClick={() => setActiveTab("pdf")}
                  className="flex cursor-pointer items-center justify-between py-3 hover:text-purple-600 dark:hover:text-purple-400 transition-colors group"
                >
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4 text-rose-500 shrink-0" />
                    <div>
                      <span className="block text-xs font-bold text-slate-850 dark:text-slate-200 truncate max-w-56">
                        {pdf.title}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">
                        {pdf.size} • PDF Guide
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 group-hover:translate-x-0.5 transition-transform" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4 dark:text-slate-500 leading-relaxed">
              No saved PDFs yet. Visit the PDF Library to download sample worksheets and previous year board papers.
            </p>
          )}
        </div>

      </div>

      {/* Quizzes Taken History */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <h3 className="text-sm font-black text-slate-950 uppercase tracking-wide dark:text-white flex items-center space-x-1.5">
          <Trophy className="h-4 w-4 text-amber-500" />
          <span>My Quiz Records</span>
        </h3>

        {progress.completedQuizzes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider dark:bg-slate-800/40 dark:text-slate-500">
                <tr>
                  <th className="px-4 py-2">Quiz Topic</th>
                  <th className="px-4 py-2">Score achieved</th>
                  <th className="px-4 py-2">Points gained</th>
                  <th className="px-4 py-2">Completion date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {progress.completedQuizzes.map((q, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                    <td className="px-4 py-3 font-bold text-slate-850 dark:text-slate-200">
                      {q.quizTitle}
                    </td>
                    <td className="px-4 py-3 font-extrabold text-blue-600 dark:text-blue-400">
                      {q.score}%
                    </td>
                    <td className="px-4 py-3 font-bold text-amber-500">
                      +{q.xpEarned} XP
                    </td>
                    <td className="px-4 py-3 text-slate-400 font-semibold">
                      {q.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-4 dark:text-slate-500 leading-relaxed">
            You haven't completed any quizzes yet. Go to the Quizzes tab and practice chapterwise tests to track your scoring trends here!
          </p>
        )}
      </div>

      {/* AdSense Placement */}
      <AdSenseMock slot="dashboard-analytics" />

      {/* Reset progress button */}
      <div className="flex justify-end">
        <button
          onClick={() => {
            if (confirm("Are you sure you want to reset all your streak points, quiz logs, and bookmarked materials? This action is irreversible.")) {
              onClearProgress();
            }
          }}
          className="text-[10px] font-extrabold tracking-wider text-rose-500 hover:underline uppercase"
        >
          Reset All Student Data
        </button>
      </div>

    </div>
  );
};

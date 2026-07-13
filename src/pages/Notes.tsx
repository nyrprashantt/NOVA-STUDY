import React, { useState, useEffect, useRef } from "react";
import { NoteChapter, CBSEClass, SubjectId } from "../types";
import { SUBJECTS } from "../data/cbseData";
import { 
  BookOpen, 
  Search, 
  ArrowLeft, 
  Bookmark, 
  BookmarkCheck, 
  Calendar, 
  Eye, 
  GraduationCap, 
  ArrowRight, 
  HelpCircle, 
  Clock, 
  Sparkles, 
  ChevronRight, 
  Share2, 
  Download, 
  FileText, 
  AlertOctagon, 
  TrendingUp, 
  Flame, 
  Lightbulb, 
  MessageSquare, 
  Send, 
  Loader2,
  Check,
  Award,
  Layers,
  ChevronDown,
  X
} from "lucide-react";
import { updateSEO } from "../lib/seo";

interface NotesProps {
  selectedClass: CBSEClass;
  setSelectedClass: (c: CBSEClass) => void;
  notes: NoteChapter[];
  savedNotes: string[];
  onToggleBookmarkNote: (noteId: string) => void;
  setActiveTab: (tab: string) => void;
  onDownloadPdf?: (pdfId: string) => void;
  onAskAI?: (subjectId: SubjectId, chapterId: string, promptText: string) => void;
}

export const Notes: React.FC<NotesProps> = ({
  selectedClass,
  setSelectedClass,
  notes,
  savedNotes,
  onToggleBookmarkNote,
  setActiveTab,
  onDownloadPdf,
  onAskAI,
}) => {
  // Navigation states mirroring: Choose Class -> Choose Subject -> Choose Chapter -> Read Notes
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(null);
  const [activeChapter, setActiveChapter] = useState<NoteChapter | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSectionIdx, setActiveSectionIdx] = useState<number>(0);
  
  // Real-time scrolling progress
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (!activeChapter) {
      setScrollProgress(0);
      return;
    }

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const scrolled = (window.scrollY / docHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, scrolled)));
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [activeChapter]);

  // Share & copy states
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);

  // Ask AI sidebar states
  const [showAiChat, setShowAiChat] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiChatHistory, setAiChatHistory] = useState<{ role: "user" | "model"; text: string }[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Premium reading progress and mobile menu drawer states
  const [showMobileToc, setShowMobileToc] = useState(false);
  const [completedSections, setCompletedSections] = useState<Record<string, boolean[]>>(() => {
    try {
      const saved = localStorage.getItem("nova_completed_sections");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Recently Viewed notes tracking
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("nova_recent_notes");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const renderHighlightedText = (text: string) => {
    const keywords = [
      "quadratic equation",
      "discriminant",
      "real roots",
      "Standard form",
      "Law of Conservation of Mass",
      "Redox",
      "Oxidation",
      "Reduction",
      "Corrosion",
      "Rancidity",
      "Evaporation",
      "Solids",
      "Liquids",
      "Gases",
      "Remainder Theorem",
      "Factor Theorem",
      "Polynomial",
      "linear polynomial"
    ];

    let result = text;
    keywords.forEach((word) => {
      const regex = new RegExp(`\\b(${word})\\b`, "gi");
      result = result.replace(regex, `__HIGHLIGHT_START__$1__HIGHLIGHT_END__`);
    });

    const parts = result.split(/__HIGHLIGHT_START__|__HIGHLIGHT_END__/);
    return parts.map((part, idx) => {
      if (idx % 2 === 1) {
        return (
          <span 
            key={idx} 
            className="inline px-1 py-0.5 rounded-sm bg-blue-500/10 border-b-2 border-blue-500 text-blue-700 dark:text-blue-300 font-extrabold cursor-help transition-all" 
            title="Syllabus Core Definition Term"
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  const toggleSectionCompleted = (chapterId: string, sectionIdx: number, totalSections: number) => {
    setCompletedSections((prev) => {
      const current = prev[chapterId] ? [...prev[chapterId]] : Array(totalSections).fill(false);
      while (current.length < totalSections) {
        current.push(false);
      }
      current[sectionIdx] = !current[sectionIdx];
      const updated = { ...prev, [chapterId]: current };
      localStorage.setItem("nova_completed_sections", JSON.stringify(updated));
      return updated;
    });
  };

  const getChapterProgress = (chapterId: string, totalSections: number) => {
    const list = completedSections[chapterId];
    if (!list) return 0;
    const completedCount = list.filter(Boolean).length;
    return Math.round((completedCount / totalSections) * 100);
  };

  const getEstimatedTimeLeft = (chapter: NoteChapter) => {
    const totalSections = chapter.sections.length;
    const progressPercent = getChapterProgress(chapter.id, totalSections);
    const totalMins = parseInt(chapter.readingTime || "12");
    const minsLeft = Math.max(0, Math.round(totalMins * (1 - progressPercent / 100)));
    return minsLeft;
  };

  // Sync scroll to top when active chapter or subject changes
  useEffect(() => {
    window.scrollTo(0, 0);
    if (activeChapter) {
      // Add to recently viewed
      setRecentlyViewedIds((prev) => {
        const next = [activeChapter.id, ...prev.filter((id) => id !== activeChapter.id)].slice(0, 4);
        localStorage.setItem("nova_recent_notes", JSON.stringify(next));
        return next;
      });

      // Set chapter-specific SEO & Schema
      updateSEO({
        title: `${activeChapter.title} - CBSE Class ${activeChapter.classNum} Revision Notes`,
        description: `${activeChapter.title} complete textbook revision notes for CBSE Class ${activeChapter.classNum} ${getSubjectName(activeChapter.subjectId)}. Solve solved formulas, exam tips, and textbook exemplars.`,
        classNum: activeChapter.classNum,
        subject: getSubjectName(activeChapter.subjectId),
        chapter: activeChapter.title,
        type: "article"
      });

      // Initialize AI Chat with custom greeting
      setAiChatHistory([
        {
          role: "model",
          text: `👋 Namaste! I am **Nova Study Genius**, your personalized CBSE Class ${activeChapter.classNum} study coach.\n\nI have fully loaded the contents of **"${activeChapter.title}"** into my memory bank. You can ask me to:\n1. 📐 Explain any equation or complex term in simple English, Hindi, or Sanskrit.\n2. 📝 Draft a quick 3-question self-evaluation quiz with answers.\n3. 💡 Teach you exam scoring tricks for this chapter.\n\nWhat would you like to clarify first?`
        }
      ]);
    } else {
      // Standard page SEO
      updateSEO({
        title: "CBSE Syllabus Chapter Notes & Revisions",
        description: "India's highest rated mobile-first school revision portal. Access premium revision guides for CBSE Classes 8, 9, and 10 in all subjects."
      });
    }
  }, [activeChapter, selectedSubject, selectedClass]);

  // Scroll Chat to bottom
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [aiChatHistory, isAiThinking]);

  const getSubjectName = (subId: SubjectId) => {
    return SUBJECTS.find((s) => s.id === subId)?.name || subId;
  };

  const getSubjectColor = (subId: SubjectId) => {
    const colors: Record<SubjectId, { bg: string, text: string, border: string, accent: string }> = {
      maths: { bg: "bg-blue-50 dark:bg-blue-950/40", text: "text-blue-600 dark:text-blue-400", border: "border-blue-100 dark:border-blue-900/40", accent: "from-blue-600 to-indigo-600" },
      science: { bg: "bg-emerald-50 dark:bg-emerald-950/40", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-100 dark:border-emerald-900/40", accent: "from-emerald-500 to-teal-600" },
      social_science: { bg: "bg-amber-50 dark:bg-amber-950/40", text: "text-amber-600 dark:text-amber-400", border: "border-amber-100 dark:border-amber-900/40", accent: "from-amber-500 to-red-500" },
      english: { bg: "bg-violet-50 dark:bg-violet-950/40", text: "text-violet-600 dark:text-violet-400", border: "border-violet-100 dark:border-violet-900/40", accent: "from-violet-500 to-purple-600" },
      hindi: { bg: "bg-rose-50 dark:bg-rose-950/40", text: "text-rose-600 dark:text-rose-400", border: "border-rose-100 dark:border-rose-900/40", accent: "from-rose-500 to-pink-600" },
      sanskrit: { bg: "bg-orange-50 dark:bg-orange-950/40", text: "text-orange-600 dark:text-orange-400", border: "border-orange-100 dark:border-orange-900/40", accent: "from-orange-500 to-amber-600" },
      it: { bg: "bg-cyan-50 dark:bg-cyan-950/40", text: "text-cyan-600 dark:text-cyan-400", border: "border-cyan-100 dark:border-cyan-900/40", accent: "from-cyan-500 to-blue-600" },
    };
    return colors[subId] || { bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-100", accent: "from-slate-600 to-slate-800" };
  };

  // Filter note chapters
  const filteredChapters = notes.filter((chap) => {
    const matchesClass = chap.classNum === selectedClass;
    const matchesSubject = !selectedSubject || chap.subjectId === selectedSubject;
    const matchesSearch =
      chap.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chap.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesSubject && matchesSearch;
  });

  // Handle Note Share action
  const handleShareNote = (e: React.MouseEvent, note: NoteChapter) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}?tab=notes&class=${note.classNum}&subject=${note.subjectId}&chapter=${note.id}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedNoteId(note.id);
    setTimeout(() => setCopiedNoteId(null), 2500);
  };

  // Mock secure download
  const handleDownloadPdfFile = (e: React.MouseEvent, note: NoteChapter) => {
    e.stopPropagation();
    if (onDownloadPdf) {
      onDownloadPdf(note.id);
    }
    
    // safe stream download
    const content = `
=========================================
NOVA LEARN GENIUS - EXCLUSIVE CBSE STUDY GUIDE
=========================================
Chapter Name: ${note.title}
Subject: ${getSubjectName(note.subjectId)}
Class: CBSE Class ${note.classNum}
Est Reading Time: ${note.readingTime || "12 min"}
Difficulty Index: ${note.difficulty || "Medium"}
-----------------------------------------
Official board preparation study guide content is ready. 
Use this syllabus summary to maximize your CBSE school percentage.
Downloaded securely via Google Cloud.

Contact Support: pratikmaurya019@gmail.com
Instagram: @exe.pratik
=========================================
`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${note.title.replace(/\s+/g, "_")}_Notes_Class${note.classNum}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Chat with Gemini API about Chapter
  const handleSendAiMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || isAiThinking || !activeChapter) return;

    const userMessage = aiPrompt.trim();
    setAiPrompt("");
    setAiChatHistory((prev) => [...prev, { role: "user", text: userMessage }]);
    setIsAiThinking(true);

    try {
      // Build a hyper-contextualized prompt pre-loaded with chapter segments to restrict hallucination
      const contextBlock = `
[CHAPTER NOTES CONTEXT TO ALIGN AGAINST]
Chapter: ${activeChapter.title}
CBSE Class: ${activeChapter.classNum}
Subject: ${getSubjectName(activeChapter.subjectId)}
Summary: ${activeChapter.description}
Key Concepts: ${activeChapter.keyConcepts?.join(" | ")}
Important Points: ${activeChapter.importantPoints?.join(" | ")}
Sections: ${JSON.stringify(activeChapter.sections.map(s => ({ title: s.title, content: s.content })))}
      `;

      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Context: ${contextBlock}\n\nStudent Query: ${userMessage}`,
          chatHistory: aiChatHistory.slice(-6), // Send last 3 turns for memory
          subject: getSubjectName(activeChapter.subjectId),
          className: activeChapter.classNum.toString()
        })
      });

      const data = await response.json();
      if (response.ok && data.text) {
        setAiChatHistory((prev) => [...prev, { role: "model", text: data.text }]);
      } else {
        setAiChatHistory((prev) => [...prev, { role: "model", text: "❌ I apologize, but my network was interrupted while consulting the board study materials. Please verify your internet connection or retry in a few moments!" }]);
      }
    } catch (err) {
      setAiChatHistory((prev) => [...prev, { role: "model", text: "❌ I apologize, but my network was interrupted while consulting the board study materials. Please verify your internet connection or retry in a few moments!" }]);
    } finally {
      setIsAiThinking(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
      {activeChapter && (
        <div 
          className="fixed top-0 left-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 transition-all duration-150 z-[100] shadow-sm" 
          style={{ width: `${scrollProgress}%` }}
        />
      )}
      {/* STEP NAVIGATION BREADCRUMBS */}
      <div className="mb-6 flex items-center space-x-2 overflow-x-auto py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400 scrollbar-none border-b border-slate-100 dark:border-slate-900/60">
        <button onClick={() => { setSelectedSubject(null); setActiveChapter(null); }} className="hover:text-blue-600 transition-colors">HOME</button>
        <ChevronRight className="h-3 w-3 shrink-0" />
        <span className="text-slate-700 dark:text-slate-350 font-extrabold">CLASS {selectedClass}</span>
        
        {selectedSubject && (
          <>
            <ChevronRight className="h-3 w-3 shrink-0" />
            <button onClick={() => { setActiveChapter(null); }} className="hover:text-blue-600 transition-colors">{getSubjectName(selectedSubject)}</button>
          </>
        )}

        {activeChapter && (
          <>
            <ChevronRight className="h-3 w-3 shrink-0" />
            <span className="text-blue-600 truncate max-w-[120px]">{activeChapter.title}</span>
          </>
        )}
      </div>

      {!selectedSubject && !activeChapter ? (
        /* STEP 1 & 2: CHOOSE CLASS & CHOOSE SUBJECT */
        <div className="space-y-10 animate-in fade-in duration-300">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto space-y-3.5">
            <span className="inline-flex items-center space-x-1.5 rounded-full bg-blue-50 px-3.5 py-1 text-[10px] font-black text-blue-600 uppercase tracking-wider dark:bg-blue-950/40 dark:text-blue-400">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              <span>Smart NCERT Study Lounge</span>
            </span>
            <h2 className="text-2xl font-black text-slate-950 sm:text-3.5xl dark:text-white leading-tight">
              Classwise CBSE Study Notes
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
              Structured textbook revision logs, key points, derivations, solved exemplar problems, and instant AI check desks.
            </p>

            {/* Quick Class Selector Cards */}
            <div className="grid gap-4.5 sm:grid-cols-3 pt-6">
              {[8, 9, 10].map((num) => (
                <button
                  key={num}
                  onClick={() => setSelectedClass(num as CBSEClass)}
                  className={`relative overflow-hidden rounded-3xl border p-5 text-left transition-all duration-300 active:scale-[0.98] ${
                    selectedClass === num
                      ? "border-slate-900 bg-slate-900 text-white shadow-xl dark:border-white dark:bg-white dark:text-slate-950"
                      : "border-slate-100 bg-white text-slate-800 hover:border-slate-300 hover:shadow-md dark:border-slate-850 dark:bg-slate-900 dark:text-slate-100"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <GraduationCap className={`h-8 w-8 ${selectedClass === num ? "text-blue-400 dark:text-blue-600" : "text-blue-600"}`} />
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">NCERT SYNC</span>
                  </div>
                  <h3 className="text-lg font-black mt-5 font-display">Class {num} CBSE</h3>
                  <p className="text-[11px] opacity-70 mt-1 leading-relaxed">
                    {num === 8 && "Syllabus standards, vocabulary guides & simple equations."}
                    {num === 9 && "Foundation standards, chemical surrs & polynomials."}
                    {num === 10 && "High scores board preparation & computer cybersecurity."}
                  </p>
                  
                  {selectedClass === num && (
                    <span className="absolute bottom-3 right-3 h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* STEP 2: CHOOSE SUBJECT GRID */}
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Layers className="h-5 w-5 text-blue-600" />
                <h3 className="text-base font-black text-slate-950 dark:text-white uppercase tracking-wider font-display">Select Study Subject</h3>
              </div>
              <span className="text-[10px] font-extrabold text-slate-400">CLASS {selectedClass} PREPARATION</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SUBJECTS.map((sub) => {
                const style = getSubjectColor(sub.id);
                const chapCount = notes.filter(n => n.classNum === selectedClass && n.subjectId === sub.id).length;

                return (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedSubject(sub.id)}
                    className="group flex flex-col justify-between rounded-3xl border border-slate-100 bg-white p-5 text-left shadow-xs hover:shadow-xl hover:border-slate-350 hover:-translate-y-1 transition-all duration-300 dark:border-slate-850 dark:bg-slate-900"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`rounded-xl px-3 py-1.5 text-[9px] font-black uppercase tracking-wider ${style.bg} ${style.text}`}>
                          {sub.name}
                        </span>
                        <ChevronRight className="h-4.5 w-4.5 text-slate-350 group-hover:translate-x-1 transition-transform" />
                      </div>

                      <h4 className="text-sm font-extrabold text-slate-900 mt-5 dark:text-white">{sub.name} revision Vault</h4>
                      <p className="text-[11px] text-slate-500 mt-1.5 dark:text-slate-400">
                        {sub.id === "maths" && "Step-by-step solved algebraic theories and CBSE exemplar models."}
                        {sub.id === "science" && "Physics, Chemistry and Biology formulas, ASCII diagrams & revision notes."}
                        {sub.id === "social_science" && "History, Civics, Geography logs with chronological milestones."}
                        {sub.id === "english" && "Grammar chapters, poem breakdowns, prose summaries & exercises."}
                        {sub.id === "hindi" && "Prose explainers, grammar concepts, and CBSE questions solved."}
                        {sub.id === "sanskrit" && "Slokas translation and word meanings with deep clarity."}
                        {sub.id === "it" && "Cyber security, database management systems and computer ethics."}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-50 pt-3 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 font-extrabold">{chapCount} Chapters Loaded</span>
                      <span className="text-[10px] text-blue-600 font-black uppercase tracking-wide group-hover:underline">Explore Log ➔</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recently Viewed Notes */}
          {recentlyViewedIds.length > 0 && (
            <div className="space-y-4 pt-8 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <Flame className="h-5 w-5 text-amber-500 animate-pulse" />
                <h3 className="text-xs font-black text-slate-950 dark:text-white uppercase tracking-widest font-display">Recently Viewed Notes</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {recentlyViewedIds.map((id) => {
                  const chap = notes.find((n) => n.id === id);
                  if (!chap) return null;
                  const style = getSubjectColor(chap.subjectId);
                  return (
                    <div
                      key={chap.id}
                      onClick={() => {
                        setSelectedSubject(chap.subjectId);
                        setActiveChapter(chap);
                        setActiveSectionIdx(0);
                      }}
                      className="group flex flex-col justify-between cursor-pointer rounded-2xl border border-slate-100 bg-white p-4.5 hover:border-slate-350 dark:border-slate-850 dark:bg-slate-900 transition-all hover:shadow-md"
                    >
                      <div className="space-y-2">
                        <span className={`inline-block rounded-md px-2 py-0.5 text-[8px] font-black uppercase tracking-wider ${style.bg} ${style.text}`}>
                          {getSubjectName(chap.subjectId)}
                        </span>
                        <h4 className="text-xs font-black text-slate-850 dark:text-slate-100 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {chap.title}
                        </h4>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-850/60 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                        <span>Class {chap.classNum} NCERT</span>
                        <span className="text-blue-600 dark:text-blue-450 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                          <span>Continue</span>
                          <ChevronRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : !activeChapter ? (
        /* STEP 3: CHOOSE CHAPTER LIST */
        <div className="space-y-8 animate-in slide-in-from-bottom-5 duration-300">
          {/* Header row */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <button 
                onClick={() => setSelectedSubject(null)}
                className="flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Subjects</span>
              </button>
              <h3 className="text-xl font-black text-slate-900 mt-2 dark:text-white font-display">
                {selectedSubject ? getSubjectName(selectedSubject) : ""} Revision Chapters
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Premium note cards. Choose a chapter to read online, download offline, or query the AI Study Assistant.
              </p>
            </div>

            {/* Smart Search Inside Current subject */}
            <div className="relative font-sans md:w-72">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search chapter titles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-xs focus:outline-hidden focus:border-slate-900 dark:border-slate-850 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Chapters Cards Grid list */}
          {filteredChapters.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredChapters.map((chap) => {
                const isBookmarked = savedNotes.includes(chap.id);
                const subStyle = getSubjectColor(chap.subjectId);

                return (
                  <div
                    key={chap.id}
                    className="group relative flex flex-col justify-between rounded-3xl border border-slate-100 bg-white p-6 shadow-xs hover:border-slate-350 hover:shadow-xl transition-all duration-300 dark:border-slate-850 dark:bg-slate-900"
                  >
                    {/* Top row badges */}
                    <div className="flex items-start justify-between">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-lg px-2.5 py-1 text-[9px] font-black uppercase tracking-wider ${subStyle.bg} ${subStyle.text}`}>
                          {getSubjectName(chap.subjectId)}
                        </span>
                        <span className="rounded-lg bg-slate-50 px-2.5 py-1 text-[9px] font-extrabold text-slate-400 dark:bg-slate-800">
                          Class {chap.classNum}
                        </span>
                        {chap.isPremium && (
                          <span className="rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-2 py-0.5 text-[8px] font-black text-white uppercase tracking-wider flex items-center space-x-1 shadow-sm">
                            <Award className="h-3 w-3" />
                            <span>PREMIUM</span>
                          </span>
                        )}
                      </div>

                      {/* Bookmark Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmarkNote(chap.id);
                        }}
                        className="rounded-xl border border-slate-100 p-2 text-slate-400 hover:bg-slate-50 hover:text-blue-500 dark:border-slate-800 dark:hover:bg-slate-800 transition-colors"
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="h-4.5 w-4.5 text-blue-500 fill-blue-500 animate-pulse" />
                        ) : (
                          <Bookmark className="h-4.5 w-4.5" />
                        )}
                      </button>
                    </div>

                    {/* Chapter title & stats requested */}
                    <div className="mt-5 space-y-2">
                      <h4 className="text-base font-black text-slate-950 dark:text-white leading-snug">
                        {chap.title}
                      </h4>
                      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {chap.description}
                      </p>

                      {/* Stats list requested: Chapter name, Subject, Class, Est reading time, Difficulty */}
                      <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-50 dark:border-slate-800/50">
                        <div className="flex items-center space-x-1.5 text-[10px] font-bold text-slate-400 uppercase">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span>{chap.readingTime || "12 mins"} read</span>
                        </div>
                        <div className="flex items-center space-x-1.5 text-[10px] font-bold text-slate-400 uppercase">
                          <span className={`h-2 w-2 rounded-full ${
                            chap.difficulty === "Easy" ? "bg-emerald-500" :
                            chap.difficulty === "Hard" ? "bg-rose-500" : "bg-amber-500"
                          }`} />
                          <span>Diff: {chap.difficulty || "Medium"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons tray */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-50 dark:border-slate-800/50">
                      {/* Copy link */}
                      <button
                        onClick={(e) => handleShareNote(e, chap)}
                        className="rounded-xl border border-slate-100 p-2 text-slate-400 hover:text-blue-600 hover:bg-slate-50 dark:border-slate-800"
                        title="Share revision link"
                      >
                        {copiedNoteId === chap.id ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Share2 className="h-4 w-4" />
                        )}
                      </button>

                      <div className="flex items-center space-x-2 ml-auto">
                        {/* Download PDF button requested */}
                        <button
                          onClick={(e) => handleDownloadPdfFile(e, chap)}
                          className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 flex items-center space-x-1 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-400 transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Download PDF</span>
                        </button>

                        {/* Read online */}
                        <button
                          onClick={() => setActiveChapter(chap)}
                          className="rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-bold flex items-center space-x-1 hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-50 transition-all"
                        >
                          <span>Read Notes</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Empty subject state */
            <div className="rounded-3xl border border-dashed border-slate-200/80 py-20 text-center dark:border-slate-800">
              <BookOpen className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-700 animate-bounce" />
              <h4 className="mt-4 text-sm font-black text-slate-900 dark:text-white font-display">Syllabus Preparing...</h4>
              <p className="mt-1.5 text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                We are currently compiling official CBSE board revision notes for this subject. In the meantime, ask our active AI Assistant to summarize it!
              </p>
              <button
                onClick={() => setActiveTab("assistant")}
                className="mt-6 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-blue-700 shadow-md"
              >
                Discuss with AI Assistant
              </button>
            </div>
          )}
        </div>
      ) : (
        /* STEP 4 & 5: NOTE READER VIEW */
        <div className="grid gap-6 lg:grid-cols-4 animate-in slide-in-from-bottom-6 duration-300 relative">
          
          {/* LEFT COLUMN: TABLE OF CONTENTS & CHAPTER METRICS (STIKY NAV) */}
          <div className="lg:col-span-1 space-y-5 lg:sticky lg:top-20 lg:h-[fit-content] hidden lg:block">
            {/* Back button */}
            <button
              onClick={() => setActiveChapter(null)}
              className="w-full flex items-center space-x-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-850 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Chapter List</span>
            </button>

            {/* Note Chapter Meta Panel */}
            <div className="rounded-3xl border border-slate-100 bg-white p-5 space-y-4 dark:border-slate-850 dark:bg-slate-900">
              <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2 dark:border-slate-800">Note Information</span>
              <div className="space-y-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Class:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">CBSE Class {activeChapter.classNum}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Subject:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{getSubjectName(activeChapter.subjectId)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Duration:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{activeChapter.readingTime || "12 mins"} read</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Difficulty:</span>
                  <span className={`font-extrabold px-2 py-0.5 rounded-md text-[10px] uppercase ${
                    activeChapter.difficulty === "Easy" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20" :
                    activeChapter.difficulty === "Hard" ? "bg-rose-50 text-rose-600 dark:bg-rose-950/20" : "bg-amber-50 text-amber-600 dark:bg-amber-950/20"
                  }`}>{activeChapter.difficulty || "Medium"}</span>
                </div>
              </div>

              {/* PDF Action Inside note viewer requested */}
              <button
                onClick={(e) => handleDownloadPdfFile(e, activeChapter)}
                className="w-full rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 text-white py-3 text-xs font-bold flex items-center justify-center space-x-1.5 shadow-md shadow-rose-500/10 hover:from-rose-600"
              >
                <Download className="h-4 w-4" />
                <span>Save Chapter PDF</span>
              </button>
            </div>

            {/* TABLE OF CONTENTS - Sticky Chapter Navigation */}
            <div className="rounded-3xl border border-slate-100 bg-white p-5 space-y-4 dark:border-slate-850 dark:bg-slate-900">
              <div className="flex items-center space-x-1.5 border-b border-slate-50 pb-2 dark:border-slate-800">
                <BookOpen className="h-4.5 w-4.5 text-blue-600" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Table of Contents</span>
              </div>
              
              <div className="flex flex-col space-y-1.5">
                {activeChapter.sections.map((sec, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveSectionIdx(idx);
                      // Scroll section into view if wanted, or let tab handle it
                      const el = document.getElementById(`section-card-${idx}`);
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                    className={`text-left text-xs font-bold p-2.5 rounded-xl transition-all flex items-center space-x-2 ${
                      activeSectionIdx === idx
                        ? "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400"
                        : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${activeSectionIdx === idx ? "bg-blue-600" : "bg-slate-300"}`} />
                    <span className="truncate">{sec.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN / MAIN READER BODY */}
          <div className="lg:col-span-3 space-y-8 max-w-3xl">
            {/* Top Back/Bookmark toolbar for mobile view */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-850 lg:hidden">
              <button
                onClick={() => setActiveChapter(null)}
                className="flex items-center space-x-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                onClick={(e) => handleDownloadPdfFile(e, activeChapter)}
                className="flex items-center space-x-1 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 dark:bg-rose-950/20"
              >
                <Download className="h-4 w-4" />
                <span>PDF</span>
              </button>

              <button
                onClick={() => onToggleBookmarkNote(activeChapter.id)}
                className="flex items-center space-x-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-750 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                {savedNotes.includes(activeChapter.id) ? (
                  <BookmarkCheck className="h-4 w-4 text-blue-500 fill-blue-500" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
                <span>Bookmark</span>
              </button>
            </div>

            {/* Reading Progress Tracker Card */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                  <span>Reading Progress</span>
                  <span className="text-blue-600 dark:text-blue-400 font-black">{getChapterProgress(activeChapter.id, activeChapter.sections.length)}% Completed</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300 rounded-full"
                    style={{ width: `${getChapterProgress(activeChapter.id, activeChapter.sections.length)}%` }}
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-3 text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-3 md:pt-0 md:pl-5">
                <Clock className="h-4.5 w-4.5 text-blue-500" />
                <div>
                  <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Estimated Time Left</span>
                  <span className="text-slate-900 dark:text-white font-extrabold text-sm">{getEstimatedTimeLeft(activeChapter)} mins left</span>
                </div>
              </div>
            </div>

            {/* Chapter Identification Card */}
            <div className="rounded-3xl bg-slate-900 p-6 md:p-8 text-white relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 h-48 w-48 bg-gradient-to-tr from-blue-600 to-violet-600 rounded-full opacity-30 blur-2xl pointer-events-none" />
              
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-blue-500/20 border border-blue-500/30 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-blue-300">
                    CBSE Class {activeChapter.classNum} NCERT
                  </span>
                  <span className="rounded-md bg-white/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-slate-300">
                    {getSubjectName(activeChapter.subjectId)}
                  </span>
                  <span className="flex items-center text-[9px] text-slate-400 uppercase font-black tracking-wider">
                    <Calendar className="mr-1 h-3.5 w-3.5" /> Updated CBSE 2026 Board Aligned
                  </span>
                </div>

                <h2 className="text-xl sm:text-3xl font-black font-display tracking-tight leading-tight">
                  {activeChapter.title}
                </h2>
                <p className="text-xs text-slate-350 max-w-2xl leading-relaxed">
                  {activeChapter.description}
                </p>
              </div>
            </div>

            {/* KEY CONCEPTS CARDS */}
            {activeChapter.keyConcepts && activeChapter.keyConcepts.length > 0 && (
              <div className="space-y-3.5">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-1.5 font-display">
                  <Flame className="h-4 w-4 text-amber-500" />
                  <span>Key Concepts in Chapter</span>
                </h4>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {activeChapter.keyConcepts.map((con, cIdx) => (
                    <div key={cIdx} className="rounded-2xl border border-slate-100 bg-white p-4.5 flex items-start space-x-2.5 shadow-inner dark:border-slate-850 dark:bg-slate-900">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-50 text-[10px] font-black text-blue-600 dark:bg-blue-950/50">
                        {cIdx + 1}
                      </span>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-normal">{con}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* IMPORTANT POINTS CALLOUT BOX */}
            {activeChapter.importantPoints && activeChapter.importantPoints.length > 0 && (
              <div className="rounded-3xl border border-blue-100 bg-blue-50/40 p-5 space-y-3 dark:border-blue-900/30 dark:bg-blue-950/10">
                <div className="flex items-center space-x-1.5">
                  <Lightbulb className="h-5 w-5 text-blue-600" />
                  <h4 className="text-xs font-black text-blue-900 uppercase tracking-widest font-display dark:text-blue-400">Important Chapter Points</h4>
                </div>
                <ul className="space-y-2">
                  {activeChapter.importantPoints.map((pt, pIdx) => (
                    <li key={pIdx} className="text-xs font-bold text-slate-700 leading-relaxed flex items-start space-x-2 dark:text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                      <span>{renderHighlightedText(pt)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* SECTIONS LIST & DIAGRAMS */}
            <div className="space-y-6">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-1.5 font-display">
                <Layers className="h-4.5 w-4.5 text-blue-600" />
                <span>Chapter Syllabus Breakdown</span>
              </h4>

              {activeChapter.sections.map((sec, idx) => (
                <div
                  key={idx}
                  id={`section-card-${idx}`}
                  onMouseEnter={() => setActiveSectionIdx(idx)}
                  className={`rounded-3xl border p-6 space-y-4 shadow-xs transition-all duration-300 ${
                    activeSectionIdx === idx 
                      ? "border-slate-300 bg-white shadow-md dark:border-slate-700 dark:bg-slate-900" 
                      : "border-slate-100 bg-white/70 dark:border-slate-850 dark:bg-slate-900/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center space-x-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-xs font-black text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">
                        {idx + 1}
                      </span>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white font-display">
                        {sec.title}
                      </h3>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        onClick={() => toggleSectionCompleted(activeChapter.id, idx, activeChapter.sections.length)}
                        className={`flex items-center space-x-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                          completedSections[activeChapter.id]?.[idx]
                            ? "bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/40"
                            : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                        }`}
                      >
                        {completedSections[activeChapter.id]?.[idx] ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            <span className="hidden sm:inline">Completed</span>
                          </>
                        ) : (
                          <>
                            <span className="h-2 w-2 rounded-full bg-slate-350 dark:bg-slate-600 animate-pulse" />
                            <span className="hidden sm:inline">Mark Read</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => {
                          if (onAskAI) {
                            onAskAI(
                              activeChapter.subjectId,
                              activeChapter.id,
                              `Master NCERT Class ${activeChapter.classNum} ${getSubjectName(activeChapter.subjectId)}: Explain "${sec.title}" thoroughly following the CBSE board curriculum. Give real-world analogies, main board exam formulas, and list 2 key questions CBSE often asks on this specific topic.`
                            );
                          } else {
                            setActiveTab("assistant");
                          }
                        }}
                        className="flex items-center space-x-1 px-3 py-1.5 text-xs font-bold rounded-xl border border-blue-200 bg-blue-50/50 text-blue-600 transition-all hover:bg-blue-100/80 dark:border-blue-900/40 dark:bg-blue-950/25 dark:text-blue-450 dark:hover:bg-blue-950/40"
                        title="Explain this topic with Nova Study Genius"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                        <span className="hidden sm:inline">Ask AI Copilot</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-xs md:text-sm text-slate-700 leading-relaxed dark:text-slate-300">
                    {renderHighlightedText(sec.content)}
                  </p>

                  {/* Section bullet points if they exist */}
                  {sec.points && sec.points.length > 0 && (
                    <ul className="space-y-2.5 pl-4 border-l-2 border-slate-100 dark:border-slate-800">
                      {sec.points.map((pt, pIdx) => (
                        <li key={pIdx} className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex items-start space-x-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                          <span>{renderHighlightedText(pt)}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Solved Formulas block requested */}
                  {sec.formula && (
                    <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800/80 my-4 shadow-inner">
                      <span className="block text-[9px] font-black text-slate-500 uppercase tracking-wider">
                        Syllabus Key Formula
                      </span>
                      <pre className="mt-1.5 overflow-x-auto text-xs font-mono text-emerald-400 font-bold">
                        <code>{sec.formula}</code>
                      </pre>
                    </div>
                  )}

                  {/* Exemplar Questions Solved requested */}
                  {sec.example && (
                    <div className="rounded-2xl bg-amber-50/50 p-4.5 border border-amber-100 dark:bg-amber-950/10 dark:border-amber-900/30">
                      <div className="flex items-start space-x-2">
                        <HelpCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                        <div className="space-y-2">
                          <h5 className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wide dark:text-amber-400">
                            NCERT / CBSE Exemplar solved Model
                          </h5>
                          <p className="text-xs font-bold text-slate-950 dark:text-white">
                            <span className="font-extrabold text-slate-400 uppercase mr-1">Q:</span> {sec.example.question}
                          </p>
                          <p className="text-xs text-slate-700 dark:text-slate-350 leading-relaxed pt-1.5 border-t border-amber-100/30">
                            <span className="font-extrabold text-amber-700 dark:text-amber-400 uppercase mr-1">Solution:</span> {sec.example.solution}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* DIAGRAMS SECTION (ASCII Illustrative Diagrams for perfect offline readability!) */}
            {activeChapter.diagrams && activeChapter.diagrams.length > 0 && (
              <div className="space-y-3.5">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-1.5 font-display">
                  <BookOpen className="h-4.5 w-4.5 text-blue-600" />
                  <span>Syllabus Diagrams & Flowcharts</span>
                </h4>

                <div className="grid gap-4 sm:grid-cols-2">
                  {activeChapter.diagrams.map((dia, dIdx) => (
                    <div key={dIdx} className="rounded-3xl border border-slate-100 bg-white p-5 space-y-3 dark:border-slate-850 dark:bg-slate-900 shadow-xs">
                      <span className="text-[9px] font-black text-blue-600 uppercase tracking-wider">{dia.title}</span>
                      <pre className="p-3 bg-slate-950 rounded-2xl text-[9px] font-mono text-cyan-400 overflow-x-auto shadow-inner leading-tight border border-slate-900">
                        <code>{dia.ascii}</code>
                      </pre>
                      <p className="text-[11px] text-slate-500 leading-normal dark:text-slate-400">{dia.caption}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* REVISION BOXES AND COMMON MISTAKES */}
            <div className="grid gap-5 md:grid-cols-2">
              {/* Quick Revision Box */}
              {activeChapter.quickRevisionBox && activeChapter.quickRevisionBox.length > 0 && (
                <div className="rounded-3xl border border-amber-150 bg-amber-50/10 p-5 space-y-3 dark:border-amber-900/30">
                  <div className="flex items-center space-x-1.5">
                    <TrendingUp className="h-5 w-5 text-amber-600" />
                    <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider font-display dark:text-amber-400">Quick Revision Box</h4>
                  </div>
                  <ul className="space-y-2.5">
                    {activeChapter.quickRevisionBox.map((rev, rIdx) => (
                      <li key={rIdx} className="text-xs font-semibold text-slate-700 leading-relaxed flex items-start space-x-2 dark:text-slate-350">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                        <span>{rev}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Common Mistakes */}
              {activeChapter.commonMistakes && activeChapter.commonMistakes.length > 0 && (
                <div className="rounded-3xl border border-rose-100 bg-rose-50/10 p-5 space-y-3 dark:border-rose-900/30">
                  <div className="flex items-center space-x-1.5">
                    <AlertOctagon className="h-5 w-5 text-rose-600" />
                    <h4 className="text-xs font-black text-rose-950 uppercase tracking-wider font-display dark:text-rose-400">Common Student Mistakes</h4>
                  </div>
                  <ul className="space-y-2.5">
                    {activeChapter.commonMistakes.map((mis, mIdx) => (
                      <li key={mIdx} className="text-xs font-semibold text-slate-700 leading-relaxed flex items-start space-x-2 dark:text-slate-350">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                        <span>{mis}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* EXAM SCORING TIPS */}
            {activeChapter.examTips && activeChapter.examTips.length > 0 && (
              <div className="rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-700 p-6 text-white space-y-4 shadow-xl">
                <div className="flex items-center space-x-1.5">
                  <Award className="h-6 w-6 text-emerald-300" />
                  <h4 className="text-sm font-black uppercase tracking-wider font-display">Exam Scoring Hacks (95% CBSE Blueprint)</h4>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {activeChapter.examTips.map((tip, tIdx) => (
                    <div key={tIdx} className="bg-white/10 rounded-2xl p-4 border border-white/5 space-y-1">
                      <span className="text-[9px] font-black text-emerald-200 uppercase tracking-widest">TIP #{tIdx + 1}</span>
                      <p className="text-xs text-white leading-relaxed font-bold">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CHAPTER SUMMARY */}
            {activeChapter.summary && (
              <div className="rounded-3xl border border-slate-150 bg-slate-100/20 p-5 space-y-2.5 dark:border-slate-800 dark:bg-slate-900/40">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest font-display">Chapter Summary</h4>
                <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-medium">
                  {activeChapter.summary}
                </p>
              </div>
            )}

            {/* Prev / Next Chapter Navigation */}
            {(() => {
              const currentIdx = filteredChapters.findIndex((c) => c.id === activeChapter.id);
              const prevChap = currentIdx > 0 ? filteredChapters[currentIdx - 1] : null;
              const nextChap = currentIdx < filteredChapters.length - 1 ? filteredChapters[currentIdx + 1] : null;
              
              if (!prevChap && !nextChap) return null;
              
              return (
                <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-200/60 dark:border-slate-800">
                  {prevChap ? (
                    <button
                      onClick={() => {
                        setActiveChapter(prevChap);
                        setActiveSectionIdx(0);
                        window.scrollTo(0, 0);
                      }}
                      className="flex-1 max-w-[200px] flex items-center justify-start space-x-2 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 transition-all text-slate-700 dark:text-slate-300 group"
                    >
                      <ArrowLeft className="h-4 w-4 shrink-0 group-hover:-translate-x-1 transition-transform" />
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Previous Chapter</span>
                        <span className="block text-xs font-extrabold truncate">{prevChap.title}</span>
                      </div>
                    </button>
                  ) : (
                    <div className="flex-1 max-w-[200px]" />
                  )}

                  {nextChap ? (
                    <button
                      onClick={() => {
                        setActiveChapter(nextChap);
                        setActiveSectionIdx(0);
                        window.scrollTo(0, 0);
                      }}
                      className="flex-1 max-w-[200px] flex items-center justify-end space-x-2 rounded-2xl border border-slate-200 bg-white p-4 text-right hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 transition-all text-slate-700 dark:text-slate-300 group"
                    >
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Next Chapter</span>
                        <span className="block text-xs font-extrabold truncate">{nextChap.title}</span>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                    </button>
                  ) : (
                    <div className="flex-1 max-w-[200px]" />
                  )}
                </div>
              );
            })()}

            {/* Related, Recent, and Popular Notes section */}
            {(() => {
              const related = notes
                .filter((c) => c.classNum === selectedClass && c.id !== activeChapter.id)
                .sort((a, b) => (a.subjectId === activeChapter.subjectId ? -1 : 1)) // Prioritize same subject (related)
                .slice(0, 3);
                
              if (related.length === 0) return null;
              
              return (
                <div className="space-y-4 pt-6">
                  <div className="flex items-center justify-between border-b border-slate-200/65 pb-2 dark:border-slate-800">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest font-display">Recommended CBSE Notes</h4>
                    <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider">Class {selectedClass}</span>
                  </div>
                  
                  <div className="grid gap-4 sm:grid-cols-3">
                    {related.map((chap) => {
                      const subjColor = getSubjectColor(chap.subjectId);
                      return (
                        <div
                          key={chap.id}
                          onClick={() => {
                            setActiveChapter(chap);
                            setActiveSectionIdx(0);
                            window.scrollTo(0, 0);
                          }}
                          className="cursor-pointer group flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-4 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 transition-all shadow-xs hover:shadow-md"
                        >
                          <div className="space-y-1.5">
                            <span className={`inline-block rounded-md px-2 py-0.5 text-[9px] font-extrabold uppercase ${subjColor.bg} ${subjColor.text}`}>
                              {getSubjectName(chap.subjectId)}
                            </span>
                            <h5 className="text-xs font-black text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                              {chap.title}
                            </h5>
                          </div>
                          <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase">
                            <span>{chap.readingTime || "12 mins"}</span>
                            <ChevronRight className="h-3.5 w-3.5 text-slate-300 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* FOOTER ASK AI BANNER */}
            <div className="rounded-3xl bg-slate-950 p-6 md:p-8 text-white relative overflow-hidden border border-slate-900">
              <div className="absolute top-0 right-0 h-48 w-48 bg-gradient-to-tr from-blue-600 to-violet-600 rounded-full opacity-20 blur-2xl" />
              
              <div className="space-y-4">
                <span className="inline-flex items-center space-x-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-[10px] font-black text-blue-300 uppercase tracking-wider">
                  <Sparkles className="h-3.5 w-3.5 animate-pulse text-blue-400" />
                  <span>Real-time Syllabus Assistant</span>
                </span>
                <h3 className="text-lg font-black font-display leading-tight">Stuck on any Equation or Verse?</h3>
                <p className="text-xs text-slate-450 max-w-lg leading-relaxed">
                  Nova Study Genius AI is connected directly to this chapter's textbook guidelines. Start a chapter-specific chat to clear concepts, solve proofs, or generate custom CBSE worksheet files instantly!
                </p>
                <button
                  onClick={() => setShowAiChat(true)}
                  className="rounded-xl bg-white px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-slate-100 transition-colors shadow-md flex items-center space-x-1.5"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Ask Nova Study Genius</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING ASK AI CHAPTER STUDY CHAT OVERLAY */}
      {showAiChat && activeChapter && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200 p-4">
          <div className="h-[90vh] w-full max-w-md bg-white rounded-3xl shadow-2xl flex flex-col justify-between overflow-hidden dark:bg-slate-900 border border-slate-100 dark:border-slate-800 animate-in slide-in-from-right duration-300">
            
            {/* Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-950 text-white">
              <div className="flex items-center space-x-2.5">
                <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center">
                  <Sparkles className="h-4.5 w-4.5 text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-black font-display leading-tight">Nova Chapter Coach</h4>
                  <span className="text-[9px] text-slate-400 truncate max-w-[180px] block">Chapter: {activeChapter.title}</span>
                </div>
              </div>

              <button
                onClick={() => setShowAiChat(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-850 hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Chat list */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50 dark:bg-slate-950/20">
              {aiChatHistory.map((msg, mIdx) => (
                <div
                  key={mIdx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 text-xs font-medium leading-relaxed shadow-xs whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                        : "bg-white text-slate-850 border border-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {isAiThinking && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800 rounded-2xl p-3.5 flex items-center space-x-2.5 shadow-xs">
                    <Loader2 className="h-4 w-4 animate-spin text-blue-650" />
                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-wide">Consulting textbook logs...</span>
                  </div>
                </div>
              )}
              
              <div ref={chatBottomRef} />
            </div>

            {/* Input form */}
            <form onSubmit={handleSendAiMessage} className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-2 bg-white dark:bg-slate-900">
              <input
                type="text"
                placeholder={`Ask about "${activeChapter.title}"...`}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                className="flex-1 bg-slate-50 rounded-2xl p-3 text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-600 dark:bg-slate-850 dark:text-white"
                disabled={isAiThinking}
              />
              <button
                type="submit"
                disabled={!aiPrompt.trim() || isAiThinking}
                className="rounded-2xl bg-blue-650 p-3 text-white hover:bg-blue-700 disabled:opacity-40 transition-colors shadow-lg shadow-blue-500/10 shrink-0"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Floating Table of Contents drawer button for mobile view */}
      {activeChapter && (
        <div className="fixed bottom-20 right-4 z-40 lg:hidden">
          <button
            onClick={() => setShowMobileToc(true)}
            className="flex items-center space-x-1.5 rounded-full bg-slate-950 text-white px-4.5 py-3 text-xs font-black shadow-xl hover:bg-slate-850 active:scale-95 transition-all dark:bg-white dark:text-slate-950"
          >
            <BookOpen className="h-4 w-4" />
            <span>Contents</span>
          </button>
        </div>
      )}

      {/* Mobile Table of Contents drawer popup */}
      {showMobileToc && activeChapter && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div 
            onClick={() => setShowMobileToc(false)} 
            className="absolute inset-0"
          />
          <div className="relative w-full max-w-md bg-white rounded-t-3xl shadow-2xl p-6 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 animate-in slide-in-from-bottom duration-300 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 dark:border-slate-800">
              <h4 className="text-sm font-black text-slate-900 dark:text-white font-display">Table of Contents</h4>
              <button 
                onClick={() => setShowMobileToc(false)}
                className="rounded-xl p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-2">
              {activeChapter.sections.map((sec, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveSectionIdx(idx);
                    setShowMobileToc(false);
                    const el = document.getElementById(`section-card-${idx}`);
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                  className={`w-full text-left text-xs font-bold p-3 rounded-xl transition-all flex items-center justify-between min-h-[48px] ${
                    activeSectionIdx === idx
                      ? "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400"
                      : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-850"
                  }`}
                >
                  <span className="truncate">{sec.title}</span>
                  <ChevronRight className="h-4 w-4 opacity-50" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

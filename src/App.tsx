import React, { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, updateDoc, setDoc, arrayUnion, increment } from "firebase/firestore";
import { auth, db } from "./lib/firebase";
import { CBSEClass, UserProgress, SubjectId } from "./types";
import { Header } from "./components/Header";
import { BottomNav } from "./components/BottomNav";
import { CookieConsent } from "./components/CookieConsent";
import { Home } from "./pages/Home";
import { Notes } from "./pages/Notes";
import { Quiz } from "./pages/Quiz";
import { PDFLibrary } from "./pages/PDFLibrary";
import { StudyAssistantChat } from "./components/StudyAssistantChat";
import { Dashboard } from "./pages/Dashboard";
import { About } from "./pages/About";
import { Contact } from "./pages/Contact";
import { PrivacyPolicy, TermsAndConditions, Disclaimer } from "./pages/Legal";
import { Auth } from "./pages/Auth";
import { Admin } from "./pages/Admin";
import { Search } from "./pages/Search";
import { 
  fetchNotesFromFirestore, 
  fetchPdfsFromFirestore,
  fetchClassesFromFirestore,
  fetchSubjectsFromFirestore,
  fetchChaptersFromFirestore,
  fetchQuizzesFromFirestore,
  fetchAnnouncementsFromFirestore
} from "./lib/db";
import { SUBJECTS } from "./data/cbseData";
import { Globe, ShieldCheck, Mail, ArrowRight, Sparkles, AlertCircle, X, ExternalLink, GraduationCap, Instagram } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("home");
  const [selectedClass, setSelectedClass] = useState<CBSEClass>(10);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [user, setUser] = useState<any | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [showMoreMenu, setShowMoreMenu] = useState<boolean>(false);

  // AI Assistant sync state
  const [assistantConfig, setAssistantConfig] = useState<{
    subjectId?: SubjectId;
    chapterId?: string;
    initialPrompt?: string;
  } | null>(null);

  const handleAskAIAboutChapter = (subjectId: SubjectId, chapterId: string, promptText: string) => {
    setAssistantConfig({
      subjectId,
      chapterId,
      initialPrompt: promptText,
    });
    setActiveTab("assistant");
  };
  
  // Real-time dynamic syllabus states from Firestore database
  const [notes, setNotes] = useState<any[]>([]);
  const [pdfs, setPdfs] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [chapters, setChapters] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [isLoadingSyllabus, setIsLoadingSyllabus] = useState<boolean>(true);

  // Sync dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Load syllabus dynamic states on boot
  const loadSyllabusData = async () => {
    setIsLoadingSyllabus(true);
    try {
      const n = await fetchNotesFromFirestore();
      const p = await fetchPdfsFromFirestore();
      const c = await fetchClassesFromFirestore();
      const s = await fetchSubjectsFromFirestore();
      const ch = await fetchChaptersFromFirestore();
      const qz = await fetchQuizzesFromFirestore();
      const ann = await fetchAnnouncementsFromFirestore();
      setNotes(n);
      setPdfs(p);
      setClasses(c);
      setSubjects(s);
      setChapters(ch);
      setQuizzes(qz);
      setAnnouncements(ann);
    } catch (err) {
      console.error("Failed to load official CBSE syllabus collections:", err);
    } finally {
      setIsLoadingSyllabus(false);
    }
  };

  useEffect(() => {
    loadSyllabusData();
  }, []);

  // Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await fetchUserProgress(currentUser.uid, currentUser.email, currentUser.displayName);
      } else {
        setProgress(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch or initialize user progress from Firestore
  const fetchUserProgress = async (uid: string, email: string | null, displayName: string | null) => {
    try {
      const userDocRef = doc(db, "users", uid);
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        
        // Calculate streak daily update
        let currentStreak = data.streak || 1;
        const lastActive = data.lastActiveDate;
        const todayStr = new Date().toISOString().split("T")[0];

        if (lastActive && lastActive !== todayStr) {
          const lastDate = new Date(lastActive);
          const todayDate = new Date(todayStr);
          const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays === 1) {
            currentStreak += 1;
          } else if (diffDays > 1) {
            currentStreak = 1; // reset if missed a day
          }
          
          await updateDoc(userDocRef, {
            streak: currentStreak,
            lastActiveDate: todayStr,
          });
        }

        setProgress({
          uid,
          email,
          displayName,
          photoURL: null,
          streak: currentStreak,
          xp: data.xp || 100,
          completedQuizzes: data.completedQuizzes || [],
          savedNotes: data.savedNotes || [],
          savedPdfs: data.savedPdfs || [],
          dailyChallengeDone: data.dailyChallengeDone || null,
          lastActiveDate: todayStr,
        });
      } else {
        // Create initial default record
        const initialProg: UserProgress = {
          uid,
          email,
          displayName: displayName || "Novian Scholar",
          photoURL: null,
          streak: 1,
          xp: 100, // 100 welcome XP!
          completedQuizzes: [],
          savedNotes: [],
          savedPdfs: [],
          dailyChallengeDone: null,
          lastActiveDate: new Date().toISOString().split("T")[0],
        };
        await setDoc(userDocRef, initialProg);
        setProgress(initialProg);
      }
    } catch (err) {
      console.error("Failed to load user progress:", err);
      // Fallback local session mock if firestore fails
      setProgress({
        uid,
        email,
        displayName: displayName || "Local Student",
        photoURL: null,
        streak: 1,
        xp: 120,
        completedQuizzes: [],
        savedNotes: [],
        savedPdfs: [],
        dailyChallengeDone: null,
        lastActiveDate: new Date().toISOString().split("T")[0],
      });
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setProgress(null);
      setActiveTab("home");
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  // Toggle Bookmark for CBSE chapter notes
  const handleToggleBookmarkNote = async (noteId: string) => {
    if (!user || !progress) {
      alert("Please login first to bookmark your chapters.");
      setActiveTab("auth");
      return;
    }

    const isBookmarked = progress.savedNotes.includes(noteId);
    const updatedNotes = isBookmarked
      ? progress.savedNotes.filter((id) => id !== noteId)
      : [...progress.savedNotes, noteId];

    setProgress((prev: any) => ({ ...prev, savedNotes: updatedNotes }));

    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, { savedNotes: updatedNotes });
    } catch (err) {
      console.error("Error updating bookmark notes:", err);
    }
  };

  // Toggle Bookmark for CBSE study documents
  const handleToggleBookmarkPdf = async (pdfId: string) => {
    if (!user || !progress) {
      alert("Please login first to bookmark your study documents.");
      setActiveTab("auth");
      return;
    }

    const isBookmarked = progress.savedPdfs.includes(pdfId);
    const updatedPdfs = isBookmarked
      ? progress.savedPdfs.filter((id) => id !== pdfId)
      : [...progress.savedPdfs, pdfId];

    setProgress((prev: any) => ({ ...prev, savedPdfs: updatedPdfs }));

    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, { savedPdfs: updatedPdfs });
    } catch (err) {
      console.error("Error updating bookmark pdfs:", err);
    }
  };

  // Add PDF download tracking
  const handleDownloadPdf = async (pdfId: string) => {
    if (!user || !progress) return; // Guest download is free without logging
    if (progress.savedPdfs.includes(pdfId)) return;

    const updatedPdfs = [...progress.savedPdfs, pdfId];
    setProgress((prev: any) => ({ ...prev, savedPdfs: updatedPdfs }));

    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, { savedPdfs: updatedPdfs });
    } catch (err) {
      console.error("Error tracking downloaded PDF:", err);
    }
  };

  // Save Quiz completed score
  const handleSaveQuizProgress = async (quizId: string, quizTitle: string, score: number, xpEarned: number) => {
    if (!user || !progress) return;

    const todayStr = new Date().toISOString().split("T")[0];
    const isTodayChallenge = quizId === "quiz-maths-10-quad";

    // Build the completed record
    const record = {
      quizId,
      quizTitle,
      score,
      xpEarned,
      date: todayStr,
    };

    // Calculate total XP increment
    const bonusXp = (isTodayChallenge && progress.dailyChallengeDone !== todayStr) ? 100 : 0;
    const totalXpGained = xpEarned + bonusXp;

    const updatedQuizzes = [...progress.completedQuizzes, record];
    const updatedXp = progress.xp + totalXpGained;
    const challengeDoneDate = isTodayChallenge ? todayStr : progress.dailyChallengeDone;

    setProgress((prev: any) => ({
      ...prev,
      completedQuizzes: updatedQuizzes,
      xp: updatedXp,
      dailyChallengeDone: challengeDoneDate,
    }));

    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, {
        completedQuizzes: arrayUnion(record),
        xp: increment(totalXpGained),
        dailyChallengeDone: challengeDoneDate,
      });

      if (bonusXp > 0) {
        alert(`🏆 Outstanding! +${xpEarned} Quiz XP + ${bonusXp} Daily Challenge bonus XP added to your student rank!`);
      }
    } catch (err) {
      console.error("Error saving quiz progress:", err);
    }
  };

  const handleClearProgress = async () => {
    if (!user) return;
    try {
      const userDocRef = doc(db, "users", user.uid);
      const cleanProgress = {
        streak: 1,
        xp: 100,
        completedQuizzes: [],
        savedNotes: [],
        savedPdfs: [],
        dailyChallengeDone: null,
        lastActiveDate: new Date().toISOString().split("T")[0],
      };
      await updateDoc(userDocRef, cleanProgress);
      setProgress((prev: any) => ({ ...prev, ...cleanProgress }));
      alert("Student records successfully reset.");
    } catch (err) {
      console.error("Reset progress failed:", err);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "home":
        return (
          <Home
            selectedClass={selectedClass}
            setSelectedClass={setSelectedClass}
            setActiveTab={setActiveTab}
            subjects={subjects.length > 0 ? subjects : SUBJECTS}
          />
        );
      case "notes":
        return (
          <Notes
            selectedClass={selectedClass}
            setSelectedClass={setSelectedClass}
            notes={notes}
            savedNotes={progress ? progress.savedNotes : []}
            onToggleBookmarkNote={handleToggleBookmarkNote}
            setActiveTab={setActiveTab}
            onDownloadPdf={handleDownloadPdf}
            onAskAI={handleAskAIAboutChapter}
          />
        );
      case "quiz":
        return (
          <Quiz
            selectedClass={selectedClass}
            setSelectedClass={setSelectedClass}
            user={user}
            completedQuizzes={progress ? progress.completedQuizzes.map((q) => ({ quizId: q.quizId, score: q.score })) : []}
            onSaveProgress={handleSaveQuizProgress}
            setActiveTab={setActiveTab}
            quizzes={quizzes}
          />
        );
      case "pdf":
        return (
          <PDFLibrary
            selectedClass={selectedClass}
            setSelectedClass={setSelectedClass}
            pdfs={pdfs}
            user={user}
            downloadedPdfs={progress ? progress.savedPdfs : []}
            savedPdfs={progress ? progress.savedPdfs : []}
            onToggleBookmarkPdf={handleToggleBookmarkPdf}
            onDownloadPdf={handleDownloadPdf}
          />
        );
      case "admin":
        return (
          <Admin
            notes={notes}
            pdfs={pdfs}
            classes={classes}
            subjects={subjects}
            chapters={chapters}
            quizzes={quizzes}
            announcements={announcements}
            onRefreshData={loadSyllabusData}
            user={user}
          />
        );
      case "assistant":
        return (
          <StudyAssistantChat 
            initialClass={selectedClass} 
            initialSubject={assistantConfig?.subjectId}
            initialChapterId={assistantConfig?.chapterId}
            initialPrompt={assistantConfig?.initialPrompt}
            onClearConfig={() => setAssistantConfig(null)}
          />
        );
      case "search":
        return (
          <Search
            setActiveTab={setActiveTab}
            selectedClass={selectedClass}
            setSelectedClass={setSelectedClass}
            notes={notes}
            quizzes={quizzes}
            pdfs={pdfs}
            subjects={subjects}
          />
        );
      case "dashboard":
        return (
          <Dashboard
            user={user}
            progress={progress}
            setActiveTab={setActiveTab}
            onClearProgress={handleClearProgress}
            notes={notes}
            pdfs={pdfs}
          />
        );
      case "about":
        return <About />;
      case "contact":
        return <Contact />;
      case "privacy":
        return <PrivacyPolicy />;
      case "terms":
        return <TermsAndConditions />;
      case "disclaimer":
        return <Disclaimer />;
      case "auth":
        return <Auth onAuthSuccess={() => setActiveTab("dashboard")} setActiveTab={setActiveTab} />;
      default:
        return (
          <div className="mx-auto max-w-md px-4 py-16 text-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Page Not Found</h2>
            <button
              onClick={() => setActiveTab("home")}
              className="mt-4 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700"
            >
              Go Home
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 relative overflow-x-hidden">
      {/* Subtle Decorative Shapes matching Professional Polish */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-100 rounded-full blur-[100px] opacity-40 z-0 dark:bg-blue-900/10 pointer-events-none"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-violet-100 rounded-full blur-[100px] opacity-40 z-0 dark:bg-violet-900/10 pointer-events-none"></div>
      
      {/* Dynamic Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setShowMoreMenu(false);
        }}
        selectedClass={selectedClass}
        setSelectedClass={setSelectedClass}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        user={user}
        onLogout={handleLogout}
        onLoginClick={() => setActiveTab("auth")}
      />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {renderContent()}
      </main>

      {/* Floating More Sidebar/Drawer for Mobile-First Approach */}
      {showMoreMenu && (
        <div 
          onClick={() => setShowMoreMenu(false)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs md:hidden animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="h-full w-72 bg-white p-6 shadow-2xl dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800 animate-in slide-in-from-right duration-300"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <span className="text-sm font-black text-slate-900 uppercase dark:text-white tracking-wider">
                Menu Navigator
              </span>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 flex flex-col space-y-4">
              <button
                onClick={() => {
                  setActiveTab("admin");
                  setShowMoreMenu(false);
                }}
                className={`flex items-center space-x-2.5 py-2.5 text-sm font-bold transition-colors ${
                  activeTab === "admin" ? "text-emerald-600" : "text-slate-600 dark:text-slate-400"
                }`}
              >
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                <span>Admin & Faculty Console</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab("pdf");
                  setShowMoreMenu(false);
                }}
                className={`flex items-center space-x-2.5 py-2.5 text-sm font-bold transition-colors ${
                  activeTab === "pdf" ? "text-blue-600" : "text-slate-600 dark:text-slate-400"
                }`}
              >
                <span>PDF Study Vault</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab("about");
                  setShowMoreMenu(false);
                }}
                className={`flex items-center space-x-2.5 py-2.5 text-sm font-bold transition-colors ${
                  activeTab === "about" ? "text-blue-600" : "text-slate-600 dark:text-slate-400"
                }`}
              >
                <span>About Platform</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab("contact");
                  setShowMoreMenu(false);
                }}
                className={`flex items-center space-x-2.5 py-2.5 text-sm font-bold transition-colors ${
                  activeTab === "contact" ? "text-blue-600" : "text-slate-600 dark:text-slate-400"
                }`}
              >
                <span>Support Desk</span>
              </button>
              
              <div className="border-t border-slate-100 pt-4 dark:border-slate-800 space-y-1.5">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Legal Compliance</span>
                <button
                  onClick={() => {
                    setActiveTab("privacy");
                    setShowMoreMenu(false);
                  }}
                  className="block text-xs font-semibold text-slate-500 py-1.5 dark:text-slate-400"
                >
                  Privacy Policy
                </button>
                <button
                  onClick={() => {
                    setActiveTab("terms");
                    setShowMoreMenu(false);
                  }}
                  className="block text-xs font-semibold text-slate-500 py-1.5 dark:text-slate-400"
                >
                  Terms and Conditions
                </button>
                <button
                  onClick={() => {
                    setActiveTab("disclaimer");
                    setShowMoreMenu(false);
                  }}
                  className="block text-xs font-semibold text-slate-500 py-1.5 dark:text-slate-400"
                >
                  Board Disclaimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer layout */}
      <footer className="border-t border-slate-200/60 bg-white py-12 px-4 sm:px-6 lg:px-8 dark:border-slate-900 dark:bg-slate-950 mt-16 pb-24 md:pb-12">
        <div className="mx-auto max-w-7xl grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          
          {/* Brand col */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 text-white shadow-md">
                <GraduationCap className="h-5.5 w-5.5" />
              </div>
              <span className="text-base font-bold text-slate-900 dark:text-white">Nova Learn Genius</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              India's smart, focused prep space for CBSE Class 8, 9, and 10 students. Built to make notes reading, quiz solving, and revisions fun.
            </p>
            <div className="flex items-center space-x-3 pt-1">
              <a href="mailto:pratikmaurya019@gmail.com" className="text-slate-400 hover:text-blue-500">
                <Mail className="h-4.5 w-4.5" />
              </a>
              <a href="https://instagram.com/exe.pratik" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-purple-500">
                <Instagram className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>

          {/* Links col */}
          <div className="space-y-3.5">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quick Jump</h4>
            <div className="flex flex-col space-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <button onClick={() => setActiveTab("home")} className="text-left hover:text-blue-600">Landing Lobby</button>
              <button onClick={() => setActiveTab("notes")} className="text-left hover:text-blue-600">Chapter Notes</button>
              <button onClick={() => setActiveTab("quiz")} className="text-left hover:text-blue-600">Active Quizzes</button>
              <button onClick={() => setActiveTab("pdf")} className="text-left hover:text-blue-600">PDF Study Vault</button>
            </div>
          </div>

          {/* Company col */}
          <div className="space-y-3.5">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Education Hub</h4>
            <div className="flex flex-col space-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <button onClick={() => setActiveTab("about")} className="text-left hover:text-blue-600">About Platform</button>
              <button onClick={() => setActiveTab("contact")} className="text-left hover:text-blue-600">Support Desk</button>
              <span className="text-[10px] uppercase font-bold text-slate-400">Classes: CBSE 8, 9, 10</span>
            </div>
          </div>

          {/* Legal Compliance */}
          <div className="space-y-3.5">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Legal Compliance</h4>
            <div className="flex flex-col space-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <button onClick={() => setActiveTab("privacy")} className="text-left hover:text-blue-600">Privacy Policy</button>
              <button onClick={() => setActiveTab("terms")} className="text-left hover:text-blue-600">Terms & Conditions</button>
              <button onClick={() => setActiveTab("disclaimer")} className="text-left hover:text-blue-600">Board Disclaimer</button>
            </div>
          </div>

        </div>

        <div className="mx-auto max-w-7xl mt-12 pt-6 border-t border-slate-100 dark:border-slate-900/60 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 font-semibold gap-4">
          <span>© 2026 Nova Learn Genius. All Rights Reserved.</span>
          <span>Designed with ❤️ for CBSE High Achievers.</span>
        </div>
      </footer>

      {/* Floating mobile bottom menu */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setShowMoreMenu(false);
        }}
        openMoreMenu={() => setShowMoreMenu(true)}
      />

      {/* Cookie Consent Banner */}
      <CookieConsent />

    </div>
  );
}

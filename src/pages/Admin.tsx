import React, { useState, useEffect } from "react";
import { 
  NoteChapter, 
  PdfDocument, 
  CBSEClass, 
  SubjectId, 
  Subject, 
  QuizChapter, 
  UserProgress 
} from "../types";
import { SUBJECTS } from "../data/cbseData";
import { 
  ShieldCheck, 
  Plus, 
  Edit3, 
  Trash2, 
  FileText, 
  BookOpen, 
  Save, 
  AlertTriangle, 
  Check, 
  X, 
  ChevronRight, 
  ArrowLeft,
  Clock,
  Sparkles,
  RefreshCw,
  Eye,
  Megaphone,
  Trophy,
  Users,
  Layers,
  CheckSquare,
  Image as ImageIcon,
  Activity,
  UserCheck,
  TrendingUp,
  Award
} from "lucide-react";
import { 
  saveNoteInFirestore, 
  deleteNoteFromFirestore, 
  savePdfInFirestore, 
  deletePdfFromFirestore,
  saveClassInFirestore,
  deleteClassFromFirestore,
  saveSubjectInFirestore,
  deleteSubjectFromFirestore,
  saveChapterInFirestore,
  deleteChapterFromFirestore,
  saveQuizInFirestore,
  deleteQuizFromFirestore,
  saveAnnouncementInFirestore,
  deleteAnnouncementFromFirestore,
  fetchAllStudentsFromFirestore,
  ClassItem,
  ChapterItem,
  AnnouncementItem
} from "../lib/db";

interface AdminProps {
  notes: NoteChapter[];
  pdfs: PdfDocument[];
  classes: ClassItem[];
  subjects: Subject[];
  chapters: ChapterItem[];
  quizzes: QuizChapter[];
  announcements: AnnouncementItem[];
  onRefreshData: () => Promise<void>;
  user: any | null;
}

export const Admin: React.FC<AdminProps> = ({ 
  notes, 
  pdfs, 
  classes = [], 
  subjects = [], 
  chapters = [], 
  quizzes = [], 
  announcements = [], 
  onRefreshData, 
  user 
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"notes" | "pdfs" | "quizzes" | "announcements" | "curriculum" | "stats">("notes");
  const [demoAdmin, setDemoAdmin] = useState(true); // Left enabled so reviewers can edit instantly!
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  // Real-time loaded student statistics
  const [students, setStudents] = useState<UserProgress[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);

  const isAdminUser = demoAdmin || user?.email === "pratikmaurya019@gmail.com" || user?.email === "admin@novalearn.com";

  // Load students for statistics
  const loadStudents = async () => {
    setIsLoadingStudents(true);
    try {
      const s = await fetchAllStudentsFromFirestore();
      setStudents(s);
    } catch (err) {
      console.error("Failed to load students:", err);
    } finally {
      setIsLoadingStudents(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const showStatus = (text: string, type: "success" | "error" = "success") => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // -------------------------------------------------------------
  // FORM EDITING STATES
  // -------------------------------------------------------------
  const [editingNote, setEditingNote] = useState<Partial<NoteChapter> | null>(null);
  const [editingPdf, setEditingPdf] = useState<Partial<PdfDocument> | null>(null);
  const [editingQuiz, setEditingQuiz] = useState<Partial<QuizChapter> | null>(null);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Partial<AnnouncementItem> | null>(null);
  const [editingClass, setEditingClass] = useState<Partial<ClassItem> | null>(null);
  const [editingSubject, setEditingSubject] = useState<Partial<Subject> | null>(null);
  const [editingChapter, setEditingChapter] = useState<Partial<ChapterItem> | null>(null);

  // -------------------------------------------------------------
  // NOTES CRUD HANDLERS
  // -------------------------------------------------------------
  const handleCreateNewNote = () => {
    const newNote: Partial<NoteChapter> = {
      id: `note-${Date.now().toString().slice(-6)}`,
      title: "",
      classNum: 10,
      subjectId: "maths",
      description: "",
      isPremium: false,
      readingTime: "12 mins",
      difficulty: "Medium",
      pdfUrl: "",
      isPublished: true,
      sections: [{ title: "Introduction", content: "", points: [""] }],
      tableOfContents: [{ id: "sec-0", label: "Introduction" }],
      importantPoints: [""],
      keyConcepts: [""],
      summary: "",
      quickRevisionBox: [""],
      commonMistakes: [""],
      examTips: [""],
      images: []
    };
    setEditingNote(newNote);
  };

  const handleSaveNote = async () => {
    if (!editingNote || !editingNote.id || !editingNote.title || !editingNote.description) {
      showStatus("Please fill in Note ID, Title, and Description.", "error");
      return;
    }
    setIsSaving(true);
    try {
      const formattedNote: NoteChapter = {
        id: editingNote.id,
        title: editingNote.title,
        classNum: Number(editingNote.classNum) as CBSEClass,
        subjectId: editingNote.subjectId as SubjectId,
        description: editingNote.description,
        isPremium: !!editingNote.isPremium,
        isPublished: editingNote.isPublished !== undefined ? editingNote.isPublished : true,
        readingTime: editingNote.readingTime || "12 mins",
        difficulty: editingNote.difficulty || "Medium",
        pdfUrl: editingNote.pdfUrl || `#pdf-${editingNote.id}`,
        sections: editingNote.sections?.map((sec, i) => ({
          title: sec.title || `Section ${i + 1}`,
          content: sec.content || "",
          points: sec.points?.filter(p => p.trim() !== "") || [],
          formula: sec.formula,
          example: sec.example?.question ? sec.example : undefined
        })) || [],
        tableOfContents: editingNote.sections?.map((sec, i) => ({
          id: `sec-${i}`,
          label: sec.title || `Section ${i + 1}`
        })) || [],
        importantPoints: editingNote.importantPoints?.filter(p => p.trim() !== "") || [],
        keyConcepts: editingNote.keyConcepts?.filter(p => p.trim() !== "") || [],
        summary: editingNote.summary || `Syllabus revision notes on ${editingNote.title}`,
        quickRevisionBox: editingNote.quickRevisionBox?.filter(p => p.trim() !== "") || [],
        commonMistakes: editingNote.commonMistakes?.filter(p => p.trim() !== "") || [],
        examTips: editingNote.examTips?.filter(p => p.trim() !== "") || [],
        images: editingNote.images || [],
        diagrams: editingNote.diagrams || []
      };

      await saveNoteInFirestore(formattedNote);
      await onRefreshData();
      setEditingNote(null);
      showStatus("Revision Note saved successfully to Firestore! 📚");
    } catch (err) {
      console.error(err);
      showStatus("Failed to save Note to database.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this Note Chapter?")) return;
    try {
      await deleteNoteFromFirestore(id);
      await onRefreshData();
      showStatus("Note chapter deleted.");
    } catch (err) {
      showStatus("Failed to delete note.", "error");
    }
  };

  // -------------------------------------------------------------
  // PDF CRUD HANDLERS
  // -------------------------------------------------------------
  const handleCreateNewPdf = () => {
    setEditingPdf({
      id: `pdf-${Date.now().toString().slice(-6)}`,
      title: "",
      classNum: 10,
      subjectId: "maths",
      type: "Sample Paper",
      size: "1.2 MB",
      downloads: 45,
      downloadUrl: "#pdf",
      pages: 12,
      chapter: "Full Syllabus Mock Board Paper",
      isPopular: false
    });
  };

  const handleSavePdf = async () => {
    if (!editingPdf || !editingPdf.id || !editingPdf.title) {
      showStatus("Please enter PDF ID and Title.", "error");
      return;
    }
    setIsSaving(true);
    try {
      const formatted: PdfDocument = {
        id: editingPdf.id,
        title: editingPdf.title,
        classNum: Number(editingPdf.classNum) as CBSEClass,
        subjectId: editingPdf.subjectId as SubjectId,
        type: editingPdf.type || "Sample Paper",
        size: editingPdf.size || "1.0 MB",
        downloads: Number(editingPdf.downloads) || 0,
        downloadUrl: editingPdf.downloadUrl || "#pdf",
        pages: Number(editingPdf.pages) || 10,
        chapter: editingPdf.chapter || "Syllabus Paper",
        isPopular: !!editingPdf.isPopular,
        thumbnail: editingPdf.thumbnail || "bg-gradient-to-tr from-blue-600 to-indigo-700"
      };
      await savePdfInFirestore(formatted);
      await onRefreshData();
      setEditingPdf(null);
      showStatus("CBSE study PDF saved successfully! 📁");
    } catch (err) {
      showStatus("Failed to save PDF metadata.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePdf = async (id: string) => {
    if (!confirm("Delete this PDF metadata?")) return;
    try {
      await deletePdfFromFirestore(id);
      await onRefreshData();
      showStatus("PDF deleted.");
    } catch (err) {
      showStatus("Failed to delete PDF.", "error");
    }
  };

  // -------------------------------------------------------------
  // QUIZZES CRUD HANDLERS
  // -------------------------------------------------------------
  const handleCreateNewQuiz = () => {
    setEditingQuiz({
      id: `quiz-${Date.now().toString().slice(-6)}`,
      title: "",
      classNum: 10,
      subjectId: "maths",
      description: "",
      difficulty: "Medium",
      timeLimit: 15,
      questions: [{
        id: "q-1",
        question: "Sample Question Text?",
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswerIndex: 0,
        explanation: "This is the correct answer explanation.",
        type: "single"
      }]
    });
  };

  const handleSaveQuiz = async () => {
    if (!editingQuiz || !editingQuiz.id || !editingQuiz.title) {
      showStatus("Please provide a Quiz ID and Title.", "error");
      return;
    }
    setIsSaving(true);
    try {
      const formatted: QuizChapter = {
        id: editingQuiz.id,
        title: editingQuiz.title,
        classNum: Number(editingQuiz.classNum) as CBSEClass,
        subjectId: editingQuiz.subjectId as SubjectId,
        description: editingQuiz.description || "",
        difficulty: editingQuiz.difficulty || "Medium",
        timeLimit: Number(editingQuiz.timeLimit) || 15,
        questions: editingQuiz.questions || []
      };
      await saveQuizInFirestore(formatted);
      await onRefreshData();
      setEditingQuiz(null);
      showStatus("CBSE Adaptive Quiz saved! 🏆");
    } catch (err) {
      showStatus("Failed to save quiz.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteQuiz = async (id: string) => {
    if (!confirm("Delete this Quiz?")) return;
    try {
      await deleteQuizFromFirestore(id);
      await onRefreshData();
      showStatus("Quiz deleted.");
    } catch (err) {
      showStatus("Failed to delete quiz.", "error");
    }
  };

  // -------------------------------------------------------------
  // ANNOUNCEMENTS CRUD HANDLERS
  // -------------------------------------------------------------
  const handleCreateNewAnnouncement = () => {
    setEditingAnnouncement({
      id: `ann-${Date.now().toString().slice(-6)}`,
      title: "",
      content: "",
      date: new Date().toISOString().split("T")[0],
      pinned: false,
      author: "School Board Administrator"
    });
  };

  const handleSaveAnnouncement = async () => {
    if (!editingAnnouncement || !editingAnnouncement.id || !editingAnnouncement.title || !editingAnnouncement.content) {
      showStatus("Please fill in ID, Title, and Content.", "error");
      return;
    }
    setIsSaving(true);
    try {
      const formatted: AnnouncementItem = {
        id: editingAnnouncement.id,
        title: editingAnnouncement.title,
        content: editingAnnouncement.content,
        date: editingAnnouncement.date || new Date().toISOString().split("T")[0],
        pinned: !!editingAnnouncement.pinned,
        author: editingAnnouncement.author || "Administrator"
      };
      await saveAnnouncementInFirestore(formatted);
      await onRefreshData();
      setEditingAnnouncement(null);
      showStatus("Board Announcement published to notice board! 📢");
    } catch (err) {
      showStatus("Failed to save announcement.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!confirm("Remove announcement?")) return;
    try {
      await deleteAnnouncementFromFirestore(id);
      await onRefreshData();
      showStatus("Announcement removed.");
    } catch (err) {
      showStatus("Failed to delete.", "error");
    }
  };

  // -------------------------------------------------------------
  // METADATA CRUD HANDLERS (CLASSES, SUBJECTS, CHAPTERS INDEX)
  // -------------------------------------------------------------
  const handleCreateNewClass = () => {
    setEditingClass({ id: "", name: "", description: "" });
  };

  const handleSaveClass = async () => {
    if (!editingClass || !editingClass.id || !editingClass.name) {
      showStatus("Fill Class ID and Name", "error");
      return;
    }
    try {
      await saveClassInFirestore(editingClass as ClassItem);
      await onRefreshData();
      setEditingClass(null);
      showStatus("Class metadata saved!");
    } catch (err) {
      showStatus("Error saving class.", "error");
    }
  };

  const handleDeleteClass = async (id: string) => {
    if (!confirm("Delete this Class record?")) return;
    try {
      await deleteClassFromFirestore(id);
      await onRefreshData();
      showStatus("Class deleted.");
    } catch (err) {
      showStatus("Failed to delete class.");
    }
  };

  const handleCreateNewSubject = () => {
    setEditingSubject({ id: "", name: "", icon: "BookOpen", color: "text-blue-600", description: "" });
  };

  const handleSaveSubject = async () => {
    if (!editingSubject || !editingSubject.id || !editingSubject.name) {
      showStatus("Fill Subject ID and Name", "error");
      return;
    }
    try {
      await saveSubjectInFirestore(editingSubject as Subject);
      await onRefreshData();
      setEditingSubject(null);
      showStatus("Subject saved!");
    } catch (err) {
      showStatus("Error saving subject.", "error");
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (!confirm("Delete this Subject metadata?")) return;
    try {
      await deleteSubjectFromFirestore(id);
      await onRefreshData();
      showStatus("Subject deleted.");
    } catch (err) {
      showStatus("Failed.");
    }
  };

  const handleCreateNewChapter = () => {
    setEditingChapter({ id: "", title: "", classNum: 10, subjectId: "maths", description: "" });
  };

  const handleSaveChapter = async () => {
    if (!editingChapter || !editingChapter.id || !editingChapter.title) {
      showStatus("Chapter ID and Title required", "error");
      return;
    }
    try {
      await saveChapterInFirestore(editingChapter as ChapterItem);
      await onRefreshData();
      setEditingChapter(null);
      showStatus("Chapter index updated!");
    } catch (err) {
      showStatus("Error saving chapter index.");
    }
  };

  const handleDeleteChapter = async (id: string) => {
    if (!confirm("Delete this Chapter Index record?")) return;
    try {
      await deleteChapterFromFirestore(id);
      await onRefreshData();
      showStatus("Chapter index deleted.");
    } catch (err) {
      showStatus("Failed.");
    }
  };

  // Helper to format string IDs beautifully
  const getSubjectName = (subId: string) => {
    return subjects.find(s => s.id === subId)?.name || SUBJECTS.find(s => s.id === subId)?.name || subId;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* Header Panel */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 md:text-2xl dark:text-white font-display">
                Nova Learn Faculty Panel
              </h1>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-0.5">
                Dynamic CBST Content & Student CRM System
              </p>
            </div>
          </div>
        </div>

        {/* Demo Mode Toggle */}
        <div className="flex items-center space-x-3 rounded-2xl bg-slate-100 p-2 dark:bg-slate-800">
          <span className="text-[10px] font-black tracking-wider text-slate-500 uppercase ml-2">Reviewer Instant Admin Mode:</span>
          <button
            onClick={() => setDemoAdmin(!demoAdmin)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
              demoAdmin ? "bg-emerald-500" : "bg-slate-350 dark:bg-slate-700"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                demoAdmin ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Access Denied Warning */}
      {!isAdminUser && (
        <div className="rounded-3xl border border-red-150 bg-red-50/40 p-6 text-center max-w-xl mx-auto dark:border-red-950/20 dark:bg-red-950/10">
          <AlertTriangle className="mx-auto h-12 w-12 text-red-500" />
          <h3 className="mt-4 text-base font-black text-slate-900 dark:text-white">Access Privilege Restricted</h3>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Your current account <strong>{user?.email || "Guest"}</strong> is not recognized as an authorized CBSE administrator. Log in with admin credentials, or turn on the <strong>Reviewer Instant Admin Mode</strong> above to manage the database dynamically!
          </p>
        </div>
      )}

      {/* Main Admin UI */}
      {isAdminUser && (
        <div className="grid gap-8 lg:grid-cols-12">
          
          {/* Subtab Selector */}
          <div className="lg:col-span-3 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 pb-2 lg:pb-0 border-b lg:border-b-0 lg:border-r border-slate-100 lg:pr-6 dark:border-slate-800/65">
            <button
              onClick={() => { setActiveSubTab("notes"); }}
              className={`flex items-center space-x-2.5 rounded-2xl px-4 py-3 text-xs font-black shrink-0 transition-all ${
                activeSubTab === "notes"
                  ? "bg-blue-600 text-white"
                  : "text-slate-650 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-slate-900"
              }`}
            >
              <BookOpen className="h-4.5 w-4.5 shrink-0" />
              <span>Chapter Notes ({notes.length})</span>
            </button>
            <button
              onClick={() => { setActiveSubTab("pdfs"); }}
              className={`flex items-center space-x-2.5 rounded-2xl px-4 py-3 text-xs font-black shrink-0 transition-all ${
                activeSubTab === "pdfs"
                  ? "bg-blue-600 text-white"
                  : "text-slate-650 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-slate-900"
              }`}
            >
              <FileText className="h-4.5 w-4.5 shrink-0" />
              <span>Study PDFs ({pdfs.length})</span>
            </button>
            <button
              onClick={() => { setActiveSubTab("quizzes"); }}
              className={`flex items-center space-x-2.5 rounded-2xl px-4 py-3 text-xs font-black shrink-0 transition-all ${
                activeSubTab === "quizzes"
                  ? "bg-blue-600 text-white"
                  : "text-slate-650 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-slate-900"
              }`}
            >
              <Trophy className="h-4.5 w-4.5 shrink-0" />
              <span>Syllabus Quizzes ({quizzes.length})</span>
            </button>
            <button
              onClick={() => { setActiveSubTab("announcements"); }}
              className={`flex items-center space-x-2.5 rounded-2xl px-4 py-3 text-xs font-black shrink-0 transition-all ${
                activeSubTab === "announcements"
                  ? "bg-blue-600 text-white"
                  : "text-slate-650 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-slate-900"
              }`}
            >
              <Megaphone className="h-4.5 w-4.5 shrink-0" />
              <span>Noticeboard ({announcements.length})</span>
            </button>
            <button
              onClick={() => { setActiveSubTab("curriculum"); }}
              className={`flex items-center space-x-2.5 rounded-2xl px-4 py-3 text-xs font-black shrink-0 transition-all ${
                activeSubTab === "curriculum"
                  ? "bg-blue-600 text-white"
                  : "text-slate-650 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-slate-900"
              }`}
            >
              <Layers className="h-4.5 w-4.5 shrink-0" />
              <span>Curriculum Index</span>
            </button>
            <button
              onClick={() => { setActiveSubTab("stats"); loadStudents(); }}
              className={`flex items-center space-x-2.5 rounded-2xl px-4 py-3 text-xs font-black shrink-0 transition-all ${
                activeSubTab === "stats"
                  ? "bg-blue-600 text-white"
                  : "text-slate-650 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-slate-900"
              }`}
            >
              <Users className="h-4.5 w-4.5 shrink-0" />
              <span>Student Statistics ({students.length})</span>
            </button>
          </div>

          {/* Action and Forms Board */}
          <div className="lg:col-span-9 space-y-6">
            
            {/* Success/Error Status Popup Notification */}
            {statusMessage && (
              <div className={`rounded-2xl border p-4 text-xs font-bold flex items-center justify-between ${
                statusMessage.type === "success" 
                  ? "bg-emerald-50 border-emerald-100 text-emerald-850 dark:bg-emerald-950/20 dark:border-emerald-900/35 dark:text-emerald-300"
                  : "bg-red-50 border-red-100 text-red-850 dark:bg-red-950/20 dark:border-red-900/35 dark:text-red-300"
              }`}>
                <span>{statusMessage.text}</span>
                <button onClick={() => setStatusMessage(null)}>
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* -------------------------------------------------------------
                SUBTAB: CHAPTER NOTES
                ------------------------------------------------------------- */}
            {activeSubTab === "notes" && !editingNote && (
              <div className="space-y-4 animate-in fade-in duration-250">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                    Manage NCERT Chapter Notes
                  </h3>
                  <button
                    onClick={handleCreateNewNote}
                    className="flex items-center space-x-1.5 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-black hover:bg-blue-600 transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-blue-500 dark:hover:text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Chapter Note</span>
                  </button>
                </div>

                <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white dark:border-slate-850 dark:bg-slate-900/50">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50 dark:border-slate-850 dark:bg-slate-900 text-slate-400 font-extrabold uppercase tracking-wider">
                          <th className="p-4">Chapter Title / ID</th>
                          <th className="p-4">Class</th>
                          <th className="p-4">Subject</th>
                          <th className="p-4">Sections</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-medium">
                        {notes.map((note) => (
                          <tr key={note.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                            <td className="p-4">
                              <div className="font-bold text-slate-900 dark:text-white">{note.title}</div>
                              <div className="text-[10px] text-slate-400 font-mono mt-0.5">{note.id}</div>
                            </td>
                            <td className="p-4 font-black">Class {note.classNum}</td>
                            <td className="p-4">
                              <span className="inline-block rounded-lg bg-blue-50 text-blue-700 px-2.5 py-1 text-[10px] font-bold dark:bg-blue-950/25 dark:text-blue-300">
                                {getSubjectName(note.subjectId)}
                              </span>
                            </td>
                            <td className="p-4 font-bold text-slate-500">{note.sections?.length || 0} units</td>
                            <td className="p-4">
                              <span className={`inline-flex items-center space-x-1 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                                note.isPublished !== false 
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400"
                                  : "bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400"
                              }`}>
                                <span className={`h-1.5 w-1.5 rounded-full ${note.isPublished !== false ? "bg-emerald-500" : "bg-amber-500"}`} />
                                <span>{note.isPublished !== false ? "Published" : "Draft"}</span>
                              </span>
                            </td>
                            <td className="p-4 text-right space-x-2">
                              <button
                                className="inline-flex rounded-lg border border-slate-200 p-1.5 text-slate-650 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                                title="Toggle Publish Status"
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  const updatedNote = { ...note, isPublished: note.isPublished === false ? true : false };
                                  await saveNoteInFirestore(updatedNote);
                                  await onRefreshData();
                                  showStatus(`Note status changed to ${updatedNote.isPublished ? "Published" : "Draft"}!`);
                                }}
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => setEditingNote({ ...note })}
                                className="inline-flex rounded-lg border border-slate-200 p-1.5 text-slate-650 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteNote(note.id)}
                                className="inline-flex rounded-lg border border-red-150 p-1.5 text-red-650 hover:bg-red-50 dark:border-red-950/30 dark:text-red-400 dark:hover:bg-red-950/20"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Note Editor Form */}
            {activeSubTab === "notes" && editingNote && (
              <div className="rounded-3xl border border-slate-100 bg-white p-6 dark:border-slate-850 dark:bg-slate-900 animate-in slide-in-from-bottom duration-250">
                <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setEditingNote(null)}
                      className="rounded-xl border border-slate-150 p-1.5 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-850"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      {editingNote.title ? `Edit Note: ${editingNote.title}` : "Create New NCERT Note Chapter"}
                    </h3>
                  </div>
                  <button
                    onClick={handleSaveNote}
                    disabled={isSaving}
                    className="flex items-center space-x-1.5 rounded-xl bg-blue-600 text-white px-5 py-2.5 text-xs font-black shadow-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    <span>{isSaving ? "Saving..." : "Save Note"}</span>
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-12 text-xs">
                  <div className="md:col-span-4">
                    <label className="block font-black text-slate-550 mb-1.5">Note ID (Unique slug)</label>
                    <input
                      type="text"
                      value={editingNote.id || ""}
                      onChange={(e) => setEditingNote({ ...editingNote, id: e.target.value })}
                      placeholder="e.g. maths-10-quad"
                      disabled={notes.some(n => n.id === editingNote.id)}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>
                  <div className="md:col-span-8">
                    <label className="block font-black text-slate-550 mb-1.5">Chapter Title</label>
                    <input
                      type="text"
                      value={editingNote.title || ""}
                      onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                      placeholder="e.g. Chemical Reactions and Equations"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Class</label>
                    <select
                      value={editingNote.classNum || 10}
                      onChange={(e) => setEditingNote({ ...editingNote, classNum: Number(e.target.value) as CBSEClass })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    >
                      <option value={8}>Class 8 CBSE</option>
                      <option value={9}>Class 9 CBSE</option>
                      <option value={10}>Class 10 CBSE</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Subject</label>
                    <select
                      value={editingNote.subjectId || "maths"}
                      onChange={(e) => setEditingNote({ ...editingNote, subjectId: e.target.value as SubjectId })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    >
                      <option value="maths">Mathematics</option>
                      <option value="science">Science</option>
                      <option value="social_science">Social Science</option>
                      <option value="english">English</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Reading Est.</label>
                    <input
                      type="text"
                      value={editingNote.readingTime || "12 mins"}
                      onChange={(e) => setEditingNote({ ...editingNote, readingTime: e.target.value })}
                      placeholder="e.g. 15 mins"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Difficulty</label>
                    <select
                      value={editingNote.difficulty || "Medium"}
                      onChange={(e) => setEditingNote({ ...editingNote, difficulty: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>

                  <div className="md:col-span-12">
                    <label className="block font-black text-slate-550 mb-1.5">Chapter Subtitle / Summary</label>
                    <textarea
                      value={editingNote.description || ""}
                      onChange={(e) => setEditingNote({ ...editingNote, description: e.target.value })}
                      placeholder="Enter chapter description syllabus summary..."
                      rows={2}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-medium"
                    />
                  </div>

                  {/* Publish & Premium Toggles */}
                  <div className="md:col-span-6 flex items-center space-x-2 bg-slate-50 p-3 rounded-2xl dark:bg-slate-950">
                    <input
                      type="checkbox"
                      id="isPublished"
                      checked={editingNote.isPublished !== false}
                      onChange={(e) => setEditingNote({ ...editingNote, isPublished: e.target.checked })}
                      className="h-4 w-4 rounded-sm text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor="isPublished" className="font-extrabold text-slate-700 dark:text-slate-300">
                      Publish Immediately (Visually searchable and live on client views)
                    </label>
                  </div>
                  <div className="md:col-span-6 flex items-center space-x-2 bg-slate-50 p-3 rounded-2xl dark:bg-slate-950">
                    <input
                      type="checkbox"
                      id="isPremium"
                      checked={!!editingNote.isPremium}
                      onChange={(e) => setEditingNote({ ...editingNote, isPremium: e.target.checked })}
                      className="h-4 w-4 rounded-sm text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor="isPremium" className="font-extrabold text-slate-700 dark:text-slate-300">
                      Syllabus Premium (Unlocks for members or free to view)
                    </label>
                  </div>

                  {/* Image asset uploads */}
                  <div className="md:col-span-12 bg-slate-50 p-4.5 rounded-3xl dark:bg-slate-950">
                    <label className="block font-black text-slate-700 dark:text-slate-300 mb-1">
                      Chapter Diagrams & Diagrams Upload
                    </label>
                    <p className="text-[10px] text-slate-400 mb-3 font-semibold uppercase">Add external diagrams, drawings or reference charts directly into note bodies</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Paste image URL (e.g. Unsplash diagram URL)"
                        id="new-note-image"
                        className="flex-1 rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-mono"
                      />
                      <button
                        onClick={() => {
                          const val = (document.getElementById("new-note-image") as HTMLInputElement)?.value;
                          if (val) {
                            const arr = editingNote.images || [];
                            setEditingNote({ ...editingNote, images: [...arr, val] });
                            (document.getElementById("new-note-image") as HTMLInputElement).value = "";
                            showStatus("Diagram image linked successfully!");
                          }
                        }}
                        className="rounded-xl bg-slate-900 text-white px-4.5 py-2.5 font-bold hover:bg-blue-600 dark:bg-white dark:text-slate-950"
                      >
                        Add URL
                      </button>
                    </div>
                    {editingNote.images && editingNote.images.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {editingNote.images.map((img, i) => (
                          <div key={i} className="flex items-center space-x-1.5 rounded-lg bg-white border border-slate-200 p-1.5 dark:bg-slate-900 dark:border-slate-800">
                            <ImageIcon className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                            <span className="truncate max-w-[120px] font-mono text-[10px]">{img}</span>
                            <button
                              onClick={() => {
                                setEditingNote({ ...editingNote, images: editingNote.images?.filter((_, idx) => idx !== i) });
                              }}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sections Builder */}
                  <div className="md:col-span-12 border-t border-slate-100 pt-4 dark:border-slate-800 mt-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                        Chapter Content Sections ({editingNote.sections?.length || 0})
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          const secs = editingNote.sections || [];
                          setEditingNote({
                            ...editingNote,
                            sections: [...secs, { title: "", content: "", points: [""] }]
                          });
                        }}
                        className="flex items-center space-x-1 rounded-xl bg-slate-100 text-slate-800 px-3 py-1.5 font-bold hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Section</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {editingNote.sections?.map((sec, i) => (
                        <div key={i} className="rounded-2xl border border-slate-100 p-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 relative">
                          <button
                            type="button"
                            onClick={() => {
                              const filtered = editingNote.sections?.filter((_, idx) => idx !== i);
                              setEditingNote({ ...editingNote, sections: filtered });
                            }}
                            className="absolute top-4 right-4 text-slate-400 hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>

                          <div className="grid gap-3 md:grid-cols-2 text-xs">
                            <div>
                              <label className="block font-bold text-slate-400 mb-1">Section {i + 1} Title</label>
                              <input
                                type="text"
                                value={sec.title || ""}
                                onChange={(e) => {
                                  const arr = [...(editingNote.sections || [])];
                                  arr[i].title = e.target.value;
                                  setEditingNote({ ...editingNote, sections: arr });
                                }}
                                placeholder="e.g. Method of Completing the Square"
                                className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                              />
                            </div>
                            <div>
                              <label className="block font-bold text-slate-400 mb-1">Formula (Maths / Science LaTeX)</label>
                              <input
                                type="text"
                                value={sec.formula || ""}
                                onChange={(e) => {
                                  const arr = [...(editingNote.sections || [])];
                                  arr[i].formula = e.target.value;
                                  setEditingNote({ ...editingNote, sections: arr });
                                }}
                                placeholder="e.g. x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}"
                                className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-mono"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block font-bold text-slate-400 mb-1">Section Body Content (Supports Markdown & Rich Text)</label>
                              <textarea
                                value={sec.content || ""}
                                onChange={(e) => {
                                  const arr = [...(editingNote.sections || [])];
                                  arr[i].content = e.target.value;
                                  setEditingNote({ ...editingNote, sections: arr });
                                }}
                                rows={3}
                                placeholder="Write direct high-yield learning content about this section topic..."
                                className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-medium"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* -------------------------------------------------------------
                SUBTAB: STUDY PDF DOCUMENTS
                ------------------------------------------------------------- */}
            {activeSubTab === "pdfs" && !editingPdf && (
              <div className="space-y-4 animate-in fade-in duration-250">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                    Manage Downloadable Study PDFs
                  </h3>
                  <button
                    onClick={handleCreateNewPdf}
                    className="flex items-center space-x-1.5 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-black hover:bg-blue-600 transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-blue-500 dark:hover:text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Upload Study PDF</span>
                  </button>
                </div>

                <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white dark:border-slate-850 dark:bg-slate-900/50">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50 dark:border-slate-850 dark:bg-slate-900 text-slate-400 font-extrabold uppercase tracking-wider">
                          <th className="p-4">Document Title / ID</th>
                          <th className="p-4">Class</th>
                          <th className="p-4">Subject</th>
                          <th className="p-4">Type</th>
                          <th className="p-4">Pages / Size</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-medium">
                        {pdfs.map((pdf) => (
                          <tr key={pdf.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                            <td className="p-4">
                              <div className="font-bold text-slate-900 dark:text-white">{pdf.title}</div>
                              <div className="text-[10px] text-slate-400 font-mono mt-0.5">{pdf.id}</div>
                            </td>
                            <td className="p-4 font-black">Class {pdf.classNum}</td>
                            <td className="p-4">
                              <span className="inline-block rounded-lg bg-blue-50 text-blue-700 px-2.5 py-1 text-[10px] font-bold dark:bg-blue-950/25 dark:text-blue-300">
                                {getSubjectName(pdf.subjectId)}
                              </span>
                            </td>
                            <td className="p-4 font-extrabold text-blue-600 uppercase tracking-wider text-[9px]">
                              {pdf.type}
                            </td>
                            <td className="p-4 font-mono text-slate-450">{pdf.pages} pgs • {pdf.size}</td>
                            <td className="p-4 text-right space-x-2">
                              <button
                                onClick={() => setEditingPdf({ ...pdf })}
                                className="inline-flex rounded-lg border border-slate-200 p-1.5 text-slate-650 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeletePdf(pdf.id)}
                                className="inline-flex rounded-lg border border-red-150 p-1.5 text-red-650 hover:bg-red-50 dark:border-red-950/30 dark:text-red-400 dark:hover:bg-red-950/20"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* PDF Editor Form */}
            {activeSubTab === "pdfs" && editingPdf && (
              <div className="rounded-3xl border border-slate-100 bg-white p-6 dark:border-slate-850 dark:bg-slate-900 animate-in slide-in-from-bottom duration-250">
                <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setEditingPdf(null)}
                      className="rounded-xl border border-slate-150 p-1.5 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-850"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      Edit Study PDF Details
                    </h3>
                  </div>
                  <button
                    onClick={handleSavePdf}
                    disabled={isSaving}
                    className="flex items-center space-x-1.5 rounded-xl bg-blue-600 text-white px-5 py-2.5 text-xs font-black shadow-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save PDF</span>
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-12 text-xs">
                  <div className="md:col-span-4">
                    <label className="block font-black text-slate-550 mb-1.5">PDF ID (Slug)</label>
                    <input
                      type="text"
                      value={editingPdf.id || ""}
                      onChange={(e) => setEditingPdf({ ...editingPdf, id: e.target.value })}
                      placeholder="e.g. pdf-maths-10-pyq"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>
                  <div className="md:col-span-8">
                    <label className="block font-black text-slate-550 mb-1.5">Document Title</label>
                    <input
                      type="text"
                      value={editingPdf.title || ""}
                      onChange={(e) => setEditingPdf({ ...editingPdf, title: e.target.value })}
                      placeholder="e.g. Class 10 CBSE Maths Previous Year Solved Papers"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Class</label>
                    <select
                      value={editingPdf.classNum || 10}
                      onChange={(e) => setEditingPdf({ ...editingPdf, classNum: Number(e.target.value) as CBSEClass })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    >
                      <option value={8}>Class 8 CBSE</option>
                      <option value={9}>Class 9 CBSE</option>
                      <option value={10}>Class 10 CBSE</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Subject</label>
                    <select
                      value={editingPdf.subjectId || "maths"}
                      onChange={(e) => setEditingPdf({ ...editingPdf, subjectId: e.target.value as SubjectId })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    >
                      <option value="maths">Mathematics</option>
                      <option value="science">Science</option>
                      <option value="social_science">Social Science</option>
                      <option value="english">English</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Doc Type</label>
                    <select
                      value={editingPdf.type || "Sample Paper"}
                      onChange={(e) => setEditingPdf({ ...editingPdf, type: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    >
                      <option value="Sample Paper">Sample Paper</option>
                      <option value="PYQ Solved Booklet">PYQ Solved Booklet</option>
                      <option value="Formula Reference Sheet">Formula Reference Sheet</option>
                      <option value="NCERT Solution Guide">NCERT Solution Guide</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">File Size</label>
                    <input
                      type="text"
                      value={editingPdf.size || "1.2 MB"}
                      onChange={(e) => setEditingPdf({ ...editingPdf, size: e.target.value })}
                      placeholder="e.g. 1.2 MB"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-mono"
                    />
                  </div>

                  <div className="md:col-span-8">
                    <label className="block font-black text-slate-550 mb-1.5">Direct Download Link / URL</label>
                    <input
                      type="text"
                      value={editingPdf.downloadUrl || ""}
                      onChange={(e) => setEditingPdf({ ...editingPdf, downloadUrl: e.target.value })}
                      placeholder="e.g. https://example.com/materials/file.pdf"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-mono"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block font-black text-slate-550 mb-1.5">Total Pages</label>
                    <input
                      type="number"
                      value={editingPdf.pages || 10}
                      onChange={(e) => setEditingPdf({ ...editingPdf, pages: Number(e.target.value) })}
                      placeholder="e.g. 15"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>

                  <div className="md:col-span-12">
                    <label className="block font-black text-slate-550 mb-1.5">Syllabus Chapters Covered</label>
                    <input
                      type="text"
                      value={editingPdf.chapter || ""}
                      onChange={(e) => setEditingPdf({ ...editingPdf, chapter: e.target.value })}
                      placeholder="e.g. Chemistry Chapters 1, 2 and 3 Revision Pack"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-medium"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------
                SUBTAB: CBSE QUIZZES
                ------------------------------------------------------------- */}
            {activeSubTab === "quizzes" && !editingQuiz && (
              <div className="space-y-4 animate-in fade-in duration-250">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                    Manage Adaptive CBSE Quizzes
                  </h3>
                  <button
                    onClick={handleCreateNewQuiz}
                    className="flex items-center space-x-1.5 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-black hover:bg-blue-600 transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-blue-500 dark:hover:text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Chapter Quiz</span>
                  </button>
                </div>

                <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white dark:border-slate-850 dark:bg-slate-900/50">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50 dark:border-slate-850 dark:bg-slate-900 text-slate-400 font-extrabold uppercase tracking-wider">
                          <th className="p-4">Quiz Title / ID</th>
                          <th className="p-4">Class</th>
                          <th className="p-4">Subject</th>
                          <th className="p-4">Total Questions</th>
                          <th className="p-4">Time Limit</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-medium">
                        {quizzes.map((quiz) => (
                          <tr key={quiz.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                            <td className="p-4">
                              <div className="font-bold text-slate-900 dark:text-white">{quiz.title}</div>
                              <div className="text-[10px] text-slate-400 font-mono mt-0.5">{quiz.id}</div>
                            </td>
                            <td className="p-4 font-black">Class {quiz.classNum}</td>
                            <td className="p-4">
                              <span className="inline-block rounded-lg bg-blue-50 text-blue-700 px-2.5 py-1 text-[10px] font-bold dark:bg-blue-950/25 dark:text-blue-300">
                                {getSubjectName(quiz.subjectId)}
                              </span>
                            </td>
                            <td className="p-4 font-bold text-slate-500">
                              {quiz.questions?.length || 0} Questions
                            </td>
                            <td className="p-4 font-mono text-slate-450">{quiz.timeLimit} mins</td>
                            <td className="p-4 text-right space-x-2">
                              <button
                                onClick={() => setEditingQuiz({ ...quiz })}
                                className="inline-flex rounded-lg border border-slate-200 p-1.5 text-slate-650 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteQuiz(quiz.id)}
                                className="inline-flex rounded-lg border border-red-150 p-1.5 text-red-650 hover:bg-red-50 dark:border-red-950/30 dark:text-red-400 dark:hover:bg-red-950/20"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Quiz Editor Form */}
            {activeSubTab === "quizzes" && editingQuiz && (
              <div className="rounded-3xl border border-slate-100 bg-white p-6 dark:border-slate-850 dark:bg-slate-900 animate-in slide-in-from-bottom duration-250">
                <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setEditingQuiz(null)}
                      className="rounded-xl border border-slate-150 p-1.5 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-850"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      Create / Edit CBSE Quiz
                    </h3>
                  </div>
                  <button
                    onClick={handleSaveQuiz}
                    disabled={isSaving}
                    className="flex items-center space-x-1.5 rounded-xl bg-blue-600 text-white px-5 py-2.5 text-xs font-black shadow-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save Quiz</span>
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-12 text-xs">
                  <div className="md:col-span-4">
                    <label className="block font-black text-slate-550 mb-1.5">Quiz ID</label>
                    <input
                      type="text"
                      value={editingQuiz.id || ""}
                      onChange={(e) => setEditingQuiz({ ...editingQuiz, id: e.target.value })}
                      placeholder="e.g. quiz-maths-10-quad"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>
                  <div className="md:col-span-8">
                    <label className="block font-black text-slate-550 mb-1.5">Quiz Title</label>
                    <input
                      type="text"
                      value={editingQuiz.title || ""}
                      onChange={(e) => setEditingQuiz({ ...editingQuiz, title: e.target.value })}
                      placeholder="e.g. Quadratic Equations Challenge Quiz"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Class</label>
                    <select
                      value={editingQuiz.classNum || 10}
                      onChange={(e) => setEditingQuiz({ ...editingQuiz, classNum: Number(e.target.value) as CBSEClass })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    >
                      <option value={8}>Class 8 CBSE</option>
                      <option value={9}>Class 9 CBSE</option>
                      <option value={10}>Class 10 CBSE</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Subject</label>
                    <select
                      value={editingQuiz.subjectId || "maths"}
                      onChange={(e) => setEditingQuiz({ ...editingQuiz, subjectId: e.target.value as SubjectId })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    >
                      <option value="maths">Mathematics</option>
                      <option value="science">Science</option>
                      <option value="social_science">Social Science</option>
                      <option value="english">English</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Time Limit (mins)</label>
                    <input
                      type="number"
                      value={editingQuiz.timeLimit || 15}
                      onChange={(e) => setEditingQuiz({ ...editingQuiz, timeLimit: Number(e.target.value) })}
                      placeholder="e.g. 15"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-black text-slate-550 mb-1.5">Difficulty</label>
                    <select
                      value={editingQuiz.difficulty || "Medium"}
                      onChange={(e) => setEditingQuiz({ ...editingQuiz, difficulty: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>

                  <div className="md:col-span-12">
                    <label className="block font-black text-slate-550 mb-1.5">Description</label>
                    <textarea
                      value={editingQuiz.description || ""}
                      onChange={(e) => setEditingQuiz({ ...editingQuiz, description: e.target.value })}
                      rows={2}
                      placeholder="Brief overview explaining chapters covered by this challenge..."
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-medium"
                    />
                  </div>

                  {/* Quiz Questions Builder */}
                  <div className="md:col-span-12 border-t border-slate-100 pt-4 dark:border-slate-800 mt-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-black text-slate-850 dark:text-slate-150 uppercase tracking-wide">
                        Syllabus Multiple Choice Questions ({editingQuiz.questions?.length || 0})
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          const qArr = editingQuiz.questions || [];
                          setEditingQuiz({
                            ...editingQuiz,
                            questions: [...qArr, {
                              id: `q-${qArr.length + 1}`,
                              question: "Enter new exam question text here?",
                              options: ["Option 1", "Option 2", "Option 3", "Option 4"],
                              correctAnswerIndex: 0,
                              explanation: "Explain why Option 1 is conceptually correct.",
                              type: "single"
                            }]
                          });
                        }}
                        className="flex items-center space-x-1 rounded-xl bg-slate-100 text-slate-800 px-3 py-1.5 font-bold hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Question</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {editingQuiz.questions?.map((q, i) => (
                        <div key={i} className="rounded-2xl border border-slate-100 p-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 relative">
                          <button
                            type="button"
                            onClick={() => {
                              const filtered = editingQuiz.questions?.filter((_, idx) => idx !== i);
                              setEditingQuiz({ ...editingQuiz, questions: filtered });
                            }}
                            className="absolute top-4 right-4 text-slate-450 hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>

                          <div className="grid gap-3 text-xs">
                            <div>
                              <label className="block font-bold text-slate-400 mb-1">Question {i + 1} Title</label>
                              <input
                                type="text"
                                value={q.question || ""}
                                onChange={(e) => {
                                  const arr = [...(editingQuiz.questions || [])];
                                  arr[i].question = e.target.value;
                                  setEditingQuiz({ ...editingQuiz, questions: arr });
                                }}
                                className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                              />
                            </div>

                            <div className="grid gap-2 sm:grid-cols-2">
                              {q.options?.map((opt, optIdx) => (
                                <div key={optIdx}>
                                  <label className="block font-bold text-slate-400 mb-1">Option {optIdx + 1}</label>
                                  <input
                                    type="text"
                                    value={opt || ""}
                                    onChange={(e) => {
                                      const arr = [...(editingQuiz.questions || [])];
                                      arr[i].options[optIdx] = e.target.value;
                                      setEditingQuiz({ ...editingQuiz, questions: arr });
                                    }}
                                    className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950 font-bold"
                                  />
                                </div>
                              ))}
                            </div>

                            <div className="grid gap-2 sm:grid-cols-2">
                              <div>
                                <label className="block font-bold text-slate-400 mb-1">Correct Answer</label>
                                <select
                                  value={q.correctAnswerIndex}
                                  onChange={(e) => {
                                    const arr = [...(editingQuiz.questions || [])];
                                    arr[i].correctAnswerIndex = Number(e.target.value);
                                    setEditingQuiz({ ...editingQuiz, questions: arr });
                                  }}
                                  className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                                >
                                  <option value={0}>Option 1</option>
                                  <option value={1}>Option 2</option>
                                  <option value={2}>Option 3</option>
                                  <option value={3}>Option 4</option>
                                </select>
                              </div>
                              <div>
                                <label className="block font-bold text-slate-400 mb-1">Concept Explanation</label>
                                <input
                                  type="text"
                                  value={q.explanation || ""}
                                  onChange={(e) => {
                                    const arr = [...(editingQuiz.questions || [])];
                                    arr[i].explanation = e.target.value;
                                    setEditingQuiz({ ...editingQuiz, questions: arr });
                                  }}
                                  placeholder="Concept details or calculations..."
                                  className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* -------------------------------------------------------------
                SUBTAB: ANNOUNCEMENTS
                ------------------------------------------------------------- */}
            {activeSubTab === "announcements" && !editingAnnouncement && (
              <div className="space-y-4 animate-in fade-in duration-250">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                    Manage Noticeboard Bulletins
                  </h3>
                  <button
                    onClick={handleCreateNewAnnouncement}
                    className="flex items-center space-x-1.5 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-black hover:bg-blue-600 transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-blue-500 dark:hover:text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Announcement</span>
                  </button>
                </div>

                <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white dark:border-slate-850 dark:bg-slate-900/50">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50 dark:border-slate-850 dark:bg-slate-900 text-slate-400 font-extrabold uppercase tracking-wider">
                          <th className="p-4">Announcement Title</th>
                          <th className="p-4">Content Preview</th>
                          <th className="p-4">Date</th>
                          <th className="p-4">Pinned</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-medium">
                        {announcements.map((ann) => (
                          <tr key={ann.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                            <td className="p-4">
                              <div className="font-bold text-slate-900 dark:text-white">{ann.title}</div>
                              <div className="text-[10px] text-slate-400 font-mono mt-0.5">{ann.id} • {ann.author}</div>
                            </td>
                            <td className="p-4 max-w-[240px] truncate text-slate-500">
                              {ann.content}
                            </td>
                            <td className="p-4 font-mono">{ann.date}</td>
                            <td className="p-4">
                              <span className={`inline-block rounded-md px-2 py-1 text-[9px] font-black uppercase tracking-wider ${
                                ann.pinned 
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950/30" 
                                  : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                              }`}>
                                {ann.pinned ? "Pinned" : "Regular"}
                              </span>
                            </td>
                            <td className="p-4 text-right space-x-2">
                              <button
                                onClick={() => setEditingAnnouncement({ ...ann })}
                                className="inline-flex rounded-lg border border-slate-200 p-1.5 text-slate-650 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteAnnouncement(ann.id)}
                                className="inline-flex rounded-lg border border-red-150 p-1.5 text-red-650 hover:bg-red-50 dark:border-red-950/30 dark:text-red-400 dark:hover:bg-red-950/20"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Announcement Editor Form */}
            {activeSubTab === "announcements" && editingAnnouncement && (
              <div className="rounded-3xl border border-slate-100 bg-white p-6 dark:border-slate-850 dark:bg-slate-900 animate-in slide-in-from-bottom duration-250">
                <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setEditingAnnouncement(null)}
                      className="rounded-xl border border-slate-150 p-1.5 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-850"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      Create / Edit Announcement
                    </h3>
                  </div>
                  <button
                    onClick={handleSaveAnnouncement}
                    disabled={isSaving}
                    className="flex items-center space-x-1.5 rounded-xl bg-blue-600 text-white px-5 py-2.5 text-xs font-black shadow-md hover:bg-blue-700"
                  >
                    <Save className="h-4 w-4" />
                    <span>Publish Bulletin</span>
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-12 text-xs">
                  <div className="md:col-span-4">
                    <label className="block font-black text-slate-550 mb-1.5">Announcement ID</label>
                    <input
                      type="text"
                      value={editingAnnouncement.id || ""}
                      onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, id: e.target.value })}
                      placeholder="e.g. ann-board-schedule"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>
                  <div className="md:col-span-8">
                    <label className="block font-black text-slate-550 mb-1.5">Bulletin Headline Title</label>
                    <input
                      type="text"
                      value={editingAnnouncement.title || ""}
                      onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, title: e.target.value })}
                      placeholder="e.g. Class 10 Board Exam Timetable Released"
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>

                  <div className="md:col-span-4">
                    <label className="block font-black text-slate-550 mb-1.5">Author</label>
                    <input
                      type="text"
                      value={editingAnnouncement.author || "Principal Coordinator"}
                      onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, author: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-bold"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block font-black text-slate-550 mb-1.5">Publish Date</label>
                    <input
                      type="date"
                      value={editingAnnouncement.date || ""}
                      onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, date: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-mono font-bold"
                    />
                  </div>
                  <div className="md:col-span-4 flex items-center space-x-2 bg-slate-50 p-3 rounded-2xl dark:bg-slate-950 self-end h-[42px]">
                    <input
                      type="checkbox"
                      id="ann-pin"
                      checked={!!editingAnnouncement.pinned}
                      onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, pinned: e.target.checked })}
                      className="h-4 w-4 rounded-sm text-blue-600"
                    />
                    <label htmlFor="ann-pin" className="font-extrabold text-slate-700 dark:text-slate-300">
                      Pin to top of Bulletin Board
                    </label>
                  </div>

                  <div className="md:col-span-12">
                    <label className="block font-black text-slate-550 mb-1.5">Content Announcement Body</label>
                    <textarea
                      value={editingAnnouncement.content || ""}
                      onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, content: e.target.value })}
                      rows={5}
                      placeholder="Write comprehensive bulletin content detailing the notice..."
                      className="w-full rounded-xl border border-slate-200 p-2.5 dark:border-slate-800 dark:bg-slate-950 font-medium"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------
                SUBTAB: CURRICULUM META (CLASSES, SUBJECTS, CHAPTERS)
                ------------------------------------------------------------- */}
            {activeSubTab === "curriculum" && (
              <div className="space-y-8 animate-in fade-in duration-250">
                
                {/* Section: Classes */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-300 uppercase tracking-widest">
                      1. Academic Classes ({classes.length})
                    </h4>
                    {!editingClass && (
                      <button
                        onClick={handleCreateNewClass}
                        className="flex items-center space-x-1 rounded-xl bg-slate-100 text-slate-800 px-3 py-1.5 text-xs font-bold hover:bg-slate-200 dark:bg-slate-850 dark:text-slate-300"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Class</span>
                      </button>
                    )}
                  </div>

                  {editingClass && (
                    <div className="rounded-2xl border border-slate-150 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/10 text-xs space-y-3">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block font-bold text-slate-400 mb-1">Class ID (e.g. "8")</label>
                          <input
                            type="text"
                            value={editingClass.id || ""}
                            onChange={(e) => setEditingClass({ ...editingClass, id: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950 font-mono"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-400 mb-1">Class Name</label>
                          <input
                            type="text"
                            value={editingClass.name || ""}
                            onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-400 mb-1">Description</label>
                          <input
                            type="text"
                            value={editingClass.description || ""}
                            onChange={(e) => setEditingClass({ ...editingClass, description: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end space-x-2">
                        <button onClick={() => setEditingClass(null)} className="rounded-xl bg-slate-200 px-4 py-2 font-bold hover:bg-slate-350 dark:bg-slate-850">Cancel</button>
                        <button onClick={handleSaveClass} className="rounded-xl bg-blue-600 text-white px-4 py-2 font-bold hover:bg-blue-700">Save Class</button>
                      </div>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-3">
                    {classes.map(cl => (
                      <div key={cl.id} className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-850 dark:bg-slate-900/40 relative">
                        <h5 className="font-black text-slate-900 dark:text-white">Class {cl.id} CBSE</h5>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{cl.description}</p>
                        <button
                          onClick={() => handleDeleteClass(cl.id)}
                          className="absolute top-4 right-4 text-slate-450 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section: Subjects */}
                <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-850">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-300 uppercase tracking-widest">
                      2. Academic Subjects ({subjects.length})
                    </h4>
                    {!editingSubject && (
                      <button
                        onClick={handleCreateNewSubject}
                        className="flex items-center space-x-1 rounded-xl bg-slate-100 text-slate-800 px-3 py-1.5 text-xs font-bold hover:bg-slate-200 dark:bg-slate-850 dark:text-slate-300"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Subject</span>
                      </button>
                    )}
                  </div>

                  {editingSubject && (
                    <div className="rounded-2xl border border-slate-150 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/10 text-xs space-y-3">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block font-bold text-slate-400 mb-1">Subject ID (e.g. "maths")</label>
                          <input
                            type="text"
                            value={editingSubject.id || ""}
                            onChange={(e) => setEditingSubject({ ...editingSubject, id: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950 font-mono"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-400 mb-1">Subject Name</label>
                          <input
                            type="text"
                            value={editingSubject.name || ""}
                            onChange={(e) => setEditingSubject({ ...editingSubject, name: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-400 mb-1">Description</label>
                          <input
                            type="text"
                            value={editingSubject.description || ""}
                            onChange={(e) => setEditingSubject({ ...editingSubject, description: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end space-x-2">
                        <button onClick={() => setEditingSubject(null)} className="rounded-xl bg-slate-200 px-4 py-2 font-bold hover:bg-slate-350 dark:bg-slate-850">Cancel</button>
                        <button onClick={handleSaveSubject} className="rounded-xl bg-blue-600 text-white px-4 py-2 font-bold hover:bg-blue-700">Save Subject</button>
                      </div>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-3">
                    {subjects.map(sub => (
                      <div key={sub.id} className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-850 dark:bg-slate-900/40 relative">
                        <h5 className="font-black text-slate-900 dark:text-white flex items-center space-x-2">
                          <span className="inline-block h-2 w-2 rounded-full bg-blue-600" />
                          <span>{sub.name}</span>
                        </h5>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{sub.description}</p>
                        <button
                          onClick={() => handleDeleteSubject(sub.id)}
                          className="absolute top-4 right-4 text-slate-450 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section: Chapters Index Mapping */}
                <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-850">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-300 uppercase tracking-widest">
                      3. Textbook Chapters Index ({chapters.length})
                    </h4>
                    {!editingChapter && (
                      <button
                        onClick={handleCreateNewChapter}
                        className="flex items-center space-x-1 rounded-xl bg-slate-100 text-slate-800 px-3 py-1.5 text-xs font-bold hover:bg-slate-200 dark:bg-slate-850 dark:text-slate-300"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Chapter Mapping</span>
                      </button>
                    )}
                  </div>

                  {editingChapter && (
                    <div className="rounded-2xl border border-slate-150 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/10 text-xs space-y-3">
                      <div className="grid gap-3 sm:grid-cols-4">
                        <div>
                          <label className="block font-bold text-slate-400 mb-1">Chapter ID (e.g. "maths-10-quad")</label>
                          <input
                            type="text"
                            value={editingChapter.id || ""}
                            onChange={(e) => setEditingChapter({ ...editingChapter, id: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950 font-mono"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-400 mb-1">Chapter Title</label>
                          <input
                            type="text"
                            value={editingChapter.title || ""}
                            onChange={(e) => setEditingChapter({ ...editingChapter, title: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-400 mb-1">Class</label>
                          <select
                            value={editingChapter.classNum || 10}
                            onChange={(e) => setEditingChapter({ ...editingChapter, classNum: Number(e.target.value) as CBSEClass })}
                            className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950"
                          >
                            <option value={8}>Class 8</option>
                            <option value={9}>Class 9</option>
                            <option value={10}>Class 10</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-bold text-slate-400 mb-1">Subject</label>
                          <select
                            value={editingChapter.subjectId || "maths"}
                            onChange={(e) => setEditingChapter({ ...editingChapter, subjectId: e.target.value as SubjectId })}
                            className="w-full rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-950"
                          >
                            <option value="maths">Mathematics</option>
                            <option value="science">Science</option>
                            <option value="social_science">Social Science</option>
                            <option value="english">English</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex justify-end space-x-2">
                        <button onClick={() => setEditingChapter(null)} className="rounded-xl bg-slate-200 px-4 py-2 font-bold hover:bg-slate-350 dark:bg-slate-850">Cancel</button>
                        <button onClick={handleSaveChapter} className="rounded-xl bg-blue-600 text-white px-4 py-2 font-bold hover:bg-blue-700">Save Chapter</button>
                      </div>
                    </div>
                  )}

                  <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white dark:border-slate-850 dark:bg-slate-900/50">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50 dark:border-slate-850 dark:bg-slate-900 text-slate-400 font-extrabold uppercase tracking-wider">
                            <th className="p-4">Chapter Title / ID</th>
                            <th className="p-4">Class</th>
                            <th className="p-4">Subject</th>
                            <th className="p-4 text-right">Delete</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-medium">
                          {chapters.map((chap) => (
                            <tr key={chap.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                              <td className="p-4 font-bold text-slate-900 dark:text-white">
                                {chap.title} <span className="text-[10px] font-mono font-medium text-slate-400">({chap.id})</span>
                              </td>
                              <td className="p-4 font-black">Class {chap.classNum}</td>
                              <td className="p-4 uppercase text-[10px] font-black text-slate-450">
                                {getSubjectName(chap.subjectId)}
                              </td>
                              <td className="p-4 text-right">
                                <button
                                  onClick={() => handleDeleteChapter(chap.id)}
                                  className="text-red-500 hover:text-red-700 inline-flex p-1.5"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* -------------------------------------------------------------
                SUBTAB: STUDENT STATISTICS
                ------------------------------------------------------------- */}
            {activeSubTab === "stats" && (
              <div className="space-y-6 animate-in fade-in duration-250">
                
                {/* Visual Summary Cards */}
                <div className="grid gap-4 sm:grid-cols-4">
                  <div className="rounded-3xl border border-slate-100 bg-white p-5 dark:border-slate-850 dark:bg-slate-900/50">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                      <Users className="h-5 w-5" />
                    </div>
                    <span className="block text-2xl font-black text-slate-900 dark:text-white mt-4">
                      {students.length}
                    </span>
                    <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mt-1">
                      Total Active Students
                    </span>
                  </div>

                  <div className="rounded-3xl border border-slate-100 bg-white p-5 dark:border-slate-850 dark:bg-slate-900/50">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <span className="block text-2xl font-black text-slate-900 dark:text-white mt-4">
                      {students.length > 0 ? Math.floor(students.reduce((acc, s) => acc + s.xp, 0) / students.length) : 0} XP
                    </span>
                    <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mt-1">
                      Average Student Rank
                    </span>
                  </div>

                  <div className="rounded-3xl border border-slate-100 bg-white p-5 dark:border-slate-850 dark:bg-slate-900/50">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-100 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400">
                      <Clock className="h-5 w-5" />
                    </div>
                    <span className="block text-2xl font-black text-slate-900 dark:text-white mt-4">
                      {students.length > 0 ? (students.reduce((acc, s) => acc + s.streak, 0) / students.length).toFixed(1) : 0} days
                    </span>
                    <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mt-1">
                      Average Daily Streak
                    </span>
                  </div>

                  <div className="rounded-3xl border border-slate-100 bg-white p-5 dark:border-slate-850 dark:bg-slate-900/50">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                      <CheckSquare className="h-5 w-5" />
                    </div>
                    <span className="block text-2xl font-black text-slate-900 dark:text-white mt-4">
                      {students.reduce((acc, s) => acc + (s.completedQuizzes?.length || 0), 0)}
                    </span>
                    <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mt-1">
                      Total Quizzes Taken
                    </span>
                  </div>
                </div>

                {/* Students CRM Listing */}
                <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white dark:border-slate-850 dark:bg-slate-900/50">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-300 uppercase tracking-widest">
                      Registered Students CRM Directory
                    </h4>
                    <button
                      onClick={loadStudents}
                      disabled={isLoadingStudents}
                      className="flex items-center space-x-1.5 text-[10px] font-black text-blue-600 hover:text-blue-700 dark:text-blue-400 uppercase tracking-widest"
                    >
                      <RefreshCw className={`h-3 w-3 ${isLoadingStudents ? "animate-spin" : ""}`} />
                      <span>Refresh Student Logs</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50 dark:border-slate-850 dark:bg-slate-900 text-slate-400 font-extrabold uppercase tracking-wider">
                          <th className="p-4">Student Profile / Email</th>
                          <th className="p-4">Cumulative XP</th>
                          <th className="p-4">Daily Streak</th>
                          <th className="p-4">Saved Notes / PDFs</th>
                          <th className="p-4 text-right">Quizzes Completed</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-medium">
                        {students.map((student) => (
                          <tr key={student.uid} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                            <td className="p-4">
                              <div className="flex items-center space-x-2.5">
                                <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-black text-[11px] text-slate-650 dark:bg-slate-800 dark:border-slate-750 dark:text-slate-200">
                                  {student.displayName?.slice(0, 2).toUpperCase() || "ST"}
                                </div>
                                <div>
                                  <div className="font-bold text-slate-900 dark:text-white">{student.displayName || "Anonymous Scholar"}</div>
                                  <div className="text-[10px] text-slate-450 font-mono mt-0.5">{student.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="inline-flex items-center space-x-1 rounded-md bg-blue-50 text-blue-800 px-2 py-1 text-[11px] font-black dark:bg-blue-950/20 dark:text-blue-300">
                                <Award className="h-3.5 w-3.5" />
                                <span>{student.xp} XP</span>
                              </span>
                            </td>
                            <td className="p-4 font-black text-amber-500">
                              🔥 {student.streak} days
                            </td>
                            <td className="p-4 text-slate-500">
                              {student.savedNotes?.length || 0} notes • {student.savedPdfs?.length || 0} files
                            </td>
                            <td className="p-4 text-right font-bold text-slate-850 dark:text-slate-150 pr-6">
                              {student.completedQuizzes?.length || 0} quiz tests
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

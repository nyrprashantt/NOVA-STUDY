import React, { useState, useMemo } from "react";
import { NOTE_CHAPTERS, QUIZ_CHAPTERS, PDF_DOCUMENTS, SUBJECTS } from "../data/cbseData";
import { CBSEClass, SubjectId, NoteChapter, QuizChapter, PdfDocument, Subject } from "../types";
import { Search as SearchIcon, BookOpen, Trophy, FileText, Sparkles, SlidersHorizontal, ChevronRight, HelpCircle, ArrowRight } from "lucide-react";

interface SearchProps {
  setActiveTab: (tab: string) => void;
  selectedClass: CBSEClass;
  setSelectedClass: (c: CBSEClass) => void;
  notes: NoteChapter[];
  quizzes: QuizChapter[];
  pdfs: PdfDocument[];
  subjects: Subject[];
}

type ResultType = "note" | "quiz" | "pdf";

interface SearchResultItem {
  id: string;
  type: ResultType;
  title: string;
  description: string;
  classNum: CBSEClass;
  subjectId: SubjectId;
  metadata?: string; // e.g. "12 min read" or "4 questions" or "1.8 MB"
}

export const Search: React.FC<SearchProps> = ({
  setActiveTab,
  selectedClass,
  setSelectedClass,
  notes = [],
  quizzes = [],
  pdfs = [],
  subjects = [],
}) => {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<"all" | "notes" | "quizzes" | "pdfs">("all");
  const [classFilter, setClassFilter] = useState<"all" | CBSEClass>("all");
  const [subjectFilter, setSubjectFilter] = useState<"all" | SubjectId>("all");
  const [showFilters, setShowFilters] = useState(false);

  // Compile all search items
  const allSearchableItems = useMemo(() => {
    const items: SearchResultItem[] = [];

    // Add note chapters
    notes.forEach((ch) => {
      items.push({
        id: ch.id,
        type: "note",
        title: ch.title,
        description: ch.description,
        classNum: ch.classNum,
        subjectId: ch.subjectId,
        metadata: ch.readingTime || "12 mins read",
      });
    });

    // Add quiz chapters
    quizzes.forEach((qz) => {
      items.push({
        id: qz.id,
        type: "quiz",
        title: qz.title,
        description: qz.description,
        classNum: qz.classNum,
        subjectId: qz.subjectId,
        metadata: `${qz.questions?.length || 0} Exam Questions`,
      });
    });

    // Add PDF papers
    pdfs.forEach((pdf) => {
      items.push({
        id: pdf.id,
        type: "pdf",
        title: pdf.title,
        description: `${pdf.type} • Safe high-speed direct textbook reference.`,
        classNum: pdf.classNum,
        subjectId: pdf.subjectId,
        metadata: `${pdf.size} • ${pdf.downloads || 0} Downloads`,
      });
    });

    return items;
  }, [notes, quizzes, pdfs]);

  // Filter search results dynamically
  const filteredResults = useMemo(() => {
    let results = allSearchableItems;

    // Filter by query
    if (query.trim()) {
      const q = query.toLowerCase().trim();
      results = results.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.subjectId.toLowerCase().includes(q) ||
          `class ${item.classNum}`.includes(q)
      );
    }

    // Filter by Class dropdown
    if (classFilter !== "all") {
      results = results.filter((item) => item.classNum === classFilter);
    }

    // Filter by Subject dropdown
    if (subjectFilter !== "all") {
      results = results.filter((item) => item.subjectId === subjectFilter);
    }

    // Filter by visual tabs category
    if (activeCategory === "notes") {
      results = results.filter((item) => item.type === "note");
    } else if (activeCategory === "quizzes") {
      results = results.filter((item) => item.type === "quiz");
    } else if (activeCategory === "pdfs") {
      results = results.filter((item) => item.type === "pdf");
    }

    return results;
  }, [allSearchableItems, query, classFilter, subjectFilter, activeCategory]);

  const getSubjectName = (subId: SubjectId) => {
    return subjects.find((s) => s.id === subId)?.name || SUBJECTS.find((s) => s.id === subId)?.name || subId;
  };

  const getSubjectColorBadge = (subId: SubjectId) => {
    const colors: Record<SubjectId, string> = {
      maths: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
      science: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
      social_science: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
      english: "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
      hindi: "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
      sanskrit: "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300",
      it: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300",
    };
    return colors[subId] || "bg-slate-100 text-slate-700";
  };

  const handleResultClick = (item: SearchResultItem) => {
    setSelectedClass(item.classNum);
    if (item.type === "note") {
      setActiveTab("notes");
    } else if (item.type === "quiz") {
      setActiveTab("quiz");
    } else if (item.type === "pdf") {
      setActiveTab("pdf");
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-6 sm:px-6 lg:px-8 animate-in fade-in duration-300 space-y-6">
      
      {/* Title */}
      <div className="text-center sm:text-left">
        <h2 className="text-xl font-black text-slate-900 dark:text-white font-display">
          Global CBSE Study Search
        </h2>
        <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">
          Instant query index across Classes 8, 9, 10 notes chapters, practice exams, and PDF resources.
        </p>
      </div>

      {/* Search Input Bar */}
      <div className="relative flex items-center">
        <SearchIcon className="absolute left-4.5 h-5 w-5 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by topic, keyword, class (e.g. 'Quadratic', 'Class 10', 'Science')..."
          className="w-full rounded-2xl border border-slate-200 bg-white py-4.5 pl-12 pr-14 text-sm text-slate-900 shadow-xs focus:border-slate-900 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-white transition-all font-semibold"
        />
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`absolute right-3 rounded-xl p-2.5 transition-all ${
            showFilters
              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
              : "bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-750"
          }`}
          title="Toggle Filters"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Expanded Filters */}
      {showFilters && (
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 animate-in slide-in-from-top-2 duration-200 dark:border-slate-800 dark:bg-slate-900/40">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">CBSE Class</label>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value === "all" ? "all" : (Number(e.target.value) as CBSEClass))}
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-350"
            >
              <option value="all">All Classes</option>
              <option value={8}>Class 8 CBSE</option>
              <option value={9}>Class 9 CBSE</option>
              <option value={10}>Class 10 CBSE</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Subject</label>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value as "all" | SubjectId)}
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-350"
            >
              <option value="all">All Subjects</option>
              {SUBJECTS.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Category Selection Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-slate-100 pb-2 dark:border-slate-800">
        <button
          onClick={() => setActiveCategory("all")}
          className={`rounded-xl px-4 py-2 text-xs font-black shrink-0 transition-all min-h-[44px] flex items-center justify-center ${
            activeCategory === "all"
              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
              : "bg-transparent text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900"
          }`}
        >
          All Results ({filteredResults.length})
        </button>
        <button
          onClick={() => setActiveCategory("notes")}
          className={`rounded-xl px-4 py-2 text-xs font-black shrink-0 transition-all min-h-[44px] flex items-center justify-center ${
            activeCategory === "notes"
              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
              : "bg-transparent text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900"
          }`}
        >
          Chapter Notes
        </button>
        <button
          onClick={() => setActiveCategory("quizzes")}
          className={`rounded-xl px-4 py-2 text-xs font-black shrink-0 transition-all min-h-[44px] flex items-center justify-center ${
            activeCategory === "quizzes"
              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
              : "bg-transparent text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900"
          }`}
        >
          Practice Quizzes
        </button>
        <button
          onClick={() => setActiveCategory("pdfs")}
          className={`rounded-xl px-4 py-2 text-xs font-black shrink-0 transition-all min-h-[44px] flex items-center justify-center ${
            activeCategory === "pdfs"
              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
              : "bg-transparent text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900"
          }`}
        >
          Sample PDFs
        </button>
      </div>

      {/* Results Listing */}
      <div className="space-y-3">
        {filteredResults.length > 0 ? (
          filteredResults.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              onClick={() => handleResultClick(item)}
              className="group flex flex-col sm:flex-row sm:items-center sm:justify-between cursor-pointer rounded-2xl border border-slate-100 p-4.5 hover:border-slate-350 bg-white dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 transition-all hover:shadow-md gap-4"
            >
              <div className="flex items-start space-x-3.5">
                {/* Visual Icon Badge */}
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-750 dark:text-slate-200 shadow-inner group-hover:scale-105 transition-transform">
                  {item.type === "note" && <BookOpen className="h-5 w-5 text-blue-500" />}
                  {item.type === "quiz" && <Trophy className="h-5 w-5 text-amber-500" />}
                  {item.type === "pdf" && <FileText className="h-5 w-5 text-purple-500" />}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${getSubjectColorBadge(item.subjectId)}`}>
                      {getSubjectName(item.subjectId)}
                    </span>
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                      Class {item.classNum} CBSE
                    </span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-850 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 dark:text-slate-400 line-clamp-2 max-w-2xl leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Interaction Details Button */}
              <div className="flex items-center justify-between sm:justify-end gap-3 border-t border-slate-50 sm:border-t-0 pt-3 sm:pt-0 shrink-0">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                  {item.metadata}
                </span>
                <button className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs group-hover:bg-blue-600 transition-all active:scale-90 dark:bg-white dark:text-slate-950 dark:group-hover:bg-blue-500 dark:group-hover:text-white shrink-0">
                  <ArrowRight className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="mx-auto max-w-md px-4 py-16 text-center animate-in fade-in duration-300">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-400 dark:bg-slate-900">
              <HelpCircle className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-sm font-black text-slate-900 dark:text-white font-display">No Results Found</h3>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
              We couldn't find matches for "{query}". Try adjusting filters, choosing a different subject, or searching for other CBSE textbook terms.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};

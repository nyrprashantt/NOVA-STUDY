import React, { useState, useEffect } from "react";
import { PdfDocument, CBSEClass, SubjectId } from "../types";
import { SUBJECTS } from "../data/cbseData";
import { 
  FileText, 
  Search, 
  Download, 
  Check, 
  AlertCircle, 
  Library, 
  GraduationCap, 
  ArrowDownToLine, 
  Loader2,
  Flame,
  Clock,
  Eye,
  SlidersHorizontal,
  FolderOpen,
  X,
  Bookmark,
  BookmarkCheck,
  ChevronDown
} from "lucide-react";
import { AdSenseMock } from "../components/AdSenseMock";

interface PDFLibraryProps {
  selectedClass: CBSEClass;
  setSelectedClass: (c: CBSEClass) => void;
  pdfs: PdfDocument[];
  user: any | null;
  downloadedPdfs: string[];
  savedPdfs?: string[];
  onToggleBookmarkPdf?: (pdfId: string) => void;
  onDownloadPdf: (pdfId: string) => void;
}

export const PDFLibrary: React.FC<PDFLibraryProps> = ({
  selectedClass,
  setSelectedClass,
  pdfs,
  user,
  downloadedPdfs,
  savedPdfs = [],
  onToggleBookmarkPdf,
  onDownloadPdf,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | "all">("all");
  const [selectedType, setSelectedType] = useState<string | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"latest" | "popular">("latest");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewPdf, setPreviewPdf] = useState<PdfDocument | null>(null);

  // PDF Viewer Enhancements state
  const [recentPdfIds, setRecentPdfIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("nova_recent_pdfs");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [pdfSearchQuery, setPdfSearchQuery] = useState("");
  const [zoom, setZoom] = useState(1.0); // scale multiplier
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activePageNum, setActivePageNum] = useState(1);

  useEffect(() => {
    if (previewPdf) {
      setRecentPdfIds((prev) => {
        const next = [previewPdf.id, ...prev.filter((id) => id !== previewPdf.id)].slice(0, 4);
        localStorage.setItem("nova_recent_pdfs", JSON.stringify(next));
        return next;
      });
      // Reset zoom, query and page on open
      setZoom(1.0);
      setPdfSearchQuery("");
      setActivePageNum(1);
    }
  }, [previewPdf]);

  const getSubjectName = (subId: SubjectId) => {
    return SUBJECTS.find((s) => s.id === subId)?.name || subId;
  };

  const getSubjectStyle = (subId: SubjectId) => {
    const colors: Record<SubjectId, string> = {
      maths: "from-blue-600 to-indigo-700",
      science: "from-emerald-500 to-teal-600",
      social_science: "from-amber-500 to-rose-600",
      english: "from-violet-500 to-purple-600",
      hindi: "from-rose-500 to-pink-600",
      sanskrit: "from-orange-500 to-amber-600",
      it: "from-cyan-500 to-blue-600",
    };
    return colors[subId] || "from-slate-600 to-slate-800";
  };

  // Filter & Sort PDF records
  const filteredAndSortedPdfs = pdfs
    .filter((pdf) => {
      const matchesClass = pdf.classNum === selectedClass;
      const matchesSubject = selectedSubject === "all" || pdf.subjectId === selectedSubject;
      const matchesType = selectedType === "all" || pdf.type === selectedType;
      const matchesSearch = 
        pdf.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pdf.chapter.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesClass && matchesSubject && matchesType && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "popular") {
        return b.downloads - a.downloads;
      } else {
        // Fallback sort latest
        return new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime();
      }
    });

  const handleDownloadClick = (pdf: PdfDocument) => {
    if (downloadingId) return;
    setDownloadingId(pdf.id);

    // Simulate safe local file stream download
    setTimeout(() => {
      onDownloadPdf(pdf.id);
      setDownloadingId(null);
      
      const content = `
=========================================
NOVA LEARN GENIUS - STUDY PDF DOWNLOAD
=========================================
Document ID: ${pdf.id}
Title: ${pdf.title}
CBSE Class: Class ${pdf.classNum}
Subject: ${getSubjectName(pdf.subjectId)}
Total Pages: ${pdf.pages || 14}
Document Size: ${pdf.size}
-----------------------------------------
Official board syllabus preparation guidelines.
Maximize your CBSE Class 8, 9, or 10 scores with Nova Learn Genius.
Downloaded securely via Firestore link.

Contact: pratikmaurya019@gmail.com
Instagram Handles: @exe.pratik
=========================================
`;
      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${pdf.title.replace(/\s+/g, "_")}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 1200);
  };

  const highlightPdfText = (text: string, query: string) => {
    if (!query) return <>{text}</>;
    try {
      const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
      const regex = new RegExp(`(${escapedQuery})`, "gi");
      const parts = text.split(regex);
      return (
        <>
          {parts.map((part, index) =>
            regex.test(part) ? (
              <mark
                key={index}
                className="bg-yellow-200 text-slate-950 px-0.5 rounded-sm font-extrabold dark:bg-yellow-500/40 dark:text-yellow-150"
              >
                {part}
              </mark>
            ) : (
              part
            )
          )}
        </>
      );
    } catch {
      return <>{text}</>;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8 animate-in fade-in duration-300">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 border-b border-slate-100 pb-5 dark:border-slate-850">
        <div className="space-y-1">
          <span className="inline-flex items-center space-x-1 rounded-full bg-blue-50 px-3 py-0.5 text-[9px] font-black text-blue-600 uppercase tracking-wider dark:bg-blue-950/40 dark:text-blue-400">
            <Library className="h-3.5 w-3.5" />
            <span>Digital Study Vault</span>
          </span>
          <h2 className="text-xl font-extrabold text-slate-950 md:text-2xl dark:text-white flex items-center space-x-2 font-display">
            <span>NCERT PDF Board Materials</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
            Download CBSE Sample Papers, previous years questions (PYQs), formula books and class curriculum files.
          </p>
        </div>

        {/* Quick Class Selector */}
        <div className="flex items-center space-x-1.5 rounded-2xl bg-slate-100/80 p-1 dark:bg-slate-800 shrink-0">
          {[8, 9, 10].map((num) => (
            <button
              key={num}
              onClick={() => setSelectedClass(num as CBSEClass)}
              className={`rounded-xl px-4 py-2 text-xs font-black transition-all active:scale-95 duration-150 ${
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

      {/* QUICK SHELF: RECENT & FAVORITES */}
      {(recentPdfIds.length > 0 || savedPdfs.length > 0) && (
        <div className="mt-8 grid gap-6 md:grid-cols-2 animate-in slide-in-from-bottom-4 duration-350">
          {/* Recent Reads Shelf */}
          {recentPdfIds.length > 0 && (
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs dark:border-slate-850 dark:bg-slate-900 space-y-4">
              <div className="flex items-center space-x-2">
                <Clock className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
                <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest font-display">Continue Reading / Recent</h3>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2">
                {recentPdfIds.map((id) => {
                  const p = pdfs.find((doc) => doc.id === id);
                  if (!p) return null;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setPreviewPdf(p)}
                      className="group cursor-pointer rounded-2xl border border-slate-100 bg-slate-50/50 p-3.5 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/25 transition-all flex items-start space-x-3"
                    >
                      <div className="h-8 w-8 rounded-xl bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center text-blue-700 dark:text-blue-400 shrink-0">
                        <FileText className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-[11px] font-black text-slate-850 dark:text-white truncate group-hover:text-blue-600">
                          {p.title}
                        </h4>
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase mt-0.5 block">
                          {getSubjectName(p.subjectId)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bookmarked / Favorite PDFs Shelf */}
          {savedPdfs.length > 0 && (
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs dark:border-slate-850 dark:bg-slate-900 space-y-4">
              <div className="flex items-center space-x-2">
                <BookmarkCheck className="h-4.5 w-4.5 text-indigo-600" />
                <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest font-display">My Bookmarked PDFs</h3>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2">
                {savedPdfs.slice(0, 4).map((id) => {
                  const p = pdfs.find((doc) => doc.id === id);
                  if (!p) return null;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setPreviewPdf(p)}
                      className="group cursor-pointer rounded-2xl border border-slate-100 bg-slate-50/50 p-3.5 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/25 transition-all flex items-start space-x-3"
                    >
                      <div className="h-8 w-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-700 dark:text-indigo-400 shrink-0">
                        <Bookmark className="h-4.5 w-4.5 fill-indigo-600 text-indigo-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-[11px] font-black text-slate-850 dark:text-white truncate group-hover:text-indigo-600">
                          {p.title}
                        </h4>
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase mt-0.5 block">
                          {getSubjectName(p.subjectId)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* FILTER & SEARCH CONTROL BAR */}
      <div className="mt-8 bg-white border border-slate-100 rounded-3xl p-5 shadow-xs dark:border-slate-850 dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-50 pb-3 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="h-4.5 w-4.5 text-blue-600" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-display">Syllabus Filters</span>
          </div>
          <span className="text-[10px] font-extrabold text-slate-400">CLASS {selectedClass} SYLLABUS</span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-4">
          {/* Smart Search */}
          <div className="relative font-sans sm:col-span-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search PDF names..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs focus:outline-hidden focus:border-slate-900 dark:border-slate-850 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {/* Subject selector */}
          <div className="relative">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as SubjectId | "all")}
              className="w-full appearance-none rounded-2xl border border-slate-200 bg-white p-2.5 pr-8 text-xs font-semibold text-slate-700 outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="all">All CBSE Subjects</option>
              {SUBJECTS.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-3.5 h-3.5 w-3.5 text-slate-400" />
          </div>

          {/* Type selector */}
          <div className="relative">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full appearance-none rounded-2xl border border-slate-200 bg-white p-2.5 pr-8 text-xs font-semibold text-slate-700 outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="all">All Document Types</option>
              <option value="Sample Paper">CBSE Board Sample Papers</option>
              <option value="PYQ">Previous Years PYQs</option>
              <option value="Revision Notes">Revision Quick Sheets</option>
              <option value="Syllabus">Official Syllabus Guides</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-3.5 h-3.5 w-3.5 text-slate-400" />
          </div>

          {/* Sorting */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full appearance-none rounded-2xl border border-slate-200 bg-white p-2.5 pr-8 text-xs font-semibold text-slate-700 outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="latest">Sort by: Latest Uploaded</option>
              <option value="popular">Sort by: Popular Downloads</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-3.5 h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>
      </div>

      {/* PDF STUDY BENTO GRID */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredAndSortedPdfs.length > 0 ? (
          filteredAndSortedPdfs.map((pdf) => {
            const hasDownloaded = downloadedPdfs.includes(pdf.id);
            const isThisDownloading = downloadingId === pdf.id;
            const styleGradient = getSubjectStyle(pdf.subjectId);

            return (
              <div 
                key={pdf.id}
                className="group relative flex flex-col justify-between rounded-3xl border border-slate-150 bg-white overflow-hidden shadow-xs hover:shadow-xl hover:border-slate-350 transition-all duration-300 dark:border-slate-850 dark:bg-slate-900"
              >
                {/* PDF Cover Mock Header */}
                <div className={`p-5 bg-gradient-to-tr ${styleGradient} text-white space-y-3 relative`}>
                  <div className="absolute top-0 right-0 h-20 w-20 bg-white/5 rounded-full blur-xl pointer-events-none" />
                  
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-white/20 border border-white/25 px-2.5 py-0.5 text-[8.5px] font-black uppercase tracking-wider">
                      Class {pdf.classNum} NCERT
                    </span>
                    
                    {pdf.isPopular && (
                      <span className="rounded-lg bg-amber-500 px-2 py-0.5 text-[8px] font-black text-white uppercase tracking-wider flex items-center space-x-1 shadow-sm">
                        <Flame className="h-3 w-3 text-white fill-white animate-pulse" />
                        <span>TRENDING</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-start space-x-3.5 pt-4">
                    <div className="h-11 w-11 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/15">
                      <FileText className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black tracking-tight leading-snug truncate max-w-[200px]">
                        {pdf.title}
                      </h4>
                      <span className="text-[10px] text-white/70 block mt-0.5 font-bold">Subject: {getSubjectName(pdf.subjectId)}</span>
                    </div>
                  </div>
                </div>

                {/* PDF Body Metadata */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2 text-xs font-semibold text-slate-500 dark:text-slate-450">
                    <div className="flex items-center justify-between">
                      <span>Category Type:</span>
                      <span className="font-extrabold text-slate-800 dark:text-white uppercase text-[10px]">{pdf.type}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>File Size:</span>
                      <span className="font-extrabold text-slate-800 dark:text-white">{pdf.size}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Length:</span>
                      <span className="font-extrabold text-slate-800 dark:text-white">{pdf.pages || 14} pages</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Active Downloads:</span>
                      <span className="font-extrabold text-slate-800 dark:text-white flex items-center space-x-1">
                        <ArrowDownToLine className="h-3.5 w-3.5" />
                        <span>{pdf.downloads + (hasDownloaded ? 1 : 0)} DLs</span>
                      </span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between gap-3">
                    {/* Preview Button */}
                    <button
                      onClick={() => setPreviewPdf(pdf)}
                      className="rounded-xl border border-slate-100 p-2 text-slate-450 hover:bg-slate-50 hover:text-blue-650 dark:border-slate-800 transition-colors"
                      title="Quick document preview"
                    >
                      <Eye className="h-4.5 w-4.5" />
                    </button>

                    {/* Bookmark PDF Button */}
                    {onToggleBookmarkPdf && (
                      <button
                        onClick={() => onToggleBookmarkPdf(pdf.id)}
                        className="rounded-xl border border-slate-100 p-2 text-slate-450 hover:bg-slate-50 hover:text-blue-650 dark:border-slate-800 transition-colors"
                        title="Bookmark document"
                      >
                        {savedPdfs.includes(pdf.id) ? (
                          <BookmarkCheck className="h-4.5 w-4.5 text-blue-500 fill-blue-500" />
                        ) : (
                          <Bookmark className="h-4.5 w-4.5" />
                        )}
                      </button>
                    )}

                    {/* Download Button */}
                    <button
                      onClick={() => handleDownloadClick(pdf)}
                      disabled={isThisDownloading}
                      className={`flex-1 inline-flex items-center justify-center space-x-1.5 rounded-2xl py-2 px-4 text-xs font-black shadow-xs active:scale-95 transition-all ${
                        hasDownloaded
                          ? "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                          : "bg-slate-950 text-white hover:bg-slate-850 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-50"
                      }`}
                    >
                      {isThisDownloading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Streaming...</span>
                        </>
                      ) : hasDownloaded ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          <span>Downloaded</span>
                        </>
                      ) : (
                        <>
                          <ArrowDownToLine className="h-3.5 w-3.5" />
                          <span>Download PDF</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          /* Empty Vault state */
          <div className="col-span-full rounded-3xl border border-dashed border-slate-200/80 py-20 text-center dark:border-slate-800">
            <FolderOpen className="mx-auto h-12 w-12 text-slate-350 dark:text-slate-700 animate-pulse" />
            <h4 className="mt-4 text-sm font-black text-slate-950 dark:text-white font-display">No Documents Found</h4>
            <p className="mt-1.5 text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              No CBSE Class {selectedClass} PDF files matched your active filter selections. Try sorting or changing subject options.
            </p>
          </div>
        )}
      </div>

      {/* PREVIEW MODAL DIALOG */}
      {previewPdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200 p-4">
          <div className={`bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300 ${
            isFullscreen 
              ? "fixed inset-0 z-50 rounded-none w-screen h-screen max-w-none max-h-none" 
              : "w-full max-w-2xl animate-in zoom-in-95 duration-200"
          }`}>
            
            {/* Modal Header & Toolbar */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/55 dark:bg-slate-950/25">
              <div className="flex items-center space-x-2.5">
                <FileText className="h-5.5 w-5.5 text-rose-600 animate-pulse" />
                <div>
                  <h4 className="text-xs md:text-sm font-black text-slate-950 dark:text-white font-display leading-tight">{previewPdf.title}</h4>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase">CBSE Class {previewPdf.classNum} NCERT</span>
                </div>
              </div>

              {/* TOOLBAR CONTROLS */}
              <div className="flex flex-wrap items-center gap-2 md:gap-3">
                {/* Search in Document */}
                <div className="relative font-sans shrink-0">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Find in doc..."
                    value={pdfSearchQuery}
                    onChange={(e) => setPdfSearchQuery(e.target.value)}
                    className="w-32 md:w-40 rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-[10px] focus:outline-hidden focus:border-slate-400 dark:border-slate-800 dark:bg-slate-950"
                  />
                </div>

                {/* Zoom Controls */}
                <div className="flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-0.5">
                  <button
                    onClick={() => setZoom((z) => Math.max(0.75, z - 0.15))}
                    className="h-7 w-7 flex items-center justify-center text-xs font-black text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg"
                    title="Zoom Out"
                  >
                    -
                  </button>
                  <span className="text-[10px] font-extrabold px-1.5 text-slate-600 dark:text-slate-300 min-w-[36px] text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    onClick={() => setZoom((z) => Math.min(1.5, z + 0.15))}
                    className="h-7 w-7 flex items-center justify-center text-xs font-black text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg"
                    title="Zoom In"
                  >
                    +
                  </button>
                </div>

                {/* Fullscreen Button */}
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-[10px] font-bold text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors flex items-center gap-1 shrink-0"
                  title="Toggle Fullscreen"
                >
                  <span>{isFullscreen ? "Minimize" : "Fullscreen"}</span>
                </button>

                <button 
                  onClick={() => {
                    setPreviewPdf(null);
                    setIsFullscreen(false);
                  }}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Document Page Navigator Tabs */}
            <div className="px-5 py-2.5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs bg-white dark:bg-slate-900">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Estimated Reading: {previewPdf.size} Vault Document</span>
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => setActivePageNum(1)}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-black uppercase transition-all ${
                    activePageNum === 1
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  Page 1: Blueprint
                </button>
                <button
                  onClick={() => setActivePageNum(2)}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-black uppercase transition-all ${
                    activePageNum === 2
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  Page 2: Answers
                </button>
              </div>
            </div>

            {/* Simulated Pages Preview Panel */}
            <div 
              className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-50/50 dark:bg-slate-950/20 font-sans text-left"
              style={{ maxHeight: isFullscreen ? "80vh" : "60vh" }}
            >
              <div 
                className="transition-all duration-150 space-y-6"
                style={{ fontSize: `${zoom}rem` }}
              >
                <div className="text-center py-4 bg-amber-50 rounded-2xl border border-amber-200/50 dark:bg-amber-950/25 dark:border-amber-900/30">
                  <span className="text-[10px] font-black text-amber-700 uppercase tracking-widest block dark:text-amber-400">BOARD EXAM BOOSTER PREVIEW</span>
                  <p className="text-xs text-amber-900 max-w-md mx-auto mt-1 dark:text-slate-300">
                    This NCERT document contains official high-score marking metrics, standard textbook representations, and exam strategies.
                  </p>
                </div>

                {activePageNum === 1 ? (
                  /* PAGE 1 CONTENT */
                  <div className="space-y-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">PAGE 1 - SYLLABUS BLUEPRINT MATRIX</span>
                    
                    <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-xs space-y-3 dark:bg-slate-900 dark:border-slate-800">
                      <h5 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">SECTION A - 1 MARK OBJECTIVE TYPE (CBSE 2026)</h5>
                      <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-350">
                        <p className="font-bold text-slate-900 dark:text-white">
                          <span className="text-slate-400 mr-1.5">Q1.</span> 
                          {highlightPdfText("Carbon forms covalent bonds by sharing electrons. Why is carbon unable to form C4+ or C4- ionic bonds?", pdfSearchQuery)}
                        </p>
                        <p className="pl-4 border-l-2 border-slate-150 text-slate-500 font-medium">
                          <span className="font-bold text-emerald-600 mr-1">Answer:</span> 
                          {highlightPdfText("It requires an exceptionally high amount of energy to remove 4 electrons (C4+) or is highly unstable due to inter-electronic repulsion inside a small nucleus of 6 protons (C4-).", pdfSearchQuery)}
                        </p>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-xs space-y-3 dark:bg-slate-900 dark:border-slate-800">
                      <h5 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">SECTION B - 3 MARK CONCEPTUAL EXPLANATION</h5>
                      <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-350">
                        <p className="font-bold text-slate-900 dark:text-white">
                          <span className="text-slate-400 mr-1.5">Q2.</span> 
                          {highlightPdfText("Draw a step-by-step electron dot diagram for the single covalent bond formation in a water (H2O) molecule.", pdfSearchQuery)}
                        </p>
                        <p className="pl-4 border-l-2 border-slate-150 text-slate-500 font-mono text-[10px] leading-tight text-cyan-500">
                          H : O : H <br />
                          &nbsp;&nbsp;&nbsp;&nbsp;..
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* PAGE 2 CONTENT */
                  <div className="space-y-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">PAGE 2 - MARKING SCHEME DETAILS</span>
                    
                    <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-xs space-y-3 dark:bg-slate-900 dark:border-slate-800">
                      <h5 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">CBSE OFFICIAL GRADING GUIDELINES</h5>
                      <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-350 font-mono">
                        <p className="text-slate-850 dark:text-slate-200">
                          {highlightPdfText("[Step 1] Correct electronic configurations of Hydrogen (1) and Oxygen (2, 6) ... [1 Mark]", pdfSearchQuery)}
                        </p>
                        <p className="text-slate-850 dark:text-slate-200">
                          {highlightPdfText("[Step 2] Illustrate shared pairs of electrons with concentric rings or cross dots ... [1 Mark]", pdfSearchQuery)}
                        </p>
                        <p className="text-slate-850 dark:text-slate-250 font-sans text-xs">
                          <span className="font-extrabold text-blue-600">Pro-Tip from Board Examiner:</span> Always mention the octet completion state of the Oxygen central atom to score maximum marks in chemistry electron diagrams.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end space-x-3 bg-white dark:bg-slate-900">
              <button
                onClick={() => {
                  setPreviewPdf(null);
                  setIsFullscreen(false);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-650 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  setPreviewPdf(null);
                  setIsFullscreen(false);
                  handleDownloadClick(previewPdf);
                }}
                className="rounded-xl bg-slate-950 text-white px-5 py-2 text-xs font-bold flex items-center space-x-1.5 hover:bg-slate-850 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              >
                <Download className="h-4 w-4" />
                <span>Download Document</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AdSense Placement */}
      <AdSenseMock slot="pdf-vault-page" />
      
    </div>
  );
};

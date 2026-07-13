import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Award, 
  Zap, 
  Users, 
  BookOpen, 
  GraduationCap, 
  CheckCircle2, 
  Star, 
  ArrowUpRight, 
  Clock, 
  Bookmark, 
  HelpCircle, 
  ArrowRightLeft, 
  ChevronRight, 
  FileText 
} from "lucide-react";
import { Subject, Testimonial, CBSEClass } from "../types";
import { SUBJECTS, TESTIMONIALS, NOTE_CHAPTERS, QUIZ_CHAPTERS } from "../data/cbseData";
import { AdSenseMock } from "../components/AdSenseMock";

interface HomeProps {
  selectedClass: CBSEClass;
  setSelectedClass: (c: CBSEClass) => void;
  setActiveTab: (tab: string) => void;
  subjects: Subject[];
}

// Custom Counter component for animated stats
const AnimatedCounter: React.FC<{ target: number; suffix?: string; prefix?: string; duration?: number }> = ({ 
  target, 
  suffix = "", 
  prefix = "", 
  duration = 1500 
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [target, duration]);

  // Special formatting for decimal target (e.g. 4.8)
  if (target === 4.8) {
    const formattedCount = (count / 10).toFixed(1);
    return <span>{prefix}{formattedCount}{suffix}</span>;
  }

  return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
};

export const Home: React.FC<HomeProps> = ({
  selectedClass,
  setSelectedClass,
  setActiveTab,
  subjects,
}) => {
  // Pull real trending notes
  const trendingNotes = React.useMemo(() => {
    return NOTE_CHAPTERS.filter(ch => ch.classNum === selectedClass).slice(0, 2);
  }, [selectedClass]);

  // Pull recently uploaded notes
  const recentNotes = React.useMemo(() => {
    // Return standard chapters that feel "recently added"
    return NOTE_CHAPTERS.filter(ch => ch.classNum === selectedClass).slice(1, 3);
  }, [selectedClass]);

  // Pull Today's Quiz challenge info
  const todaysQuiz = React.useMemo(() => {
    const classQuiz = QUIZ_CHAPTERS.find(q => q.classNum === selectedClass) || QUIZ_CHAPTERS[0];
    return classQuiz;
  }, [selectedClass]);

  return (
    <div className="space-y-16 pb-24">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/40 via-white to-white px-4 pt-12 pb-14 sm:px-6 md:pt-20 md:pb-24 lg:px-8 dark:from-slate-950 dark:via-slate-900/40 dark:to-slate-900">
        {/* Decorative Grid & Glow Elements */}
        <div className="absolute inset-0 -z-20 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]" />
        <div className="absolute -top-12 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-400/10 blur-3xl dark:bg-blue-500/5" />
        <div className="absolute top-40 right-10 -z-10 h-60 w-60 rounded-full bg-purple-400/10 blur-3xl dark:bg-purple-500/5" />

        <div className="mx-auto max-w-5xl text-center">
          
          {/* Badge */}
          <div className="mx-auto mb-6 flex max-w-fit items-center space-x-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 shadow-xs dark:border-blue-900/30 dark:bg-blue-950/25 animate-fade-in">
            <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse"></span>
            <span className="text-[10px] font-black tracking-wider text-blue-700 uppercase dark:text-blue-450">
              CBSE BOARD SYLLABUS CLASSES 8, 9 & 10
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl md:text-6xl dark:text-white leading-[1.1] font-display">
            India's Smartest NCERT <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-violet-600 to-indigo-600 dark:from-blue-400 dark:via-purple-400 dark:to-indigo-400">
              Learning Companion
            </span>
          </h1>

          {/* Subheading */}
          <p className="mx-auto mt-6 max-w-2xl text-xs sm:text-sm md:text-base leading-relaxed text-slate-500 dark:text-slate-400 font-medium">
            Ace your CBSE boards and regular school tests with premium interactive chapter notes, adaptive quizzes, instant explanations, and Gemini-powered micro-tutoring. 
          </p>

          {/* Quick class tabs inside hero */}
          <div className="mt-9 flex flex-col items-center justify-center gap-2 sm:flex-row">
            <span className="text-xs font-black text-slate-400 uppercase tracking-wider mr-2 sm:mb-0 mb-1.5">Select Your Class:</span>
            <div className="flex items-center space-x-2 bg-slate-100/80 p-1.5 rounded-2xl dark:bg-slate-800/40">
              {([8, 9, 10] as CBSEClass[]).map((num) => (
                <button
                  key={num}
                  onClick={() => setSelectedClass(num)}
                  className={`rounded-xl px-5 py-2.5 text-xs font-black transition-all active:scale-95 duration-150 ${
                    selectedClass === num
                      ? "bg-slate-950 text-white shadow-sm dark:bg-white dark:text-slate-950"
                      : "text-slate-650 hover:bg-white/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
                >
                  Class {num} CBSE
                </button>
              ))}
            </div>
          </div>

          {/* Call to Actions */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row max-w-md mx-auto">
            <button
              onClick={() => setActiveTab("assistant")}
              className="flex w-full items-center justify-center space-x-2 rounded-2xl bg-slate-900 text-white px-7 py-3.5 text-xs font-black shadow-lg hover:shadow-xl hover:bg-blue-600 active:scale-95 transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-blue-500 dark:hover:text-white"
            >
              <Sparkles className="h-4 w-4 shrink-0 fill-current animate-bounce" />
              <span>Ask AI CBSE Guide</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
            <button
              onClick={() => setActiveTab("notes")}
              className="flex w-full items-center justify-center space-x-2 rounded-2xl border border-slate-200 bg-white text-slate-800 px-7 py-3.5 text-xs font-black hover:bg-slate-50 active:scale-95 transition-all dark:border-slate-800 dark:bg-slate-900 dark:text-slate-250 dark:hover:bg-slate-850"
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>Read Textbook Notes</span>
            </button>
          </div>

          {/* Quick trust metrics */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3.5 border-t border-slate-100 pt-8 text-[11px] font-extrabold text-slate-450 dark:border-slate-800/80 uppercase tracking-wider">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Instant Sample Papers</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Gemini AI Tutor Support</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Strictly NCERT Syllabus</span>
            </div>
          </div>

        </div>
      </section>

      {/* Animated Statistics Dashboard */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-100 bg-slate-50/50 p-8 dark:border-slate-850 dark:bg-slate-900/40">
          <div className="grid grid-cols-2 gap-y-10 gap-x-6 text-center md:grid-cols-4">
            
            <div className="space-y-1 md:border-r border-slate-200/50 dark:border-slate-800 last:border-0">
              <span className="block text-3xl font-black text-blue-600 sm:text-4xl md:text-5xl dark:text-blue-400 font-display">
                <AnimatedCounter target={100} suffix="%" />
              </span>
              <span className="block text-[10px] font-extrabold tracking-widest text-slate-400 uppercase">
                CBSE NCERT ALIGNED
              </span>
              <p className="text-[10px] text-slate-450 leading-relaxed max-w-[150px] mx-auto font-medium">
                Syllabus structures updated for latest session
              </p>
            </div>

            <div className="space-y-1 md:border-r border-slate-200/50 dark:border-slate-800 last:border-0">
              <span className="block text-3xl font-black text-purple-600 sm:text-4xl md:text-5xl dark:text-purple-400 font-display">
                <AnimatedCounter target={15000} suffix="+" />
              </span>
              <span className="block text-[10px] font-extrabold tracking-widest text-slate-400 uppercase">
                PRACTICE QUESTIONS
              </span>
              <p className="text-[10px] text-slate-450 leading-relaxed max-w-[150px] mx-auto font-medium">
                High-yield textbook and exam exercises
              </p>
            </div>

            <div className="space-y-1 md:border-r border-slate-200/50 dark:border-slate-800 last:border-0">
              <span className="block text-3xl font-black text-amber-500 sm:text-4xl md:text-5xl dark:text-amber-400 font-display">
                <AnimatedCounter target={48} suffix="★" />
              </span>
              <span className="block text-[10px] font-extrabold tracking-widest text-slate-400 uppercase">
                STUDENT RATING
              </span>
              <p className="text-[10px] text-slate-450 leading-relaxed max-w-[150px] mx-auto font-medium">
                Trusted by thousands of board exam toppers
              </p>
            </div>

            <div className="space-y-1 last:border-0">
              <span className="block text-3xl font-black text-emerald-600 sm:text-4xl md:text-5xl dark:text-emerald-400 font-display">
                <AnimatedCounter target={98} suffix="%" />
              </span>
              <span className="block text-[10px] font-extrabold tracking-widest text-slate-400 uppercase">
                SCORE INCREASE
              </span>
              <p className="text-[10px] text-slate-450 leading-relaxed max-w-[150px] mx-auto font-medium">
                Average school grade improvement
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Featured Subjects */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              ACADEMIC SPECTRUM
            </span>
            <h3 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl md:text-3xl dark:text-white font-display mt-1">
              Comprehensive CBSE Syllabus Coverage
            </h3>
            <p className="mt-2 text-xs text-slate-500 sm:text-sm dark:text-slate-400 font-medium">
              Deep-dive NCERT notes, formula reference kits, and textbook solutions crafted specifically for Class {selectedClass}.
            </p>
          </div>
          <button
            onClick={() => setActiveTab("notes")}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-150 bg-white px-4.5 py-2.5 text-xs font-black text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-850 shrink-0 self-start sm:self-auto shadow-xs active:scale-95 transition-transform"
          >
            <span>Explore Syllabus</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.slice(0, 4).map((sub) => {
            let bgClass = "bg-slate-50 border-slate-100 hover:border-slate-300 dark:bg-slate-900/40 dark:border-slate-850 hover:dark:border-slate-750";
            let hoverBadgeColor = "text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800";
            if (sub.id === "maths") {
              bgClass = "bg-blue-50/30 border-blue-100/60 hover:border-blue-300 dark:bg-blue-950/10 dark:border-blue-900/30 hover:dark:border-blue-800";
              hoverBadgeColor = "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400";
            } else if (sub.id === "science") {
              bgClass = "bg-emerald-50/30 border-emerald-100/60 hover:border-emerald-300 dark:bg-emerald-950/10 dark:border-emerald-900/30 hover:dark:border-emerald-800";
              hoverBadgeColor = "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400";
            } else if (sub.id === "social_science") {
              bgClass = "bg-amber-50/30 border-amber-100/60 hover:border-amber-300 dark:bg-amber-950/10 dark:border-amber-900/30 hover:dark:border-amber-800";
              hoverBadgeColor = "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400";
            } else if (sub.id === "english") {
              bgClass = "bg-purple-50/30 border-purple-100/60 hover:border-purple-300 dark:bg-purple-950/10 dark:border-purple-900/30 hover:dark:border-purple-800";
              hoverBadgeColor = "bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400";
            }

            return (
              <div
                key={sub.id}
                onClick={() => {
                  setActiveTab("notes");
                }}
                className={`group cursor-pointer overflow-hidden rounded-3xl border p-6 hover:shadow-md transition-all duration-300 ${bgClass}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-block rounded-xl px-3 py-1.5 text-[9px] font-black uppercase tracking-wider ${hoverBadgeColor}`}>
                    {sub.id === "social_science" ? "Social Sci" : sub.name}
                  </span>
                  <ArrowUpRight className="h-4.5 w-4.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
                <h4 className="mt-4 text-sm font-black text-slate-950 dark:text-white font-display">
                  {sub.name} Syllabus
                </h4>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed dark:text-slate-400 font-medium">
                  {sub.description}
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                  <span>NCERT Notes</span>
                  <span className="text-blue-600 dark:text-blue-400 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                    <span>Study Now</span>
                    <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AdSense Zone */}
      <AdSenseMock slot="home-top" />

      {/* Today's Quiz Challenge (Interactive Block) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-6 shadow-xl md:p-10 text-white relative border border-slate-800">
          <div className="absolute right-0 top-0 h-64 w-64 bg-blue-500/10 rounded-full blur-3xl -z-10" />
          
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-amber-500/20 border border-amber-500/35 px-3.5 py-1 text-[9px] font-black tracking-widest text-amber-400 uppercase">
                  ⚡ Today's CBSE Quiz Challenge
                </span>
                <span className="rounded-full bg-blue-500/20 border border-blue-500/35 px-3 py-1 text-[9px] font-black tracking-widest text-blue-300 uppercase">
                  +100 Bonus XP
                </span>
              </div>
              <h3 className="text-2xl font-black tracking-tight sm:text-3xl font-display leading-tight">
                Daily Checkpoint: {todaysQuiz?.title || "Class syllabus practice"}
              </h3>
              <p className="text-xs text-slate-300 sm:text-sm leading-relaxed font-medium">
                Test your conceptual clarity with a short, official board-pattern CBSE quiz. Instant solutions, weak-topic analysis, and board-marking key explanations.
              </p>
              
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-slate-300">
                <span className="flex items-center space-x-1.5">
                  <BookOpen className="h-4 w-4 text-indigo-400 shrink-0" />
                  <span>Syllabus: Class {selectedClass} CBSE</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <Clock className="h-4 w-4 text-indigo-400 shrink-0" />
                  <span>Duration: 10 mins</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <Award className="h-4 w-4 text-indigo-400 shrink-0" />
                  <span>Subject: Science & Maths</span>
                </span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab("quiz")}
              className="flex items-center justify-center space-x-2 rounded-2xl bg-amber-500 px-7 py-4 text-xs font-black text-slate-950 shadow-md hover:bg-amber-400 hover:shadow-lg active:scale-95 transition-all shrink-0 self-start lg:self-auto"
            >
              <span>Solve Today's Quiz</span>
              <Zap className="h-4.5 w-4.5 fill-slate-950 shrink-0 animate-pulse" />
            </button>
          </div>
        </div>
      </section>

      {/* Trending Notes & Recently Uploaded Materials (Grid Layout) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          
          {/* Trending Notes */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold tracking-widest text-blue-600 dark:text-blue-400 uppercase block">MOST ACTIVE</span>
                <h3 className="text-lg font-black text-slate-950 dark:text-white font-display mt-0.5">
                  Trending Revision Notes
                </h3>
              </div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Toppers' Picks</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {trendingNotes.map((ch) => (
                <div
                  key={ch.id}
                  onClick={() => {
                    setActiveTab("notes");
                  }}
                  className="group flex flex-col justify-between cursor-pointer rounded-2xl border border-slate-100 p-4 hover:border-slate-350 dark:border-slate-800/80 dark:hover:border-slate-700 bg-white dark:bg-slate-900 transition-all hover:shadow-sm"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[9px] font-black text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 uppercase">
                        {ch.subjectId}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold">{ch.readingTime || "12 min read"}</span>
                    </div>
                    <h4 className="text-xs font-black text-slate-850 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1 leading-tight">
                      {ch.title}
                    </h4>
                    <p className="text-[10px] text-slate-450 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {ch.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-850/60 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                    <span>Class {ch.classNum} NCERT</span>
                    <span className="text-blue-600 dark:text-blue-400 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                      <span>Read notes</span>
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recently Published */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold tracking-widest text-emerald-600 dark:text-emerald-400 uppercase block">JUST ADDED</span>
                <h3 className="text-lg font-black text-slate-950 dark:text-white font-display mt-0.5">
                  Recently Uploaded Chapters
                </h3>
              </div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Updated Weekly</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {recentNotes.map((ch) => (
                <div
                  key={ch.id}
                  onClick={() => {
                    setActiveTab("notes");
                  }}
                  className="group flex flex-col justify-between cursor-pointer rounded-2xl border border-slate-100 p-4 hover:border-slate-350 dark:border-slate-800/80 dark:hover:border-slate-700 bg-white dark:bg-slate-900 transition-all hover:shadow-sm"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[9px] font-black text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-450 uppercase">
                        {ch.subjectId}
                      </span>
                      <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[8px] font-black text-rose-600 dark:bg-rose-950/40 dark:text-rose-450 uppercase animate-pulse">
                        NEW
                      </span>
                    </div>
                    <h4 className="text-xs font-black text-slate-850 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1 leading-tight">
                      {ch.title}
                    </h4>
                    <p className="text-[10px] text-slate-450 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {ch.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-850/60 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                    <span>Class {ch.classNum} NCERT</span>
                    <span className="text-blue-600 dark:text-blue-400 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                      <span>Read notes</span>
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* Call To Action Banners (Dual Grid) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          
          {/* CTA Banner 1 - Gemini AI */}
          <div className="rounded-3xl border border-slate-100 bg-slate-50/60 p-6 md:p-8 dark:border-slate-850 dark:bg-slate-900/30 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100/60 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400 shrink-0">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <h4 className="text-base font-black text-slate-950 dark:text-white font-display">
                Board Exam Boarding? Ask AI Guide
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400 font-medium">
                Confused with quadratic formula derivations, chemical chemical balancing, or historical events? Get detailed board-aligned answers from Gemini instantly.
              </p>
            </div>
            <button
              onClick={() => setActiveTab("assistant")}
              className="mt-6 flex items-center justify-center space-x-1.5 rounded-xl bg-slate-900 text-white px-5 py-3 text-xs font-black shadow-xs hover:bg-blue-600 hover:shadow-sm active:scale-95 transition-all w-fit dark:bg-white dark:text-slate-950"
            >
              <span>Ask AI Chatbot</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* CTA Banner 2 - PDF Reference library */}
          <div className="rounded-3xl border border-slate-100 bg-slate-50/60 p-6 md:p-8 dark:border-slate-850 dark:bg-slate-900/30 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100/60 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400 shrink-0">
                <FileText className="h-4.5 w-4.5" />
              </div>
              <h4 className="text-base font-black text-slate-950 dark:text-white font-display">
                Download Direct NCERT CBSE Papers
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400 font-medium">
                Official NCERT textbook chapters, worksheets, CBSE sample boards, and subject syllabus blueprint files downloaded cleanly onto your device.
              </p>
            </div>
            <button
              onClick={() => setActiveTab("pdf")}
              className="mt-6 flex items-center justify-center space-x-1.5 rounded-xl bg-slate-900 text-white px-5 py-3 text-xs font-black shadow-xs hover:bg-purple-600 hover:shadow-sm active:scale-95 transition-all w-fit dark:bg-white dark:text-slate-950"
            >
              <span>Go to PDF Library</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

        </div>
      </section>

      {/* Why Choose Nova Learn */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
            THE NOVA EDGE
          </span>
          <h3 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl md:text-3xl dark:text-white font-display">
            Why CBSE Students Prefer Nova
          </h3>
          <p className="mt-2 text-xs text-slate-500 sm:text-sm dark:text-slate-400 font-medium">
            Zero distracting JEE/NEET/competitions noise. Crafted strictly for Classes 8, 9, 10 NCERT performance.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          
          <div className="rounded-2xl border border-slate-100/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-black text-slate-905 dark:text-white uppercase tracking-wide">
              Strictly Aligned to NCERT
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400 font-medium">
              Zero noise. Every chapter summary, formula, definition, and practice question corresponds directly to current board syllabi.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400 shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-black text-slate-905 dark:text-white uppercase tracking-wide">
              Gemini AI Study Copilot
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400 font-medium">
              Generate micro summaries, extract complex textbook definitions, or ask step-by-step math breakdowns via standard AI integration.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400 shrink-0">
              <Zap className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-black text-slate-905 dark:text-white uppercase tracking-wide">
              Micro Revision Practice
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400 font-medium">
              Take quick NCERT-level tests, log weakness analysis reports, save documents, and view your detailed streak progression stats.
            </p>
          </div>

        </div>
      </section>

      {/* Reviews/Testimonials */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-[10px] font-black uppercase tracking-widest text-purple-600 dark:text-purple-400">
            CBSE BOARD HIGH-SCORERS
          </span>
          <h3 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl md:text-3xl dark:text-white font-display">
            What Our Students Say
          </h3>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs relative dark:border-slate-850 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center space-x-3.5">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="h-10 w-10 rounded-full object-cover shadow-inner bg-slate-100 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white">
                      {t.name}
                    </h4>
                    <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[9px] font-black text-blue-600 dark:bg-blue-950/40 dark:text-blue-450 uppercase">
                      Class {t.classNum} ({t.score})
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="mt-3.5 text-xs text-slate-550 leading-relaxed dark:text-slate-400 font-medium italic">
                  "{t.comment}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AdSense Zone 2 */}
      <AdSenseMock slot="home-bottom" />

      {/* Frequently Asked Questions */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <h3 className="text-xl font-extrabold text-slate-950 dark:text-white font-display">
            Frequently Asked Questions
          </h3>
        </div>
        <div className="mt-8 space-y-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-800/85 dark:bg-slate-900 space-y-1.5">
            <h4 className="text-xs font-black text-slate-900 dark:text-white">Is Nova Learn Genius strictly aligned to CBSE NCERT?</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              Yes. We are 100% dedicated to CBSE Classes 8, 9, and 10, following standard NCERT curriculum layouts, textbook definitions, and school board marking schemes. We avoid extra competitive noise.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-800/85 dark:bg-slate-900 space-y-1.5">
            <h4 className="text-xs font-black text-slate-900 dark:text-white font-medium">Do I need a premium account to access study files?</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              No. Our NCERT revision notes chapters, micro-quizzes, and downloadable paper PDFs are entirely free of cost to make quality education highly accessible.
            </p>
          </div>
        </div>
      </section>

      {/* Parent/Student Newsletter */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-3xl border border-slate-100 bg-blue-50/50 p-8 text-center dark:border-slate-850 dark:bg-slate-950/25 space-y-3">
          <h3 className="text-lg font-black text-slate-950 dark:text-white font-display">
            Get Weekly CBSE Scoring Strategies
          </h3>
          <p className="mx-auto max-w-md text-xs text-slate-550 dark:text-slate-400 font-medium">
            Subscribe to receive CBSE news alerts, board exam updates, crucial formulas sheets, and smart study tips directly in your inbox.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert("Thank you for subscribing! Keep checking pratikmaurya019@gmail.com for updates.");
            }}
            className="mx-auto mt-5 flex max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <input
              type="email"
              required
              placeholder="Enter student or parent email"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4.5 py-3 text-xs focus:border-blue-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="rounded-2xl bg-blue-600 px-6 py-3.5 text-xs font-black text-white hover:bg-blue-700 active:scale-95 transition-all shadow-xs shrink-0"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>

    </div>
  );
};

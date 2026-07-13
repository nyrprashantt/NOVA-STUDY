import React from "react";
import { ShieldCheck, BookOpen, GraduationCap, Award, Users, Heart } from "lucide-react";
import { AdSenseMock } from "../components/AdSenseMock";

export const About: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-6 sm:px-6 lg:px-8 animate-in fade-in duration-300 space-y-12">
      
      {/* Intro */}
      <div className="text-center space-y-4">
        <span className="rounded-full bg-slate-100 border border-slate-200/60 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-800 dark:bg-slate-800 dark:border-slate-750 dark:text-slate-350">
          WHO WE ARE
        </span>
        <h1 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3.5xl md:text-4xl dark:text-white leading-none font-display">
          India's Specialised Hub for CBSE Secondary Prep
        </h1>
        <p className="mx-auto max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
          Nova Learn Genius is a premier independent digital education platform created specifically for students in CBSE Classes 8, 9, and 10. Our singular goal is: **Learn Smarter, Score Higher**.
        </p>
      </div>

      {/* Philosophy cards */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-900 dark:bg-slate-850 dark:text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white font-display">Strict NCERT Alignment</h3>
          <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
            Every sentence in our chapter notes and every question in our adaptive quiz database is curated against the rationalized NCERT syllabus and latest CBSE board exam marks weightage. We eliminate competitive exam noise so you focus only on school toppers' topics.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-900 dark:bg-slate-850 dark:text-white">
            <Award className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white font-display">Expert Curation</h3>
          <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
            Our study notes, formulas, and mock papers are structured by veteran school educators and CBSE examiners with years of experience grading papers. This ensures notes reflect precisely how answers must be structured in board sheets.
          </p>
        </div>
      </div>

      {/* AdSense Zone */}
      <AdSenseMock slot="about-page" />

      {/* Editorial standards list */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-6">
        <div>
          <h2 className="text-base font-black text-slate-950 uppercase tracking-wide dark:text-white">
            Our Rigid Editorial Standards
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Delivering trust, clarity, and precision in digital educational materials.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">✓</span>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Zero Lorem Ipsum and Placeholder Content</h4>
              <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
                We believe placeholder text disrespects students. All chapters represent genuine CBSE textbook content with correct formulas and verified questions.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">✓</span>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Scientific and Board-Grade Accuracy</h4>
              <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
                Mathematics equations and chemistry reaction paths are thoroughly validated against NCERT standard keys before publication.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">✓</span>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Independent Educational Publisher</h4>
              <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
                Nova Learn Genius is a proudly independent educational entity. Our materials exist solely to enrich student learning and are supported by minimal, non-intrusive family-friendly advertising via Google AdSense.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Board disclaimer */}
      <div className="rounded-3xl bg-slate-50 border border-slate-100 p-5 dark:bg-slate-950/20 dark:border-slate-850/60 text-center">
        <p className="text-[10px] md:text-xs text-slate-400 leading-relaxed">
          <span className="font-bold uppercase tracking-wider text-slate-500 mr-1.5">Official Board Disclaimer:</span>
          Nova Learn Genius (novalearngenius.com) is an independent learning resource. CBSE, NCERT, and other national boards are registered trademarks of their respective authorities. Use of these names on this platform does not imply any affiliation, sponsorship, endorsement, or approval by these official boards.
        </p>
      </div>

    </div>
  );
};

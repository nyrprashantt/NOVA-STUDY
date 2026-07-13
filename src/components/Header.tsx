import React from "react";
import { BookOpen, Trophy, Sparkles, User, Sun, Moon, LogIn, ChevronDown, GraduationCap, Library } from "lucide-react";
import { CBSEClass } from "../types";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedClass: CBSEClass;
  setSelectedClass: (c: CBSEClass) => void;
  darkMode: boolean;
  setDarkMode: (dm: boolean) => void;
  user: any | null;
  onLogout: () => void;
  onLoginClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedClass,
  setSelectedClass,
  darkMode,
  setDarkMode,
  user,
  onLogout,
  onLoginClick,
}) => {
  const desktopNav = [
    { id: "home", label: "Home" },
    { id: "notes", label: "Notes" },
    { id: "search", label: "Search" },
    { id: "quiz", label: "Quizzes" },
    { id: "pdf", label: "PDF Library" },
    { id: "assistant", label: "AI Guide" },
    { id: "admin", label: "Admin Panel" },
    { id: "about", label: "About" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md dark:border-slate-900/80 dark:border-slate-800/50">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand logo */}
        <div 
          onClick={() => setActiveTab("home")}
          className="flex cursor-pointer items-center space-x-2 active:scale-95 transition-all"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-violet-600 shadow-lg shadow-blue-500/20 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-tight text-slate-900 min-[400px]:text-base md:text-lg dark:text-white font-display leading-tight">
              Nova <span className="hidden min-[380px]:inline bg-gradient-to-r from-blue-600 to-violet-500 bg-clip-text text-transparent">Learn Genius</span><span className="inline min-[380px]:hidden bg-gradient-to-r from-blue-600 to-violet-500 bg-clip-text text-transparent">Genius</span>
            </h1>
            <p className="hidden text-[10px] font-bold text-slate-400 uppercase tracking-widest sm:block">
              Learn Smarter. Score Higher.
            </p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden space-x-1.5 md:flex">
          {desktopNav.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all duration-200 ${
                activeTab === item.id
                  ? "bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-950"
                  : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right side controls */}
        <div className="flex items-center space-x-3">
          
          {/* Class Select Dropdown */}
          <div className="relative flex items-center rounded-2xl bg-slate-100/80 p-1 dark:bg-slate-800/85">
            <span className="hidden min-[400px]:inline pl-2.5 pr-1.5 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider dark:text-slate-400">CBSE</span>
            <div className="relative">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(Number(e.target.value) as CBSEClass)}
                className="appearance-none rounded-xl bg-white px-2.5 py-1 pr-7 text-xs font-bold text-slate-850 shadow-xs ring-1 ring-slate-200/50 focus:outline-hidden dark:bg-slate-700 dark:text-slate-100 dark:ring-slate-600"
              >
                <option value={8}>Class 8</option>
                <option value={9}>Class 9</option>
                <option value={10}>Class 10</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2 h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            </div>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="rounded-2xl border border-slate-200/60 p-2 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle Theme"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-blue-600" />}
          </button>

          {/* Auth Actions */}
          {user ? (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveTab("dashboard")}
                className="hidden items-center space-x-1.5 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 md:flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <User className="h-3.5 w-3.5 text-blue-500" />
                <span className="max-w-20 truncate">{user.displayName || "Profile"}</span>
              </button>
              <button
                onClick={onLogout}
                className="rounded-2xl bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-slate-850 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 transition-all"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="flex items-center space-x-1.5 rounded-2xl bg-blue-650 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-500/10 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 transition-all"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Login</span>
            </button>
          )}

        </div>
      </div>
    </header>
  );
};

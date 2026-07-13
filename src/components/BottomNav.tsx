import React from "react";
import { Home, BookOpen, Trophy, Sparkles, User, Menu } from "lucide-react";

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openMoreMenu: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  openMoreMenu,
}) => {
  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "notes", label: "Notes", icon: BookOpen },
    { id: "quiz", label: "Quizzes", icon: Trophy },
    { id: "assistant", label: "AI Guide", icon: Sparkles },
    { id: "dashboard", label: "Profile", icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/90 pb-safe-bottom shadow-lg backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="group relative flex flex-col items-center justify-center flex-1 min-w-0 py-1.5 transition-all"
            >
              {isActive && (
                <span className="absolute -top-1.5 h-1 w-6 rounded-full bg-slate-900 dark:bg-white animate-pulse" />
              )}
              <Icon
                className={`h-5 w-5 transition-transform duration-200 group-active:scale-90 ${
                  isActive
                    ? "text-slate-900 dark:text-white"
                    : "text-slate-400 dark:text-slate-500 hover:text-slate-600"
                }`}
              />
              <span
                className={`mt-1 text-[9px] font-extrabold tracking-wide transition-colors uppercase truncate max-w-full px-1 ${
                  isActive
                    ? "text-slate-900 dark:text-white"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
        
        {/* More Menu Trigger */}
        <button
          onClick={openMoreMenu}
          className="group flex flex-col items-center justify-center flex-1 min-w-0 py-1.5"
        >
          <Menu className="h-5 w-5 text-slate-400 group-active:scale-90 dark:text-slate-500" />
          <span className="mt-1 text-[9px] font-extrabold tracking-wide uppercase text-slate-500 dark:text-slate-400 truncate max-w-full px-1">
            More
          </span>
        </button>
      </div>
    </div>
  );
};

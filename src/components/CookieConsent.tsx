import React, { useState, useEffect } from "react";
import { Cookie, X } from "lucide-react";

export const CookieConsent: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("nova-cookie-consent");
    if (!consent) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptConsent = () => {
    localStorage.setItem("nova-cookie-consent", "accepted");
    setIsVisible(false);
  };

  const declineConsent = () => {
    localStorage.setItem("nova-cookie-consent", "declined");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 max-w-md md:left-auto md:right-6 md:bottom-6 animate-in slide-in-from-bottom-5 duration-300">
      <div className="rounded-2xl border border-slate-100 bg-white/95 p-5 shadow-2xl backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/95 font-sans">
        <div className="flex items-start justify-between space-x-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white">
            <Cookie className="h-5 w-5" />
          </div>
          <div className="flex-1 space-y-1.5">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white font-display">
              Cookie Consent
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
              We use cookies to improve your learning experience, analyze traffic, and display personalized ads via Google AdSense. Read our{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-300">Privacy Policy</span> to learn more.
            </p>
          </div>
          <button
            onClick={() => setIsVisible(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 flex items-center justify-end space-x-2.5">
          <button
            onClick={declineConsent}
            className="rounded-xl px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            Decline
          </button>
          <button
            onClick={acceptConsent}
            className="rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-850 active:scale-95 transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            Accept Cookies
          </button>
        </div>
      </div>
    </div>
  );
};

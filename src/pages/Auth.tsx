import React, { useState } from "react";
import { auth, db } from "../lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signInAnonymously } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { LogIn, UserPlus, KeyRound, Mail, User, ShieldAlert, GraduationCap, ArrowRight, Loader2, Play } from "lucide-react";

interface AuthProps {
  onAuthSuccess: () => void;
  setActiveTab: (tab: string) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess, setActiveTab }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      if (isLogin) {
        // Sign In
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        // Sign Up
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Update Firebase profile name
        await updateProfile(user, { displayName: fullName });

        // Initialize Firestore user progress document
        const userDocRef = doc(db, "users", user.uid);
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          displayName: fullName,
          photoURL: null,
          streak: 1,
          xp: 100, // 100 welcome XP!
          completedQuizzes: [],
          savedNotes: [],
          savedPdfs: [],
          dailyChallengeDone: null,
          lastActiveDate: new Date().toISOString().split("T")[0],
        });
      }
      onAuthSuccess();
    } catch (err: any) {
      console.error("Auth action failed:", err);
      if (err.code === "auth/email-already-in-use") {
        setErrorMsg("This email is already registered. Please login instead.");
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") {
        setErrorMsg("Incorrect email or password. Please try again.");
      } else if (err.code === "auth/weak-password") {
        setErrorMsg("Password should be at least 6 characters long.");
      } else {
        setErrorMsg(err.message || "An authentication error occurred. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestSignIn = async () => {
    setIsSubmitting(true);
    setErrorMsg("");
    try {
      const userCredential = await signInAnonymously(auth);
      const user = userCredential.user;

      // Check if Firestore document already exists
      const userDocRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(userDocRef);

      if (!docSnap.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          email: null,
          displayName: "Guest Scholar",
          photoURL: null,
          streak: 1,
          xp: 100, // Welcome XP!
          completedQuizzes: [],
          savedNotes: [],
          savedPdfs: [],
          dailyChallengeDone: null,
          lastActiveDate: new Date().toISOString().split("T")[0],
        });
      }

      onAuthSuccess();
    } catch (err: any) {
      console.error("Guest login failed:", err);
      setErrorMsg("Failed to sign in as guest. Please try again or create an email account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 pb-20 pt-10 sm:px-6 animate-in zoom-in-95 duration-200">
      
      {/* Container */}
      <div className="rounded-3xl border border-slate-100 bg-white p-6 md:p-8 shadow-2xl dark:border-slate-800 dark:bg-slate-900 space-y-6">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-black text-slate-950 dark:text-white font-display">
            {isLogin ? "Welcome Back" : "Create Student Account"}
          </h2>
          <p className="text-xs text-slate-400">
            {isLogin ? "Sign in to resume your CBSE board prep" : "Start your journey to score higher and learn smarter"}
          </p>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-100 p-3 flex items-start space-x-2 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-400 animate-pulse">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span className="text-xs font-semibold">{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleFormSubmit} className="space-y-4">
          
          {!isLogin && (
            <div className="space-y-1.5 font-sans">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-10 pr-4 text-xs focus:border-slate-900 focus:outline-hidden dark:border-slate-800 dark:bg-slate-855 dark:text-white"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5 font-sans">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-10 pr-4 text-xs focus:border-slate-900 focus:outline-hidden dark:border-slate-800 dark:bg-slate-855 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5 font-sans">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-10 pr-4 text-xs focus:border-slate-900 focus:outline-hidden dark:border-slate-800 dark:bg-slate-855 dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center space-x-1.5 rounded-2xl bg-slate-900 py-3.5 text-xs font-bold text-white shadow-md hover:bg-slate-850 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            {isSubmitting ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
            ) : isLogin ? (
              <>
                <LogIn className="h-4.5 w-4.5" />
                <span>Log In</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4.5 w-4.5" />
                <span>Create Account</span>
              </>
            )}
          </button>
        </form>

        {/* Toggle link */}
        <div className="text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setErrorMsg("");
            }}
            className="text-xs font-bold text-slate-600 hover:underline dark:text-slate-400"
          >
            {isLogin ? "New to Nova? Sign up here" : "Already have an account? Login here"}
          </button>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100 dark:border-slate-800" />
          </div>
          <span className="relative bg-white px-3 text-[10px] font-bold text-slate-400 uppercase dark:bg-slate-900">
            or
          </span>
        </div>

        {/* Guest access option */}
        <button
          onClick={handleGuestSignIn}
          disabled={isSubmitting}
          className="w-full flex items-center justify-center space-x-1.5 rounded-2xl border border-slate-200 bg-slate-50 py-3 text-xs font-bold text-slate-750 hover:bg-slate-100 active:scale-95 disabled:opacity-45 disabled:pointer-events-none transition-all dark:border-slate-800 dark:bg-slate-850 dark:text-slate-350 dark:hover:bg-slate-800"
        >
          <Play className="h-3.5 w-3.5 text-slate-900 fill-slate-900 dark:text-white dark:fill-white" />
          <span>Quick Guest Login (Instant Access)</span>
        </button>

      </div>
    </div>
  );
};

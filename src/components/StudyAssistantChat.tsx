import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Trash2, GraduationCap, ArrowRight, Loader2, BookOpen, User, Copy, Check, MessageSquare } from "lucide-react";
import { CBSEClass, SubjectId } from "../types";
import { NOTE_CHAPTERS, SUBJECTS } from "../data/cbseData";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface Message {
  role: "user" | "model";
  text: string;
}

interface StudyAssistantChatProps {
  initialClass: CBSEClass;
  initialSubject?: SubjectId;
  initialChapterId?: string;
  initialPrompt?: string;
  onClearConfig?: () => void;
}

export const StudyAssistantChat: React.FC<StudyAssistantChatProps> = ({ 
  initialClass,
  initialSubject,
  initialChapterId,
  initialPrompt,
  onClearConfig
}) => {
  const [selectedClass, setSelectedClass] = useState<CBSEClass>(initialClass);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>("science");
  const [selectedChapterId, setSelectedChapterId] = useState<string>("all");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: `Hello! I am **Nova Study Genius**, your personal CBSE tutor. 🌟

I can help you master any chapter in **Mathematics, Science, Social Science, English, Hindi, Sanskrit, or IT** for **Classes 8, 9, and 10**.

Select your Class and Subject above, and ask me anything! For example, ask me to explain a concept, solve a problem step-by-step, or test your knowledge.`,
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync class selection from parent initial prop
  useEffect(() => {
    setSelectedClass(initialClass);
  }, [initialClass]);

  // Reset selected chapter when class or subject changes
  useEffect(() => {
    setSelectedChapterId("all");
  }, [selectedClass, selectedSubject]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || prompt;
    if (!textToSend.trim() || isLoading) return;

    // Add user message
    const userMessage: Message = { role: "user", text: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setPrompt("");
    setIsLoading(true);

    try {
      // Prepare history (limit to last 6 messages to keep it fast and responsive)
      const chatHistory = messages.slice(1).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          chatHistory,
          subject: SUBJECTS.find((s) => s.id === selectedSubject)?.name || selectedSubject,
          className: selectedClass,
        }),
      });

      const data = await response.json();
      
      if (data.error) {
        setMessages((prev) => [
          ...prev,
          {
            role: "model",
            text: `⚠️ **Server Note:** ${data.error}`,
          },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "model", text: data.text }]);
      }
    } catch (err) {
      console.error("AI Assistant Error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: "❌ **Failed to connect with Nova Study Genius.** Please check if your local server is running properly or try again in a few moments.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Sync deep link configuration
  useEffect(() => {
    if (initialSubject) {
      setSelectedSubject(initialSubject);
    }
    if (initialChapterId) {
      setSelectedChapterId(initialChapterId);
    }
    if (initialPrompt) {
      handleSend(initialPrompt);
      if (onClearConfig) {
        onClearConfig();
      }
    }
  }, [initialSubject, initialChapterId, initialPrompt]);

  const availableChapters = NOTE_CHAPTERS.filter(
    (ch) => ch.classNum === selectedClass && ch.subjectId === selectedSubject
  );

  const handleSummarize = () => {
    let promptText = "";
    if (selectedChapterId === "all") {
      promptText = `Summarize the key topics for CBSE Class ${selectedClass} ${SUBJECTS.find(s => s.id === selectedSubject)?.name}. Generate structured summary blocks with definitions, important points, and exam guidance.`;
    } else {
      const chName = NOTE_CHAPTERS.find(c => c.id === selectedChapterId)?.title || "";
      promptText = `Create a premium structured NCERT summary for Class ${selectedClass} ${SUBJECTS.find(s => s.id === selectedSubject)?.name} - Chapter: "${chName}". Include 1. Key Concepts, 2. Essential Formulas/Points, 3. Summary of Core Topics. Keep it highly educational.`;
    }
    handleSend(promptText);
  };

  const handleGenerateQuestions = () => {
    let promptText = "";
    if (selectedChapterId === "all") {
      promptText = `Generate 3 important high-yield practice questions for CBSE Class ${selectedClass} ${SUBJECTS.find(s => s.id === selectedSubject)?.name}. Include complete detailed answers and marking schemes following official CBSE guidelines.`;
    } else {
      const chName = NOTE_CHAPTERS.find(c => c.id === selectedChapterId)?.title || "";
      promptText = `Generate 3 chapter-specific CBSE practice questions for Class ${selectedClass} ${SUBJECTS.find(s => s.id === selectedSubject)?.name} - Chapter: "${chName}". Include a mix of 1-mark, 3-mark, and 5-mark styled questions with step-by-step NCERT solutions and common mistakes to avoid.`;
    }
    handleSend(promptText);
  };

  const handleExplainConcept = () => {
    let promptText = "";
    if (selectedChapterId === "all") {
      promptText = `Explain one crucial, often misunderstood concept from CBSE Class ${selectedClass} ${SUBJECTS.find(s => s.id === selectedSubject)?.name} using very simple language and real-life analogy.`;
    } else {
      const chName = NOTE_CHAPTERS.find(c => c.id === selectedChapterId)?.title || "";
      promptText = `Explain the most complex or fundamental concept in Class ${selectedClass} ${SUBJECTS.find(s => s.id === selectedSubject)?.name} - Chapter: "${chName}" using a clear real-life analogy, detailed description, and a quick concept-builder checkpoint question.`;
    }
    handleSend(promptText);
  };

  const handleRevisionTips = () => {
    let promptText = "";
    if (selectedChapterId === "all") {
      promptText = `Provide the top 5 board exam preparation and revision tips specifically tailored for Class ${selectedClass} ${SUBJECTS.find(s => s.id === selectedSubject)?.name}.`;
    } else {
      const chName = NOTE_CHAPTERS.find(c => c.id === selectedChapterId)?.title || "";
      promptText = `Provide chapter-specific revision tips and official CBSE board preparation strategy for Class ${selectedClass} ${SUBJECTS.find(s => s.id === selectedSubject)?.name} - Chapter: "${chName}". Include common exam pitfalls and time management advice.`;
    }
    handleSend(promptText);
  };

  const clearChat = () => {
    setMessages([
      {
        role: "model",
        text: `Chat reset. I am ready to help you with **CBSE Class ${selectedClass} ${
          SUBJECTS.find((s) => s.id === selectedSubject)?.name
        }**! Ask me anything.`,
      },
    ]);
  };

  const copyToClipboard = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const quickPrompts = [
    {
      label: "Formula Cheat Sheet",
      text: `Provide a complete formula and key-concept cheat sheet for CBSE Class ${selectedClass} ${
        selectedSubject === "maths" ? "Quadratic Equations" : "Physics chapters"
      } formatted in structured tables.`,
    },
    {
      label: "Concept Builder",
      text: `Explain ${
        selectedSubject === "science"
          ? "Evaporation causes cooling with real-life CBSE examples"
          : "how to balance chemical reactions step-by-step with examples"
      } simple and clear.`,
    },
    {
      label: "Take a Mini-Quiz",
      text: `Give me a 3-question multiple-choice quiz on CBSE Class ${selectedClass} ${
        selectedSubject === "science" ? "Chemical Reactions" : "IT Cyber Security"
      }. Include options (A, B, C, D) and show the correct answer with brief explanations only after I respond!`,
    },
  ];

  return (
    <div className="flex h-[calc(100vh-12rem)] flex-col rounded-3xl border border-slate-100 bg-white shadow-xl overflow-hidden dark:border-slate-800/80 dark:bg-slate-900">
      
      {/* Settings bar */}
      <div className="flex flex-col gap-2.5 border-b border-slate-100 bg-slate-50/50 p-3 sm:flex-row sm:items-center sm:space-x-3 dark:border-slate-800/60 dark:bg-slate-850/50">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:space-x-2.5 flex-1">
          {/* Class Selection */}
          <div className="flex items-center space-x-1.5 rounded-2xl bg-white px-3.5 py-2 shadow-xs ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
            <GraduationCap className="h-4 w-4 text-slate-800 dark:text-slate-350 shrink-0" />
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(Number(e.target.value) as CBSEClass)}
              className="bg-transparent text-xs font-bold text-slate-800 outline-hidden dark:text-slate-300 w-full"
            >
              <option value={8}>Class 8</option>
              <option value={9}>Class 9</option>
              <option value={10}>Class 10</option>
            </select>
          </div>

          {/* Subject Selection */}
          <div className="flex items-center space-x-1.5 rounded-2xl bg-white px-3.5 py-2 shadow-xs ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
            <BookOpen className="h-4 w-4 text-slate-800 dark:text-slate-350 shrink-0" />
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as SubjectId)}
              className="bg-transparent text-xs font-bold text-slate-800 outline-hidden dark:text-slate-300 w-full"
            >
              {SUBJECTS.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chapter Selection */}
        <div className="flex items-center space-x-1.5 rounded-2xl bg-white px-3.5 py-2 shadow-xs ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700 sm:max-w-xs flex-1">
          <BookOpen className="h-4 w-4 text-slate-800 dark:text-slate-350 shrink-0" />
          <select
            value={selectedChapterId}
            onChange={(e) => setSelectedChapterId(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-800 outline-hidden dark:text-slate-300 w-full truncate"
          >
            <option value="all">All Chapters</option>
            {availableChapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.title}
              </option>
            ))}
          </select>
        </div>

        {/* Clear Chat Button */}
        <button
          onClick={clearChat}
          className="flex items-center justify-center space-x-1.5 rounded-2xl border border-slate-200/60 bg-white px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 hover:border-rose-100 dark:border-slate-800 dark:bg-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/20 shrink-0 active:scale-95 transition-transform"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start space-x-3.5 ${m.role === "user" ? "flex-row-reverse space-x-reverse" : ""}`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl shadow-md ${
                m.role === "user"
                  ? "bg-slate-900 text-white"
                  : "bg-gradient-to-tr from-blue-600 to-violet-600 text-white"
              }`}
            >
              {m.role === "user" ? <User className="h-4.5 w-4.5" /> : <Sparkles className="h-4.5 w-4.5" />}
            </div>

            <div className="relative group max-w-[85%] md:max-w-[75%] rounded-3xl p-4 shadow-sm text-xs sm:text-sm leading-relaxed border dark:border-slate-800">
              {/* Message background */}
              <div className={`absolute inset-0 rounded-3xl -z-10 ${
                m.role === "user"
                  ? "bg-blue-50/30 border-blue-100/50 dark:bg-blue-950/10 dark:border-blue-900/30"
                  : "bg-slate-50/40 border-slate-100/70 dark:bg-slate-800/20 dark:border-slate-800"
              }`} />

              <MarkdownRenderer text={m.text} />

              {/* Message Action Bar */}
              <div className="mt-3 flex items-center justify-end space-x-2 border-t border-slate-150 pt-2 opacity-0 group-hover:opacity-100 transition-opacity dark:border-slate-800/60">
                <button
                  onClick={() => copyToClipboard(m.text, idx)}
                  className="flex items-center space-x-1 rounded-xl bg-slate-100 px-3 py-1.5 text-[10px] font-semibold text-slate-500 hover:bg-slate-200 dark:bg-slate-850 dark:text-slate-400 dark:hover:bg-slate-850"
                >
                  {copiedIndex === idx ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy response</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start space-x-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-violet-600 text-white shadow-md">
              <Sparkles className="h-4.5 w-4.5 animate-pulse" />
            </div>
            <div className="rounded-3xl border border-slate-100/70 bg-slate-50/30 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-800/10">
              <div className="flex items-center space-x-2.5">
                <Loader2 className="h-4 w-4 animate-spin text-slate-900 dark:text-white" />
                <span className="text-xs font-bold text-slate-500 animate-pulse dark:text-slate-400 font-display">
                  Nova Study Genius is analyzing the CBSE curriculum...
                </span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Recommended prompts */}
      {messages.length === 1 && (
        <div className="px-6 pb-2.5">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block mb-2">
            Suggested CBSE Topics:
          </span>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(qp.text)}
                disabled={isLoading}
                className="flex items-center space-x-1.5 rounded-2xl border border-slate-200/60 bg-white px-4 py-2 text-xs font-bold text-slate-650 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-350 dark:hover:bg-slate-800 transition-all active:scale-95 duration-150"
              >
                <span>{qp.label}</span>
                <ArrowRight className="h-3 w-3 text-slate-400" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* AI Quick Study Action Rail */}
      <div className="px-4 py-2.5 border-t border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
        <button
          type="button"
          onClick={handleSummarize}
          disabled={isLoading}
          className="flex items-center space-x-1.5 rounded-2xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 py-2.5 px-4 text-xs font-black text-slate-800 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-200 dark:hover:bg-slate-800 shrink-0 transition-all active:scale-95 duration-150"
        >
          <span>📝 Summarize Chapter</span>
        </button>
        <button
          type="button"
          onClick={handleGenerateQuestions}
          disabled={isLoading}
          className="flex items-center space-x-1.5 rounded-2xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 py-2.5 px-4 text-xs font-black text-slate-800 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-200 dark:hover:bg-slate-800 shrink-0 transition-all active:scale-95 duration-150"
        >
          <span>🎯 Practice Questions</span>
        </button>
        <button
          type="button"
          onClick={handleExplainConcept}
          disabled={isLoading}
          className="flex items-center space-x-1.5 rounded-2xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 py-2.5 px-4 text-xs font-black text-slate-800 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-200 dark:hover:bg-slate-800 shrink-0 transition-all active:scale-95 duration-150"
        >
          <span>🧠 Concept Explainer</span>
        </button>
        <button
          type="button"
          onClick={handleRevisionTips}
          disabled={isLoading}
          className="flex items-center space-x-1.5 rounded-2xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 py-2.5 px-4 text-xs font-black text-slate-800 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-200 dark:hover:bg-slate-800 shrink-0 transition-all active:scale-95 duration-150"
        >
          <span>💡 Revision Tips</span>
        </button>
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="border-t border-slate-100 p-4 bg-slate-50/50 dark:border-slate-800/60 dark:bg-slate-900/50"
      >
        <div className="relative flex items-center">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isLoading}
            placeholder={`Ask about CBSE Class ${selectedClass} ${
              SUBJECTS.find((s) => s.id === selectedSubject)?.name || ""
            }...`}
            className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-5 pr-14 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-hidden dark:border-slate-850 dark:bg-slate-850 dark:text-white dark:focus:border-white transition-all"
          />
          <button
            type="submit"
            disabled={!prompt.trim() || isLoading}
            className="absolute right-2 rounded-xl bg-slate-900 p-2.5 text-white shadow-md hover:bg-slate-850 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-center text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Nova Study Genius uses Gemini AI to structure responses aligned with standard NCERT CBSE guidelines.
        </p>
      </form>
    </div>
  );
};

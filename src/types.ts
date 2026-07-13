export type CBSEClass = 8 | 9 | 10;

export type SubjectId =
  | "maths"
  | "science"
  | "social_science"
  | "english"
  | "hindi"
  | "sanskrit"
  | "it";

export interface Subject {
  id: SubjectId;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export interface NoteSection {
  title: string;
  content: string;
  points?: string[];
  formula?: string;
  example?: {
    question: string;
    solution: string;
  };
}

export interface NoteChapter {
  id: string;
  title: string;
  classNum: CBSEClass;
  subjectId: SubjectId;
  description: string;
  sections: NoteSection[];
  isPremium?: boolean;
  isPublished?: boolean; // dynamic publish status
  readingTime?: string; // Estimated reading time (e.g. "12 mins")
  difficulty?: "Easy" | "Medium" | "Hard";
  pdfUrl?: string; // Associated PDF link
  tableOfContents?: { id: string; label: string }[];
  summary?: string;
  quickRevisionBox?: string[];
  commonMistakes?: string[];
  examTips?: string[];
  importantPoints?: string[];
  keyConcepts?: string[];
  images?: string[]; // Array of premium illustartive image URLs
  diagrams?: { title: string; ascii: string }[]; // ASCII diagrams for offline-first visual cues
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number; // 0 to 3
  explanation: string;
}

export interface QuizChapter {
  id: string;
  title: string;
  classNum: CBSEClass;
  subjectId: SubjectId;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  questions: QuizQuestion[];
  timeLimit?: number; // Optional countdown timer in seconds
}

export interface PdfDocument {
  id: string;
  title: string;
  classNum: CBSEClass;
  subjectId: SubjectId;
  type: "Sample Paper" | "PYQ" | "Revision Notes" | "Syllabus";
  size: string;
  downloads: number;
  downloadUrl: string; // Safe resource link
  thumbnail?: string; // Rich color cover gradient or icon
  pages?: number; // Count of PDF document pages
  chapter?: string; // Target chapter name
  createdAt?: string; // ISO string for sorting by latest
  isPopular?: boolean; // For sorting by popularity
}

export interface UserProgress {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  streak: number;
  xp: number;
  completedQuizzes: {
    quizId: string;
    quizTitle: string;
    score: number; // percentage
    xpEarned: number;
    date: string;
  }[];
  savedNotes: string[]; // NoteChapter.id
  savedPdfs: string[]; // PdfDocument.id
  dailyChallengeDone: string | null; // Date string "YYYY-MM-DD" if completed today
  lastActiveDate: string | null; // Date string "YYYY-MM-DD"
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface Testimonial {
  name: string;
  classNum: CBSEClass;
  score: string;
  comment: string;
  avatar: string;
}

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
  timestamp: string;
}

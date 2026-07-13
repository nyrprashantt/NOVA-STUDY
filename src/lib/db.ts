import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  getDoc, 
  deleteDoc, 
  updateDoc, 
  query, 
  where,
  getDocFromServer
} from "firebase/firestore";
import { db, auth } from "./firebase";
import { 
  NoteChapter, 
  PdfDocument, 
  CBSEClass, 
  SubjectId, 
  Subject, 
  QuizChapter, 
  UserProgress 
} from "../types";
import { 
  SUBJECTS, 
  NOTE_CHAPTERS, 
  PDF_DOCUMENTS, 
  QUIZ_CHAPTERS 
} from "../data/cbseData";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Check Firestore connection on boot
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

// -------------------------------------------------------------
// CLASSES CRUD & SEEDING
// -------------------------------------------------------------
export interface ClassItem {
  id: string; // "8", "9", "10"
  name: string;
  description: string;
}

export async function fetchClassesFromFirestore(): Promise<ClassItem[]> {
  const path = "classes";
  try {
    const querySnapshot = await getDocs(collection(db, path));
    if (querySnapshot.empty) {
      console.log("Seeding Classes...");
      const defaultClasses: ClassItem[] = [
        { id: "8", name: "Class 8 CBSE", description: "Foundational syllabus for Class 8 board preparation." },
        { id: "9", name: "Class 9 CBSE", description: "Core building blocks for secondary science, math and social studies." },
        { id: "10", name: "Class 10 CBSE", description: "High-yield textbook questions, PYQs, and direct board exam notes." },
      ];
      for (const item of defaultClasses) {
        await setDoc(doc(db, path, item.id), item);
      }
      return defaultClasses;
    }
    const list: ClassItem[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push(docSnap.data() as ClassItem);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function saveClassInFirestore(classItem: ClassItem): Promise<void> {
  const path = `classes/${classItem.id}`;
  try {
    await setDoc(doc(db, "classes", classItem.id), classItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteClassFromFirestore(classId: string): Promise<void> {
  const path = `classes/${classId}`;
  try {
    await deleteDoc(doc(db, "classes", classId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------
// SUBJECTS CRUD & SEEDING
// -------------------------------------------------------------
export async function fetchSubjectsFromFirestore(): Promise<Subject[]> {
  const path = "subjects";
  try {
    const querySnapshot = await getDocs(collection(db, path));
    if (querySnapshot.empty) {
      console.log("Seeding Subjects...");
      for (const sub of SUBJECTS) {
        await setDoc(doc(db, path, sub.id), sub);
      }
      return SUBJECTS;
    }
    const list: Subject[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push(docSnap.data() as Subject);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return SUBJECTS;
  }
}

export async function saveSubjectInFirestore(subject: Subject): Promise<void> {
  const path = `subjects/${subject.id}`;
  try {
    await setDoc(doc(db, "subjects", subject.id), subject);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSubjectFromFirestore(subId: string): Promise<void> {
  const path = `subjects/${subId}`;
  try {
    await deleteDoc(doc(db, "subjects", subId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------
// CHAPTERS INDEX CRUD & SEEDING
// -------------------------------------------------------------
export interface ChapterItem {
  id: string;
  title: string;
  classNum: CBSEClass;
  subjectId: SubjectId;
  description: string;
}

export async function fetchChaptersFromFirestore(): Promise<ChapterItem[]> {
  const path = "chapters";
  try {
    const querySnapshot = await getDocs(collection(db, path));
    if (querySnapshot.empty) {
      console.log("Seeding Chapters index...");
      const list: ChapterItem[] = NOTE_CHAPTERS.map((ch) => ({
        id: ch.id,
        title: ch.title,
        classNum: ch.classNum,
        subjectId: ch.subjectId,
        description: ch.description,
      }));
      for (const item of list) {
        await setDoc(doc(db, path, item.id), item);
      }
      return list;
    }
    const list: ChapterItem[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push(docSnap.data() as ChapterItem);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function saveChapterInFirestore(chapter: ChapterItem): Promise<void> {
  const path = `chapters/${chapter.id}`;
  try {
    await setDoc(doc(db, "chapters", chapter.id), chapter);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteChapterFromFirestore(chapId: string): Promise<void> {
  const path = `chapters/${chapId}`;
  try {
    await deleteDoc(doc(db, "chapters", chapId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------
// NOTES CRUD & SEEDING
// -------------------------------------------------------------
export async function fetchNotesFromFirestore(): Promise<NoteChapter[]> {
  const path = "notes";
  try {
    const querySnapshot = await getDocs(collection(db, path));
    if (querySnapshot.empty) {
      console.log("Seeding rich Notes chapters...");
      const seededNotes: NoteChapter[] = [];
      for (const note of NOTE_CHAPTERS) {
        const enrichedNote: NoteChapter = {
          ...note,
          isPublished: true, // Default to published
          readingTime: note.readingTime || "12 mins",
          difficulty: note.difficulty || "Medium",
          isPremium: note.isPremium || false,
          pdfUrl: note.pdfUrl || `#pdf-${note.id}`,
          importantPoints: note.importantPoints || [
            "Always revise formula derivations before exams.",
            "Write standard definitions exactly as per NCERT guidelines to score full marks.",
            "Draw clear, labeled diagrams in science questions."
          ],
          keyConcepts: note.keyConcepts || [
            "Conceptual clarity",
            "NCERT exercise completion",
            "Formula application",
          ],
          summary: note.summary || `Comprehensive revision notes on CBSE Class ${note.classNum} ${note.title}. Master standard formats, solve questions, and grasp core theories easily.`,
          quickRevisionBox: note.quickRevisionBox || [
            "Standard Form and basic terms",
            "Key methods and criteria",
            "Nature of properties and outcomes",
          ],
          commonMistakes: note.commonMistakes || [
            "Skipping unit representations in final answers.",
            "Incorrect signs during transposition in algebra.",
            "Confusing double-displacement with simple displacement reactions.",
          ],
          examTips: note.examTips || [
            "Attempt 3-mark questions first to secure solid marks.",
            "Highlight final formulas inside a pencil-sketched box.",
            "Manage time: spend no more than 15 minutes on section A."
          ],
          tableOfContents: note.tableOfContents || note.sections.map((sec, i) => ({
            id: `sec-${i}`,
            label: sec.title
          })),
          images: note.images || [],
          diagrams: note.diagrams || [],
        };
        await setDoc(doc(db, path, enrichedNote.id), enrichedNote);
        seededNotes.push(enrichedNote);
      }
      return seededNotes;
    }
    const notes: NoteChapter[] = [];
    querySnapshot.forEach((docSnap) => {
      notes.push(docSnap.data() as NoteChapter);
    });
    return notes;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return NOTE_CHAPTERS;
  }
}

export async function saveNoteInFirestore(note: NoteChapter): Promise<void> {
  const path = `notes/${note.id}`;
  try {
    // Force published property to be present
    if (note.isPublished === undefined) {
      note.isPublished = true;
    }
    await setDoc(doc(db, "notes", note.id), note);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteNoteFromFirestore(noteId: string): Promise<void> {
  const path = `notes/${noteId}`;
  try {
    await deleteDoc(doc(db, "notes", noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------
// PDF CRUD & SEEDING
// -------------------------------------------------------------
export async function fetchPdfsFromFirestore(): Promise<PdfDocument[]> {
  const path = "pdfs";
  try {
    const querySnapshot = await getDocs(collection(db, path));
    if (querySnapshot.empty) {
      console.log("Seeding PDF documents...");
      const seededPdfs: PdfDocument[] = [];
      const gradientThumbnails = [
        "bg-gradient-to-tr from-blue-600 to-indigo-700",
        "bg-gradient-to-tr from-purple-600 to-pink-600",
        "bg-gradient-to-tr from-emerald-600 to-teal-700",
        "bg-gradient-to-tr from-rose-600 to-red-700",
        "bg-gradient-to-tr from-amber-500 to-orange-600"
      ];
      let index = 0;
      for (const pdf of PDF_DOCUMENTS) {
        const enrichedPdf: PdfDocument = {
          ...pdf,
          thumbnail: pdf.thumbnail || gradientThumbnails[index % gradientThumbnails.length],
          pages: pdf.pages || Math.floor(Math.random() * 25) + 8,
          chapter: pdf.chapter || "Board Syllabus Revision Booklet",
          createdAt: pdf.createdAt || new Date(Date.now() - index * 24 * 60 * 60 * 1000).toISOString(),
          isPopular: pdf.isPopular !== undefined ? pdf.isPopular : pdf.downloads > 1000,
        };
        await setDoc(doc(db, path, enrichedPdf.id), enrichedPdf);
        seededPdfs.push(enrichedPdf);
        index++;
      }
      return seededPdfs;
    }
    const pdfs: PdfDocument[] = [];
    querySnapshot.forEach((docSnap) => {
      pdfs.push(docSnap.data() as PdfDocument);
    });
    return pdfs;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return PDF_DOCUMENTS;
  }
}

export async function savePdfInFirestore(pdf: PdfDocument): Promise<void> {
  const path = `pdfs/${pdf.id}`;
  try {
    await setDoc(doc(db, "pdfs", pdf.id), pdf);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePdfFromFirestore(pdfId: string): Promise<void> {
  const path = `pdfs/${pdfId}`;
  try {
    await deleteDoc(doc(db, "pdfs", pdfId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------
// QUIZZES CRUD & SEEDING
// -------------------------------------------------------------
export async function fetchQuizzesFromFirestore(): Promise<QuizChapter[]> {
  const path = "quizzes";
  try {
    const querySnapshot = await getDocs(collection(db, path));
    if (querySnapshot.empty) {
      console.log("Seeding Quizzes...");
      for (const q of QUIZ_CHAPTERS) {
        await setDoc(doc(db, path, q.id), q);
      }
      return QUIZ_CHAPTERS;
    }
    const quizzes: QuizChapter[] = [];
    querySnapshot.forEach((docSnap) => {
      quizzes.push(docSnap.data() as QuizChapter);
    });
    return quizzes;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return QUIZ_CHAPTERS;
  }
}

export async function saveQuizInFirestore(quiz: QuizChapter): Promise<void> {
  const path = `quizzes/${quiz.id}`;
  try {
    await setDoc(doc(db, "quizzes", quiz.id), quiz);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteQuizFromFirestore(quizId: string): Promise<void> {
  const path = `quizzes/${quizId}`;
  try {
    await deleteDoc(doc(db, "quizzes", quizId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------
// ANNOUNCEMENTS CRUD & SEEDING
// -------------------------------------------------------------
export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  date: string;
  pinned: boolean;
  author: string;
}

export async function fetchAnnouncementsFromFirestore(): Promise<AnnouncementItem[]> {
  const path = "announcements";
  try {
    const querySnapshot = await getDocs(collection(db, path));
    if (querySnapshot.empty) {
      console.log("Seeding default Announcements...");
      const defaultAnnouncements: AnnouncementItem[] = [
        {
          id: "ann-1",
          title: "CBSE Session 2026 Board Date Sheet Released!",
          content: "The Central Board of Secondary Education has released the official Class 10 Board exam schedule. High-yield sample papers and PYQs are now completely unlocked in the PDF Library to support your revision.",
          date: "2026-07-10",
          pinned: true,
          author: "Board Exam Coordinator",
        },
        {
          id: "ann-2",
          title: "Weekly Physics Live Revision Camp",
          content: "Join our master live-doubts session on Light Reflection and Chemical Equations this Friday at 6:00 PM. Access real-time notes and ask questions via our smart CBSE AI Guide.",
          date: "2026-07-12",
          pinned: false,
          author: "Nova Education Team",
        },
      ];
      for (const item of defaultAnnouncements) {
        await setDoc(doc(db, path, item.id), item);
      }
      return defaultAnnouncements;
    }
    const list: AnnouncementItem[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push(docSnap.data() as AnnouncementItem);
    });
    return list.sort((a, b) => b.date.localeCompare(a.date));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function saveAnnouncementInFirestore(item: AnnouncementItem): Promise<void> {
  const path = `announcements/${item.id}`;
  try {
    await setDoc(doc(db, "announcements", item.id), item);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAnnouncementFromFirestore(id: string): Promise<void> {
  const path = `announcements/${id}`;
  try {
    await deleteDoc(doc(db, "announcements", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------
// STUDENTS / USERS LISTING & STATS
// -------------------------------------------------------------
export async function fetchAllStudentsFromFirestore(): Promise<UserProgress[]> {
  const path = "users";
  try {
    const querySnapshot = await getDocs(collection(db, path));
    
    // Seed dummy students if collection is empty, so admin dashboard shows high-quality realistic stats
    if (querySnapshot.empty) {
      console.log("Seeding dummy students for realistic admin stats...");
      const dummyStudents: UserProgress[] = [
        {
          uid: "std-1",
          email: "aarav.sharma@novalearn.com",
          displayName: "Aarav Sharma",
          photoURL: null,
          streak: 12,
          xp: 1450,
          completedQuizzes: [
            { quizId: "quiz-maths-10-quad", quizTitle: "Quadratic Equations Practice", score: 100, xpEarned: 100, date: "2026-07-10" },
            { quizId: "quiz-science-10-chem", quizTitle: "Chemical Reactions Challenge", score: 75, xpEarned: 75, date: "2026-07-11" }
          ],
          savedNotes: ["maths-10-quad"],
          savedPdfs: ["pdf-maths-10-sp-2026"],
          dailyChallengeDone: "2026-07-12",
          lastActiveDate: "2026-07-12"
        },
        {
          uid: "std-2",
          email: "ananya.iyer@gmail.com",
          displayName: "Ananya Iyer",
          photoURL: null,
          streak: 8,
          xp: 980,
          completedQuizzes: [
            { quizId: "quiz-science-10-chem", quizTitle: "Chemical Reactions Challenge", score: 100, xpEarned: 100, date: "2026-07-12" }
          ],
          savedNotes: ["science-10-chem"],
          savedPdfs: ["pdf-science-10-pyq"],
          dailyChallengeDone: null,
          lastActiveDate: "2026-07-12"
        },
        {
          uid: "std-3",
          email: "rohan.verma@outlook.com",
          displayName: "Rohan Verma",
          photoURL: null,
          streak: 4,
          xp: 620,
          completedQuizzes: [
            { quizId: "quiz-science-9-matter", quizTitle: "States of Matter Quiz", score: 50, xpEarned: 50, date: "2026-07-12" }
          ],
          savedNotes: ["science-9-matter"],
          savedPdfs: [],
          dailyChallengeDone: "2026-07-12",
          lastActiveDate: "2026-07-12"
        }
      ];
      for (const std of dummyStudents) {
        await setDoc(doc(db, path, std.uid), std);
      }
      return dummyStudents;
    }
    const students: UserProgress[] = [];
    querySnapshot.forEach((docSnap) => {
      students.push(docSnap.data() as UserProgress);
    });
    return students;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

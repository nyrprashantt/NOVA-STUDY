import { NoteChapter, QuizChapter, PdfDocument, Subject, Testimonial, FAQItem } from "../types";

export const SUBJECTS: Subject[] = [
  {
    id: "maths",
    name: "Mathematics",
    icon: "Calculator",
    color: "from-blue-500 to-indigo-600",
    description: "Master formulas, theorems, and solve complex problems with step-by-step methods.",
  },
  {
    id: "science",
    name: "Science",
    icon: "Atom",
    color: "from-purple-500 to-pink-600",
    description: "Explore Physics, Chemistry, and Biology through clear explanations and experiments.",
  },
  {
    id: "social_science",
    name: "Social Science",
    icon: "Globe",
    color: "from-amber-500 to-orange-600",
    description: "Understand History, Geography, Political Science, and Economics with engaging timelines.",
  },
  {
    id: "english",
    name: "English",
    icon: "BookOpen",
    color: "from-teal-500 to-emerald-600",
    description: "Excel in Grammar, Literature chapters, and enhance writing and comprehension skills.",
  },
  {
    id: "hindi",
    name: "Hindi",
    icon: "Languages",
    color: "from-rose-500 to-red-600",
    description: "Comprehensive notes for Hindi Sparsh, Sanchayan, Kshitij, Kritika & Vyakaran.",
  },
  {
    id: "sanskrit",
    name: "Sanskrit",
    icon: "Scroll",
    color: "from-orange-400 to-amber-500",
    description: "Sanskrit Shemushi, Vyakaran, Sandhi, and translations made simple.",
  },
  {
    id: "it",
    name: "Information Tech (402)",
    icon: "Cpu",
    color: "from-cyan-500 to-blue-600",
    description: "Learn HTML, Cyber Security, Database Management Systems, and IT skills.",
  },
];

export const NOTE_CHAPTERS: NoteChapter[] = [
  {
    id: "maths-10-quad",
    title: "Quadratic Equations",
    classNum: 10,
    subjectId: "maths",
    description: "Concept of quadratic equations, roots, discriminant, and methods of finding roots.",
    sections: [
      {
        title: "Introduction & Standard Form",
        content: "A quadratic equation in the variable x is an equation of the form ax² + bx + c = 0, where a, b, c are real numbers and a ≠ 0. The standard form of a quadratic equation is written in descending order of power of x.",
        points: [
          "ax² + bx + c = 0 is standard form.",
          "The degree of a quadratic equation is always 2.",
          "a is the coefficient of x², b is the coefficient of x, and c is the constant term.",
        ],
        formula: "ax^2 + bx + c = 0 \\quad (a \\neq 0)",
      },
      {
        title: "Methods of Finding Roots",
        content: "A real number α is called a root of the quadratic equation ax² + bx + c = 0 if aα² + bα + c = 0. We can find the roots using three methods: Factorisation (Splitting the middle term), Completing the Square, and the Quadratic Formula.",
        points: [
          "Factorisation: Split the middle term bx into two terms such that their sum is b and product is ac.",
          "Quadratic Formula: Direct formula derived by completing the square method.",
        ],
        formula: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
        example: {
          question: "Find the roots of x² - 5x + 6 = 0.",
          solution: "Factorise: x² - 3x - 2x + 6 = 0 => x(x-3) - 2(x-3) = 0 => (x-2)(x-3) = 0. Therefore, x = 2 or x = 3.",
        },
      },
      {
        title: "Nature of Roots & The Discriminant",
        content: "The term D = b² - 4ac is called the discriminant of the quadratic equation. The discriminant determines the nature of the roots without actually solving the equation.",
        points: [
          "If D > 0, the equation has two distinct real roots.",
          "If D = 0, the equation has two equal real roots (i.e., x = -b/2a).",
          "If D < 0, the equation has no real roots (the roots are imaginary).",
        ],
        formula: "D = b^2 - 4ac",
      },
    ],
  },
  {
    id: "science-10-chem",
    title: "Chemical Reactions & Equations",
    classNum: 10,
    subjectId: "science",
    description: "Types of chemical reactions, writing and balancing chemical equations, corrosion and rancidity.",
    sections: [
      {
        title: "Chemical Equations and Balancing",
        content: "A chemical equation is a symbolic representation of a chemical reaction using symbols and formulas of the substances involved. According to the Law of Conservation of Mass, the total mass of elements present in products must be equal to the total mass of elements present in reactants.",
        points: [
          "Reactants are written on the left-hand side (LHS) with a plus sign (+) between them.",
          "Products are written on the right-hand side (RHS) with a plus sign (+) between them.",
          "To balance a chemical equation, we multiply chemical formulas by coefficients. Do not alter subscripts.",
        ],
        formula: "Fe + H2O \\rightarrow Fe3O4 + H2 \\quad \\Rightarrow \\quad 3Fe + 4H2O \\rightarrow Fe3O4 + 4H2",
      },
      {
        title: "Types of Chemical Reactions",
        content: "Chemical reactions can be classified into different categories based on how atoms rearrange to form products.",
        points: [
          "Combination Reaction: Two or more reactants combine to form a single product. Example: C + O₂ → CO₂.",
          "Decomposition Reaction: A single reactant breaks down into two or more simpler products. Example: CaCO₃ → CaO + CO₂.",
          "Displacement Reaction: A more reactive element displaces a less reactive element from its salt solution. Example: Fe + CuSO₄ → FeSO₄ + Cu.",
          "Double Displacement: Exchange of ions between reactants. Example: Na₂SO₄ + BaCl₂ → BaSO₄ + 2NaCl.",
          "Redox (Oxidation-Reduction): Simultaneous oxidation (gain of O₂ or loss of H₂) and reduction (loss of O₂ or gain of H₂).",
        ],
      },
      {
        title: "Effects of Oxidation in Everyday Life",
        content: "Oxidation has negative effects in our daily lives, particularly in metals and foods containing fats or oils.",
        points: [
          "Corrosion: Gradual eating up of metals by the action of air, moisture or chemicals. Rusting of iron is a classic example.",
          "Rancidity: Oxidation of fats and oils in food items leading to unpleasant smell and taste. It can be prevented by adding antioxidants or nitrogen flushing.",
        ],
      },
    ],
  },
  {
    id: "science-9-matter",
    title: "Matter in Our Surroundings",
    classNum: 9,
    subjectId: "science",
    description: "Physical nature of matter, states of matter, and the phenomenon of evaporation.",
    sections: [
      {
        title: "Physical Nature & States of Matter",
        content: "Matter is anything that occupies space and has mass. Matter is made up of tiny particles which have spaces between them, are continuously moving, and attract each other. Matter exists in three physical states: Solid, Liquid, and Gas.",
        points: [
          "Solids have definite shape, distinct boundaries, and fixed volume.",
          "Liquids have no fixed shape but have a fixed volume. They flow and change shape.",
          "Gases have neither definite shape nor fixed volume. They are highly compressible.",
        ],
      },
      {
        title: "Evaporation & Factors Affecting It",
        content: "Evaporation is a surface phenomenon in which liquid changes into vapor at any temperature below its boiling point. Evaporation always causes cooling.",
        points: [
          "An increase in surface area increases the rate of evaporation.",
          "An increase in temperature increases the rate of evaporation.",
          "A decrease in humidity increases the rate of evaporation.",
          "An increase in wind speed increases the rate of evaporation.",
        ],
      },
    ],
  },
  {
    id: "maths-9-poly",
    title: "Polynomials",
    classNum: 9,
    subjectId: "maths",
    description: "Definition of polynomials, degrees, Remainder Theorem, Factor Theorem, and algebraic identities.",
    sections: [
      {
        title: "Definition and Degree",
        content: "An algebraic expression of the form p(x) = a_n x^n + a_{n-1} x^{n-1} + ... + a_1 x + a_0 is called a polynomial in one variable x, where a_i are real numbers and the powers of x are non-negative integers.",
        points: [
          "The highest power of x in a polynomial is called its degree.",
          "Degree 1: Linear Polynomial (e.g., ax + b).",
          "Degree 2: Quadratic Polynomial (e.g., ax² + bx + c).",
          "Degree 3: Cubic Polynomial (e.g., ax³ + bx² + cx + d).",
        ],
      },
      {
        title: "Remainder and Factor Theorems",
        content: "These theorems help in division and factorization of polynomials without performing long division.",
        points: [
          "Remainder Theorem: If a polynomial p(x) of degree ≥ 1 is divided by the linear polynomial (x - a), then the remainder is p(a).",
          "Factor Theorem: (x - a) is a factor of polynomial p(x) if p(a) = 0.",
        ],
        example: {
          question: "Find the remainder when x³ + 3x² + 3x + 1 is divided by x + 1.",
          solution: "By Remainder Theorem, since divisor is x + 1, we put x = -1 in p(x). p(-1) = (-1)³ + 3(-1)² + 3(-1) + 1 = -1 + 3 - 3 + 1 = 0. The remainder is 0.",
        },
      },
    ],
  },
  {
    id: "maths-8-linear",
    title: "Linear Equations in One Variable",
    classNum: 8,
    subjectId: "maths",
    description: "Solving equations with variable on one side and both sides, and applications to word problems.",
    sections: [
      {
        title: "Solving Linear Equations",
        content: "An equation is a statement of equality containing one or more variables. A linear equation in one variable is an equation where the highest power of the variable is 1.",
        points: [
          "We can add, subtract, multiply, or divide both sides of an equation by the same non-zero number.",
          "Transposition: A term can be moved from LHS to RHS (or vice versa) by changing its sign (+ becomes -, * becomes /).",
        ],
        formula: "ax + b = c",
        example: {
          question: "Solve 2x - 3 = 7.",
          solution: "Transpose -3 to RHS: 2x = 7 + 3 => 2x = 10. Divide both sides by 2: x = 5.",
        },
      },
    ],
  },
  {
    id: "social-10-nationalism",
    title: "The Rise of Nationalism in Europe",
    classNum: 10,
    subjectId: "social_science",
    description: "French Revolution, making of nationalism, age of revolutions (1830-1848), unification of Italy & Germany.",
    sections: [
      {
        title: "The French Revolution and the Idea of the Nation",
        content: "Nationalism emerged in Europe during the nineteenth century. The French Revolution of 1789 was the first clear expression of nationalism, transferring sovereignty from the absolute monarchy to a body of French citizens.",
        points: [
          "La patrie (the fatherland) and Le citoyen (the citizen) emphasized a united community.",
          "A new French flag, the tricolor, replaced the royal standard.",
          "The Napoleonic Code (Civil Code of 1804) did away with privileges based on birth, established equality, and secured the right to property.",
        ],
      },
      {
        title: "Unification of Germany and Italy",
        content: "In the mid-19th century, Germany and Italy were divided into various states. Their unifications were milestone events in the history of European nationalism.",
        points: [
          "Germany Unification: Led by Prussia's Chief Minister Otto von Bismarck. Unified in 1871, with Kaiser William I proclaimed Emperor.",
          "Italy Unification: Dynamic leadership of Giuseppe Mazzini, Count Cavour, and Giuseppe Garibaldi. Unified in 1861, with Victor Emmanuel II crowned king.",
        ],
      },
    ],
  },
  {
    id: "it-10-cyber",
    title: "Cyber Security and Ethics",
    classNum: 10,
    subjectId: "it",
    description: "Understanding malware, phishing, safe internet practices, Intellectual Property Rights, and digital footprints.",
    sections: [
      {
        title: "Cyber Threats and Security",
        content: "With increased internet usage, understanding cyber threats and protection measures is vital for students.",
        points: [
          "Malware: Malicious software including Viruses, Worms, Trojans, and Spyware designed to damage or disrupt systems.",
          "Phishing: Fraudulent attempts to obtain sensitive information like usernames, passwords, and credit card details.",
          "Firewall: A security barrier that monitors and controls incoming and outgoing network traffic based on predetermined security rules.",
        ],
      },
      {
        title: "Intellectual Property & Digital Ethics",
        content: "Ethics in the cyber world protects developers, creators, and individuals' privacy.",
        points: [
          "Intellectual Property Rights (IPR): Legal rights protecting inventions, designs, and artistic creations (Copyrights, Patents, Trademarks).",
          "Plagiarism: Copying someone else's work or ideas and passing them off as one's own without appropriate credits.",
          "Digital Footprint: The unique trail of data left by users active on digital platforms. Once online, it is almost permanent.",
        ],
      },
    ],
  },
];

export const QUIZ_CHAPTERS: QuizChapter[] = [
  {
    id: "quiz-maths-10-quad",
    title: "Quadratic Equations Practice",
    classNum: 10,
    subjectId: "maths",
    description: "Test your understanding of discriminant, quadratic formula, and finding roots.",
    difficulty: "Medium",
    questions: [
      {
        id: "q-m10q-1",
        question: "What is the nature of roots for the quadratic equation 2x² - 4x + 3 = 0?",
        options: [
          "Two distinct real roots",
          "Two equal real roots",
          "No real roots (Imaginary roots)",
          "Infinitely many roots",
        ],
        correctAnswerIndex: 2,
        explanation: "Calculate the discriminant D = b² - 4ac. Here, a = 2, b = -4, c = 3. D = (-4)² - 4(2)(3) = 16 - 24 = -8. Since D < 0, there are no real roots.",
      },
      {
        id: "q-m10q-2",
        question: "If one root of the quadratic equation x² - kx - 6 = 0 is 3, what is the value of k?",
        options: ["1", "-1", "2", "3"],
        correctAnswerIndex: 0,
        explanation: "Since x = 3 is a root, it must satisfy the equation. Substitute x = 3: 3² - k(3) - 6 = 0 => 9 - 3k - 6 = 0 => 3 - 3k = 0 => 3k = 3 => k = 1.",
      },
      {
        id: "q-m10q-3",
        question: "What are the roots of the equation x² - 9 = 0?",
        options: ["3, 3", "-3, -3", "3, -3", "9, -9"],
        correctAnswerIndex: 2,
        explanation: "x² - 9 = 0 can be written as x² = 9. Taking square roots on both sides gives x = ±3. So, roots are 3 and -3.",
      },
      {
        id: "q-m10q-4",
        question: "The product of two consecutive positive integers is 306. How is this represented as a quadratic equation?",
        options: [
          "x² + x + 306 = 0",
          "x² + x - 306 = 0",
          "x² - x - 306 = 0",
          "2x² + x - 306 = 0",
        ],
        correctAnswerIndex: 1,
        explanation: "Let the two consecutive integers be x and (x + 1). Their product is x(x + 1) = 306 => x² + x = 306 => x² + x - 306 = 0.",
      },
    ],
  },
  {
    id: "quiz-science-10-chem",
    title: "Chemical Reactions Challenge",
    classNum: 10,
    subjectId: "science",
    description: "Check your knowledge of chemical formulas, balancing equations, and oxidation.",
    difficulty: "Medium",
    questions: [
      {
        id: "q-s10c-1",
        question: "Which of the following is a displacement reaction?",
        options: [
          "C + O₂ → CO₂",
          "CaCO₃ → CaO + CO₂",
          "Fe + CuSO₄ → FeSO₄ + Cu",
          "NaOH + HCl → NaCl + H₂O",
        ],
        correctAnswerIndex: 2,
        explanation: "In Fe + CuSO₄ → FeSO₄ + Cu, Iron (Fe) is more reactive than Copper (Cu) and displaces copper from its sulphate salt solution.",
      },
      {
        id: "q-s10c-2",
        question: "What gas is released when dilute hydrochloric acid is added to zinc granules?",
        options: ["Oxygen gas", "Hydrogen gas", "Chlorine gas", "Carbon dioxide gas"],
        correctAnswerIndex: 1,
        explanation: "Metals react with acids to produce a metal salt and Hydrogen gas. Zn + 2HCl → ZnCl₂ + H₂↑. Hydrogen gas burns with a 'pop' sound.",
      },
      {
        id: "q-s10c-3",
        question: "What is the chemical formula of rust?",
        options: ["Fe₂O₃", "Fe₃O₄", "Fe₂O₃ · xH₂O", "Fe(OH)₂"],
        correctAnswerIndex: 2,
        explanation: "Rust is hydrated ferric oxide. Its chemical composition is represented as Fe₂O₃ · xH₂O, where x is the variable number of water molecules.",
      },
      {
        id: "q-s10c-4",
        question: "Fatty foods become rancid because of which of the following processes?",
        options: ["Reduction", "Carbonation", "Oxidation", "Hydrogenation"],
        correctAnswerIndex: 2,
        explanation: "Rancidity occurs when fats and oils in food items react with oxygen in the air (oxidation), changing their smell, color, and taste.",
      },
    ],
  },
  {
    id: "quiz-science-9-matter",
    title: "States of Matter Quiz",
    classNum: 9,
    subjectId: "science",
    description: "Assess your understanding of solids, liquids, gases, and latent heat.",
    difficulty: "Easy",
    questions: [
      {
        id: "q-s9m-1",
        question: "Which state of matter has the highest compressibility?",
        options: ["Solid", "Liquid", "Gas", "Bose-Einstein Condensate"],
        correctAnswerIndex: 2,
        explanation: "Gases have large spaces between their particles, making them highly compressible compared to solids and liquids.",
      },
      {
        id: "q-s9m-2",
        question: "Which of the following factors does NOT increase the rate of evaporation?",
        options: [
          "Increase in surface area",
          "Increase in temperature",
          "Increase in humidity",
          "Increase in wind speed",
        ],
        correctAnswerIndex: 2,
        explanation: "Humidity represents the amount of water vapor already present in the air. Higher humidity decreases the rate of evaporation.",
      },
    ],
  },
];

export const PDF_DOCUMENTS: PdfDocument[] = [
  {
    id: "pdf-maths-10-sp-2026",
    title: "CBSE Class 10 Maths Standard official Sample Paper (With Marking Scheme)",
    classNum: 10,
    subjectId: "maths",
    type: "Sample Paper",
    size: "1.8 MB",
    downloads: 1420,
    downloadUrl: "#maths-sp-10",
  },
  {
    id: "pdf-science-10-pyq",
    title: "Class 10 Science Previous Year Questions Chapterwise Bank (2018-2025)",
    classNum: 10,
    subjectId: "science",
    type: "PYQ",
    size: "4.2 MB",
    downloads: 3840,
    downloadUrl: "#science-pyq-10",
  },
  {
    id: "pdf-maths-10-rev",
    title: "Quick Revision Formula Booklet for CBSE Class 10 Board Maths",
    classNum: 10,
    subjectId: "maths",
    type: "Revision Notes",
    size: "1.1 MB",
    downloads: 5120,
    downloadUrl: "#maths-rev-10",
  },
  {
    id: "pdf-social-10-sp",
    title: "CBSE Class 10 Social Science Mock Practice Test Paper",
    classNum: 10,
    subjectId: "social_science",
    type: "Sample Paper",
    size: "2.4 MB",
    downloads: 850,
    downloadUrl: "#social-sp-10",
  },
  {
    id: "pdf-science-9-rev",
    title: "Class 9 Science Complete Physics + Chemistry Short Revision Guide",
    classNum: 9,
    subjectId: "science",
    type: "Revision Notes",
    size: "3.5 MB",
    downloads: 1240,
    downloadUrl: "#science-rev-9",
  },
  {
    id: "pdf-maths-8-syllabus",
    title: "CBSE Class 8 Mathematics Complete Syllabus Tracker & Marks Weightage",
    classNum: 8,
    subjectId: "maths",
    type: "Syllabus",
    size: "0.8 MB",
    downloads: 560,
    downloadUrl: "#maths-syl-8",
  },
];

export const FAQS: FAQItem[] = [
  {
    question: "Is Nova Learn Genius completely aligned with the latest CBSE guidelines?",
    answer: "Yes, 100%. All notes, practice quizzes, and sample paper libraries are strictly based on the latest rationalized NCERT syllabus and CBSE marking scheme for Classes 8, 9, and 10.",
  },
  {
    question: "How does the AI Study Assistant help me score higher?",
    answer: "Our AI Study Assistant, 'Nova Study Genius', is customized specifically for school students. It breaks down complex scientific concepts, suggests step-by-step solutions for math equations, translates Sanskrit/Hindi lines, and guides you on structuring answers for CBSE board exams.",
  },
  {
    question: "Are the resources, such as PDFs and notes, free to download?",
    answer: "Yes! All revision notes, worksheets, syllabus sheets, and official sample papers in our PDF Library are completely free to access and study offline.",
  },
  {
    question: "Does Nova Learn Genius prepare me for JEE, NEET, or state boards?",
    answer: "No. Nova Learn Genius is proudly specialized. We focus exclusively on CBSE Class 8, Class 9, and Class 10. By avoiding external syllabus noise, we ensure you study precisely what is required to score high in your school and school-board examinations.",
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Aarav Sharma",
    classNum: 10,
    score: "98.4% in CBSE Boards",
    comment: "Nova Learn Genius completely changed how I revised Science and Social Science! The short-point notes are incredibly precise, and the AI Assistant resolved my math doubts at 11 PM instantly.",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
  },
  {
    name: "Ananya Iyer",
    classNum: 9,
    score: "96.2% in Finals",
    comment: "The chapterwise quizzes are so fun and help me check my conceptual understanding. Evaporation and Matter concepts became crystal clear in minutes!",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  },
  {
    name: "Rohan Verma",
    classNum: 8,
    score: "95% in Mathematics",
    comment: "Linear Equations used to terrify me. Thanks to Nova's step-by-step solved examples and daily study challenges, I topped my class exam!",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  },
];

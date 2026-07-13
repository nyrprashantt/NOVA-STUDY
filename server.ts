import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json());

  // Server-side Gemini API route
  app.post("/api/gemini", async (req, res) => {
    try {
      const { prompt, chatHistory, subject, className } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "GEMINI_API_KEY is not configured on the server. Please add it to your secrets.",
        });
      }

      // Initialize Gemini SDK lazily
      const ai = new GoogleGenAI({ apiKey });

      // Build context-specific system instructions
      const systemInstruction = `
You are "Nova Study Genius", the advanced AI study companion of "Nova Learn Genius" (India's premier learning platform).
Your primary role is to act as an encouraging, expert, and highly pedagogical CBSE school teacher.

CRITICAL SCOPE DIRECTIVES:
1. You ONLY support CBSE Class 8, CBSE Class 9, and CBSE Class 10.
2. You ONLY teach the following subjects:
   - Mathematics
   - Science (Physics, Chemistry, Biology)
   - Social Science (History, Geography, Civics, Economics)
   - English
   - Hindi
   - Sanskrit
   - Information Technology (IT)
3. If the user asks about JEE, NEET, CUET, UPSC, Bihar Board, ICSE, State Boards, or any other exams/boards outside Class 8-10 CBSE:
   - Politely and firmly decline. State that "Nova Learn Genius is strictly dedicated to CBSE Classes 8, 9, and 10 to ensure the highest quality of learning and scoring higher in school exams. I cannot help with external competitive exams or other boards, but I can masterfully guide you through your Class 8, 9, or 10 CBSE chapters!"
4. Deliver high-quality, reliable, textbook-aligned educational responses with clear explanations, structured points, formulas, diagrams (rendered in clean text/ASCII if needed), and practice questions.
5. Encourage active learning. End your response with a quick checkpoint question or an interactive follow-up related to the topic.
6. Make formatting elegant. Use markdown headings, lists, bold text, and code blocks for formulas where appropriate.
7. Tone should be warm, motivational, structured, and easy to understand for CBSE secondary school students.

Current Context:
- Student Class: CBSE Class ${className || "8-10"}
- Current Subject: ${subject || "General Study Guidance"}
`;

      // Transform custom history format to Gemini SDK standard structure if provided
      // Format: { role: 'user' | 'model', parts: [{ text: string }] }
      const contents = [];
      
      if (chatHistory && Array.isArray(chatHistory)) {
        for (const turn of chatHistory) {
          contents.push({
            role: turn.role === "user" ? "user" : "model",
            parts: [{ text: turn.text }],
          });
        }
      }

      // Add the latest prompt
      contents.push({
        role: "user",
        parts: [{ text: prompt }],
      });

      // Call Gemini model
      // Using 'gemini-2.5-flash' as it's the recommended, fast, and highly capable model for text tasks
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const text = response.text;
      return res.json({ text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      return res.status(500).json({
        error: "Failed to generate response. Please try again later.",
        details: error.message,
      });
    }
  });

  // Serve static assets or mount Vite in development
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Nova Learn Genius server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});

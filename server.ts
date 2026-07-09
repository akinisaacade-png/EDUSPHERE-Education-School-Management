import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Gemini SDK
let aiInstance: any = null;
function getGemini() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured in the AI Studio secrets panel.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// API Route: AI Assistant Chatbot
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    const ai = getGemini();

    const systemInstruction = `You are the EduSphere AI Assistant, a prestigious and intelligent school management advisor. 
You assist administrators, teachers, parents, and students on the EduSphere platform.
You are running on models/gemini-3.5-flash. You have high-thinking capabilities for complex problem solving, low-latency, and personalized assistance.
Give clean, supportive, highly professional, and informative answers. Keep your responses structured and brief. Highlight key metrics and strategies where appropriate.`;

    // Construct format expected by the chats.create or generateContent
    // Using simple generateContent with chat history inside contents to keep it highly robust and simple
    const chatContents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        chatContents.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.text }]
        });
      });
    }
    chatContents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    res.status(500).json({ error: error.message || "An error occurred with the AI assistant" });
  }
});

// API Route: Multilingual Audio/Video Transcription & Translation
app.post("/api/transcribe", async (req, res) => {
  try {
    const { audioData, originalLanguage, title } = req.body;
    // audioData would be base64 audio if recorded/uploaded
    const ai = getGemini();

    let textPrompt = `You are a professional educational transcriptionist.
Please transcribe the following educational audio/meeting. Organize the transcription with Speaker Labels (e.g. Dr. Banner, Clara, Alex, etc.), Timestamps (e.g. [00:00], [00:45]), and clean text.
The speech language is primarily ${originalLanguage || 'English'}.
Make sure you provide the transcript in THREE languages as requested: English, Français, and Español.
Return the output strictly in the following JSON format:
{
  "title": "A short, elegant title representing the audio",
  "originalLanguage": "${originalLanguage || 'English'}",
  "englishText": "The full english transcript text with timestamps...",
  "frenchText": "The full french transcript text with timestamps...",
  "spanishText": "The full spanish transcript text with timestamps...",
  "translations": [
    {
      "language": "English",
      "title": "Title in English",
      "text": "Full text...",
      "segments": [
        { "id": "e1", "speaker": "Speaker name", "timestamp": "00:00", "text": "Sentence..." }
      ]
    },
    {
      "language": "Français",
      "title": "Titre en Français",
      "text": "Texte complet...",
      "segments": [
        { "id": "f1", "speaker": "Nom de l'orateur", "timestamp": "00:00", "text": "Phrase..." }
      ]
    },
    {
      "language": "Español",
      "title": "Título en Español",
      "text": "Texto completo...",
      "segments": [
        { "id": "s1", "speaker": "Nombre del hablante", "timestamp": "00:00", "text": "Frase..." }
      ]
    }
  ]
}`;

    let contents: any[] = [];
    if (audioData) {
      // If there is actual base64 audio data, we pass it to Gemini!
      const mimeType = "audio/webm"; // Default mime type for browser recording
      contents.push({
        inlineData: {
          mimeType,
          data: audioData
        }
      });
    }

    contents.push({
      text: textPrompt + (title ? `\nContext: The audio is titled "${title}".` : '') + "\nIf no audio file is provided, generate a creative and highly realistic sample school lecture/meeting transcription that fits the context of a prestigious school."
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            originalLanguage: { type: Type.STRING },
            englishText: { type: Type.STRING },
            frenchText: { type: Type.STRING },
            spanishText: { type: Type.STRING },
            translations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  language: { type: Type.STRING },
                  title: { type: Type.STRING },
                  text: { type: Type.STRING },
                  segments: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        speaker: { type: Type.STRING },
                        timestamp: { type: Type.STRING },
                        text: { type: Type.STRING }
                      },
                      required: ["id", "speaker", "timestamp", "text"]
                    }
                  }
                },
                required: ["language", "title", "text", "segments"]
              }
            }
          },
          required: ["title", "originalLanguage", "englishText", "frenchText", "spanishText", "translations"]
        }
      }
    });

    const result = JSON.parse(response.text.trim());
    res.json(result);
  } catch (error: any) {
    console.error("Gemini Transcription API Error:", error);
    res.status(500).json({ error: error.message || "An error occurred during multilingual transcription" });
  }
});

// API Route: AI-powered Personalized Learning Path Analysis
app.post("/api/learning-path", async (req, res) => {
  try {
    const { studentName, gradeLevel, subjectGrades } = req.body;
    if (!studentName || !gradeLevel || !subjectGrades) {
      res.status(400).json({ error: "studentName, gradeLevel, and subjectGrades are required" });
      return;
    }

    const ai = getGemini();

    const textPrompt = `You are an AI-powered personalized educational specialist at EduSphere Academy.
Analyze the following student's performance in exams, assignments, and grades. Identify learning gaps, recommend specific resources (articles, videos, practice problems), and suggest concepts/strategies for the teacher to focus on with this student.

Student Name: ${studentName}
Grade Level: ${gradeLevel}
Academic Performance (Grades out of 100):
${JSON.stringify(subjectGrades, null, 2)}

Analyze this data and return the response strictly in the requested JSON structure. Keep description and strategies clear, encouraging, actionable, and detailed.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ text: textPrompt }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            gaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["subject", "topic", "description"]
              }
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  type: { type: Type.STRING, description: "Must be 'Article' or 'Video' or 'Practice Problems'" },
                  description: { type: Type.STRING },
                  durationOrLength: { type: Type.STRING, description: "e.g., '10 min read', '15 min video', or '20 practice problems'" }
                },
                required: ["title", "type", "description", "durationOrLength"]
              }
            },
            teacherInterventions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING },
                  focusArea: { type: Type.STRING },
                  strategy: { type: Type.STRING }
                },
                required: ["subject", "focusArea", "strategy"]
              }
            }
          },
          required: ["gaps", "recommendations", "teacherInterventions"]
        }
      }
    });

    const result = JSON.parse(response.text.trim());
    res.json(result);
  } catch (error: any) {
    console.error("Gemini Learning Path API Error:", error);
    res.status(500).json({ error: error.message || "An error occurred with learning path analysis" });
  }
});

// Serve Vite dev server in development, static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduSphere Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();

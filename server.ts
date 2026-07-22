import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import cors from "cors";
import Stripe from "stripe";
import { initializeApp, getApp, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import fs from "fs";

dotenv.config();

const app = express();
const PORT = 3000;

// Lazy initializer for Firebase Admin SDK
let adminApp: any = null;
function getFirestoreAdmin() {
  let databaseId: string | undefined = undefined;
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(configPath)) {
    try {
      const appletConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      databaseId = appletConfig.firestoreDatabaseId;
    } catch (e) {
      console.error("Failed to parse firebase-applet-config.json:", e);
    }
  }

  if (getApps().length === 0) {
    try {
      let config = {};
      if (fs.existsSync(configPath)) {
        const appletConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
        config = {
          projectId: appletConfig.projectId,
        };
      }
      adminApp = initializeApp(config);
    } catch (error: any) {
      console.error("Firebase admin initialization failed:", error);
      throw error;
    }
  }
  return databaseId ? getFirestore(databaseId) : getFirestore();
}

// Lazy initializer for Stripe
let stripeInstance: Stripe | null = null;
function getStripe(): Stripe {
  if (!stripeInstance) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY environment variable is required");
    }
    stripeInstance = new Stripe(key, {
      apiVersion: "2025-01-27" as any,
    });
  }
  return stripeInstance;
}

// Enable CORS
app.use(cors({ origin: process.env.CLIENT_URL || process.env.FRONTEND_URL || "*" }));

// Crucial: Webhook endpoint MUST use express.raw() to preserve the exact payload byte structure
// Therefore, we must define it BEFORE express.json() is applied globally.
app.post(['/api/stripe/webhook', '/api/v1/stripe/webhook'], express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(req.body, sig as string, process.env.STRIPE_WEBHOOK_SECRET || "");
  } catch (err: any) {
    console.error(`Webhook Error: ${err.message}`);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  // Handle subscription events
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as any;
      const userEmail = session.customer_email;
      const subscriptionId = session.subscription;
      const priceId = session.line_items?.data?.[0]?.price?.id || session.metadata?.priceId;
      const userId = session.metadata?.userId;

      console.log(`[EDUSPHERE] Payment successful for Customer: ${session.customer_email || userEmail}`);

      try {
        const adminDb = getFirestoreAdmin();
        const payload = {
          isSubscribed: true,
          subscriptionId: subscriptionId || "",
          plan: priceId === process.env.STRIPE_PRICE_ID_YEARLY ? "yearly" : "monthly",
          subscribedAt: new Date().toISOString(),
          updatedAt: FieldValue.serverTimestamp()
        };

        if (userId) {
          // Update database for EDUSPHERE MANAGEMENT ACADEMY user using direct uid
          await adminDb.collection("users").doc(userId).set(payload, { merge: true });
          console.log(`Database updated successfully for userId: ${userId}`);
        } else if (userEmail) {
          // Fallback update by email
          const usersQuery = await adminDb.collection("users").where("email", "==", userEmail).get();
          if (!usersQuery.empty) {
            const batch = adminDb.batch();
            usersQuery.forEach((doc) => {
              batch.set(doc.ref, payload, { merge: true });
            });
            await batch.commit();
            console.log(`Database updated successfully for fallback email: ${userEmail}`);
          }
        }
      } catch (dbError) {
        console.error("Failed to update user subscription in Firestore:", dbError);
      }
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object as any;
      const subscriptionId = invoice.subscription;
      console.log(`Payment failed for customer: ${invoice.customer}, subscription: ${subscriptionId}`);
      
      try {
        if (subscriptionId) {
          const adminDb = getFirestoreAdmin();
          const usersQuery = await adminDb.collection("users").where("subscriptionId", "==", subscriptionId).get();
          if (!usersQuery.empty) {
            const batch = adminDb.batch();
            usersQuery.forEach((doc) => {
              batch.set(doc.ref, {
                isSubscribed: false,
                updatedAt: FieldValue.serverTimestamp()
              }, { merge: true });
            });
            await batch.commit();
            console.log(`Subscription status set to inactive for: ${subscriptionId}`);
          }
        }
      } catch (dbError) {
        console.error("Failed to update failed payment state in Firestore:", dbError);
      }
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object as any;
      const subscriptionId = subscription.id;
      console.log(`[EDUSPHERE] Subscription canceled: ${subscriptionId}`);
      
      try {
        const adminDb = getFirestoreAdmin();
        const usersQuery = await adminDb.collection("users").where("subscriptionId", "==", subscriptionId).get();
        if (!usersQuery.empty) {
          const batch = adminDb.batch();
          usersQuery.forEach((doc) => {
            batch.set(doc.ref, {
              isSubscribed: false,
              plan: "free",
              updatedAt: FieldValue.serverTimestamp()
            }, { merge: true });
          });
          await batch.commit();
          console.log(`Canceled subscription in Firestore: ${subscriptionId}`);
        }
      } catch (dbError) {
        console.error("Failed to delete/cancel subscription in Firestore:", dbError);
      }
      break;
    }
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

// Normal parsing middleware for all other routes
app.use(express.json({ limit: "10mb" }));

// API Route: Send Secure Email to Outside Mail
app.post("/api/send-email", async (req, res) => {
  try {
    const { to, subject, body, senderName } = req.body;
    if (!to || !subject || !body) {
      res.status(400).json({ error: "Recipient (to), subject, and body are required." });
      return;
    }

    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 2525;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM || "edusphere-alerts@school.edu";

    console.log(`Sending secure email from EduSphere to: ${to}`);

    if (host && user && pass) {
      // Real SMTP transporter
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
          user,
          pass,
        },
      });

      const mailOptions = {
        from: `"${senderName || 'EduSphere Academy'}" <${from}>`,
        to,
        subject,
        text: body,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
            <div style="background-color: #0B1F3B; padding: 24px; text-align: center;">
              <h2 style="color: #F4B41A; margin: 0; font-family: Georgia, serif; font-size: 20px;">EDUSPHERE ACADEMY SECURE MAIL</h2>
            </div>
            <div style="padding: 24px; color: #333333; line-height: 1.6;">
              <p style="font-size: 14px; color: #555555; margin-bottom: 20px;">
                You have received an official secure communication dispatch from <strong>${senderName || 'EduSphere Administration'}</strong>.
              </p>
              <div style="background-color: #f4f6fa; padding: 18px; border-left: 4px solid #F4B41A; border-radius: 4px; font-size: 14px; color: #1e293b; margin-bottom: 24px; white-space: pre-wrap; font-family: system-ui, sans-serif;">${body}</div>
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
              <p style="font-size: 11px; color: #94a3b8; text-align: center; margin: 0;">
                This is a secure transmission from EduSphere Academy's Educational Portal. If you believe you received this in error, please contact school administration.
              </p>
            </div>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
      res.json({ success: true, message: "Email sent successfully via real SMTP transporter!" });
    } else {
      // Fallback sandbox/mock response for environment preview
      console.warn("SMTP settings are not fully configured in your environment. Email delivery was simulated.");
      res.json({
        success: true,
        simulated: true,
        message: "Secure email transmission initiated! (SMTP credentials not fully set, so this was simulated for the preview. Configure SMTP_HOST, SMTP_USER, and SMTP_PASS in your secrets to enable real dispatch)."
      });
    }
  } catch (error: any) {
    console.error("Email sending failure:", error);
    res.status(500).json({ error: error.message || "Failed to process and dispatch email." });
  }
});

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

// Endpoint to create a Stripe Checkout Session
app.post(['/api/stripe/create-checkout-session', '/api/v1/stripe/create-checkout-session'], async (req, res) => {
  const { planType, userEmail, userId } = req.body;

  let priceId: string | undefined;
  if (planType === 'monthly') {
    priceId = process.env.STRIPE_PRICE_ID_MONTHLY;
  } else if (planType === 'yearly') {
    priceId = process.env.STRIPE_PRICE_ID_YEARLY;
  } else {
    return res.status(400).json({ error: 'Invalid plan type selected.' });
  }

  try {
    const stripe = getStripe();
    const baseUrl = process.env.CLIENT_URL || process.env.FRONTEND_URL || process.env.APP_URL || 'http://localhost:3000';
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      customer_email: userEmail,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${baseUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/pricing`,
      metadata: {
        appName: 'EDUSPHERE MANAGEMENT ACADEMY',
        planType: planType || 'monthly',
        priceId: priceId || '',
        userId: userId || ''
      },
    });

    res.json({ url: session.url, sessionId: session.id, id: session.url });
  } catch (error: any) {
    console.error('Stripe Checkout Error:', error);
    res.status(500).json({ error: error.message || 'Failed to create payment session.' });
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
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduSphere Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();

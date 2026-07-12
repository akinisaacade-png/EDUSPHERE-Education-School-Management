import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import Stripe from "stripe";

dotenv.config();

const app = express();
const PORT = 3000;

// API Route: Stripe Webhook (MUST be declared BEFORE global body-parsers to retain raw body for verification)
app.post('/api/webhooks', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.warn("⚠️ STRIPE_WEBHOOK_SECRET is not configured. Webhook signature verification will be skipped for preview testing.");
  }

  let event;

  try {
    const stripe = getStripe();
    if (webhookSecret && sig) {
      // Verify that the request actually came from Stripe and hasn't been tampered with
      event = stripe.webhooks.constructEvent(req.body, sig as string, webhookSecret);
    } else {
      // Fallback for development/simulated preview testing when webhookSecret is missing
      const rawBody = req.body.toString('utf8');
      event = JSON.parse(rawBody);
      console.log(`⚠️ Unverified webhook event parsed: ${event.type}`);
    }
  } catch (err: any) {
    console.error(`❌ Webhook Signature Verification Failed: ${err.message}`);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  // Handle successful checkout payments asynchronously
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any;

    // Extract the contextual data we tucked away earlier
    const userId = session.metadata?.userId || session.client_reference_id;
    const planType = session.metadata?.planType || 'monthly';
    const stripeSubscriptionId = session.subscription;
    const customerEmail = session.customer_details?.email;

    console.log(`✅ Payment verified for user ${userId} (${customerEmail}) on plan: ${planType}`);

    if (userId && userId !== 'anonymous' && userId !== 'guest_user') {
      try {
        const { initializeApp } = await import("firebase/app");
        const { getFirestore, doc, updateDoc } = await import("firebase/firestore");
        const firebaseConfig = await import("./firebase-applet-config.json");
        
        const firebaseApp = initializeApp(firebaseConfig.default);
        const db = getFirestore(firebaseApp, firebaseConfig.default.firestoreDatabaseId);
        
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
          isSubscribed: true,
          subscriptionPlan: planType,
          stripeSubscriptionId: stripeSubscriptionId || null,
          subscribedAt: new Date().toISOString()
        });
        console.log(`🔥 Updated subscription in Firestore for user ${userId}`);
      } catch (dbErr) {
        console.error(`Database upgrade failed for user ${userId}:`, dbErr);
        res.status(500).send('Database updating error');
        return;
      }
    } else {
      console.log("ℹ️ Webhook received for anonymous/guest user - skipping Firestore update.");
    }
  }

  // Acknowledge receipt of the webhook event to Stripe
  res.status(200).json({ received: true });
});

app.use(express.json({ limit: '10mb' }));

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

// Map user selection to the exact Stripe Price IDs provided
const PRICE_IDS = {
  monthly: process.env.STRIPE_PRICE_ID_MONTHLY || 'price_1TrVryBMbxh6jv0CYP2YmcFf',
  yearly: process.env.STRIPE_PRICE_ID_YEARLY || 'price_1TrVryBMbxh6jv0CdfYcFo2n'
};

// API Route: Create Stripe Checkout Session (User Provided Pattern)
app.post("/api/checkout/create-session", async (req, res) => {
  const { planType, userId, userEmail } = req.body;

  // 1. Validate the selected subscription plan
  const priceId = PRICE_IDS[planType as 'monthly' | 'yearly'];
  if (!priceId) {
    res.status(400).json({ error: 'Invalid plan type selected.' });
    return;
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  // Fallback to simulated checkout if Stripe keys are missing in preview env
  if (!secretKey) {
    console.warn("STRIPE_SECRET_KEY is not set. Falling back to simulated billing portal.");
    res.json({
      simulated: true,
      url: `${req.headers.origin || "http://localhost:3000"}?session_id=demo_session_active&plan=${planType}`
    });
    return;
  }

  try {
    // 2. Create the Stripe Checkout Session
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      // Pass metadata to track the purchase back to Edusphere's database
      metadata: {
        userId: userId || 'anonymous',
        planType: planType || 'monthly',
        academyName: "EDUSPHERE MANAGEMENT ACADEMY"
      },
      customer_email: userEmail || undefined,
      success_url: `${process.env.FRONTEND_URL || req.headers.origin || "http://localhost:3000"}?session_id={CHECKOUT_SESSION_ID}&plan=${planType}&payment=success`,
      cancel_url: `${process.env.FRONTEND_URL || req.headers.origin || "http://localhost:3000"}?canceled=true`,
    });

    // 3. Return the session URL back to the frontend
    res.status(200).json({ id: session.id, url: session.url });
  } catch (error: any) {
    console.error('Stripe Session Creation Error:', error);
    res.status(500).json({ error: 'Failed to initialize payment gateway. Please try again.' });
  }
});

// API Route: Create Stripe Subscription Intent for Stripe Elements
app.post("/api/stripe/create-subscription-intent", async (req, res) => {
  const { planType, userId, userEmail } = req.body;

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    console.warn("STRIPE_SECRET_KEY is not set. Falling back to simulated Subscription Intent.");
    res.json({
      simulated: true,
      clientSecret: "sub_mock_secret_" + Math.random().toString(36).substring(2, 15),
      amount: planType === 'yearly' ? 19999 : 1999
    });
    return;
  }

  const priceId = planType === 'yearly'
    ? (process.env.STRIPE_PRICE_ID_YEARLY || 'price_1TrVryBMbxh6jv0CdfYcFo2n')
    : (process.env.STRIPE_PRICE_ID_MONTHLY || 'price_1TrVryBMbxh6jv0CYP2YmcFf');

  try {
    const stripe = getStripe();
    
    // Find or create customer
    let customers = await stripe.customers.list({ email: userEmail, limit: 1 });
    let customer;
    if (customers.data.length > 0) {
      customer = customers.data[0];
    } else {
      customer = await stripe.customers.create({
        email: userEmail || undefined,
        metadata: { userId: userId || 'anonymous' }
      });
    }

    // Create Subscription with incomplete status
    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        userId: userId || 'anonymous',
        planType: planType || 'monthly',
        academyName: "EDUSPHERE MANAGEMENT ACADEMY"
      }
    });

    const invoice = subscription.latest_invoice as any;
    const paymentIntent = invoice ? invoice.payment_intent : null;

    if (!paymentIntent) {
      res.json({
        subscriptionId: subscription.id,
        clientSecret: null,
        amount: 0
      });
      return;
    }

    res.json({
      subscriptionId: subscription.id,
      clientSecret: paymentIntent.client_secret,
      amount: paymentIntent.amount
    });
  } catch (error: any) {
    console.error("Stripe Subscription Intent Error:", error);
    res.status(500).json({ error: error.message || "Failed to initialize secure subscription payment intent." });
  }
});

// Lazy initializer for Stripe SDK to prevent crashing if keys are missing on startup
let stripeInstance: Stripe | null = null;
function getStripe(): Stripe {
  if (!stripeInstance) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY environment variable is required");
    }
    stripeInstance = new Stripe(key);
  }
  return stripeInstance;
}

// API Route: Create Stripe Checkout Session
app.post("/api/stripe/create-checkout-session", async (req, res) => {
  try {
    const { planType, userEmail, userId } = req.body;
    const secretKey = process.env.STRIPE_SECRET_KEY;
    
    // Fallback to simulated Checkout if Stripe keys are missing in preview
    if (!secretKey) {
      console.warn("STRIPE_SECRET_KEY is not set. Falling back to simulated billing portal.");
      res.json({
        simulated: true,
        url: `${req.headers.origin || "http://localhost:3000"}?session_id=demo_session_active&plan=${planType}`
      });
      return;
    }

    const priceId = planType === 'yearly' 
      ? (process.env.STRIPE_PRICE_ID_YEARLY || 'price_1TrVryBMbxh6jv0CdfYcFo2n')
      : (process.env.STRIPE_PRICE_ID_MONTHLY || 'price_1TrVryBMbxh6jv0CYP2YmcFf');

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.FRONTEND_URL || req.headers.origin || "http://localhost:3000"}?session_id={CHECKOUT_SESSION_ID}&plan=${planType}`,
      cancel_url: `${process.env.FRONTEND_URL || req.headers.origin || "http://localhost:3000"}?canceled=true`,
      customer_email: userEmail || undefined,
      client_reference_id: userId || undefined,
      metadata: {
        userId: userId || 'anonymous',
        planType
      }
    });

    res.json({ url: session.url });
  } catch (err: any) {
    console.error("Stripe Checkout Session Error:", err);
    res.status(500).json({ error: err.message || "Failed to create Stripe Checkout Session" });
  }
});

// API Route: Verify or retrieve checkout session status
app.get("/api/stripe/checkout-session", async (req, res) => {
  try {
    const { sessionId } = req.query;
    if (!sessionId) {
      res.status(400).json({ error: "sessionId is required" });
      return;
    }

    if (sessionId === "demo_session_active") {
      res.json({ 
        status: "complete", 
        payment_status: "paid", 
        metadata: { planType: req.query.plan || "monthly" } 
      });
      return;
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      res.status(400).json({ error: "Stripe is not configured on the server" });
      return;
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId as string);
    res.json({ 
      status: session.status, 
      payment_status: session.payment_status,
      metadata: session.metadata
    });
  } catch (err: any) {
    console.error("Stripe Retrieve Session Error:", err);
    res.status(500).json({ error: err.message || "Failed to retrieve Stripe session" });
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

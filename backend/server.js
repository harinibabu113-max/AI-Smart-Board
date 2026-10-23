import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const backendDirectory = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(backendDirectory, "..", ".env") }); 

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const MODEL = "gemini-3.8-flash";

app.use(cors());
app.use(express.json({ limit: "2mb" }));

const apiKey = process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : null;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

function sanitizeStudyNotes(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/```[a-z]*\n?/gi, "")
    .replace(/^[ \t]*#{1,6}[ \t]*/gm, "")
    .replace(/\*{2,3}(.*?)\*{2,3}/g, "$1")
    .replace(/_{2,3}(.*?)_{2,3}/g, "$1")
    .replace(/(^|[^\*])\*(?!\*)([^\*\n]+?)\*(?!\*)/g, "$1$2")
    .replace(/(^|[^_])_(?!_)([^_\n]+?)_(?!_)/g, "$1$2")
    .replace(/^[ \t]*[\*\-\+][ \t]+/gm, "• ")
    .replace(/^[ \t]*•[ \t]*/gm, "• ")
    .replace(/`+/g, "")
    .replace(/^[ \t]*[-*_]{3,}[ \t]*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

app.get("/api/health", (_req, res) => {
  res.json({
    status: "Backend is running",
    model: MODEL,
    apiKeyConfigured: Boolean(apiKey),
  });
});

app.post("/api/summarize", async (req, res) => {
  if (!ai) {
    return res.status(503).json({
      error: "Gemini is not configured. Add GEMINI_API_KEY to the root .env file and restart the backend.",
    });
  }

  const text = req.body?.text;
  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({
      error: "Please provide non-empty lesson text to summarize.",
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `You are an AI Smart Board assistant. Convert the lesson text below into clean, exam-friendly study notes.

Formatting requirements:
- Put a concise, descriptive main topic title on the very first line.
- Organize the content into logical sections with clear headings (e.g. Core Concept, Working Process, Key Principles, Advantages).
- Use bullet points starting with the bullet character '• ' for lists, key takeaways, and working steps.
- Preserve key definitions, formulas, facts, and conclusions accurately.
- Remove filler words, repeated phrases, false starts, and teacher banter.
- CRITICAL: Do NOT use raw Markdown formatting. Do NOT use '#', '##', '###', '**', '*', '__', or backticks. Headings must be plain text on their own line without hashes or bold asterisks. Lists must use '• ' instead of asterisks or dashes.

Lesson text:
${text}`,
    });

    const rawSummary = response.text?.trim();
    if (!rawSummary) {
      return res.status(502).json({
        error: "Gemini returned an empty summary. Please retry.",
      });
    }

    const summary = sanitizeStudyNotes(rawSummary);
    if (!summary) {
      return res.status(502).json({
        error: "The generated summary was empty after formatting. Please retry.",
      });
    }

    return res.json({ summary });
  } catch (error) {
    const status = Number(error?.status ?? error?.code);
    const message = String(error?.message ?? "").toLowerCase();

    if (
      status === 429 ||
      message.includes("quota") ||
      message.includes("rate limit") ||
      message.includes("resource exhausted")
    ) {
      return res.status(429).json({
        error: "Gemini's usage limit has been reached. Check your quota or billing and try again later.",
      });
    }

    if (
      status === 404 ||
      message.includes("model not found") ||
      message.includes("model is not supported") ||
      message.includes("unsupported model")
    ) {
      return res.status(502).json({
        error: `The configured Gemini model (${MODEL}) is unavailable to this API key. Check model access and configuration.`,
      });
    }

    if (
      status === 400 ||
      status === 401 ||
      status === 403 ||
      message.includes("api key not valid") ||
      message.includes("invalid api key") ||
      message.includes("unauthenticated")
    ) {
      return res.status(401).json({
        error: "Gemini rejected the API key or it lacks API access. Check GEMINI_API_KEY and the key's Gemini API access, then restart the backend.",
      });
    }

    if (!status && (error instanceof TypeError || message.includes("fetch failed"))) {
      return res.status(502).json({
        error: "The backend could not connect to Gemini. Check the server's internet connection and retry.",
      });
    }

    console.error("Gemini summarization failed with an unexpected API error.", {
      status: Number.isFinite(status) ? status : "unknown",
    });
    return res.status(502).json({
      error: "Gemini could not generate the summary because of an unexpected service error. Please retry.",
    });
  }
});

app.use((error, _req, res, _next) => {
  if (error?.type === "entity.too.large") {
    return res.status(413).json({
      error: "The lesson text is too large. Split it into smaller sections and retry.",
    });
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      error: "The request body must contain valid JSON.",
    });
  }

  console.error("Backend request failed before summarization.", {
    status: error?.status || "unknown",
  });
  return res.status(500).json({
    error: "The backend could not process this request. Please retry.",
  });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});

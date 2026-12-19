import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

interface StoryContextItem {
  id: string;
  title: string;
  category: string;
  language: string;
  episodeCount: number;
  synopsis: string;
  latestEpisode?: string;
}

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function sanitizeStories(raw: unknown): StoryContextItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 30).map((item) => {
    const obj = typeof item === "object" && item !== null ? (item as Record<string, unknown>) : {};
    return {
      id: String(obj.id ?? "").slice(0, 80),
      title: String(obj.title ?? "").slice(0, 120),
      category: String(obj.category ?? "").slice(0, 60),
      language: String(obj.language ?? "").slice(0, 40),
      episodeCount: Number.isFinite(Number(obj.episodeCount)) ? Number(obj.episodeCount) : 1,
      synopsis: String(obj.synopsis ?? "").slice(0, 320),
      latestEpisode: obj.latestEpisode ? String(obj.latestEpisode).slice(0, 100) : undefined,
    };
  }).filter((s) => s.id && s.title);
}

function sanitizeHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(-10).map((item) => {
    const obj = typeof item === "object" && item !== null ? (item as Record<string, unknown>) : {};
    const role: "user" | "assistant" = obj.role === "assistant" ? "assistant" : "user";
    return {
      role,
      text: String(obj.text ?? "").slice(0, 1200),
    };
  }).filter((t) => t.text.trim().length > 0);
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: "256kb" }));
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (
        err instanceof SyntaxError &&
        typeof (err as { body?: unknown }).body === "string"
      ) {
        res.status(400).json({ error: "Invalid JSON request body." });
        return;
      }
      next(err);
    }
  );

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "fm-audio-global" });
  });

  app.post("/api/ai-guide", async (req, res) => {
    const message = typeof req.body?.message === "string" ? req.body.message.trim().slice(0, 600) : "";
    if (!message) {
      res.status(400).json({ error: "Please enter a question for the AI Story Guide." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "AI Story Guide is not configured yet. Please check your API key in Settings > Secrets.",
      });
      return;
    }

    const stories = sanitizeStories(req.body?.stories);
    const history = sanitizeHistory(req.body?.history);
    const coinBalance = Number.isFinite(Number(req.body?.coinBalance))
      ? Number(req.body.coinBalance)
      : 1450;
    const activeLanguage = typeof req.body?.activeLanguage === "string"
      ? req.body.activeLanguage.slice(0, 40)
      : "English";

    const catalogText = stories
      .map(
        (s) =>
          `- id: "${s.id}" | title: "${s.title}" | category: ${s.category} | language: ${s.language} | episodes: ${s.episodeCount} (ongoing, limitless episodes, 10–14 min each)${s.latestEpisode ? ` | latest: ${s.latestEpisode}` : ""} | synopsis: ${s.synopsis}`
      )
      .join("\n");

    const systemInstruction = `You are FM AI Guide, the friendly concierge for FM Audio — Global FM, a global audio storytelling app where each story is an ongoing series with limitless episodes, and each individual episode runs 10–14 minutes across 24 languages.
Key facts about FM Audio:
- Format: Stories are NOT condensed into one 12-min summary. Every story has its own ongoing list of limitless episodes, and each episode is 10–14 minutes long.
- Unlimited Coin Ads: Listeners can watch 15-second video ads (+25 coins) or listen to 30-second sponsor audio spots (+50 coins) in the Coins tab with zero daily cap.
- Early-access episodes (like Midnight Signals Ep 05 & Ep 06) can be unlocked using coins (40 coins each).
- Creator Studio (Add Story tab): Creators can start a brand-new story series OR add limitless new 10–14 minute episodes to any existing story series.
- Current listener coin balance: ${coinBalance.toLocaleString()} coins.
- Current app language: ${activeLanguage}.

Current Story Series Catalog:
${catalogText || "No stories loaded."}

Respond concisely (2–4 clear, warm sentences) with helpful answers grounded in this catalog and app features. Recommend up to 3 relevant story IDs strictly from the catalog list above when they match the user's question (otherwise return an empty array).`;

    const historyInput = history.map((turn) => ({
      type: turn.role === "user" ? ("user_input" as const) : ("model_output" as const),
      content: [{ type: "text" as const, text: turn.text }],
    }));

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction: systemInstruction,
        input: [
          ...historyInput,
          { type: "user_input", content: [{ type: "text", text: message }] },
        ],
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              reply: {
                type: "string",
                description: "Concise, helpful answer for the FM Audio listener.",
              },
              recommendedStoryIds: {
                type: "array",
                items: { type: "string" },
                description: "Up to 3 matching story IDs taken strictly from the provided catalog.",
              },
            },
            required: ["reply", "recommendedStoryIds"],
          },
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim() ?? "";
      if (!rawText) {
        res.status(502).json({ error: "The AI Story Guide returned an empty response. Please try again." });
        return;
      }

      let parsed: { reply?: unknown; recommendedStoryIds?: unknown };
      try {
        parsed = JSON.parse(rawText);
      } catch {
        res.json({ reply: rawText, recommendedStoryIds: [] });
        return;
      }

      const validIds = new Set(stories.map((s) => s.id));
      const reply = typeof parsed.reply === "string" && parsed.reply.trim()
        ? parsed.reply.trim()
        : "I found a few options for you in the FM Audio catalog.";
      const recommendedStoryIds = Array.isArray(parsed.recommendedStoryIds)
        ? parsed.recommendedStoryIds
            .filter((id): id is string => typeof id === "string" && validIds.has(id))
            .slice(0, 3)
        : [];

      res.json({ reply, recommendedStoryIds });
    } catch (err: unknown) {
      const messageText = err instanceof Error ? err.message : "Unable to reach AI Story Guide.";
      console.error("AI Guide error:", messageText);
      const statusCode =
        messageText.includes("API_KEY_INVALID") || messageText.includes("PERMISSION_DENIED")
          ? 403
          : messageText.includes("RESOURCE_EXHAUSTED")
          ? 429
          : 502;
      res.status(statusCode).json({
        error:
          statusCode === 403
            ? "Please check your Gemini API key in Settings > Secrets."
            : statusCode === 429
            ? "AI Story Guide quota reached. Please try again shortly."
            : "AI Story Guide is temporarily unavailable. Please try again.",
      });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  const distPath = path.resolve(__dirname, "dist");

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`FM Audio server listening on http://${HOST}:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error("Failed to start FM Audio server:", err);
  process.exit(1);
});

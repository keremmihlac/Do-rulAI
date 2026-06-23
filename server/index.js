import * as cheerio from "cheerio";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { createReadStream } from "fs";
import { mkdtemp, rm, writeFile } from "fs/promises";
import mammoth from "mammoth";
import multer from "multer";
import OpenAI from "openai";
import os from "os";
import path from "path";
import { PDFParse } from "pdf-parse";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3001);
const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
const transcriptionModel = process.env.OPENAI_TRANSCRIPTION_MODEL || "gpt-4o-mini-transcribe";
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

app.use(cors({ origin: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "dogrulai-api" });
});

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const analysisSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "score",
    "riskLevel",
    "trustBadge",
    "suspiciousExpressions",
    "manipulativeLanguageAnalysis",
    "sourceWarning",
    "claimsToVerify",
    "generalEvaluation",
    "userAdvice",
    "whyThisResult",
    "scores",
  ],
  properties: {
    score: { type: "integer", minimum: 0, maximum: 100 },
    riskLevel: { type: "string", enum: ["Düşük", "Orta", "Yüksek"] },
    trustBadge: { type: "string", enum: ["Güvenilir", "Doğrulanmalı", "Yüksek Risk"] },
    suspiciousExpressions: { type: "array", items: { type: "string" } },
    manipulativeLanguageAnalysis: { type: "string" },
    sourceWarning: { type: "string" },
    claimsToVerify: { type: "array", items: { type: "string" } },
    generalEvaluation: { type: "string" },
    userAdvice: { type: "string" },
    whyThisResult: {
      type: "object",
      additionalProperties: false,
      required: [
        "sourceQuality",
        "manipulativeLanguage",
        "definitiveStatements",
        "sensationalLanguage",
        "expertOpinion",
        "verifiability",
      ],
      properties: {
        sourceQuality: { type: "string" },
        manipulativeLanguage: { type: "string" },
        definitiveStatements: { type: "string" },
        sensationalLanguage: { type: "string" },
        expertOpinion: { type: "string" },
        verifiability: { type: "string" },
      },
    },
    scores: {
      type: "object",
      additionalProperties: false,
      required: [
        "sourceReliability",
        "manipulationRisk",
        "sensationalLanguage",
        "emotionalIntensity",
        "verificationNeed",
      ],
      properties: {
        sourceReliability: { type: "integer", minimum: 0, maximum: 100 },
        manipulationRisk: { type: "integer", minimum: 0, maximum: 100 },
        sensationalLanguage: { type: "integer", minimum: 0, maximum: 100 },
        emotionalIntensity: { type: "integer", minimum: 0, maximum: 100 },
        verificationNeed: { type: "integer", minimum: 0, maximum: 100 },
      },
    },
  },
};

function detectPlatform(content) {
  try {
    const parsed = new URL(content);
    const host = parsed.hostname.replace(/^www\./, "").toLocaleLowerCase("tr-TR");
    const pathName = parsed.pathname.toLocaleLowerCase("tr-TR");

    if (host.includes("instagram.com")) return pathName.includes("/reel/") ? "Instagram Reels" : "Instagram Post";
    if (host.includes("youtube.com") || host.includes("youtu.be")) return "YouTube Video";
    if (host === "x.com" || host === "twitter.com" || host.endsWith(".x.com") || host.endsWith(".twitter.com")) return "X gönderisi";
    return "Haber sitesi veya web içeriği";
  } catch {
    return "Metin";
  }
}

async function fetchUrlContent(url) {
  try {
    const response = await fetch(url, {
      headers: {
        "user-agent": "Mozilla/5.0 DoğrulAI URL Analyzer",
        accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(9000),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const html = await response.text();
    const $ = cheerio.load(html);
    $("script, style, noscript, svg, iframe, nav, footer, header").remove();
    const title = $("title").first().text().trim();
    const metaDescription = $('meta[name="description"]').attr("content")?.trim() || "";
    const ogTitle = $('meta[property="og:title"]').attr("content")?.trim() || "";
    const ogDescription = $('meta[property="og:description"]').attr("content")?.trim() || "";
    const readableText = $("article").text().trim() || $("main").text().trim() || $("body").text().trim();
    const cleanedText = readableText.replace(/\s+/g, " ").slice(0, 8000);
    const hasMetadata = Boolean(title || metaDescription || ogTitle || ogDescription);
    const hasReadableText = cleanedText.length > 300;

    return {
      sourceStatus: hasReadableText ? "İçerik erişildi" : hasMetadata ? "İçerik kısmen erişildi" : "İçerik erişilemedi",
      title,
      metaDescription,
      ogTitle,
      ogDescription,
      readableText: cleanedText,
      warning: hasReadableText ? "" : "İçerik kısmen erişildi, sınırlı ön analiz yapıldı.",
    };
  } catch {
    return {
      sourceStatus: "İçerik erişilemedi",
      title: "",
      metaDescription: "",
      ogTitle: "",
      ogDescription: "",
      readableText: "",
      warning: "İçerik erişilemedi, platform bilgisine göre sınırlı ön analiz yapıldı.",
    };
  }
}

function buildPrompt({ type, content, platform, extracted }) {
  const sourceBlock = extracted
    ? `
Analiz kaynağı: ${extracted.sourceStatus}
Sayfa title: ${extracted.title}
Meta description: ${extracted.metaDescription}
Open Graph title: ${extracted.ogTitle}
Open Graph description: ${extracted.ogDescription}
Okunabilir metin:
${extracted.readableText || content}`
    : `İçerik:\n${content}`;

  return `
Analiz türü: ${type}
Algılanan platform/tür: ${platform}
${sourceBlock}

Görev:
- Türkçe, profesyonel ve kısa bir doğrulama ön analiz raporu üret.
- Kesin hüküm verme; medya okuryazarlığı ve doğrulama odaklı değerlendir.
- Skorları 0-100 aralığında tut.
- Yanıt yalnızca istenen JSON şemasına uygun olsun.
`;
}

async function createAnalysis({ type, content, platform = "Metin", extracted }) {
  if (!openai) {
    const error = new Error("OpenAI API anahtarı yapılandırılmamış. .env içinde OPENAI_API_KEY tanımlayın.");
    error.status = 503;
    throw error;
  }

  const response = await openai.responses.create({
    model,
    input: [
      {
        role: "system",
        content:
          "Sen DoğrulAI için çalışan Türkçe bir haber doğrulama ön analiz uzmanısın. Yanıtların yalnızca JSON olmalı ve verilen şemaya uymalıdır.",
      },
      {
        role: "user",
        content: buildPrompt({ type, content, platform, extracted }),
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "dogrulai_analysis",
        schema: analysisSchema,
        strict: true,
      },
    },
  });

  return JSON.parse(response.output_text);
}

function ensureFile(req, res) {
  if (!req.file) {
    res.status(400).json({ error: "Dosya yüklenmedi." });
    return false;
  }
  return true;
}

async function withTempFile(file, callback) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "dogrulai-"));
  const filePath = path.join(dir, file.originalname || `upload-${Date.now()}`);
  await writeFile(filePath, file.buffer);

  try {
    return await callback(filePath);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function transcribeAudio(file) {
  return withTempFile(file, async (filePath) => {
    const transcription = await openai.audio.transcriptions.create({
      file: createReadStream(filePath),
      model: transcriptionModel,
      language: "tr",
    });
    return transcription.text || "";
  });
}

async function extractFileText(file) {
  const ext = path.extname(file.originalname || "").toLocaleLowerCase("tr-TR");

  if (ext === ".txt") return file.buffer.toString("utf8");
  if (ext === ".pdf") {
    const parser = new PDFParse({ data: file.buffer });
    try {
      const parsed = await parser.getText();
      return parsed.text || "";
    } finally {
      await parser.destroy();
    }
  }
  if (ext === ".docx") {
    const parsed = await mammoth.extractRawText({ buffer: file.buffer });
    return parsed.value || "";
  }
  return "";
}

app.post("/api/analyze", async (req, res) => {
  const { type, content } = req.body || {};

  if (!["text", "url"].includes(type) || typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ error: "Geçerli bir analiz türü ve içerik gönderin." });
  }

  try {
    const platform = type === "url" ? detectPlatform(content) : "Metin";
    const extracted = type === "url" ? await fetchUrlContent(content.trim()) : undefined;
    const analysis = await createAnalysis({
      type: type === "url" ? "URL Analizi" : "Metin Analizi",
      content: content.trim(),
      platform,
      extracted,
    });
    return res.json({ ...analysis, sourceStatus: extracted?.sourceStatus, sourceWarningNote: extracted?.warning });
  } catch (error) {
    console.error("OpenAI analysis failed:", error);
    return res.status(error.status || 500).json({ error: error.message || "Analiz oluşturulurken bir hata oluştu." });
  }
});

app.post("/api/analyze-audio", upload.single("file"), async (req, res) => {
  if (!ensureFile(req, res)) return;

  const ext = path.extname(req.file.originalname || "").toLocaleLowerCase("tr-TR");
  if (![".mp3", ".wav", ".m4a", ".webm"].includes(ext)) {
    return res.status(400).json({ error: "Desteklenmeyen ses formatı." });
  }

  try {
    if (!openai) throw Object.assign(new Error("OpenAI API anahtarı yapılandırılmamış. .env içinde OPENAI_API_KEY tanımlayın."), { status: 503 });
    const transcript = await transcribeAudio(req.file);
    if (!transcript.trim()) return res.status(422).json({ error: "Ses metne dönüştürülemedi. Lütfen farklı bir dosya deneyin." });
    const analysis = await createAnalysis({ type: "Ses Analizi", content: transcript, platform: "Ses dosyası" });
    return res.json({ ...analysis, transcript, fileName: req.file.originalname, sourceStatus: "İçerik erişildi" });
  } catch (error) {
    console.error("Audio analysis failed:", error);
    return res.status(error.status || 500).json({ error: "Ses metne dönüştürülemedi. Lütfen farklı bir dosya deneyin." });
  }
});

app.post("/api/analyze-file", upload.single("file"), async (req, res) => {
  if (!ensureFile(req, res)) return;

  const ext = path.extname(req.file.originalname || "").toLocaleLowerCase("tr-TR");
  if (![".txt", ".pdf", ".docx"].includes(ext)) {
    return res.status(400).json({ error: "Desteklenmeyen dosya formatı." });
  }

  try {
    const extractedText = await extractFileText(req.file);
    if (!extractedText.trim()) return res.status(422).json({ error: "Dosyadan okunabilir metin çıkarılamadı" });
    const limitedText = extractedText.replace(/\s+/g, " ").slice(0, 12000);
    const analysis = await createAnalysis({ type: "Dosya Analizi", content: limitedText, platform: ext.toUpperCase() });
    return res.json({
      ...analysis,
      fileName: req.file.originalname,
      extractedSummary: limitedText.slice(0, 500),
      sourceStatus: "İçerik erişildi",
    });
  } catch (error) {
    console.error("File analysis failed:", error);
    return res.status(error.status || 500).json({ error: error.message || "Dosyadan okunabilir metin çıkarılamadı" });
  }
});

const server = app.listen(PORT, "127.0.0.1", () => {
  console.log(`DoğrulAI API server listening on http://127.0.0.1:${PORT}`);
  console.log(`POST http://127.0.0.1:${PORT}/api/analyze is ready`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Stop the existing backend or set a different PORT in .env.`);
  } else {
    console.error("Backend server failed to start:", error);
  }
  process.exit(1);
});

process.on("SIGINT", () => {
  server.close(() => process.exit(0));
});

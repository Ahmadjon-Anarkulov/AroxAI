/**
 * AroxAI Backend — Express + Anthropic Claude + SSE Streaming
 * ============================================================
 * Запуск: node server.js
 * Требует: ANTHROPIC_API_KEY в файле .env
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const Anthropic = require("@anthropic-ai/sdk");

const app = express();
const PORT = process.env.PORT || 5500;

// ── Инициализация Anthropic клиента ────────────────────────────────────────
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Раздаём фронтенд из папки ../frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// ── Системный промпт AroxAI ─────────────────────────────────────────────────
const SYSTEM_PROMPT = `Ты — AroxAI, умный и дружелюбный AI-ассистент. 
Отвечай чётко, полезно и по делу. 
Используй Markdown для форматирования: заголовки, списки, блоки кода.
Для кода всегда указывай язык в блоке \`\`\`язык.
Будь лаконичен, но содержателен.`;

// ── Генерация заголовка чата ────────────────────────────────────────────────
app.post("/api/title", async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "message required" });

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 30,
      messages: [
        {
          role: "user",
          content: `Придумай короткое название (3-5 слов) для чата, который начинается с этого сообщения. Только название, без кавычек и точек:\n\n"${message}"`,
        },
      ],
    });
    const title = response.content[0].text.trim();
    res.json({ title });
  } catch (err) {
    console.error("Title error:", err.message);
    res.json({ title: "Новый чат" });
  }
});

// ── SSE Streaming endpoint ──────────────────────────────────────────────────
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array required" });
  }

  // Заголовки для SSE
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  // Хелпер: отправка SSE события
  const send = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    // Стриминг через Anthropic SDK
    const stream = anthropic.messages.stream({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    // Отправляем каждый чанк текста
    stream.on("text", (text) => {
      send("delta", { text });
    });

    // Ждём завершения
    await stream.finalMessage();
    send("done", { finished: true });
    res.end();
  } catch (err) {
    console.error("Chat error:", err.message);
    send("error", { message: err.message || "Ошибка сервера" });
    res.end();
  }
});

// ── Health check ────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    model: "claude-sonnet-4-20250514",
    timestamp: new Date().toISOString(),
  });
});

// ── Запуск сервера ──────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 AroxAI запущен: http://localhost:${PORT}`);
  console.log(`📁 Фронтенд: http://localhost:${PORT}/index.html\n`);
});

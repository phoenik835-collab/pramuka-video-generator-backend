
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "10mb" }));

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin tidak diizinkan"));
  }
}));

app.get("/", (req, res) => {
  res.json({
    status: "online",
    app: "AI PRAMUKA EDUKASI VIDEO GENERATOR",
    brand: "BY PEWARIS LANGIT"
  });
});

app.post("/api/gemini", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY belum dipasang di Render."
      });
    }

    const { model, payload } = req.body;

    const allowedModels = [
      "gemini-2.5-flash",
      "gemini-2.5-flash-preview-tts",
      "gemini-3.1-flash-image"
    ];

    if (!allowedModels.includes(model) || !payload) {
      return res.status(400).json({
        error: "Model atau payload tidak valid."
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

    const data = await response.json();
    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(500).json({
      error: "Terjadi kesalahan pada server."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server berjalan pada port ${PORT}`);
});

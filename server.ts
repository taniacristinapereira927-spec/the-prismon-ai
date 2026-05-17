import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json({ limit: '50mb' }));

// Gemini Initialization
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, systemInstruction } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({ 
        error: "GEMINI_API_KEY não configurada. Por favor, adicione sua chave nas Configurações > Segredos." 
      });
    }

    // Convert messages to Gemini format
    const contents = messages
      .filter((m: any) => m.content || m.image)
      .map((m: any) => {
        const parts: any[] = [];
        if (m.content) parts.push({ text: m.content });
        if (m.image) {
          const match = m.image.match(/^data:(image\/\w+);base64,(.+)$/);
          if (match) {
            parts.push({
              inlineData: {
                mimeType: match[1],
                data: match[2]
              }
            });
          }
        }
        return {
          role: m.role === "model" ? "model" : "user",
          parts
        };
      });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        systemInstruction
      }
    });

    const text = response.text || "Peço desculpas, o show digital teve um pequeno lapso. Podemos tentar novamente?";
    res.json({ text });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    const errorMessage = error.message || "Erro desconhecido";
    
    // Check for resource exhaustion / quota in error message or status
    const isQuotaError = 
      errorMessage.includes("RESOURCE_EXHAUSTED") || 
      errorMessage.includes("429") || 
      errorMessage.includes("QUOTA_EXCEEDED") ||
      errorMessage.includes("limit: 20") ||
      error.status === 429 || 
      error.code === 429 || 
      (error.response && (error.response.status === 429 || error.response.code === 429));

    if (isQuotaError) {
      let retryAfter = 60; // Default to 60s for safety
      
      // Try to extract retry delay from error details if available
      try {
        const details = error.details || (error.response && error.response.data && error.response.data.error && error.response.data.error.details);
        if (Array.isArray(details)) {
          const retryInfo = details.find((d: any) => d['@type'] === 'type.googleapis.com/google.rpc.RetryInfo');
          if (retryInfo && retryInfo.retryDelay) {
            // SDK might return a string like "43s", we need the number
            retryAfter = parseInt(retryInfo.retryDelay.replace(/[^\d]/g, '')) || 60;
          }
        }
      } catch (e) {
        console.warn("Failed to extract retryDelay", e);
      }

      return res.status(429).json({ 
        error: "QUOTA_EXCEEDED",
        retryAfter,
        message: `VIVA! O SHOW É UM SUCESSO ABSOLUTO! Mas o Mestre de Cerimônias precisa de ${retryAfter} segundos para reorganizar o espetáculo!` 
      });
    }
    
    res.status(500).json({ error: `Erro ao conversar com Prismon: ${errorMessage}` });
  }
});

app.post("/api/sing", async (req, res) => {
  const { songTitle } = req.body;
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({ error: "GEMINI_API_KEY não configurada." });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `O usuário quer ouvir a música "${songTitle}" no estilo de um computador antigo (como Daisy Bell da IBM 7094) ou um instrumental eletrônico/8-bit condizente com o Mestre de Cerimônias do Circo Digital. 
      Crie uma consulta de busca (search query) curta e otimizada para o YouTube que encontre a melhor versão instrumental/computadorizada desta música.
      Retorne APENAS o texto da busca, sem aspas ou explicações.`,
      config: {
        temperature: 0.5,
      }
    });

    const searchQuery = response.text || `${songTitle} instrumental computer style`;
    res.json({ searchQuery: searchQuery.trim() });
  } catch (error: any) {
    console.error("Gemini Music Query Error:", error);
    
    // Fallback search query if Gemini fails (e.g. quota exceeded)
    const fallbackQuery = `${songTitle} instrumental 8-bit computer version`;
    res.json({ searchQuery: fallbackQuery });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: process.env.NODE_ENV });
});

app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, aspectRatio, imageSize } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({ error: "GEMINI_API_KEY não configurada." });
    }

    const response = await ai.models.generateImages({
      model: "imagen-3",
      prompt: prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: aspectRatio || "1:1",
      },
    });

    let imageUrl = null;
    if (response.generatedImages?.[0]?.image?.imageBytes) {
      imageUrl = `data:image/png;base64,${response.generatedImages[0].image.imageBytes}`;
    }

    if (imageUrl) {
      res.json({ imageUrl });
    } else {
      res.status(500).json({ error: "Falha ao gerar imagem - nenhum conteúdo retornado." });
    }

  } catch (error: any) {
    console.error("Gemini Image Error:", error);
    if (error.message?.includes("RESOURCE_EXHAUSTED") || error.status === 429) {
      res.status(429).json({ 
        error: "Cota de geração de imagens excedida ou chave de API sem faturamento. Por favor, adicione uma chave de API paga no menu Configurações > Segredos para habilitar a geração de imagens." 
      });
    } else {
      res.status(500).json({ error: "Erro interno ao gerar imagem." });
    }
  }
});

// Vite Middleware for Dev / Static Files for Prod
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    try {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } catch (e) {
      console.error("Failed to start Vite middleware:", e);
    }
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();

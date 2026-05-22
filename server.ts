import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization utility for GoogleGenAI
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not set. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// AI Expense Auto-Categorization Endpoint
app.post("/api/categorize", async (req, res) => {
  try {
    const { text, referenceDate } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text prompt is required" });
    }

    const ai = getAiClient();
    const prompt = `Analiza la siguiente entrada de gasto: "${text}". 
La fecha de referencia es ${referenceDate || new Date().toISOString().split('T')[0]} (hoy).
Extrae los detalles de la transacción en formato JSON estándar.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Eres un asistente financiero profesional bilingüe que analiza entradas en lenguaje natural (principalmente español colombiano o inglés) para convertirlas en datos estructurados de gastos en pesos colombianos (COP). Resuelve siempre fechas relativas como 'ayer', 'antier', 'el lunes pasado' en cadenas de fecha concretas (AAAA-MM-DD) en relación con la fecha de referencia provista. Si no se indica fecha, usa la fecha de referencia. Comprende el lenguaje colombiano y traduce modismos monetarios a valores numéricos en pesos (COP), por ejemplo: '50 mil' o '50k' o '50 lucas' = 50000, '150k' = 150000, '1.2 millones' o '1.2m' = 1200000, etc. Mantén los valores como números enteros si no tienen centavos (en COP no se suelen usar decimales).",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: {
              type: Type.STRING,
              description: "Una descripción comercial limpia y concisa del establecimiento o artículo comprado (ej. 'Juan Valdez', 'Éxito', 'Netflix', 'Gasolinera Terpel')."
            },
            amount: {
              type: Type.NUMBER,
              description: "El precio pagado como número positivo. Si no se provee o no se puede inferir, retorna 0.0. Asegúrate de multiplicar lógicamente si dijeron cosas como '50k' -> 50000 o '20 lucas' -> 20000."
            },
            category: {
              type: Type.STRING,
              description: "Selecciona exactamente una categoría de esta lista oficial: Comer Fuera, Mercado, Compras, Transporte, Servicios Públicos, Entretenimiento, Salud, Seguros, Suscripciones, Viajes, u Otro."
            },
            date: {
              type: Type.STRING,
              description: "La fecha del calendario como AAAA-MM-DD después de resolver palabras de desfase temporal ('hoy', 'ayer', 'antier', etc.)."
            },
            paymentMethod: {
              type: Type.STRING,
              description: "El método de pago probable. Debe ser exactamente uno de estos valores: card, cash, bank, other. El valor por defecto es 'card' a menos que se mencione efectivo ('cash')."
            },
            isSubscription: {
              type: Type.BOOLEAN,
              description: "Establecer en true si corresponde a un servicio de suscripción, pago mensual o factura recurrente."
            }
          },
          required: ["description", "amount", "category", "date", "paymentMethod", "isSubscription"]
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || "{}");
    res.json({ success: true, item: parsedData });
  } catch (error: any) {
    console.error("AI Categorization Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "An unexpected error occurred during AI processing."
    });
  }
});

async function startServer() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  // In production, server.js (compiled) is inside the dist folder.
  // In development, server.ts is in the project root.
  const distPath = __dirname.endsWith("dist") ? __dirname : path.join(__dirname, "dist");
  const hasDistIndex = fs.existsSync(path.join(distPath, "index.html"));

  // Be production mode if explicitly specified OR if we are executing server.js inside dist/ or if index.html exists but no source.
  let isProd = process.env.NODE_ENV === "production" || __dirname.endsWith("dist") || hasDistIndex;

  console.log(`[Server Check] __dirname: ${__dirname}`);
  console.log(`[Server Check] distPath: ${distPath}`);
  console.log(`[Server Check] hasDistIndex: ${hasDistIndex}`);
  console.log(`[Server Check] process.env.NODE_ENV: ${process.env.NODE_ENV}`);
  console.log(`[Server Check] isProd: ${isProd}`);

  if (isProd && hasDistIndex) {
    console.log("Starting in PRODUCTION mode serving from dist...");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    try {
      console.log("Starting in DEVELOPMENT mode with Vite live reload...");
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } catch (error) {
      console.warn("Vite failed to load in development mode. Falling back to production static serving.", error);
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        if (hasDistIndex) {
          res.sendFile(path.join(distPath, "index.html"));
        } else {
          res.status(404).send("Error: Both Vite dev server loading and built index.html static assets are missing from the bundle.");
        }
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on http://0.0.0.0:${PORT}`);
  });
}

startServer();

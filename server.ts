import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Allow larger payload sizes for large CSV inputs
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ extended: true, limit: "15mb" }));

  // API endpoint for analytics
  app.post("/api/analyze", async (req, res) => {
    try {
      const { csvData, question, systemInstruction } = req.body;
      if (!csvData) {
         res.status(400).json({ error: "尚未貼上或載入 CSV 數據內容！" });
         return;
      }

      // Check if API Key is available
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
         res.status(500).json({ 
           error: "未偵測到 GEMINI_API_KEY 環境變數。請在 AI Studio 右上角的 'Settings > Secrets' 設定您的 Gemini API 金鑰，這既安全又能隱藏金鑰。" 
         });
         return;
      }

      // Initialize GoogleGenAI SDK
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Construct prompt and call model
      const model = "gemini-3.5-flash"; // default robust model for basic text & summary tasks
      const prompt = `
這是使用者提供需要分析的 CSV 數據內容：
\`\`\`csv
${csvData}
\`\`\`

${question && question.trim() ? `使用者特別關注的問題與想獲得的解答：\n${question}` : "請全面分析這份數據。"}

請嚴格根據隨附的系統自訂角色指示（System Instruction）進行深入拆解，產出詳實、專業且高水準的繁體中文分析洞察。`;

      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
          systemInstruction: systemInstruction || "你是一位頂尖的資深數據科學家與商業分析導師。請依據提供的 CSV 數據，進行嚴格、精確、條理清晰的分析。請全部使用繁體中文 (Traditional Chinese) 回答，並使用精美的 Markdown 格式，包含：\n1. 數據概述 (Data Overview)\n2. 核心統計與指標 (Core Metrics)\n3. 關鍵發現與趨勢分析 (Key Insights & Trends)\n4. 潛在異常或極端值 (Anomalies & Outliers)\n5. 具體可執行的商業決策建議 (Actionable Recommendations)。",
          temperature: 0.2, // low temperature ensures accurate, numbers-grounded calculations
        }
      });

      const resultText = response.text || "AI 數據分析未產生任何內容。";
      res.json({ result: resultText });

    } catch (err: any) {
      console.error("Express API error during analysis:", err);
      res.status(500).json({ error: err.message || "後端 API 執行時發生錯誤，請稍後再試。" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Error starting express server:", err);
});

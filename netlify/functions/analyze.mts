import type { Context } from "@netlify/functions";
import { GoogleGenAI } from "@google/genai";

interface AnalyzeRequestBody {
  csvText: string;
  systemInstruction: string;
  customQuestion?: string;
  apiKey?: string;
}

export default async (req: Request, _context: Context) => {
  // Only allow POST
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body: AnalyzeRequestBody = await req.json();
    const { csvText, systemInstruction, customQuestion, apiKey: clientApiKey } = body;

    // Resolve API key: client-provided key takes priority, then server env var
    const resolvedApiKey = clientApiKey?.trim() || process.env.GEMINI_API_KEY || "";

    if (!resolvedApiKey) {
      return new Response(
        JSON.stringify({
          error: "未設定 Gemini API 金鑰。請在 Netlify 環境變數設定 GEMINI_API_KEY，或在網頁介面輸入您的金鑰。",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!csvText?.trim()) {
      return new Response(
        JSON.stringify({ error: "請提供 CSV 數據內容。" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Initialize Gemini AI
    const ai = new GoogleGenAI({ apiKey: resolvedApiKey });

    const prompt = `
這是使用者提供需要分析的 CSV 數據內容：
\`\`\`csv
${csvText}
\`\`\`

${customQuestion?.trim() ? `使用者特別關注的問題與想獲得的解答：\n${customQuestion}` : "請全面分析這份數據。"}

請嚴格根據隨附的系統自訂角色指示（System Instruction）進行深入拆解，產出詳實、專業且高水準的繁體中文分析洞察。`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction || "",
        temperature: 0.2,
      },
    });

    const resultText = response.text || "AI 數據分析未產生任何內容。";

    return new Response(JSON.stringify({ text: resultText }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("Netlify Function Error:", err);

    const statusCode = err?.status || err?.httpErrorCode || 500;
    const message =
      err?.message || "呼叫 Gemini API 時發生伺服器端錯誤，請檢查金鑰是否正確。";

    return new Response(JSON.stringify({ error: message }), {
      status: statusCode,
      headers: { "Content-Type": "application/json" },
    });
  }
};

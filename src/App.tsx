import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import {
  Sparkles,
  FileSpreadsheet,
  Upload,
  X,
  RotateCcw,
  SlidersHorizontal,
  HelpCircle,
  Copy,
  Check,
  FileDown,
  Trash2,
  Brain,
  MessageSquare,
  AlertCircle,
  Clock,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Key,
  Eye,
  EyeOff
} from "lucide-react";
import { parseCSV } from "./utils/csvParser";
import CsvTablePreview from "./components/CsvTablePreview";
import DataVisualizer from "./components/DataVisualizer";
import { AnalysisRecord } from "./types";
import { GoogleGenAI } from "@google/genai";

const DEFAULT_SYSTEM_INSTRUCTION = `你是一位專業的資料分析師。
你的任務是接收一段 CSV 或表格結構的原始數據，理解其欄位意義，並提出精確的摘要報告與洞察。

請務必嚴格遵循以下 Markdown 輸出格式：

### 1. 📊 資料概況與欄位理解
簡要說明這份資料的主題是什麼，並列出關鍵欄位的意義。

### 2. ⚠️ 異常與缺值檢查
檢查資料中是否有空白（例如缺少數量或金額）、極端值（例如不合理的高價），並將發現的異常項目條列出來。若無異常，說明「未發現明顯異常」。

### 3. 📈 統計與趨勢洞察
請回答以下問題的總結：
- **總計概況**：銷售數量或總金額的大概加總。
- **分類表現**：哪個業務員或哪項產品表現最好？
- **業務建議**：從數據中給出 1-2 個可以執行的商業建議。

請以 Markdown 格式輸出，所有繁體中文部分必須使用**繁體中文**回覆，不要包含任何額外的問候語或結語。`;

export default function App() {
  // State for API Key
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem("gemini_api_key") || (import.meta.env.VITE_GEMINI_API_KEY as string) || "";
  });
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [isKeySaved, setIsKeySaved] = useState<boolean>(() => {
    return !!localStorage.getItem("gemini_api_key");
  });

  // State variables for inputs
  const [csvText, setCsvText] = useState<string>("");
  const [userCsvName, setUserCsvName] = useState<string>("");
  
  // State variables for system instructions & analytics focus
  const [systemInstruction, setSystemInstruction] = useState<string>(DEFAULT_SYSTEM_INSTRUCTION);
  const [customQuestion, setCustomQuestion] = useState<string>("");

  // Result and Loading state
  const [insights, setInsights] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [loadingStepText, setLoadingStepText] = useState<string>("準備啟動數據串流分析...");
  
  // UX Features
  const [copied, setCopied] = useState<boolean>(false);
  const [textSize, setTextSize] = useState<"sm" | "base" | "lg">("base");
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"table" | "chart">("table");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const insightsRef = useRef<HTMLDivElement>(null);

  // Parse CSV in real-time
  const parsedData = parseCSV(csvText);

  // Load History from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("ai_analytics_history_v2");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading localStorage history:", e);
      }
    }
  }, []);

  // Save API Key to localStorage
  const handleSaveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem("gemini_api_key", apiKey.trim());
      setIsKeySaved(true);
    } else {
      localStorage.removeItem("gemini_api_key");
      setIsKeySaved(false);
    }
  };

  // File Upload Handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const processFile = (file: File) => {
    if (!file.name.endsWith(".csv")) {
      setErrorMessage("不支援的檔案格式。請點按或拖曳標準副檔名為 .csv 的檔案。");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCsvText(text);
      setUserCsvName(file.name);
      setErrorMessage("");
    };
    reader.readAsText(file);
  };

  // Drag and Drop support
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  // Clear data in workspace
  const handleClear = () => {
    setCsvText("");
    setUserCsvName("");
    setCustomQuestion("");
    setErrorMessage("");
    setInsights("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Re-load items from history back into current workspace
  const handleLoadHistory = (item: AnalysisRecord) => {
    setCsvText(item.csvContent);
    setUserCsvName(item.csvName);
    setCustomQuestion(item.question);
    setInsights(item.insights);
    
    // Smooth scroll to insights/preview
    setTimeout(() => {
      insightsRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 150);
  };

  // Delete individual history
  const handleDeleteHistory = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const filtered = history.filter(h => h.id !== id);
    setHistory(filtered);
    localStorage.setItem("ai_analytics_history_v2", JSON.stringify(filtered));
  };

  // Clear all history
  const handleClearAllHistory = () => {
    if (window.confirm("確定要清除所有分析歷史紀錄嗎？這項動作無法復原。")) {
      setHistory([]);
      localStorage.removeItem("ai_analytics_history_v2");
    }
  };

  // Animated loading messages
  const loadingPhrases = [
    "正在解析並剖析 CSV 數據列與特徵...",
    "正在盤點數值與類別特徵數...",
    "正在初始化 Google Gemini API 用戶端...",
    "正在載入系統策略指令角色定位...",
    "Gemini 正在遍歷大數據特徵進行矩陣演繹...",
    "正在進行回測發現、趨勢歸納性推導...",
    "正在生成您訂閱的深度洞察、異常痛點分析...",
    "正在將數據轉換為精美、可讀的建議報告與 Markdown 排版格式...",
    "報告細緻整建中，馬上就完成了..."
  ];

  useEffect(() => {
    let intervalId: any;
    if (loading) {
      let index = 0;
      setLoadingStepText(loadingPhrases[0]);
      intervalId = setInterval(() => {
        index = (index + 1) % loadingPhrases.length;
        setLoadingStepText(loadingPhrases[index]);
      }, 3000);
    }
    return () => clearInterval(intervalId);
  }, [loading]);

  // Client-side API Call via GoogleGenAI SDK
  const handleTriggerAnalysis = async () => {
    if (!apiKey.trim()) {
      setErrorMessage("請先設定您的 Gemini API 金鑰 (GEMINI_API_KEY)！您可以直接在上方設定欄輸入，或在專案根目錄配置 .env.local 檔案。");
      return;
    }
    if (!csvText.trim()) {
      setErrorMessage("請提供 CSV 數據內容！您可以直接貼在文字方塊，或是拖曳上傳本地 CSV 檔案。");
      return;
    }
    
    setLoading(true);
    setErrorMessage("");
    setInsights("");

    try {
      // Initialize GoogleGenAI SDK on client side
      const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
      
      const prompt = `
這是使用者提供需要分析的 CSV 數據內容：
\`\`\`csv
${csvText}
\`\`\`

${customQuestion && customQuestion.trim() ? `使用者特別關注的問題與想獲得的解答：\n${customQuestion}` : "請全面分析這份數據。"}

請嚴格根據隨附的系統自訂角色指示（System Instruction）進行深入拆解，產出詳實、專業且高水準的繁體中文分析洞察。`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemInstruction || DEFAULT_SYSTEM_INSTRUCTION,
          temperature: 0.2,
        }
      });

      const resultText = response.text || "AI 數據分析未產生任何內容。";
      setInsights(resultText);

      // Save record in history locally
      const newRecord: AnalysisRecord = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(7),
        timestamp: new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" }),
        csvName: userCsvName || "自訂極簡數據段",
        csvContent: csvText,
        question: customQuestion,
        insights: resultText
      };

      const updatedHistory = [newRecord, ...history].slice(0, 10);
      setHistory(updatedHistory);
      localStorage.setItem("ai_analytics_history_v2", JSON.stringify(updatedHistory));

      // Scroll to insights smoothly
      setTimeout(() => {
        insightsRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 200);

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "呼叫 Gemini API 時發生錯誤，請檢查您的金鑰是否正確，或網路連線是否正常。");
    } finally {
      setLoading(false);
    }
  };

  // One click copy logic
  const handleCopy = () => {
    if (!insights) return;
    navigator.clipboard.writeText(insights).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Direct download to markdown .md file
  const handleDownload = () => {
    if (!insights) return;
    const blob = new Blob([insights], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const dateStr = new Date().toISOString().split("T")[0];
    const cleanedName = (userCsvName || "未知數據集").replace(/\.csv$/i, "");
    link.download = `AI-數據分析報告-${cleanedName}-${dateStr}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const textSizes = {
    sm: "text-gray-405 text-xs sm:text-sm prose-sm leading-relaxed",
    base: "text-gray-300 text-sm sm:text-base prose-base leading-relaxed",
    lg: "text-gray-200 text-base sm:text-lg prose-lg leading-loose"
  };

  // Custom renders for Markdown components
  const markdownThemeComponents = {
    h1: ({ children }: any) => (
      <h1 className="text-lg md:text-xl font-bold text-white border-b border-white/10 pb-2.5 mt-6 mb-3 flex items-center gap-1.5">
        <span className="w-1.5 h-4 bg-blue-500 rounded-sm inline-block shadow-[0_0_8px_rgba(59,130,246,0.5)]"></span>
        {children}
      </h1>
    ),
    h2: ({ children }: any) => (
      <h2 className="text-base md:text-lg font-bold text-white mt-5 mb-2.5 flex items-center gap-1.5">
        <span className="w-1 h-3.5 bg-indigo-500 rounded-sm inline-block shadow-[0_0_8px_rgba(99,102,241,0.5)]"></span>
        {children}
      </h2>
    ),
    h3: ({ children }: any) => (
      <h3 className="text-sm md:text-base font-bold text-gray-250 mt-4 mb-2">
        {children}
      </h3>
    ),
    p: ({ children }: any) => (
      <p className="mb-3 text-gray-300 leading-relaxed">{children}</p>
    ),
    ul: ({ children }: any) => (
      <ul className="list-disc pl-5 mb-4 space-y-1.5 text-gray-300">{children}</ul>
    ),
    ol: ({ children }: any) => (
      <ol className="list-decimal pl-5 mb-4 space-y-1.5 text-gray-300">{children}</ol>
    ),
    li: ({ children }: any) => (
      <li className="pl-1 text-gray-300 hover:text-white transition-colors">{children}</li>
    ),
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-blue-500 bg-blue-950/20 px-4 py-3 my-4 rounded-r-xl text-gray-350 italic font-medium">
        {children}
      </blockquote>
    ),
    strong: ({ children }: any) => (
      <strong className="font-bold text-blue-300 bg-blue-900/30 rounded-sm px-1.5 py-0.5 border border-blue-500/20">{children}</strong>
    ),
    table: ({ children }: any) => (
      <div className="overflow-x-auto my-4 border border-white/10 rounded-xl shadow-inner bg-black/20">
        <table className="w-full text-left border-collapse">{children}</table>
      </div>
    ),
    thead: ({ children }: any) => (
      <thead className="bg-[#07070f] border-b border-white/10 text-xs font-semibold text-gray-350 uppercase">{children}</thead>
    ),
    tbody: ({ children }: any) => (
      <tbody className="divide-y divide-white/5 text-gray-300">{children}</tbody>
    ),
    tr: ({ children }: any) => (
      <tr className="hover:bg-white/[0.02] transition-colors">{children}</tr>
    ),
    th: ({ children }: any) => (
      <th className="px-4 py-2.5 text-xs font-semibold text-gray-200">{children}</th>
    ),
    td: ({ children }: any) => (
      <td className="px-4 py-2 text-xs md:text-sm text-gray-300">{children}</td>
    ),
    code: ({ children, inline }: any) =>
      inline ? (
        <code className="bg-blue-900/30 text-blue-400 text-xs px-1.5 py-0.5 rounded font-mono font-bold border border-blue-500/20">
          {children}
        </code>
      ) : (
        <pre className="bg-[#050508] text-emerald-400 p-4 rounded-xl font-mono text-xs overflow-x-auto my-4 shadow-inner border border-white/10">
          <code>{children}</code>
        </pre>
      )
  };

  return (
    <div className="min-h-screen bg-[#050508] text-gray-200 font-sans antialiased flex flex-col">
      {/* Navigation Header */}
      <header className="bg-black/40 border-b border-white/10 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.5)]">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white tracking-tight text-sm sm:text-base md:text-lg flex items-center gap-2">
                AI 數據分析與洞察工具
              </h1>
              <span className="text-[10px] sm:text-xs text-gray-400 font-medium hidden sm:inline">
                由 Google Gemini 自然語言模型驅動 • 零伺服器架構的純前端分析工具
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2.5">
            {apiKey ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-emerald-950/40 text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_#10b981] animate-pulse"></span>
                API 金鑰已設定
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-amber-950/40 text-amber-500 border border-amber-500/30">
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping"></span>
                請設定 API 金鑰
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Frame Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Panel Action Columns (5 cols) */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          
          {/* API Key Configuration Card */}
          <div className="bg-[#0b0b14] border border-white/10 rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
            <h2 className="font-bold text-white text-base flex items-center gap-2 border-b border-white/10 pb-3">
              <Key className="w-4 h-4 text-blue-400" />
              Gemini API 設定
            </h2>
            
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-gray-400 flex items-center justify-between">
                <span>請輸入 Gemini API Key</span>
                <span className="text-[10px] text-gray-505 font-mono">GEMINI_API_KEY</span>
              </label>
              
              <div className="relative flex items-center">
                <input
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setIsKeySaved(false);
                  }}
                  className="w-full bg-[#0a0a14] border border-white/10 rounded-xl pl-3 pr-10 py-2.5 text-xs text-gray-300 focus:outline-none focus:border-blue-500/50 font-mono"
                  placeholder="AI_Studio_API_Key_..."
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 text-gray-400 hover:text-white transition-colors"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] text-gray-500">
                  {isKeySaved ? "✓ 金鑰已儲存至瀏覽器本機快取" : "金鑰尚未儲存"}
                </span>
                <button
                  onClick={handleSaveApiKey}
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 bg-blue-950/40 hover:bg-blue-900/30 border border-blue-500/20 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                >
                  儲存金鑰
                </button>
              </div>
            </div>
          </div>

          {/* STEP 1 Card: Data Import */}
          <div className="bg-[#0b0b14] border border-white/10 rounded-2xl shadow-2xl p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-bold text-white text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs inline-flex items-center justify-center font-bold font-mono">1</span>
                貼上或載入 CSV 數據
              </h2>
              {csvText && (
                <button
                  onClick={handleClear}
                  className="text-xs text-rose-450 text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 transition-all px-2.5 py-1 hover:bg-rose-950/30 border border-rose-500/20 rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  清空數據
                </button>
              )}
            </div>

            {/* Drag & Drop Upload Container */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200 bg-black/15 ${
                isDragging
                  ? "border-blue-500 bg-blue-950/20 scale-[1.01]"
                  : "border-white/10 hover:border-white/20"
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".csv"
                className="hidden"
              />
              <div className="flex flex-col items-center justify-center p-2">
                <Upload className="w-7 h-7 text-gray-400 mb-2" />
                <span className="text-xs font-semibold text-gray-300">
                  {userCsvName ? (
                    <span className="text-blue-400 font-bold block">{userCsvName}</span>
                  ) : (
                    "選取或拖曳本地 .csv 檔案至此"
                  )}
                </span>
                <span className="text-[10px] text-gray-505 mt-1">
                  支援標準 CSV 檔案，第一列需為欄位名稱
                </span>
              </div>
            </div>

            {/* Main Textarea Input Block */}
            <div className="flex flex-col">
              <label className="text-xs font-semibold text-blue-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>編輯或貼上 CSV 純文字</span>
                {parsedData.rows.length > 0 && (
                  <span className="text-[10px] text-green-455 text-green-400 font-mono bg-green-950/30 border border-green-500/30 px-2 py-0.5 rounded">
                    ROWS: {parsedData.rows.length} × {parsedData.headers.length}
                  </span>
                )}
              </label>
              <textarea
                value={csvText}
                onChange={(e) => {
                  setCsvText(e.target.value);
                  setUserCsvName(userCsvName ? userCsvName : "手動編輯.csv");
                }}
                className="relative w-full h-44 bg-[#0a0a14] border border-white/10 rounded-xl px-3 py-2.5 font-mono text-xs text-gray-300 focus:outline-none focus:border-blue-500/50 resize-y leading-relaxed"
                placeholder="請貼上以逗號分隔的 (CSV) 純文字資料。第一列必須是欄位名稱（Headers）。"
              />
            </div>
          </div>

          {/* STEP 2 Card: Custom Instructions Preset & AI Tuning */}
          <div className="bg-[#0b0b14] border border-white/10 rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
            <h2 className="font-bold text-white text-base flex items-center gap-2 border-b border-white/10 pb-3">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs inline-flex items-center justify-center font-bold font-mono">2</span>
              設定 AI 策略與分析指令
            </h2>

            {/* System Instruction Viewer */}
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-gray-400 mb-1.5 flex items-center justify-between">
                <span>編輯 AI 背景執行指令 (System Instructions)</span>
                <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
              </span>
              <textarea
                value={systemInstruction}
                onChange={(e) => setSystemInstruction(e.target.value)}
                className="w-full h-32 bg-[#0a0a14] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-gray-300 focus:outline-none focus:border-blue-500/50 leading-relaxed font-sans"
                placeholder="輸入您想灌輸給 AI 解讀數據時的定位背景，這將大幅度左右 AI 的切入視角與輸出項目..."
              />
            </div>

            {/* Custom Question focused section */}
            <div className="flex flex-col mt-1">
              <label className="text-xs font-semibold text-gray-400 mb-1.5 flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-gray-500" />
                特別關注的問題或深入方向 (選填)
              </label>
              <input
                type="text"
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                className="w-full bg-[#0a0a14] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-gray-300 focus:outline-none focus:border-blue-500/50"
                placeholder="例：哪種類別利潤表現最好？或「預測六月初的潛在趨勢」"
              />
            </div>
          </div>

          {/* Trigger Button Row */}
          <div>
            <button
              onClick={handleTriggerAnalysis}
              disabled={loading}
              className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-zinc-800 disabled:to-zinc-900 disabled:text-zinc-500 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-900/30 flex items-center justify-center space-x-3 transition-all active:scale-[0.985] cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>分析演算中... 請稍候</span>
                </div>
              ) : (
                <>
                  <Brain className="w-5 h-5 animate-pulse" />
                  <span>開始 AI 智慧分析</span>
                </>
              )}
            </button>
            {errorMessage && (
              <div className="mt-3 p-3.5 bg-rose-950/30 border border-rose-500/25 rounded-xl text-rose-300 text-xs flex items-start gap-2 animate-pulse">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          {/* History records pane */}
          {history.length > 0 && (
            <div className="bg-[#0b0b14] border border-white/10 rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-gray-400" />
                  本機歷史分析紀錄 ({history.length})
                </h3>
                <button
                  onClick={handleClearAllHistory}
                  className="text-[10px] text-gray-500 hover:text-rose-400 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  清除全部
                </button>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {history.map((record) => (
                  <div
                    key={record.id}
                    onClick={() => handleLoadHistory(record)}
                    className="group border border-white/5 bg-black/20 hover:border-blue-500/30 hover:bg-white/[0.02] p-2.5 rounded-xl cursor-pointer transition-all duration-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="truncate min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-[10px] text-gray-500">
                        <span>{record.timestamp}</span>
                      </div>
                      <h4 className="font-semibold text-gray-200 mt-1 truncate">
                        📄 {record.csvName}
                      </h4>
                      {record.question && (
                        <p className="text-[10px] text-gray-400 mt-0.5 truncate italic">
                          問："{record.question}"
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => handleDeleteHistory(e, record.id)}
                        className="p-1 hover:bg-rose-950/40 hover:text-rose-400 rounded-md transition-colors"
                        title="刪除此紀錄"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right Panel Presentation Section (7 cols) */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Real-time Data table and chart visualizer section */}
          {parsedData.headers.length > 0 ? (
            <div className="flex flex-col gap-4">
              {/* Tabs for switching visual layout */}
              <div className="flex bg-black/60 border border-white/10 p-1 rounded-2xl w-fit self-start">
                <button
                  onClick={() => setActiveTab("table")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 ${
                    activeTab === "table"
                      ? "bg-white/10 text-white shadow-md"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  數據資料表 📄
                </button>
                <button
                  onClick={() => setActiveTab("chart")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 ${
                    activeTab === "chart"
                      ? "bg-white/10 text-white shadow-md"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Brain className="w-4 h-4" />
                  趨勢圖表 📊
                </button>
              </div>

              {/* Tab Outputs */}
              <div>
                {activeTab === "table" ? (
                  <CsvTablePreview parsedData={parsedData} />
                ) : (
                  <DataVisualizer parsedData={parsedData} />
                )}
              </div>
            </div>
          ) : (
            /* Blank state while no CSV is parsed */
            <div className="bg-[#0b0b14] border border-white/10 border-dashed rounded-3xl p-12 text-center flex flex-col items-center justify-center h-72 shadow-2xl">
              <FileSpreadsheet className="w-16 h-16 text-gray-600 stroke-1 mb-4 animate-bounce" />
              <h3 className="font-bold text-white text-sm md:text-base">等待貼上或載入數據檔案</h3>
              <p className="text-gray-450 text-xs mt-2 max-w-sm leading-relaxed">
                數據分析與圖表將在您貼入 CSV 或上傳檔案時立即在此渲染成精美的視覺互動視圖。
              </p>
            </div>
          )}

          {/* AI INSIGHTS RESULT AREA */}
          <div
            ref={insightsRef}
            className="bg-[#0b0b14] border border-white/10 rounded-2xl shadow-2xl overflow-hidden scroll-mt-20 flex flex-col flex-1"
          >
            {/* Header elements for outputs */}
            <div className="px-6 py-4 bg-black/40 border-b border-white/10 flex flex-wrap gap-4 items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-600/40 text-blue-400 rounded-lg border border-blue-500/20">
                  <Brain className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-xs sm:text-sm md:text-base">
                    AI 分析洞察報告
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    由 Gemini 語言模型直接於您的瀏覽器推演出具智慧度的數據拆解。
                  </p>
                </div>
              </div>

              {/* PDF Actions & Font Control if result exists */}
              {insights && (
                <div className="flex items-center gap-2">
                  {/* Font Size controls */}
                  <div className="flex items-center border border-white/10 rounded-lg overflow-hidden bg-[#0c0c1b]">
                    <button
                      onClick={() => setTextSize("sm")}
                      className={`p-1.5 text-xs hover:bg-white/5 cursor-pointer ${
                        textSize === "sm" ? "bg-blue-900/45 text-blue-400 font-bold" : "text-gray-400"
                      }`}
                      title="小字型"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setTextSize("base")}
                      className={`px-3 py-1 text-xs hover:bg-white/5 border-x border-white/10 cursor-pointer ${
                        textSize === "base" ? "bg-blue-900/45 text-blue-400 font-bold" : "text-gray-400"
                      }`}
                      title="中字型"
                    >
                      標準
                    </button>
                    <button
                      onClick={() => setTextSize("lg")}
                      className={`p-1.5 text-xs hover:bg-white/5 cursor-pointer ${
                        textSize === "lg" ? "bg-blue-900/45 text-blue-400 font-bold" : "text-gray-400"
                      }`}
                      title="大字型"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Copy Button */}
                  <button
                    onClick={handleCopy}
                    className="py-1.5 px-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 text-xs rounded-lg font-semibold flex items-center gap-1.5 transition-all shadow-md shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-400" />
                        <span className="text-green-400 font-semibold text-[10px] md:text-xs">已複製！</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-[10px] md:text-xs">一鍵複製結果</span>
                      </>
                    )}
                  </button>

                  {/* Downloader */}
                  <button
                    onClick={handleDownload}
                    className="p-1.5 bg-blue-950/40 text-blue-400 border border-blue-500/20 hover:bg-blue-900/35 rounded-lg font-semibold inline-flex items-center justify-center cursor-pointer text-xs"
                    title="下載 Markdown 報告 (.md)"
                  >
                    <FileDown className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Main view Area for Output */}
            <div className="p-6 md:p-8 bg-[#070710]/40 flex-1 min-h-[300px]">
              {loading ? (
                /* Beautiful pulsing loading indicator container */
                <div className="flex flex-col items-center justify-center py-16 px-4">
                  <div className="relative flex items-center justify-center mb-6">
                    <div className="w-16 h-16 border-4 border-blue-900/30 border-t-blue-500 rounded-full animate-spin"></div>
                    <Brain className="w-6 h-6 text-blue-400 absolute animate-pulse" />
                  </div>
                  
                  <motion.h4
                    key={loadingStepText}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-sm font-semibold text-gray-200 text-center tracking-wide"
                  >
                    {loadingStepText}
                  </motion.h4>
                  
                  <span className="text-xs text-gray-500 text-center mt-2 max-w-xs animate-pulse">
                    正在分析完整的數據結構，這可能需要幾十秒鐘，請勿關閉網頁。
                  </span>
                </div>
              ) : insights ? (
                /* Dynamic Markdown output screen */
                <div className={`${textSizes[textSize]} break-words`}>
                  <Markdown components={markdownThemeComponents}>{insights}</Markdown>
                </div>
              ) : (
                /* Blank state when no results generated */
                <div className="flex flex-col items-center justify-center py-20 text-center text-gray-500">
                  <Brain className="w-16 h-16 text-gray-700 stroke-1 mb-4" />
                  <p className="text-gray-300 font-medium text-sm">此處尚未有 AI 剖析報告內容</p>
                  <p className="text-gray-500 text-xs mt-1.5 max-w-xs leading-normal">
                    設定您的 Gemini API 金鑰與 CSV 數據後，點擊上方【開始 AI 智慧分析】按鈕，報告將在此呈現。
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Info Footer */}
      <footer className="h-12 bg-black/60 flex items-center px-8 text-[11px] text-gray-500 border-t border-white/5 justify-between font-mono">
        <div>
          <span>AI 數據分析與洞察工具</span>
        </div>
        <div className="flex space-x-4">
          <span>純前端架構 (Client-Only)</span>
          <span>Google GenAI SDK</span>
        </div>
      </footer>
    </div>
  );
}

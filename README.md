# AI 數據分析與洞察工具

這是一個零伺服器架構的純前端（Client-Side SPA）數據分析與自動圖表視覺化工具，直接在瀏覽器呼叫 Google Gemini API。

## 功能特點

- **純前端運作**：無需運行 Express 後端伺服器，完全由 Vite 驅動。
- **數據即時解析與預覽**：支援將 CSV 純文字進行即時格式化解析，渲染為預覽表格。
- **圖表自動繪製**：選取 X 軸（標籤）與 Y 軸（數值指標）後，即可透過 Recharts 動態渲染長條圖、折線圖或面積圖。
- **自訂 AI 策略**：可自行填寫 System Instruction 與關注的問題，並直接呼叫 Google GenAI 進行深度統計與商業決策推演。
- **歷史分析紀錄**：自動儲存先前的 CSV 分析成果至瀏覽器本機快取。

## 快速開始

### 準備工作

確保您的電腦已安裝 [Node.js](https://nodejs.org/)。

### 1. 安裝套件
```bash
npm install
```

### 2. 設定 API 金鑰 (二選一)

- **方式 A (推薦)**：在專案根目錄下建立 `.env.local` 檔案，寫入：
  ```env
  VITE_GEMINI_API_KEY="您的_Gemini_API_Key"
  ```
- **方式 B**：在啟動專案後的網頁介面上，直接在「Gemini API 設定」欄位中填寫金鑰並點擊「儲存金鑰」。金鑰將會安全的儲存在您個人瀏覽器的 `localStorage` 中。

### 3. 本地運行
```bash
npm run dev
```
啟動後在瀏覽器開啟提示的連結（通常是 `http://localhost:5173`）即可使用。

### 4. 專案打包
```bash
npm run build
```
打包後的靜態檔案將會生成在 `dist` 目錄中，您可以將其部署至 GitHub Pages、Vercel、Netlify 等任何靜態網頁託管平台上。

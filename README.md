# Singularity Phase Transition（奇點相變）

後智能體時代的人類文明瓦解與新秩序全景沙盤。一個以節點圖、時間線、級聯推演與 AI 問答組成的互動式網頁應用，後端以 Node.js 代理 Google Gemini API 串流輸出。

## 狀態

可用。前端沙盤與 AI 串流介面已完成，AI 功能需自備 Gemini API Key。

## 如何執行

```bash
npm install
cp .env.example .env        # 填入 GEMINI_API_KEY
npm start                   # http://localhost:3000
```

無 API Key 時，前端沙盤仍可瀏覽，AI 推演功能會提示未配置。

## 目錄結構

```
index.html                入口頁
server.js                 靜態檔伺服 + Gemini 串流代理 + 推演報告存檔 API
css/                      樣式（Tailwind 來源與編譯後 style.css）
js/app.js                 主介面與各面板
js/simulator.js           推演模擬器
js/workbench.js           AI 工作台（串流、健康檢查）
js/lucide.min.js          圖示庫
data/                     節點、技術引擎、時間線與級聯資料
saved_deductions/         AI 推演報告輸出（不進版控）
```

## 環境變數

見 [.env.example](.env.example)：`GEMINI_API_KEY`、`GEMINI_MODEL`、`PORT`。

## 注意

- `.env` 與 `saved_deductions/` 不進版控。
- `POST /api/reports` 會把推演文本寫入本機 `saved_deductions/`。

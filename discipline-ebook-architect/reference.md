# 參考：資料 Schema、學科鏡頭池、檔案模板

本檔是 [SKILL.md](SKILL.md) 的細節附錄。建構新學科電子書時對照填入即可。所有資料以 JS 檔掛到單一全域命名空間（下例用 `window.BOOK`），前端只讀它渲染，確保離線可瀏覽。

---

## 一、資料 Schema（五類物件）

### 1. DIMENSIONS（L2 宏觀維度 / 章）
```js
window.BOOK.DIMENSIONS = [
  { id: 'd1', index: 1, title: '章節全名', shortTitle: '導航短名',
    color: '#38BDF8', icon: 'cpu', count: 7 },   // count = 該章 L3 節點數
  // ... 8–12 條
];
```
`icon` 取本地圖示庫（如 Lucide）已有名；`color` 用於全站該維度的語意配色。

### 2. DRIVERS（L1 底層驅動器，取代原 TECH_ENGINES）
```js
window.BOOK.DRIVERS = [
  { id: 1, code: 'DRV-01', name: '驅動器中文名', enName: 'English Name',
    color: '#38BDF8', icon: 'network',
    tagline: '一句話點出它為何是一切現象的根源',
    impactedDimensions: ['d3','d4','d5'],        // 衝擊最深的章 id
    systemDynamics: '【客觀機制鏡頭】反馈回路/推導链/瓶頸/臨界阈值——結構上如何自我放大或受約束',
    humanitiesTension: '【詮釋/代價鏡頭】權力、意義、認識論、制度或信任層面的張力與誰承擔代價',
  },
  // ... 4–8 條
];
```
> 欄位名沿用 `systemDynamics` / `humanitiesTension` 以復用渲染碼；對理工可把前者理解為「形式化機制」、後者為「哲學/應用代價」。

### 3. NODES（L3 微觀概念節點，六欄骨架）
```js
window.BOOK.NODES = [
  { id: 'n1-1', dimensionId: 'd1', title: '概念/斷裂點標題',
    confusion: 'critical',          // 'critical' | 'high' | 'paradigm'（原 riskLevel）
    phase: 'p1',                    // 所屬進階軸階段
    driverTags: [1, 3],             // 關聯的 L1 驅動器 id
    oldParadigm:         '直覺起點/舊範式：朴素認知或被預設的前提',
    disruptionMechanism: '第一性機制/顛覆引擎：深層因果、推導、反馈（客觀機制鏡頭）',
    transitionRisk:      '張力斷裂/易錯點：邊界條件、反例、瓶頸、常見誤解',
    newOrder:            '新穩態/形式化結論：定理、均衡、協議保證、可靠心智模型',
    powerGame:           '視角博弈/爭議取捨：學派之爭、工程權衡、誰受益誰付代價（詮釋鏡頭）',
  },
  // ... 合計 40–70 條，嚴禁缺欄/佔位符
];
```
資料量大時按維度分檔（`nodes-part1.js` / `nodes-part2.js` …），各自 `window.BOOK.NODES_PARTx`，由 app 合併。

### 4. PHASES（進階軸）＋ CASCADES（骨牌鏈）
```js
window.BOOK.PHASES = [
  { id: 'p1', label: '階段名（如：直覺奠基期 / 2026–2029）',
    metrics: '該期關鍵指標', alarms: '系統性風險/易錯警報', patches: '制度补丁/修正手段', summary: '範式轉移摘要' },
  // ... 3–5 條
];
window.BOOK.CASCADES = [
  { id: 'c1', title: '鏈名（如：從牛頓力學到混沌不可預測）',
    nodes: [ { label: '觸發', nodeId: 'n1-1' }, { label: '傳導/反馈', nodeId: 'n2-3' },
             { label: '臨界相變', nodeId: 'n4-2' }, { label: '新穩態', nodeId: 'n5-1' } ] },
  // ... 4–6 條；nodeId 必須指向真實存在的 NODES.id（SVG 點擊跳轉依賴它）
];
```

### 5. SIMULATOR（假設探針模擬器）
```js
window.BOOK.SIM = {
  sliders: [ { id: 's1', name: '關鍵假設/參數名（0–100）', hint: '含義' } /* 3–5 個 */ ],
  attractors: [ { id: 'a1', name: '終局/主導結論A', form: '社會形態或定理樣態', legitimacy: '成立條件', agency: '個體處境' } /* 3–5 個 */ ],
  presets: [ { name: '基準慣性', values: { s1: 50, s2: 40 } } /* 4 個情景 */ ],
  weights: '非線性權重函數：滑桿 → 各 attractor 機率的映射（在 simulator.js 內實作）',
};
```

---

## 二、學科鏡頭池（選一對，貫穿全書）

每個主題從下表選 **A 鏡頭（客觀機制）** + **B 鏡頭（詮釋/代價）**，寫進每個節點與每次 AI prompt。可混用。

| 學科 | A 客觀機制鏡頭 | B 詮釋/代價鏡頭 | 六欄語氣重點 | 模擬器滑桿範例 |
|------|----------------|------------------|--------------|----------------|
| 數學 | 第一性推導、不變量、結構映射 | 認識論與基礎主義之爭（柏拉圖 vs 形式主義 vs 直覺主義） | oldParadigm=朴素直覺，newOrder=精確定理 | 嚴格化程度 / 公理化強度 / 構造性 vs 非構造 |
| 物理 | 守恒律、對稱性、量綱與回饋 | 科學哲學（可證偽、模型實在論）、技術倫理 | transitionRisk=直覺失效的極端條件 | 決定論程度 / 觀測干涉 / 能量尺度 |
| 人文社科 | 制度動力學、話語與權力結構 | 主體性、身分認同、合法性（原書内核） | powerGame 為全書重心 | 平等 vs 自由 / 中心化程度 / 同意密度 |
| 經濟 | 激勵-均衡、邊際分析、反饋 | 分配正義、制度比較、誰受益誰承擔 | disruptionMechanism=激励扭曲 | 干預力度 / 市場開放度 / 資訊透明 / 不平等 |
| 區塊鏈 | 密碼學保證、共識最終性、博弈 | 去信任 vs 治理、監管主權、信任再分配 | transitionRisk=攻擊向量與信任假設破裂 | 誠實比例 / 去中心化度 / 結算最終性 / 審查抗性 |

選定後在卷首總綱寫明「本書以 ⟨A⟩ 與 ⟨B⟩ 雙鏡頭貫穿」，讓讀者預知分析框架。

---

## 三、檔案結構模板（復用《奇點相變》同構）

```
<book-name>/
├── index.html              # 五卷容器 + AI 抽屜 + 節點彈窗（單頁應用骨架）
├── server.js               # Node 原生 http：靜態托管 + /api/ai/stream(SSE) + /api/reports + /api/health
├── .env / .env.example     # PORT、LLM Key、模型名
├── css/
│   ├── input.css           # Tailwind 源樣式（自定義類寫這裡）
│   └── style.css           # 編譯產物，index.html 實際引用
├── data/                   # 全書靜態資料，掛到 window.BOOK
│   ├── drivers.js          # DIMENSIONS + DRIVERS
│   ├── nodes-part1.js      # 前半維度節點
│   ├── nodes-part2.js      # 後半維度節點
│   └── timeline-and-cascades.js   # PHASES + CASCADES + SIM
├── js/
│   ├── app.js              # 全域狀態、渲染驅動器/架構/時間軸、檢索篩選、節點彈窗
│   ├── simulator.js        # 卷四模擬器（SVG 雷達圖 + 機率條 + 預設情景）
│   ├── workbench.js        # 卷五工作台 + AI 抽屜（生成/動畫/保存/全屏）
│   └── lucide.min.js       # 圖示庫（本地內置，離線可用）
├── saved_deductions/       # AI 生成並保存的書稿（Markdown）
├── README.md               # 目的/如何執行/結構/下一步
└── agent.md                # 本書構建規格（給人/AI 建設者看的原始 spec）
```

指令腳本（package.json scripts）：`start` 啟動、`build:css` 編譯 Tailwind、`watch:css` 監聽。PowerShell 若遇執行策略錯誤改用 `npm.cmd`。

### 色彩語意建議（沿用原書，可按學科微調）
深空底色做戰略觀測站氛圍；三色標記三檔難度/風險——`critical`=猩紅（基礎斷裂/臨界危機）、`high`=琥珀（高摩擦/易錯）、`paradigm`=翡翠（典範重構/新穩態）。每個 DIMENSION 再給一條專屬主色。

---

## 四、AI 抽屜的結構化 Prompt 模板

生成 L4 書稿時，prompt 必須自帶當前層級上下文與選定鏡頭，範本：

```
你兼具【A 鏡頭專家】與【B 鏡頭專家】雙重身份，為一部學科互動電子書寫一節。
全書主題：{BOOK 主題}；當前層級：{維度標題} › {節點標題}。
該節點六欄骨架：{oldParadigm / disruptionMechanism / transitionRisk / newOrder / powerGame}。
請寫 600–900 字、有畫面感的章節書稿：
1) 從讀者的朴素直覺切入，製造認知張力；
2) 講清第一性機制並點明反馈/瓶頸（A 鏡頭）；
3) 揭示邊界、反例與最易誤解處；
4) 給出可靠的形式化結論或穩態心智模型；
5) 收束於學派爭議/應用取捨/誰付代價（B 鏡頭）。
嚴禁空話、佔位符與重復骨架原文。
```

四種可切換研討視角（對應卷五）：**第一性原理拆解** / **極端壓力測試與反例推演** / **跨概念依賴與權博弈** / **臨界期學習者與應用者的生存對沖**。

---

## 五、完整性驗證清單（步驟 7 逐條核）
- [ ] 所有檔案存在；每個 `data/*.js` 語法正確、可被瀏覽器加載。
- [ ] L3 節點總數 == 各 DIMENSIONS.count 之和，且無缺漏六欄、無 `...`/佔位符。
- [ ] 每個 NODES.driverTags 的 id 都存在於 DRIVERS；dimensionId 都存在於 DIMENSIONS。
- [ ] 每個 CASCADES.nodes.nodeId 都指向真實存在的 NODES.id。
- [ ] 每個節點同時含 A 鏡頭欄（disruptionMechanism/newOrder）與 B 鏡頭欄（powerGame）。
- [ ] SIM 滑桿與 attractors 數量、presets 值鍵一致；simulator.js 權重函數可運行。
- [ ] 加載順序 == 依賴順序（見 index.html 末尾 script）：先資料 → 再 simulator/workbench → 最後 app.init()。
- [ ] 僅純瀏覽不需連網；只有點「生成書稿/動畫」才需 LLM Key。

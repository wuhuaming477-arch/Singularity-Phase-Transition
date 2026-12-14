# 奇点相变 · 后智能体时代文明推演沙盘

> 一句话理解：这是一部**会动的电子书**。它把「如果通用人工智能在 2026–2045 年全面落地，人类文明会怎样一步步瓦解、重组」这个宏大问题，拆成可以逐层点击、可以筛选、可以让 AI 帮你推演书稿和画出动画的互动网页。

你不需要懂技术，只要会点网页、会按几个按钮，就能从头读到尾；如果你是开发者，文末也给了完整的结构与运维说明。

---

## 目录

- [它到底是什么](#它到底是什么)
- [30 秒快速上手](#30-秒快速上手)
- [全书导览：五大卷怎么用](#全书导览五大卷怎么用)
- [AI 助手能帮你做什么](#ai-助手能帮你做什么)
- [项目结构地图](#项目结构地图)
- [配置说明（.env）](#配置说明env)
- [常用命令](#常用命令)
- [开机自启动与单实例](#开机自启动与单实例)
- [常见问题排查](#常见问题排查)
- [技术栈](#技术栈)
- [延伸阅读](#延伸阅读)

---

## 它到底是什么

这本书采用**四级树状抽象结构**，从最底层的硬核技术一路下探到每个人的心理与存在意义：

```
L1 六大技术奇点引擎        ——  一切的物理驱动力（算力、机器人、能源、生物、脑机、机器经济）
   ↓
L2 十大宏观文明维度 (章)    ——  基建 / 生物 / 政治 / 经济 / 金融 / 教育 / 文化 / 社会 / 心理 / 哲学
   ↓
L3 六十二个微观结构节       ——  每个维度里最具体的断裂点（例如“认知溢价归零与白领结构性失业”）
   ↓
L4 AI 生成的具体推演书稿     ——  在任意一层点一下，让 Gemini 写成有画面感的章节，可下载 / 保存
```

**贯穿全书的双重视角**（这是本书的方法论内核）：

1. **系统动力学视角**：正/负反馈回路、相变阈值、瓶颈、骨牌传导、终局吸引子的稳定度。
2. **人文社科视角**：权力与合法性重构、制度挪用与抵抗、主体性与身份认同、阶级/文化/意义的张力。

> 全书共 **10 章 / 62 节 / 4 阶段编年 / 5 条跨系统骨牌链 / 4 种文明终局**，数据全部预置在本地 `data/` 目录，无需联网即可浏览；只有「让 AI 生成推演文本 / 动画」时才需要联网调用 Gemini。

---

## 30 秒快速上手

前提：电脑上装好 [Node.js](https://nodejs.org/)（本项目已在 v24 验证）。

```bash
# 1) 安装依赖（第一次需要）
npm install

# 2) 配置 API Key（复制模板后用编辑器填写）
#    Windows PowerShell:  Copy-Item .env.example .env
copy .env.example .env

# 3) 编辑 .env，把 GEMINI_API_KEY 换成你自己的密钥（PORT 已设为 8080）

# 4) 启动
npm start
```

浏览器打开 **<http://localhost:8080>** 即可开始阅读。

> 只想纯浏览、不想配 Key？也可以——全书 62 节、时间轴、骨牌链、模拟器都能正常交互，只有点「生成推演文本 / 动态动画」时才会提示需要先配置 `GEMINI_API_KEY`。

---

## 全书导览：五大卷怎么用

页面顶部导航栏对应五卷，从上往下读即可。

| 卷 | 界面区块 | 你会看到什么 | 怎么玩 |
|----|----------|--------------|--------|
| 卷首 | 扉页总纲 | 四级结构示意条 + 关键数字（62/10/5/4） | 快速了解全书骨架 |
| **卷一 · 六大引擎** | `engines-section` | 6 张技术奇点引擎卡片 | 点卡片 → 全站高亮受该引擎冲击最深的维度与节点；或点「生成具体推演文本 / AI 白话解释」 |
| **卷二 · 十章 62 节** | `architecture-section` | 10 大维度、62 个微观节点 | 关键词检索、按风险等级/阶段筛选；两种视图：**深度解剖**（逐卡六栏剖析）与**全景拓扑矩阵**；点节点看详情弹窗 |
| **卷三 · 编年与骨牌** | `timeline-section` | 2026–2045 四阶段时间轴 + 5 条骨牌链 SVG | 切换阶段看转折指标/危机警报/制度补丁；点骨牌链节点跳转对应微观节 |
| **卷四 · 终局推演** | `simulator-section` | 四大文明终局模拟器 | 拖 4 个滑块（算力公有化 / 能源丰饶度 / 治理透明度 / 人机融合度），或点预设情景，看雷达图与四种终局概率实时变化 |
| **卷五 · 书稿汇编** | `workbench-section` | 研讨队列 + 结构化 Prompt + 已保存书稿 | 把任意节点加入队列，切换 4 种研讨视角，一键复制完整 Prompt 或保存 AI 生成的章节 |

**节点详情的六栏固定结构**（每个微观节都按这个顺序展开）：

1. 旧秩序范式 → 2. 系统动力学颠覆机制 → 3. 过渡期断裂风险 → 4. 新秩序稳态 → 5. 人文社科权力博弈 → 外加风险等级与驱动引擎标签。

**风险等级配色**：猩红 `CRITICAL`＝结构断裂／临界危机；琥珀 `HIGH`＝过渡摩擦／高风险；翡翠 `PARADIGM`＝范式重构／新稳态。

---

## AI 助手能帮你做什么

右下角「**AI 推演与解说助手**」打开右侧抽屉，它会自动携带你当前正在看的层级上下文，支持四类操作：

- **白话解释**：把看不懂的地方用大白话＋生活例子讲清楚（还能反选页面上任意文字点「问 AI 解释」）。
- **生成具体推演文本**：按当前抽象层级写一段 600–900 字、有画面感的书稿章节，可**一键保存**（存到浏览器本地 + 服务端 `saved_deductions/`）。
- **生成动态演变链路动画**：让 AI 现场产出一段自包含的 HTML/SVG 动画，演示「初始触发 → 中间传导/反馈 → 临界相变 → 新稳态」。生成后每条动画视窗提供：
  - **全屏查看**：铺满整个屏幕播放（支持按 `Esc` 退出）；
  - **下载动画 .html**：把动画单独存成文件，双击即可离线打开。
- **保存此推演文本**：任意一条 AI 回复都能存进卷五书稿库。

---

## 项目结构地图

```
ai/
├── index.html                 # 单页应用主骨架（五大卷容器 + AI 抽屉 + 弹窗）
├── server.js                  # Node 原生 http 服务器：静态托管 + /api/ai/stream(SSE) + /api/reports + /api/health
├── .env / .env.example        # 运行配置（API Key、模型、端口）
├── css/
│   ├── input.css              # Tailwind v4 源样式（自定义类写在这里）
│   └── style.css              # 由 input.css 编译出的产物，index.html 实际引用它
├── data/                      # 全书静态数据（挂载到 window.SINGULARITY_DATA）
│   ├── tech-engines.js        # 六大引擎 + 十大维度定义（DIMENSIONS / TECH_ENGINES）
│   ├── nodes-part1.js         # 维度 1–5，共 33 个微观节点
│   ├── nodes-part2.js         # 维度 6–10，共 29 个微观节点
│   └── timeline-and-cascades.js  # 四阶段 PHASES + 5 条骨牌链 CASCADES
├── js/
│   ├── app.js                 # 全局状态、渲染引擎/架构/时间轴、检索筛选、节点弹窗
│   ├── simulator.js           # 卷四终局模拟器（雷达图 + 概率条 + 预设情景）
│   ├── workbench.js           # 卷五工作台 + AI 抽屉全部逻辑（推演/动画/保存/全屏）
│   └── lucide.min.js          # 图标库（本地内置，离线可用）
├── saved_deductions/          # AI 生成并保存的推演书稿（Markdown）
├── server.pid                 # 单实例锁文件（运行时自动创建/清理，勿手动改）
└── agent.md                   # 原始构建规格说明（给开发者/AI 建设者看）
```

**四个全局模块如何协作**（开发者向）：

- `window.SINGULARITY_DATA`：所有数据，各 `data/*.js` 增量挂载。
- `window.SingularityApp`：渲染与交互主控（`js/app.js`）。
- `window.SingularitySimulator`：模拟器，暴露 `render()` / `getSnapshot()` 供上下文组装。
- `window.SingularityWorkbench`：工作台 + AI 逻辑，暴露 `openAiWithFocus / generateDeduction / generateAnimation` 等给其它模块调用。

页面加载顺序即依赖顺序（见 `index.html` 末尾 `<script>`）：先数据、再 simulator/workbench、最后 app 触发 `init()`。

---

## 配置说明（.env）

| 变量 | 作用 | 当前值 / 示例 |
|------|------|----------------|
| `PORT` | 本地服务器端口 | `8080` |
| `GEMINI_API_KEY` | Google Gemini 密钥（也支持 `GOOGLE_API_KEY`） | 你的密钥 |
| `GEMINI_MODEL` | 默认推演模型 | 见 `.env` |

> `.env` 内含密钥，**不要提交到版本库、不要分享**。`server.js` 已禁止通过静态路径访问 `.env`。

---

## 常用命令

```bash
npm start        # 启动服务器（读取 .env，默认 8080）
npm run build:css  # 改了 Tailwind 类名后，重新编译 css/style.css
npm run watch:css  # 开发时监听源样式，保存自动重编译
```

> PowerShell 若提示 `npm.ps1 cannot be loaded / 执行策略`，改用 `npm.cmd run build:css`，或由管理员放开 `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`。

---

## 开机自启动与单实例

本项目已在本机做过以下运维配置（无需管理员权限）：

- **单实例**：`server.js` 内置 PID 锁文件 + 端口占用双重检测。已有实例运行时，第二个进程会打印提示并自动退出，保证 8080 上只有一个服务。
- **开机自启**：注册了 Windows 计划任务 `SingularityPhaseTransition_8080`，触发方式为「当前用户登录时」，直接调用 `node.exe server.js` 并隐藏窗口。
  - 因账户无管理员权限，采用「登录后自动运行」而非「未登录即启动」——开机 → 登录 Windows → 服务自动拉起，日常体验一致。

管理命令（普通权限即可）：

```powershell
Start-ScheduledTask   -TaskName "SingularityPhaseTransition_8080"   # 立即启动
Get-ScheduledTask     -TaskName "SingularityPhaseTransition_8080" | Stop-ScheduledTask  # 停止
Invoke-WebRequest http://localhost:8080/api/health -UseBasicParsing  # 健康检查
Unregister-ScheduledTask -TaskName "SingularityPhaseTransition_8080" -Confirm:$false    # 取消自启
```

---

## 常见问题排查

| 现象 | 原因 | 解决 |
|------|------|------|
| 点「生成推演/动画」报缺 Key | `.env` 未填 `GEMINI_API_KEY` | 填好 Key 后重启服务 |
| 打不开页面 | 服务没启动 / 端口占用 | 访问 `http://localhost:8080/api/health` 确认；或 `npm start` |
| 动画框被裁切、看不到画面 | `css/style.css` 是过期的 Tailwind 产物，缺任意值高度类 | 运行 `npm run build:css` 重新编译；动画 iframe 已改用内联高度 |
| 动画太小看不清 | 需要更大画布 | 点动画视窗右上角「全屏查看」，按 `Esc` 退出 |
| 改了样式没生效 | 浏览器缓存 | 硬刷新 `Ctrl+F5` |
| 双击两个实例都想要 | 单实例保护 | 预期行为；要换端口改 `.env` 里的 `PORT` |

---

## 技术栈

- **前端**：原生 HTML/CSS/JavaScript（无框架、无打包器），Tailwind CSS v4（编译产物 `css/style.css`），Lucide 图标（本地内置）。
- **后端**：Node.js 原生 `http` 模块（`server.js`），提供静态托管 + 服务端渲染 API：
  - `GET /api/health`：健康与 Key 状态；
  - `POST /api/ai/stream`：SSE 流式代理 Google Gemini；
  - `POST /api/reports`：把 AI 推演文本保存为 Markdown 到 `saved_deductions/`。
- **数据**：纯静态 JS 文件，挂载到 `window.SINGULARITY_DATA`，离线可浏览。
- **AI**：`@google/genai` SDK。

---

## 延伸阅读

- [`agent.md`](agent.md)：本沙盘最初的完整构建规格（六大引擎、十章 62 节逐条清单、模拟器与工作台设计准则）。
- [`saved_deductions/`](saved_deductions/)：已保存的 AI 推演书稿示例，可作为写作风格参考。

---

*《奇点相变》树状推演典藏沙盘 · Powered by Google Gemini API*

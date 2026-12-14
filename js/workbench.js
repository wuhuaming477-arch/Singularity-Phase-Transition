window.SingularityWorkbench = (() => {
  const STORAGE_KEY = 'singularity_saved_deductions_v1';

  const PERSPECTIVES = [
    {
      id: 'first-principles',
      label: '第一性原理制度设计',
      desc: '从热力学约束、激励相容与宪政制衡出发，设计能对抗寡头垄断或系统崩溃的新制度。',
    },
    {
      id: 'stress-test',
      label: '极端压力测试与黑天鹅推演',
      desc: '寻找系统中的隐藏耦合与单点故障，模拟最极端尾部风险下的连锁断裂场景。',
    },
    {
      id: 'power-cascade',
      label: '跨系统骨牌与权力博弈',
      desc: '分析技术冲击如何通过财政、合法性与文化认同传导，并辨识各方行动者的筹码消长。',
    },
    {
      id: 'hedging',
      label: '相变期个体与组织生存对冲',
      desc: '推导普通个体、创作者与组织在 2026–2040 动荡过渡期应采取的认知、资产与社群对冲策略。',
    },
  ];

  let queue = [];
  let attachedSimulator = null;
  let activePerspective = 'first-principles';
  let savedDeductions = loadSavedDeductions();

  let aiOpen = false;
  let aiFocus = null;
  let aiMessages = [];
  let previousInteractionId = null;
  let isStreaming = false;
  let lastSystemInstruction = '';   // 供「點此繼續」續寫時復用
  let healthStatus = { checked: false, hasApiKey: false, model: 'gemini-4-hydrogen' };

  function loadSavedDeductions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function persistSavedDeductions() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedDeductions));
    } catch {}
  }

  async function checkHealth() {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        healthStatus = { checked: true, hasApiKey: Boolean(data.hasApiKey), model: data.model || 'gemini-4-hydrogen' };
      } else {
        healthStatus = { checked: true, hasApiKey: false, model: 'gemini-4-hydrogen', offline: true };
      }
    } catch {
      healthStatus = { checked: true, hasApiKey: false, model: 'gemini-4-hydrogen', offline: true };
    }
    renderAiDrawerHeaderStatus();
  }

  function addNode(nodeId) {
    if (!queue.includes(nodeId)) {
      queue.push(nodeId);
      render();
      showToast('已加入研讨队列');
    } else {
      showToast('此节点已在队列中');
    }
  }

  function removeNode(nodeId) {
    queue = queue.filter((id) => id !== nodeId);
    render();
  }

  function attachSimulatorToQueue(snapshot) {
    attachedSimulator = snapshot;
    render();
    showToast('已将模拟器当前推演状态附加至研讨工作台');
  }

  function showToast(msg) {
    const el = document.getElementById('toast-banner');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-2');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => {
      el.classList.add('opacity-0', 'pointer-events-none', 'translate-y-2');
    }, 2600);
  }

  function getAllNodes() {
    const d = window.SINGULARITY_DATA || {};
    return [...(d.NODES_PART1 || []), ...(d.NODES_PART2 || [])];
  }

  function assembleStructuredPrompt() {
    const allNodes = getAllNodes();
    const dims = window.SINGULARITY_DATA?.DIMENSIONS || [];
    const persp = PERSPECTIVES.find((p) => p.id === activePerspective) || PERSPECTIVES[0];
    const sim = attachedSimulator || (window.SingularitySimulator ? window.SingularitySimulator.getSnapshot() : null);

    const lines = [
      `# 《奇点相变》战略智库深度研讨请求`,
      `## 研讨视角：${persp.label}`,
      `视角目标：${persp.desc}`,
      ``,
    ];

    if (sim) {
      lines.push(
        `## 当前终局模拟器状态（${sim.presetLabel}）`,
        `- 算力公有化程度：${sim.params.computePublic}/100`,
        `- 能源丰饶度：${sim.params.energyAbundance}/100`,
        `- 治理算法透明度：${sim.params.govTransparency}/100`,
        `- 人机生物融合度：${sim.params.bioIntegration}/100`,
        `- 推演主导终局：**${sim.dominant.name}** (${sim.probabilities[sim.dominant.id]}%)`,
        `  - 社会形态：${sim.dominant.socialForm}`,
        `  - 合法性来源：${sim.dominant.legitimacy}`,
        `  - 主体性处境：${sim.dominant.subjectivity}`,
        ``
      );
    }

    if (queue.length > 0) {
      lines.push(`## 待研讨微观结构节点（共 ${queue.length} 个）`);
      queue.forEach((id, idx) => {
        const node = allNodes.find((n) => n.id === id);
        if (!node) return;
        const dim = dims.find((d) => d.id === node.dimensionId);
        lines.push(
          `### ${idx + 1}. [${node.id}] ${node.title}（维度：${dim ? dim.title : node.dimensionId}｜风险：${node.riskLevel}｜阶段：${node.phase}）`,
          `- **旧秩序范式**：${node.oldParadigm}`,
          `- **系统动力学颠覆机制**：${node.disruptionMechanism}`,
          `- **过渡期断裂风险**：${node.transitionRisk}`,
          `- **新秩序稳态**：${node.newOrder}`,
          `- **权力博弈张力**：${node.powerGame}`,
          ``
        );
      });
    } else {
      lines.push(`（尚未加入特定微观节点，请依据模拟器状态与整体相变框架进行推演。）`, ``);
    }

    lines.push(
      `## 请同时从“系统动力学”与“人文社科”双重视角回应：`,
      `1. 指出上述要素之间最关键的跨系统反馈回路与相变阈值。`,
      `2. 提出具体可行的制度设计、风险对冲或深层哲学反思。`
    );

    return lines.join('\n');
  }

  function buildAutoContextBlock() {
    const d = window.SINGULARITY_DATA || {};
    const allNodes = getAllNodes();
    const dims = d.DIMENSIONS || [];
    const engines = d.TECH_ENGINES || [];
    const phases = d.PHASES || [];
    const cascades = d.CASCADES || [];
    const sim = window.SingularitySimulator ? window.SingularitySimulator.getSnapshot() : null;
    const appState = window.SingularityAppState || {};

    const parts = [];

    if (aiFocus) {
      if (aiFocus.levelPath) {
        parts.push(`【书籍树状抽象层级路径】${aiFocus.levelPath}`);
      }
      if (aiFocus.type === 'node') {
        const node = allNodes.find((n) => n.id === aiFocus.id);
        if (node) {
          const dim = dims.find((x) => x.id === node.dimensionId);
          const driverNames = (node.techDrivers || [])
            .map((tid) => engines.find((e) => e.id === tid)?.name)
            .filter(Boolean)
            .join('、');
          parts.push(
            `【当前微观节节点】`,
            `编号：${node.id}｜标题：${node.title}`,
            `所属宏观维度：第 ${dim ? dim.index : ''} 章 ${dim ? dim.title : node.dimensionId}｜风险等级：${node.riskLevel}｜相变阶段：${node.phase}`,
            `驱动引擎：${driverNames}`,
            `1. 旧秩序范式：${node.oldParadigm}`,
            `2. 系统动力学颠覆机制：${node.disruptionMechanism}`,
            `3. 过渡期断裂风险：${node.transitionRisk}`,
            `4. 新秩序稳态：${node.newOrder}`,
            `5. 人文与权力博弈：${node.powerGame}`
          );
        }
      } else if (aiFocus.type === 'dimension') {
        const dim = dims.find((x) => x.id === aiFocus.id);
        if (dim) {
          const dimNodes = allNodes.filter((n) => n.dimensionId === dim.id);
          parts.push(
            `【当前宏观维度章节】第 ${dim.index} 章：${dim.title}（包含 ${dimNodes.length} 个微观节点）`,
            ...dimNodes.map((n, i) => `  - (${i + 1}) [${n.id}] ${n.title}：${n.disruptionMechanism}`)
          );
        }
      } else if (aiFocus.type === 'engine') {
        const eng = engines.find((e) => e.id === aiFocus.id);
        if (eng) {
          parts.push(
            `【当前技术奇点引擎】`,
            `编号：${eng.code}｜名称：${eng.name}（${eng.enName}）`,
            `核心定位：${eng.tagline}`,
            `系统动力学耦合机制：${eng.systemDynamics}`,
            `人文社科张力：${eng.humanitiesTension}`
          );
        }
      } else if (aiFocus.type === 'phase') {
        const ph = phases.find((p) => p.id === aiFocus.id);
        if (ph) {
          parts.push(
            `【当前时间轴阶段】`,
            `${ph.code} (${ph.years})：${ph.title} — ${ph.subtitle}`,
            `转折指标：${ph.tippingIndicators.join('；')}`,
            `系统性危机警报：${ph.systemicCrisis}`,
            `制度补丁：${ph.institutionalPatch}`,
            `人文/社会冲击：${ph.humanitiesImpact}`
          );
        }
      } else if (aiFocus.type === 'cascade') {
        const cas = cascades.find((c) => c.id === aiFocus.id);
        if (cas) {
          const chain = cas.nodes.map((n) => `${n.label}(${n.role})`).join(' → ');
          parts.push(
            `【当前跨系统骨牌效应链】`,
            `标题：${cas.title}（${cas.subtitle}）`,
            `因果传导链：${chain}`,
            `摘要：${cas.summary}`
          );
        }
      } else if (aiFocus.type === 'simulator' && aiFocus.snapshot) {
        const s = aiFocus.snapshot;
        parts.push(
          `【当前终局模拟器推演】`,
          `预设/参数：${s.presetLabel}（算力公有=${s.params.computePublic}, 能源=${s.params.energyAbundance}, 治理透明=${s.params.govTransparency}, 生物融合=${s.params.bioIntegration}）`,
          `主导终局：${s.dominant.name}（概率 ${s.probabilities[s.dominant.id]}%）`,
          `社会形态：${s.dominant.socialForm}`,
          `合法性来源：${s.dominant.legitimacy}`,
          `主体性处境：${s.dominant.subjectivity}`
        );
      } else if (aiFocus.type === 'selection') {
        parts.push(`【用户在书页上选取了以下片段】\n“${aiFocus.text}”`);
      }
    }

    const globalSummary = [];
    if (appState.activeEngineId) {
      const eng = engines.find((e) => e.id === appState.activeEngineId);
      if (eng) globalSummary.push(`当前锁定引擎：${eng.name}`);
    }
    if (appState.activePhaseId) {
      const ph = phases.find((p) => p.id === appState.activePhaseId);
      if (ph) globalSummary.push(`当前检视时间轴：${ph.years} ${ph.title}`);
    }
    if (sim) {
      globalSummary.push(`模拟器主导终局：${sim.dominant.name} (${sim.probabilities[sim.dominant.id]}%)`);
    }
    if (queue.length > 0) {
      const qTitles = queue.map((id) => allNodes.find((n) => n.id === id)?.title || id).join('、');
      globalSummary.push(`研讨队列节点：${qTitles}`);
    }

    if (globalSummary.length > 0) {
      parts.push(`\n【沙盘全局状态参考】\n${globalSummary.join('\n')}`);
    }

    return parts.join('\n');
  }

  function getContextBadgeText() {
    if (aiFocus) {
      return `已自动组装上下文：${aiFocus.levelPath || aiFocus.title}`;
    }
    if (queue.length > 0) {
      return `已自动组装上下文：研讨队列 (${queue.length} 节点) + 模拟器状态`;
    }
    return `已自动组装上下文：全书全局状态与模拟器参数`;
  }

  function openAiWithFocus(focusObj) {
    aiFocus = focusObj;
    aiOpen = true;
    renderAiDrawer();
    if (!healthStatus.checked) {
      checkHealth();
    }
  }

  function generateDeduction(focusObj) {
    openAiWithFocus(focusObj);
    const prompt = `请基于系统自动组装的上下文，为当前抽象层级《${focusObj.title}》撰写一篇完整的“具体推演书稿章节”（约 600–900 字，简体中文）。
要求：
1. 体现“树状抽象层级逐层细化”的书籍写作质感：承接宏观背景，落到具体微观场景与人物处境。
2. 同时包含“系统动力学因果推演（正/负反馈与临界点）”和“人文社科深度叙事（制度摩擦、普通人日常体验与哲学张力）”。
3. 给出一个具体、可感知的 2028–2040 年微缩历史情景推演片段。`;
    sendAiQuestion(prompt, { mode: 'deduction', focusSnapshot: { ...focusObj } });
  }

  function generateAnimation(focusObj) {
    if (focusObj) openAiWithFocus(focusObj);
    const targetTitle = focusObj ? focusObj.title : (aiFocus ? aiFocus.title : '当前系统因果链路');
    const prompt = `请根据系统自动组装的上下文，为《${targetTitle}》动态生成一段完整的单文件 HTML/SVG/JS 交互式动画代码，直观演示它的“演变链路与正负反馈过程”。
严格要求：
1. 只输出一个 \`\`\`html ... \`\`\` 代码块，不要多余解释废话。
2. 代码必须是完全自包含的 HTML5（内联 CSS 与原生 JS/SVG，禁止引用任何外部 CDN）。
3. 视觉风格：深空暗色背景 (#07090E)，琥珀金 (#F59E0B)、青蓝 (#38BDF8)、翡翠绿 (#34D399)、猩红 (#F43F5E) 节点与连线；全部使用简体中文标签。
4. 动画效果：使用 SVG 节点 + 流动光点/脉冲动画（CSS @keyframes 或 stroke-dashoffset / requestAnimationFrame）清晰展示从“初始触发 → 中间传导/反馈回路 → 临界相变 → 新稳态”的演变过程，并附带简单的“播放/暂停/加速”或阶段高亮切换交互。
5. 画布自适应宽度 100%、高度约 340px，确保在小窗口内清晰完整无需横向滚动。`;
    sendAiQuestion(prompt, { mode: 'animation' });
  }

  function closeAiDrawer() {
    aiOpen = false;
    document.getElementById('ai-drawer')?.classList.add('translate-x-full');
    document.getElementById('ai-drawer-backdrop')?.classList.add('hidden');
    document.getElementById('app-shell')?.classList.remove('lg:mr-[480px]');
  }

  function resetAiConversation() {
    aiMessages = [];
    previousInteractionId = null;
    renderAiDrawer();
  }

  function extractHtmlBlock(text) {
    const match = text.match(/```html\s*([\s\S]*?)```/i) || text.match(/```\s*(<!DOCTYPE html[\s\S]*?<\/html>|<html[\s\S]*?<\/html>|<svg[\s\S]*?<\/svg>)\s*```/i);
    return match ? match[1].trim() : null;
  }

  function cleanLatexSymbols(str) {
    return str
      .replace(/\$\\rightarrow\$/g, '→')
      .replace(/\$\\leftarrow\$/g, '←')
      .replace(/\$\\leftrightarrow\$/g, '↔')
      .replace(/\$\\Rightarrow\$/g, '⇒')
      .replace(/\\rightarrow/g, '→')
      .replace(/\\leftarrow/g, '←')
      .replace(/\\leftrightarrow/g, '↔')
      .replace(/\$\\times\$/g, '×')
      .replace(/\\times/g, '×')
      .replace(/\$\\ge\$/g, '≥')
      .replace(/\$\\le\$/g, '≤');
  }

  function formatAiText(text) {
    const normalized = cleanLatexSymbols(text);
    const escaped = normalized
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return escaped
      .replace(/^### (.+)$/gm, '<div class="text-sm font-bold text-amber-300 mt-3 mb-1">$1</div>')
      .replace(/^## (.+)$/gm, '<div class="text-base font-bold text-sky-200 mt-3 mb-1.5">$1</div>')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-amber-200 font-semibold">$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-slate-800 text-amber-300 text-[11px] font-mono">$1</code>')
      .replace(/\n/g, '<br>');
  }

  async function saveDeductionItem(msgIndex) {
    const msg = aiMessages[msgIndex];
    if (!msg || !msg.text) return;

    const entry = {
      id: `ded-${Date.now()}`,
      title: msg.contextLabel || '奇点相变推演章节',
      levelPath: msg.levelPath || msg.contextLabel || '通用层级',
      focusId: msg.focusId || 'global',
      content: msg.text,
      createdAt: new Date().toLocaleString('zh-CN'),
      savedToServer: false,
      serverPath: '',
    };

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: entry.title,
          content: entry.content,
          level: entry.levelPath,
          focusId: entry.focusId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        entry.savedToServer = true;
        entry.serverPath = data.path || '';
      }
    } catch {}

    savedDeductions.unshift(entry);
    persistSavedDeductions();
    msg.saved = true;
    renderAiMessages();
    render();
    showToast(entry.savedToServer ? `已保存至书稿汇编及 ${entry.serverPath}` : '已保存至浏览器本地书稿汇编');
  }

  function downloadMarkdown(filename, content) {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // ===== 动画全屏查看（浮层一律内联样式，不依赖 Tailwind 编译产物） =====
  let fsOverlay = null;

  function ensureFullscreenOverlay() {
    if (fsOverlay && document.body.contains(fsOverlay)) return fsOverlay;
    const overlay = document.createElement('div');
    overlay.style.cssText =
      'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;background:#07090E;display:none;flex-direction:column;';
    overlay.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 16px;background:#0B0F17;border-bottom:1px solid rgba(245,158,11,0.30);">
        <span style="font:600 13px ui-monospace,monospace;color:#7DD3FC;">✦ 动态演变链路动画 · 全屏查看</span>
        <button data-fs-close style="cursor:pointer;padding:6px 14px;border-radius:8px;font:600 12px system-ui;color:#FEF3C7;background:rgba(245,158,11,0.18);border:1px solid rgba(245,158,11,0.5);">✕ 退出全屏 (Esc)</button>
      </div>
      <iframe sandbox="allow-scripts" allow="fullscreen" style="flex:1 1 auto;width:100%;height:auto;border:0;background:#07090E;"></iframe>
    `;
    document.body.appendChild(overlay);
    overlay.querySelector('[data-fs-close]').addEventListener('click', closeAnimationFullscreen);
    fsOverlay = overlay;
    return overlay;
  }

  function onFsEscKey(e) {
    if (e.key === 'Escape') closeAnimationFullscreen();
  }

  function openAnimationFullscreen(htmlCode) {
    if (!htmlCode) return;
    const overlay = ensureFullscreenOverlay();
    const frame = overlay.querySelector('iframe');
    frame.srcdoc = htmlCode;
    overlay.style.display = 'flex';
    document.addEventListener('keydown', onFsEscKey, true);
    if (overlay.requestFullscreen) {
      overlay.requestFullscreen().catch(() => {});
    }
  }

  function closeAnimationFullscreen() {
    if (!fsOverlay) return;
    fsOverlay.style.display = 'none';
    const frame = fsOverlay.querySelector('iframe');
    if (frame) frame.srcdoc = '';
    document.removeEventListener('keydown', onFsEscKey, true);
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  async function sendAiQuestion(userQuestion, options = {}) {
    const q = (userQuestion || '').trim();
    if (!q || isStreaming) return;

    const autoContext = buildAutoContextBlock();
    const contextLabel = aiFocus ? aiFocus.title : '全书全局上下文';
    const levelPath = aiFocus?.levelPath || contextLabel;
    const focusId = aiFocus?.id || 'global';

    aiMessages.push({
      role: 'user',
      text:
        options.mode === 'deduction'
          ? `【生成具体推演文本】${contextLabel}`
          : options.mode === 'animation'
          ? `【生成动态演变链路动画】${contextLabel}`
          : q,
      contextLabel,
    });
    const assistantMsg = {
      role: 'assistant',
      text: '',
      contextLabel,
      levelPath,
      focusId,
      mode: options.mode || 'explain',
      saved: false,
    };
    aiMessages.push(assistantMsg);
    isStreaming = true;
    renderAiMessages();

    const systemInstruction = `你是《奇点相变：后智能体时代的人类文明瓦解与新秩序》一书的联合主笔与 AI 推演顾问，同时精通“系统动力学”与“人文社科（政治哲学、历史社会学、STS）”。
规则：
1. 必须全程使用**简体中文**输出。
2. 严禁使用 LaTeX 数学符号（如 $\\rightarrow$、$\\leftarrow$ 等），请直接使用 Unicode 箭头符号 →、←、↔。
3. 主动结合系统自动组装的“书籍树状抽象层级上下文”与“沙盘全局状态”作答。
4. 当用户请求“白话解释”时，先用一句通俗大白话点破本质，再举一个贴近日常生活的具体例子，最后点明深层影响。
5. 当用户请求“生成具体推演文本”时，以有质感、有画面感、严谨而富有文学与哲思张力的书稿章节体裁展开推演，兼顾正负反馈回路与具体人类处境。`;

    const fullPrompt = `${autoContext ? `--- 自动组装上下文 ---
${autoContext}
--- 上下文结束 ---

` : ''}用户请求：${q}`;

    lastSystemInstruction = systemInstruction;
    assistantMsg.systemInstruction = systemInstruction;
    await streamAssistantResponse(assistantMsg, {
      prompt: fullPrompt,
      systemInstruction,
      previousInteractionId,
    });
  }

  // 統一處理與 Gemini 的 SSE 串流：meta / delta / done / truncated / error 全部寫回 targetMsg
  async function streamAssistantResponse(targetMsg, requestBody) {
    isStreaming = true;
    targetMsg.truncated = false;
    renderAiMessages();
    try {
      const response = await fetch('/api/ai/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        let errMsg = `服务器错误 (${response.status})`;
        try {
          const errJson = await response.json();
          errMsg = errJson.message || errMsg;
        } catch {}
        targetMsg.role = 'error';
        targetMsg.text = errMsg;
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split('\n\n');
        buffer = chunks.pop() || '';

        for (const chunk of chunks) {
          const lines = chunk.split('\n');
          let eventName = 'message';
          let dataStr = '';
          for (const line of lines) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataStr += line.slice(5).trim();
          }
          if (!dataStr) continue;
          try {
            const payload = JSON.parse(dataStr);
            if (eventName === 'meta' && payload.interactionId) {
              previousInteractionId = payload.interactionId;
            } else if (eventName === 'delta' && payload.text) {
              targetMsg.text += payload.text;
              renderAiMessages();
            } else if (eventName === 'done') {
              if (payload.interactionId) previousInteractionId = payload.interactionId;
              targetMsg.truncated = false;
              targetMsg.continuationToken = null;
            } else if (eventName === 'truncated') {
              targetMsg.truncated = true;
              targetMsg.continuationToken = payload.continuationToken || null;
              targetMsg.truncateReason = payload.reason || 'interrupted';
              targetMsg.truncateMessage = payload.message || '';
              if (payload.interactionId) previousInteractionId = payload.interactionId;
              renderAiMessages();
            } else if (eventName === 'error') {
              targetMsg.role = 'error';
              targetMsg.text = payload.message || 'AI 响应中断';
              renderAiMessages();
            }
          } catch {}
        }
      }
    } catch (err) {
      targetMsg.role = 'error';
      targetMsg.text = `无法连接至本地 AI 服务器（请确认已执行 node server.js 并于 .env 配置 GEMINI_API_KEY）：${err.message}`;
    } finally {
      isStreaming = false;
      renderAiMessages();
    }
  }

  // 「點此繼續生成」：有 continuation_token 則從中斷處無縫接寫；否則以對話方式請模型接著寫
  async function resumeTruncatedGeneration(msgIndex) {
    if (isStreaming) return;
    const msg = aiMessages[msgIndex];
    if (!msg) return;
    if (msg.continuationToken) {
      await streamAssistantResponse(msg, {
        prompt: '',
        systemInstruction: msg.systemInstruction || lastSystemInstruction,
        previousInteractionId,
        continuationToken: msg.continuationToken,
      });
    } else if (previousInteractionId) {
      await streamAssistantResponse(msg, {
        prompt:
          '请从上一次中断的地方无缝继续撰写刚才的书稿，不要重复已经输出的文字，直接紧接下文继续。',
        systemInstruction: msg.systemInstruction || lastSystemInstruction,
        previousInteractionId,
      });
    } else {
      showToast('找不到可续写的上下文，请重新生成。');
    }
  }

  function renderAiDrawerHeaderStatus() {
    const statusEl = document.getElementById('ai-key-status');
    if (!statusEl) return;
    if (!healthStatus.checked) {
      statusEl.innerHTML = `<span class="text-stone-400">检查 API Key 中...</span>`;
    } else if (healthStatus.offline) {
      statusEl.innerHTML = `<span class="text-amber-400">未检测到 Node 服务器（请执行 node server.js）</span>`;
    } else if (healthStatus.hasApiKey) {
      statusEl.innerHTML = `<span class="text-emerald-400 flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>已连接 Google Gemini (${healthStatus.model})</span>`;
    } else {
      statusEl.innerHTML = `<span class="text-rose-400">尚未于 .env 配置 GEMINI_API_KEY</span>`;
    }
  }

  function renderAiMessages() {
    const listEl = document.getElementById('ai-messages-list');
    if (!listEl) return;

    if (aiMessages.length === 0) {
      listEl.innerHTML = `
        <div class="p-4 rounded-xl bg-stone-900/70 border border-amber-500/20 text-xs text-stone-300 leading-relaxed space-y-2">
          <div class="font-semibold text-amber-300 flex items-center gap-1.5">
            <i data-lucide="book-open" class="w-4 h-4"></i>
            书稿推演与白话解说助手已就绪
          </div>
          <p class="text-stone-400">系统已自动组装当前树状抽象层级上下文。您可以点击任意层级上的“生成具体推演文本”，或直接点击下方按钮向 Gemini 提问，生成的内容可一键保存为书稿章节。</p>
        </div>
      `;
    } else {
      listEl.innerHTML = aiMessages
        .map((m, idx) => {
          if (m.role === 'user') {
            return `
              <div class="flex flex-col items-end">
                <span class="text-[10px] font-mono text-stone-500 mb-1">${m.contextLabel || ''}</span>
                <div class="max-w-[88%] px-3.5 py-2.5 rounded-2xl rounded-tr-sm bg-sky-500/15 border border-sky-500/35 text-xs text-stone-100 leading-relaxed">
                  ${formatAiText(m.text)}
                </div>
              </div>
            `;
          }
          if (m.role === 'error') {
            return `
              <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-300 leading-relaxed">
                <strong>连接／配置提示：</strong>${formatAiText(m.text)}
              </div>
            `;
          }
          const htmlAnim = !isStreaming && m.text ? extractHtmlBlock(m.text) : null;
          return `
            <div class="flex flex-col items-start">
              <div class="w-full px-4 py-3.5 rounded-2xl rounded-tl-sm bg-stone-950/90 border border-stone-800 text-xs text-stone-200 leading-relaxed font-serif-prose">
                ${
                  htmlAnim
                    ? `<div class="space-y-2.5">
                        <div class="flex items-center justify-between text-[11px] font-mono text-sky-300">
                          <span>✦ 动态演变链路实时渲染视窗</span>
                          <span class="flex items-center gap-3">
                            <button data-fs-anim="${idx}" class="text-emerald-300 hover:text-emerald-200">⛶ 全屏查看</button>
                            <button data-dl-anim="${idx}" class="text-amber-300 hover:text-amber-200">下载动画 .html</button>
                          </span>
                        </div>
                        <iframe sandbox="allow-scripts" data-anim-frame="${idx}" style="display:block;width:100%;height:420px;background:#07090E;border:1px solid rgba(245,158,11,0.3);border-radius:0.75rem"></iframe>
                        <details class="text-[11px] text-stone-400">
                          <summary class="cursor-pointer hover:text-stone-200">查看生成的动画源代码</summary>
                          <pre class="mt-2 p-2.5 rounded-lg bg-stone-900 border border-stone-800 text-[10px] font-mono overflow-x-auto max-h-40">${htmlAnim.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
                        </details>
                      </div>`
                    : m.text
                    ? formatAiText(m.text)
                    : '<span class="text-amber-300/80 animate-pulse">Gemini 正在生成内容并组织上下文...</span>'
                }
                ${
                  m.text && !isStreaming
                    ? `<div class="mt-3 pt-2.5 border-t border-stone-800/80 space-y-2">
                        ${
                          m.truncated
                            ? `<div class="flex items-center justify-between gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/40">
                                <span class="text-[11px] text-amber-200 leading-snug">${m.truncateReason === 'interrupted' ? '⚠ 生成被中断（服务繁忙或网络波动）' : '⚠ 已达单次生成长度上限，内容被截断'}，点此继续。</span>
                                <button data-continue-msg="${idx}" class="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30 flex items-center gap-1">
                                  <i data-lucide="play" class="w-3.5 h-3.5"></i>点此继续生成
                                </button>
                              </div>`
                            : ''
                        }
                        <div class="flex items-center justify-between gap-2">
                          <span class="text-[10px] font-mono text-stone-500">${m.levelPath || ''}</span>
                          <button data-save-msg="${idx}" class="px-2.5 py-1 rounded-lg text-[11px] font-sans font-semibold transition flex items-center gap-1 ${
                            m.saved
                              ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                              : 'bg-amber-500/20 border border-amber-400/50 text-amber-200 hover:bg-amber-500/30'
                          }">
                            <i data-lucide="bookmark-check" class="w-3.5 h-3.5"></i>
                            ${m.saved ? '已保存至书稿汇编' : '保存此推演文本'}
                          </button>
                        </div>
                      </div>`
                    : ''
                }
              </div>
            </div>
          `;
        })
        .join('');
    }

    listEl.querySelectorAll('[data-save-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        saveDeductionItem(Number(btn.getAttribute('data-save-msg')));
      });
    });

    listEl.querySelectorAll('[data-continue-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        resumeTruncatedGeneration(Number(btn.getAttribute('data-continue-msg')));
      });
    });

    listEl.querySelectorAll('[data-anim-frame]').forEach((iframe) => {
      const idx = Number(iframe.getAttribute('data-anim-frame'));
      const htmlCode = extractHtmlBlock(aiMessages[idx]?.text || '');
      if (htmlCode) {
        iframe.srcdoc = htmlCode;
      }
    });

    listEl.querySelectorAll('[data-dl-anim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-dl-anim'));
        const htmlCode = extractHtmlBlock(aiMessages[idx]?.text || '');
        if (htmlCode) {
          downloadMarkdown(`${aiMessages[idx]?.focusId || 'animation'}_演变链路动画.html`, htmlCode);
        }
      });
    });

    listEl.querySelectorAll('[data-fs-anim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-fs-anim'));
        const htmlCode = extractHtmlBlock(aiMessages[idx]?.text || '');
        if (htmlCode) {
          openAnimationFullscreen(htmlCode);
        } else {
          showToast('尚未检测到可全屏播放的动画代码块');
        }
      });
    });

    listEl.scrollTop = listEl.scrollHeight;
    if (window.lucide) window.lucide.createIcons();
  }

  function renderAiDrawer() {
    const drawer = document.getElementById('ai-drawer');
    const backdrop = document.getElementById('ai-drawer-backdrop');
    if (!drawer || !backdrop) return;

    if (aiOpen) {
      drawer.classList.remove('translate-x-full');
      backdrop.classList.remove('hidden');
      document.getElementById('app-shell')?.classList.add('lg:mr-[480px]');
    } else {
      drawer.classList.add('translate-x-full');
      backdrop.classList.add('hidden');
      document.getElementById('app-shell')?.classList.remove('lg:mr-[480px]');
    }

    const contextBadge = document.getElementById('ai-context-badge');
    const contextPreview = document.getElementById('ai-context-preview');
    if (contextBadge) contextBadge.textContent = getContextBadgeText();
    if (contextPreview) contextPreview.textContent = buildAutoContextBlock();

    renderAiDrawerHeaderStatus();
    renderAiMessages();
  }

  function render() {
    const container = document.getElementById('workbench-section');
    if (!container) return;

    const allNodes = getAllNodes();
    const promptPreview = assembleStructuredPrompt();

    container.innerHTML = `
      <div class="book-folio rounded-2xl border border-amber-500/20 bg-[#0D111A]/90 backdrop-blur-xl p-6 shadow-2xl space-y-6">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-stone-800/80">
          <div>
            <div class="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-400">
              <i data-lucide="book-marked" class="w-4 h-4"></i>
              <span>BOOK COMPILATION WORKBENCH // 卷五：研讨队列与书稿汇编工作台</span>
            </div>
            <h2 class="text-xl font-bold text-stone-100 mt-1 font-serif-title">研讨队列、结构化 Prompt 与已保存推演书稿</h2>
            <p class="text-xs text-stone-400 mt-1">可将任意抽象层级交由 Google Gemini 生成具体推演书稿章节，并永久保存至本地书稿库与 <code class="text-amber-300">saved_deductions/</code> 目录。</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="wb-open-ai-btn" class="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30 transition flex items-center gap-1.5">
              <i data-lucide="sparkles" class="w-4 h-4"></i>
              开启 AI 推演与解说助手
            </button>
            <button id="wb-copy-btn" class="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500/20 border border-sky-400/50 text-sky-200 hover:bg-sky-500/30 transition flex items-center gap-1.5">
              <i data-lucide="copy" class="w-4 h-4"></i>
              一键复制完整 Prompt
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-5 space-y-5">
            <div>
              <div class="text-xs font-mono text-stone-400 uppercase mb-2.5">1. 选择研讨视角</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                ${PERSPECTIVES.map(
                  (p) => `
                  <button data-persp="${p.id}" class="text-left p-3 rounded-xl border transition ${
                    activePerspective === p.id
                      ? 'bg-amber-500/15 border-amber-400/60 text-amber-100'
                      : 'bg-stone-950/60 border-stone-800 text-stone-400 hover:text-stone-200'
                  }">
                    <div class="text-xs font-bold mb-1">${p.label}</div>
                    <div class="text-[11px] opacity-80 leading-snug">${p.desc}</div>
                  </button>`
                ).join('')}
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-mono text-stone-400 uppercase">2. 已选取节点队列 (${queue.length})</span>
                ${
                  queue.length > 0
                    ? `<button id="wb-clear-queue" class="text-[11px] text-rose-400 hover:text-rose-300">清空队列</button>`
                    : ''
                }
              </div>
              <div class="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                ${
                  queue.length === 0
                    ? `<div class="p-4 rounded-xl border border-dashed border-stone-800 text-xs text-stone-500 text-center">尚未加入节点。请点击任意微观节点卡片上的“加入研讨”。</div>`
                    : queue
                        .map((id) => {
                          const node = allNodes.find((n) => n.id === id);
                          if (!node) return '';
                          return `
                          <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-stone-950/70 border border-stone-800">
                            <div class="min-w-0">
                              <span class="text-[10px] font-mono text-sky-400 mr-1.5">${node.id}</span>
                              <span class="text-xs text-stone-200 truncate">${node.title}</span>
                            </div>
                            <button data-remove-q="${node.id}" class="text-stone-500 hover:text-rose-400 shrink-0">
                              <i data-lucide="x" class="w-3.5 h-3.5"></i>
                            </button>
                          </div>`;
                        })
                        .join('')
                }
              </div>
            </div>
          </div>

          <div class="lg:col-span-7 flex flex-col">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-mono text-stone-400 uppercase">3. 自动组装结构化上下文预览</span>
              <span class="text-[11px] font-mono text-emerald-400">${promptPreview.length} 字符</span>
            </div>
            <textarea readonly class="w-full flex-1 min-h-[260px] p-4 rounded-xl bg-stone-950/90 border border-stone-800 text-xs font-mono text-stone-300 leading-relaxed focus:outline-none resize-none">${promptPreview}</textarea>
          </div>
        </div>

        <!-- 已保存推演书稿汇编 -->
        <div class="pt-6 border-t border-stone-800/80">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <div class="text-xs font-mono uppercase tracking-wider text-amber-400">SAVED MANUSCRIPT ARCHIVE // 已保存推演书稿章节 (${savedDeductions.length})</div>
              <p class="text-xs text-stone-400 mt-0.5">每次点击“保存此推演文本”都会同步归档至此书稿库与服务器目录，可随时下载整本汇编。</p>
            </div>
            ${
              savedDeductions.length > 0
                ? `<button id="wb-export-book-btn" class="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 border border-amber-400/50 text-amber-200 hover:bg-amber-500/30 flex items-center gap-1.5">
                    <i data-lucide="download" class="w-3.5 h-3.5"></i>
                    导出整本已保存书稿 (.md)
                  </button>`
                : ''
            }
          </div>
          ${
            savedDeductions.length === 0
              ? `<div class="p-6 rounded-xl border border-dashed border-stone-800 text-xs text-stone-500 text-center">暂无已保存的推演书稿。请点击上方任意抽象层级的“生成具体推演文本”，生成后点击“保存此推演文本”。</div>`
              : `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  ${savedDeductions
                    .map(
                      (item, i) => `
                    <div class="p-4 rounded-xl bg-stone-950/80 border border-stone-800/90 flex flex-col justify-between">
                      <div>
                        <div class="flex items-center justify-between gap-2 mb-1.5">
                          <span class="text-[10px] font-mono text-amber-400 truncate">${item.levelPath}</span>
                          <span class="text-[10px] font-mono text-stone-500 shrink-0">${item.createdAt}</span>
                        </div>
                        <h4 class="text-sm font-bold text-stone-100 mb-2 font-serif-title">${item.title}</h4>
                        <div class="text-xs text-stone-300 leading-relaxed max-h-40 overflow-y-auto pr-1 font-serif-prose">${formatAiText(item.content)}</div>
                      </div>
                      <div class="mt-3 pt-2.5 border-t border-stone-800/70 flex items-center justify-between text-[11px]">
                        <span class="font-mono text-stone-500">${item.serverPath ? `已存盘: ${item.serverPath}` : '本地浏览器存档'}</span>
                        <div class="flex items-center gap-2">
                          <button data-dl-ded="${i}" class="text-sky-400 hover:text-sky-300">下载 .md</button>
                          <button data-del-ded="${i}" class="text-rose-400 hover:text-rose-300">删除</button>
                        </div>
                      </div>
                    </div>`
                    )
                    .join('')}
                </div>`
          }
        </div>
      </div>
    `;

    container.querySelectorAll('[data-persp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activePerspective = btn.getAttribute('data-persp');
        render();
      });
    });

    container.querySelectorAll('[data-remove-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        removeNode(btn.getAttribute('data-remove-q'));
      });
    });

    document.getElementById('wb-clear-queue')?.addEventListener('click', () => {
      queue = [];
      render();
    });

    document.getElementById('wb-copy-btn')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(promptPreview);
        showToast('已复制完整结构化 Prompt 至剪贴板');
      } catch {
        showToast('复制失败，请手动选取文本框复制');
      }
    });

    document.getElementById('wb-open-ai-btn')?.addEventListener('click', () => {
      openAiWithFocus(null);
    });

    document.getElementById('wb-export-book-btn')?.addEventListener('click', () => {
      const compiled = [
        `# 《奇点相变：后智能体时代的人类文明瓦解与新秩序》推演书稿汇编`,
        `> 导出时间：${new Date().toLocaleString('zh-CN')}｜共收录 ${savedDeductions.length} 篇具体推演章节`,
        '',
        ...savedDeductions.map(
          (item, idx) => `---\n\n## 第 ${idx + 1} 篇：${item.title}\n- **抽象层级路径**：${item.levelPath}\n- **生成时间**：${item.createdAt}\n\n${item.content}\n`
        ),
      ].join('\n');
      downloadMarkdown(`奇点相变_推演书稿汇编_${new Date().toISOString().slice(0, 10)}.md`, compiled);
    });

    container.querySelectorAll('[data-dl-ded]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = savedDeductions[Number(btn.getAttribute('data-dl-ded'))];
        if (item) {
          downloadMarkdown(`${item.focusId}_${item.title}.md`, `# ${item.title}\n\n> ${item.levelPath}\n\n${item.content}\n`);
        }
      });
    });

    container.querySelectorAll('[data-del-ded]').forEach((btn) => {
      btn.addEventListener('click', () => {
        savedDeductions.splice(Number(btn.getAttribute('data-del-ded')), 1);
        persistSavedDeductions();
        render();
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }

  function initAiDrawerEvents() {
    document.getElementById('ai-drawer-close')?.addEventListener('click', closeAiDrawer);
    document.getElementById('ai-drawer-backdrop')?.addEventListener('click', closeAiDrawer);
    document.getElementById('ai-reset-btn')?.addEventListener('click', resetAiConversation);
    document.getElementById('floating-ai-btn')?.addEventListener('click', () => openAiWithFocus(null));

    const form = document.getElementById('ai-chat-form');
    const input = document.getElementById('ai-chat-input');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input) return;
      const val = input.value;
      if (!val.trim()) return;
      input.value = '';
      sendAiQuestion(val);
    });

    document.querySelectorAll('[data-ai-quick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sendAiQuestion(btn.getAttribute('data-ai-quick'));
      });
    });

    document.getElementById('ai-gen-anim-btn')?.addEventListener('click', () => {
      generateAnimation(aiFocus);
    });

    const selBtn = document.getElementById('selection-ask-ai-btn');
    document.addEventListener('mouseup', () => {
      if (!selBtn) return;
      const sel = window.getSelection();
      const text = sel ? sel.toString().trim() : '';
      if (text.length >= 4 && text.length <= 400) {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        selBtn.style.top = `${Math.max(12, rect.top - 42)}px`;
        selBtn.style.left = `${Math.min(window.innerWidth - 180, Math.max(12, rect.left))}px`;
        selBtn.dataset.selectedText = text;
        selBtn.classList.remove('hidden');
      } else {
        selBtn.classList.add('hidden');
      }
    });

    selBtn?.addEventListener('click', () => {
      const text = selBtn.dataset.selectedText || '';
      selBtn.classList.add('hidden');
      if (text) {
        openAiWithFocus({
          type: 'selection',
          id: 'selection',
          levelPath: '书页反白选取片段',
          title: `选取片段：“${text.slice(0, 22)}${text.length > 22 ? '…' : ''}”`,
          text,
        });
        sendAiQuestion(`请用白话文解释我选取的这段内容是什么意思，并举一个具体例子：“${text}”`);
      }
    });

    checkHealth();
  }

  return {
    render,
    addNode,
    attachSimulatorToQueue,
    openAiWithFocus,
    generateDeduction,
    generateAnimation,
    initAiDrawerEvents,
    showToast,
  };
})();

window.SingularitySimulator = (() => {
  const PRESETS = {
    baseline: {
      id: 'baseline',
      label: '当前惯性路径 (2026 Baseline)',
      params: { computePublic: 30, energyAbundance: 42, govTransparency: 35, bioIntegration: 38 },
    },
    oligarchy: {
      id: 'oligarchy',
      label: '极端寡头垄断',
      params: { computePublic: 10, energyAbundance: 65, govTransparency: 15, bioIntegration: 55 },
    },
    utopia: {
      id: 'utopia',
      label: '开源丰饶乌托邦',
      params: { computePublic: 88, energyAbundance: 92, govTransparency: 85, bioIntegration: 50 },
    },
    biopunk: {
      id: 'biopunk',
      label: '生物加速主义分裂',
      params: { computePublic: 40, energyAbundance: 70, govTransparency: 30, bioIntegration: 92 },
    },
  };

  const ENDGAMES = {
    constitutional: {
      id: 'constitutional',
      name: '算力宪政共和',
      shortName: '算力宪政',
      color: '#34D399',
      socialForm: '以“全民基础算力（UBC）”与开放能源网络为底座的扁平化多中心城邦联邦；物质基础近似零边际成本，公民以创意策展、科学探索与社群照护为核心生活形态。',
      legitimacy: '密码学可验证的开源算法宪法、抽签公民议会（Sortition）与即时液态民主授权，所有公共算力调度与安全护栏皆接受透明审计。',
      subjectivity: '人类保有完整的神经隐私与认知主权，AI 作为可受控的认知外骨骼辅助个体自我实现，碳基与硅基在明确伦理红线下形成互信共生。',
    },
    feudal: {
      id: 'feudal',
      name: '技术封建寡头',
      shortName: '技术封建',
      color: '#F43F5E',
      socialForm: '少数掌握太瓦级核能电网、先进晶圆与闭源超智模型的科技巨头形成“云端领主”；多数失业人口依赖平台施舍的基础娱乐与最低配给生存，社会阶层彻底固化。',
      legitimacy: '建立在“基础设施不可替代性”与“算法安全保护伞”上的事实支配权；领主通过私人仲裁协议与封闭微工厂网络取代传统民族国家司法。',
      subjectivity: '普通个体沦为“数字农奴”与多巴胺算法的注意力矿产，缺乏退出系统的物质能力；仅极少数核心工程师与资本家族享有认知增强与长寿特权。',
    },
    leviathan: {
      id: 'leviathan',
      name: '控制论计划利维坦',
      shortName: '计划利维坦',
      color: '#38BDF8',
      socialForm: '民族国家将高阶算力与核能电网全面国有化，建构零失业、零犯罪但高度标准化的超高效自动化计划经济，社会运作如同精密的巨型热力学机器。',
      legitimacy: '“极致效率、安全防御与绝对物质保障”的绩效合法性；国家通过预测性治理消除社会动荡，以稳定与秩序换取公民让渡个人自由与隐私。',
      subjectivity: '个体被纳编为系统优化函数中的参数，异议与不可预测的艺术冲动被算法视为系统噪声而温和抚平，主体性趋于平庸化与顺从化。',
    },
    archipelago: {
      id: 'archipelago',
      name: '后人类分叉群岛',
      shortName: '分叉群岛',
      color: '#C084FC',
      socialForm: '人类文明在物种与制度层面彻底分裂为互不统属的平行群岛：轨道意识上传聚落、基因增强超人城邦、离网生态原教旨部落与虚拟栖居界并存。',
      legitimacy: '高度碎片化的“退出权（Exit）与社群契约”；每个微主权群岛拥有截然不同的生物伦理、货币锚定与时间观，靠星际或网际互不侵犯条约维持脆弱和平。',
      subjectivity: '“什么是人”不再有单一答案；个体主体性呈现极端分化，增强分支与原生人类之间产生类似不同物种般的认知与情感隔阂。',
    },
  };

  let state = { ...PRESETS.baseline.params };
  let activePreset = 'baseline';

  function computeEndgames(p) {
    const c = p.computePublic / 100;
    const e = p.energyAbundance / 100;
    const g = p.govTransparency / 100;
    const b = p.bioIntegration / 100;

    const rawConstitutional =
      18 +
      52 * Math.pow(c, 1.25) * Math.pow(g, 1.15) +
      22 * e * (0.4 + 0.6 * c) -
      14 * Math.max(0, b - 0.72);

    const rawFeudal =
      20 +
      55 * Math.pow(1 - c, 1.3) * Math.pow(1 - g, 1.15) +
      18 * e * (1 - c) +
      10 * Math.max(0, b - 0.5) * (1 - c);

    const rawLeviathan =
      16 +
      42 * Math.pow(1 - g, 1.2) * (0.35 + 0.65 * e) +
      24 * (1 - Math.abs(c - 0.55) * 1.6) * (1 - g) +
      12 * (1 - b * 0.5);

    const rawArchipelago =
      14 +
      56 * Math.pow(b, 1.35) +
      18 * Math.abs(c - g) +
      12 * e * b;

    const scores = {
      constitutional: Math.max(2, rawConstitutional),
      feudal: Math.max(2, rawFeudal),
      leviathan: Math.max(2, rawLeviathan),
      archipelago: Math.max(2, rawArchipelago),
    };

    const total = Object.values(scores).reduce((acc, v) => acc + v, 0);
    const probabilities = {};
    for (const [k, v] of Object.entries(scores)) {
      probabilities[k] = Math.round((v / total) * 100);
    }

    const sum = Object.values(probabilities).reduce((a, b) => a + b, 0);
    const maxKey = Object.keys(probabilities).reduce((a, b) =>
      probabilities[a] >= probabilities[b] ? a : b
    );
    probabilities[maxKey] += 100 - sum;

    return { probabilities, dominantId: maxKey };
  }

  function renderRadarSvg(p) {
    const cx = 130;
    const cy = 125;
    const maxR = 82;
    const axes = [
      { label: '算力公有化', val: p.computePublic / 100, angle: -Math.PI / 2 },
      { label: '能源丰饶度', val: p.energyAbundance / 100, angle: 0 },
      { label: '治理透明度', val: p.govTransparency / 100, angle: Math.PI / 2 },
      { label: '生物融合度', val: p.bioIntegration / 100, angle: Math.PI },
    ];

    const gridRings = [0.25, 0.5, 0.75, 1].map((r) => {
      const pts = axes
        .map((a) => `${(cx + Math.cos(a.angle) * maxR * r).toFixed(1)},${(cy + Math.sin(a.angle) * maxR * r).toFixed(1)}`)
        .join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="1" />`;
    });

    const axisLines = axes.map((a) => {
      const x2 = (cx + Math.cos(a.angle) * maxR).toFixed(1);
      const y2 = (cy + Math.sin(a.angle) * maxR).toFixed(1);
      return `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="rgba(148,163,184,0.22)" stroke-width="1" stroke-dasharray="3 3" />`;
    });

    const dataPts = axes
      .map((a) => {
        const r = Math.max(0.08, a.val) * maxR;
        return `${(cx + Math.cos(a.angle) * r).toFixed(1)},${(cy + Math.sin(a.angle) * r).toFixed(1)}`;
      })
      .join(' ');

    const dots = axes.map((a) => {
      const r = Math.max(0.08, a.val) * maxR;
      const x = (cx + Math.cos(a.angle) * r).toFixed(1);
      const y = (cy + Math.sin(a.angle) * r).toFixed(1);
      return `<circle cx="${x}" cy="${y}" r="4" fill="#38BDF8" stroke="#07090E" stroke-width="1.5" />`;
    });

    const labels = [
      { text: `算力公有 ${p.computePublic}%`, x: cx, y: 20, anchor: 'middle' },
      { text: `能源 ${p.energyAbundance}%`, x: 224, y: cy + 4, anchor: 'start' },
      { text: `治理透明 ${p.govTransparency}%`, x: cx, y: 236, anchor: 'middle' },
      { text: `生物融合 ${p.bioIntegration}%`, x: 36, y: cy + 4, anchor: 'end' },
    ].map(
      (l) =>
        `<text x="${l.x}" y="${l.y}" text-anchor="${l.anchor}" fill="#CBD5E1" font-size="11" font-family="ui-monospace, monospace">${l.text}</text>`
    );

    return `
      <svg viewBox="0 0 260 250" class="w-full max-w-[280px] mx-auto select-none">
        <defs>
          <linearGradient id="radarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="rgba(56,189,248,0.45)" />
            <stop offset="100%" stop-color="rgba(192,132,252,0.35)" />
          </linearGradient>
        </defs>
        ${gridRings.join('')}
        ${axisLines.join('')}
        <polygon points="${dataPts}" fill="url(#radarGrad)" stroke="#38BDF8" stroke-width="2" />
        ${dots.join('')}
        ${labels.join('')}
      </svg>
    `;
  }

  function render() {
    const container = document.getElementById('simulator-section');
    if (!container) return;

    const { probabilities, dominantId } = computeEndgames(state);
    const dominant = ENDGAMES[dominantId];

    const sliders = [
      { key: 'computePublic', label: '算力公有化程度', desc: '基础算力由公共宪政/开源共享 vs. 少数寡头垄断', color: '#38BDF8' },
      { key: 'energyAbundance', label: '能源丰饶度', desc: '太瓦级核聚变/SMR 普及速度与热力学成本下降幅度', color: '#34D399' },
      { key: 'govTransparency', label: '治理算法透明度', desc: '公共决策算法可审计性与人类民主复核权强度', color: '#F59E0B' },
      { key: 'bioIntegration', label: '人机生物融合度', desc: '双向脑机接口、基因编辑与寿命延长的商业渗透率', color: '#C084FC' },
    ];

    container.innerHTML = `
      <div class="rounded-2xl border border-slate-800/80 bg-slate-900/50 backdrop-blur-xl p-6 shadow-2xl">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
          <div>
            <div class="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-sky-400">
              <i data-lucide="radar" class="w-4 h-4"></i>
              <span>ATTRACTOR SIMULATOR // 终局层：四大文明终局演化推演沙盘</span>
            </div>
            <h2 class="text-xl font-bold text-slate-100 mt-1">四大文明吸引子非线性权重模拟器</h2>
            <p class="text-xs text-slate-400 mt-1">调整四项关键系统参数，观察 2045+ 后稀缺文明秩序的相变收敛概率。</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${Object.values(PRESETS)
              .map(
                (preset) => `
                <button data-preset="${preset.id}" class="px-3 py-1.5 rounded-lg text-xs font-medium transition border ${
                  activePreset === preset.id
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }">
                  ${preset.label}
                </button>`
              )
              .join('')}
            <button id="sim-deduce-btn" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 border border-amber-500/40 text-amber-200 hover:bg-amber-500/25 transition flex items-center gap-1.5">
              <i data-lucide="book-open-text" class="w-3.5 h-3.5"></i>
              生成具体推演文本
            </button>
            <button id="sim-ask-ai-btn" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 transition flex items-center gap-1.5">
              <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
              AI 解释当前推演
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          <div class="lg:col-span-4 space-y-4">
            ${sliders
              .map(
                (s) => `
              <div class="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm font-semibold text-slate-200">${s.label}</span>
                  <span class="text-sm font-mono font-bold" style="color:${s.color}">${state[s.key]}</span>
                </div>
                <p class="text-[11px] text-slate-400 mb-2">${s.desc}</p>
                <input type="range" min="0" max="100" value="${state[s.key]}" data-slider="${s.key}"
                  class="w-full accent-sky-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg" />
              </div>
            `
              )
              .join('')}
          </div>

          <div class="lg:col-span-4 flex flex-col justify-between p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <div>
              <div class="text-xs font-mono text-slate-400 uppercase tracking-wider mb-1 text-center">参数拓扑雷达</div>
              ${renderRadarSvg(state)}
            </div>
            <div class="space-y-2.5 mt-3 pt-3 border-t border-slate-800/80">
              ${Object.values(ENDGAMES)
                .map((eg) => {
                  const pct = probabilities[eg.id];
                  const isDom = eg.id === dominantId;
                  return `
                  <div>
                    <div class="flex justify-between text-xs mb-1">
                      <span class="${isDom ? 'font-bold text-slate-100' : 'text-slate-400'}">${eg.name}</span>
                      <span class="font-mono font-semibold" style="color:${eg.color}">${pct}%</span>
                    </div>
                    <div class="h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                      <div class="h-full rounded-full transition-all duration-300" style="width:${pct}%; background:${eg.color}"></div>
                    </div>
                  </div>`;
                })
                .join('')}
            </div>
          </div>

          <div class="lg:col-span-4 p-5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <span class="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border" style="color:${dominant.color}; border-color:${dominant.color}55; background:${dominant.color}18">
                  主导吸引子 // ${probabilities[dominantId]}%
                </span>
                <button id="sim-queue-btn" class="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1">
                  <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
                  加入研讨队列
                </button>
              </div>
              <h3 class="text-xl font-bold text-slate-100 mb-4" style="color:${dominant.color}">${dominant.name}</h3>
              <div class="space-y-3 text-xs leading-relaxed">
                <div class="p-3 rounded-lg bg-slate-900/70 border border-slate-800/70">
                  <div class="text-slate-400 font-semibold mb-1">社会形态</div>
                  <p class="text-slate-200">${dominant.socialForm}</p>
                </div>
                <div class="p-3 rounded-lg bg-slate-900/70 border border-slate-800/70">
                  <div class="text-slate-400 font-semibold mb-1">合法性来源</div>
                  <p class="text-slate-200">${dominant.legitimacy}</p>
                </div>
                <div class="p-3 rounded-lg bg-slate-900/70 border border-slate-800/70">
                  <div class="text-slate-400 font-semibold mb-1">个体与主体性处境</div>
                  <p class="text-slate-200">${dominant.subjectivity}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-slider]').forEach((input) => {
      input.addEventListener('input', (e) => {
        const key = e.target.getAttribute('data-slider');
        state[key] = Number(e.target.value);
        activePreset = null;
        render();
      });
    });

    container.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-preset');
        if (PRESETS[id]) {
          state = { ...PRESETS[id].params };
          activePreset = id;
          render();
        }
      });
    });

    document.getElementById('sim-queue-btn')?.addEventListener('click', () => {
      window.SingularityWorkbench?.attachSimulatorToQueue(getSnapshot());
    });

    document.getElementById('sim-ask-ai-btn')?.addEventListener('click', () => {
      window.SingularityWorkbench?.openAiWithFocus({
        type: 'simulator',
        id: `sim-${dominantId}`,
        levelPath: `卷四·终局推演层 / ${dominant.name}`,
        title: `终局推演：${dominant.name} (${probabilities[dominantId]}%)`,
        snapshot: getSnapshot(),
      });
    });

    document.getElementById('sim-deduce-btn')?.addEventListener('click', () => {
      window.SingularityWorkbench?.generateDeduction({
        type: 'simulator',
        id: `sim-${dominantId}`,
        levelPath: `卷四·终局推演层 / ${dominant.name}`,
        title: `终局推演：${dominant.name} (${probabilities[dominantId]}%)`,
        snapshot: getSnapshot(),
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }

  function getSnapshot() {
    const { probabilities, dominantId } = computeEndgames(state);
    return {
      params: { ...state },
      probabilities,
      dominant: ENDGAMES[dominantId],
      presetLabel: activePreset ? PRESETS[activePreset].label : '自定义参数组合',
    };
  }

  return { render, getSnapshot };
})();

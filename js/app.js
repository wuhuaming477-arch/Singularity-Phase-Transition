window.SingularityAppState = {
  activeEngineId: null,
  activeDimensionId: 'all',
  activePhaseId: 'p1',
  filterPhase: 'all',
  filterRisk: 'all',
  searchQuery: '',
  viewMode: 'anatomy',
  activeCascadeId: 'cas-1',
};

window.SingularityApp = (() => {
  const RISK_META = {
    critical: { label: '结构断裂 / 临界危机', short: 'CRITICAL', color: '#F43F5E', badge: 'bg-rose-500/15 text-rose-300 border-rose-500/40' },
    high: { label: '过渡摩擦 / 高风险', short: 'HIGH', color: '#F59E0B', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40' },
    paradigm: { label: '范式重构 / 新稳态', short: 'PARADIGM', color: '#34D399', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' },
  };

  const PHASE_LABELS = {
    p1: '2026–2029 P1',
    p2: '2030–2034 P2',
    p3: '2035–2040 P3',
    p4: '2041–2045+ P4',
  };

  function getData() {
    const d = window.SINGULARITY_DATA || {};
    return {
      dimensions: d.DIMENSIONS || [],
      engines: d.TECH_ENGINES || [],
      phases: d.PHASES || [],
      cascades: d.CASCADES || [],
      nodes: [...(d.NODES_PART1 || []), ...(d.NODES_PART2 || [])],
    };
  }

  function isNodeMatched(node) {
    const st = window.SingularityAppState;
    if (st.activeDimensionId !== 'all' && node.dimensionId !== st.activeDimensionId) return false;
    if (st.filterRisk !== 'all' && node.riskLevel !== st.filterRisk) return false;
    if (st.filterPhase !== 'all' && node.phase !== st.filterPhase) return false;
    if (st.activeEngineId !== null && !(node.techDrivers || []).includes(st.activeEngineId)) return false;
    if (st.searchQuery.trim()) {
      const q = st.searchQuery.trim().toLowerCase();
      const hay = [
        node.id,
        node.title,
        node.oldParadigm,
        node.disruptionMechanism,
        node.transitionRisk,
        node.newOrder,
        node.powerGame,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function renderEngines() {
    const container = document.getElementById('engines-section');
    if (!container) return;
    const { engines, dimensions } = getData();
    const activeId = window.SingularityAppState.activeEngineId;
    const activeEng = engines.find((e) => e.id === activeId);

    container.innerHTML = `
      <div class="book-folio rounded-2xl border border-amber-500/20 bg-[#0D111A]/90 backdrop-blur-xl p-6 shadow-2xl">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5 pb-4 border-b border-stone-800/80">
          <div>
            <div class="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-400">
              <i data-lucide="cpu" class="w-4 h-4"></i>
              <span>VOLUME I // 第一层抽象 · 六大技术奇点合流引擎</span>
            </div>
            <h2 class="text-xl font-bold text-stone-100 mt-1 font-serif-title">卷一：奇点引擎底座（点击锁定冲击维度，或生成具体推演章节）</h2>
          </div>
          ${
            activeEng
              ? `<button id="clear-engine-btn" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 self-start">
                  取消引擎锁定 (${activeEng.code})
                </button>`
              : `<span class="text-xs font-mono text-stone-500">当前模式：全书卷首总纲</span>`
          }
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          ${engines
            .map((eng) => {
              const isSelected = eng.id === activeId;
              return `
              <div data-engine-card="${eng.id}" class="cursor-pointer rounded-xl p-5 border transition-all duration-200 flex flex-col justify-between ${
                isSelected
                  ? 'bg-stone-950/95 border-amber-400/70 shadow-[0_0_24px_rgba(245,158,11,0.16)]'
                  : 'bg-stone-950/65 border-stone-800/80 hover:border-stone-700 hover:bg-stone-950/85'
              }">
                <div>
                  <div class="flex items-start justify-between gap-2 mb-2.5">
                    <div class="flex items-center gap-2.5">
                      <span class="w-9 h-9 rounded-lg flex items-center justify-center border shrink-0" style="background:${eng.color}18; border-color:${eng.color}55; color:${eng.color}">
                        <i data-lucide="${eng.icon}" class="w-4 h-4"></i>
                      </span>
                      <div>
                        <div class="text-[10px] font-mono tracking-wider" style="color:${eng.color}">${eng.code} · ${eng.enName}</div>
                        <h3 class="text-base font-bold text-stone-100 leading-tight font-serif-title">${eng.name}</h3>
                      </div>
                    </div>
                  </div>
                  <p class="text-xs font-medium text-amber-200/90 mb-3">${eng.tagline}</p>
                  <div class="space-y-2 text-xs leading-relaxed mb-3 font-serif-prose">
                    <div class="p-2.5 rounded-lg bg-stone-900/70 border border-stone-800/80">
                      <span class="text-[11px] font-mono text-sky-400 font-semibold">系统动力学耦合：</span>
                      <span class="text-stone-300">${eng.systemDynamics}</span>
                    </div>
                    <div class="p-2.5 rounded-lg bg-stone-900/70 border border-stone-800/80">
                      <span class="text-[11px] font-mono text-amber-400 font-semibold">人文社科张力：</span>
                      <span class="text-stone-300">${eng.humanitiesTension}</span>
                    </div>
                  </div>
                </div>
                <div class="pt-3 border-t border-stone-800/70 space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap gap-1">
                      ${eng.impactedDimensions
                        .map((did) => {
                          const dim = dimensions.find((d) => d.id === did);
                          return `<span class="px-1.5 py-0.5 rounded text-[10px] font-mono bg-stone-900 text-stone-300 border border-stone-800">${dim ? dim.shortTitle : did}</span>`;
                        })
                        .join('')}
                    </div>
                    <span class="text-[11px] font-mono ${isSelected ? 'text-amber-400' : 'text-stone-500'}">${isSelected ? '● 已锁定高亮' : '点击锁定冲击节点'}</span>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <button data-deduce-engine="${eng.id}" class="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 border border-amber-500/40 text-amber-200 hover:bg-amber-500/25 flex items-center gap-1.5">
                      <i data-lucide="book-open-text" class="w-3.5 h-3.5"></i>
                      生成具体推演文本
                    </button>
                    <button data-ask-engine="${eng.id}" class="px-2.5 py-1.5 rounded-lg text-[11px] bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25 flex items-center gap-1">
                      <i data-lucide="sparkles" class="w-3 h-3"></i>
                      AI 白话解释
                    </button>
                  </div>
                </div>
              </div>`;
            })
            .join('')}
        </div>

        ${
          activeEng
            ? `
          <div class="mt-5 p-5 rounded-xl bg-stone-950/85 border border-amber-500/35 grid grid-cols-1 lg:grid-cols-2 gap-4 font-serif-prose">
            <div class="p-4 rounded-lg bg-stone-900/70 border border-stone-800">
              <div class="text-xs font-mono text-sky-400 mb-1.5 flex items-center gap-1.5">
                <i data-lucide="git-branch" class="w-3.5 h-3.5"></i>
                系统动力学耦合机制 (${activeEng.code})
              </div>
              <p class="text-xs text-stone-200 leading-relaxed">${activeEng.systemDynamics}</p>
            </div>
            <div class="p-4 rounded-lg bg-stone-900/70 border border-stone-800">
              <div class="text-xs font-mono text-amber-400 mb-1.5 flex items-center gap-1.5">
                <i data-lucide="scale" class="w-3.5 h-3.5"></i>
                人文社科张力与合法性冲击
              </div>
              <p class="text-xs text-stone-200 leading-relaxed">${activeEng.humanitiesTension}</p>
            </div>
          </div>`
            : ''
        }
      </div>
    `;

    container.querySelectorAll('[data-engine-card]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-ask-engine]') || e.target.closest('[data-deduce-engine]')) return;
        const id = Number(card.getAttribute('data-engine-card'));
        window.SingularityAppState.activeEngineId =
          window.SingularityAppState.activeEngineId === id ? null : id;
        renderEngines();
        renderArchitecture();
      });
    });

    container.querySelectorAll('[data-ask-engine]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = Number(btn.getAttribute('data-ask-engine'));
        const eng = engines.find((x) => x.id === id);
        if (eng && window.SingularityWorkbench) {
          window.SingularityWorkbench.openAiWithFocus({
            type: 'engine',
            id: eng.id,
            levelPath: `卷一·奇点引擎层 / ${eng.code} ${eng.name}`,
            title: `${eng.code} ${eng.name}`,
          });
        }
      });
    });

    container.querySelectorAll('[data-deduce-engine]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = Number(btn.getAttribute('data-deduce-engine'));
        const eng = engines.find((x) => x.id === id);
        if (eng && window.SingularityWorkbench) {
          window.SingularityWorkbench.generateDeduction({
            type: 'engine',
            id: eng.id,
            levelPath: `卷一·奇点引擎层 / ${eng.code} ${eng.name}`,
            title: `${eng.code} ${eng.name}`,
          });
        }
      });
    });

    document.getElementById('clear-engine-btn')?.addEventListener('click', () => {
      window.SingularityAppState.activeEngineId = null;
      renderEngines();
      renderArchitecture();
    });

    if (window.lucide) window.lucide.createIcons();
  }

  function renderArchitecture() {
    const container = document.getElementById('architecture-section');
    if (!container) return;
    const { dimensions, nodes, engines } = getData();
    const st = window.SingularityAppState;
    const matchedNodes = nodes.filter(isNodeMatched);
    const activeDim = dimensions.find((d) => d.id === st.activeDimensionId);

    container.innerHTML = `
      <div class="book-folio rounded-2xl border border-amber-500/20 bg-[#0D111A]/90 backdrop-blur-xl p-6 shadow-2xl">
        <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-5 border-b border-stone-800/80">
          <div>
            <div class="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-400">
              <i data-lucide="layers" class="w-4 h-4"></i>
              <span>VOLUME II // 第二层（10 章宏观维度）→ 第三层（${nodes.length} 节微观结构）</span>
            </div>
            <h2 class="text-xl font-bold text-stone-100 mt-1 font-serif-title">卷二：文明十维解剖树与微观章节矩阵</h2>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="relative">
              <i data-lucide="search" class="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input id="node-search-input" type="text" value="${st.searchQuery.replace(/"/g, '&quot;')}" placeholder="即时检索书稿关键词..."
                class="pl-8 pr-3 py-1.5 rounded-lg bg-stone-950/80 border border-stone-800 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-amber-400 w-44 sm:w-56" />
            </div>

            <select id="risk-filter-select" class="px-2.5 py-1.5 rounded-lg bg-stone-950/80 border border-stone-800 text-xs text-stone-200 focus:outline-none focus:border-amber-400">
              <option value="all" ${st.filterRisk === 'all' ? 'selected' : ''}>全部风险等级</option>
              <option value="critical" ${st.filterRisk === 'critical' ? 'selected' : ''}>CRITICAL 结构断裂</option>
              <option value="high" ${st.filterRisk === 'high' ? 'selected' : ''}>HIGH 过渡摩擦</option>
              <option value="paradigm" ${st.filterRisk === 'paradigm' ? 'selected' : ''}>PARADIGM 新稳态</option>
            </select>

            <select id="phase-filter-select" class="px-2.5 py-1.5 rounded-lg bg-stone-950/80 border border-stone-800 text-xs text-stone-200 focus:outline-none focus:border-amber-400">
              <option value="all" ${st.filterPhase === 'all' ? 'selected' : ''}>全部相变阶段</option>
              <option value="p1" ${st.filterPhase === 'p1' ? 'selected' : ''}>P1 (2026–2029)</option>
              <option value="p2" ${st.filterPhase === 'p2' ? 'selected' : ''}>P2 (2030–2034)</option>
              <option value="p3" ${st.filterPhase === 'p3' ? 'selected' : ''}>P3 (2035–2040)</option>
              <option value="p4" ${st.filterPhase === 'p4' ? 'selected' : ''}>P4 (2041–2045+)</option>
            </select>

            <div class="inline-flex rounded-lg bg-stone-950 p-0.5 border border-stone-800">
              <button data-view-mode="anatomy" class="px-3 py-1 rounded-md text-xs font-medium transition ${
                st.viewMode === 'anatomy' ? 'bg-amber-500/20 text-amber-200' : 'text-stone-400 hover:text-stone-200'
              }">深度解剖视图</button>
              <button data-view-mode="matrix" class="px-3 py-1 rounded-md text-xs font-medium transition ${
                st.viewMode === 'matrix' ? 'bg-amber-500/20 text-amber-200' : 'text-stone-400 hover:text-stone-200'
              }">全景拓扑矩阵</button>
            </div>
          </div>
        </div>

        <!-- 10 大宏观维度章目录 -->
        <div class="flex flex-wrap gap-2 py-4 border-b border-stone-800/60">
          <button data-dim-btn="all" class="px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
            st.activeDimensionId === 'all'
              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
              : 'bg-stone-950/60 border-stone-800 text-stone-400 hover:text-stone-200'
          }">全书十章总览 (${matchedNodes.length}/${nodes.length})</button>
          ${dimensions
            .map((dim) => {
              const isEngImpacted =
                st.activeEngineId !== null &&
                engines.find((e) => e.id === st.activeEngineId)?.impactedDimensions.includes(dim.id);
              const active = st.activeDimensionId === dim.id;
              return `
              <button data-dim-btn="${dim.id}" class="px-3 py-1.5 rounded-lg text-xs font-medium border transition flex items-center gap-1.5 ${
                active
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : isEngImpacted
                  ? 'bg-sky-500/10 border-sky-400/50 text-sky-200'
                  : 'bg-stone-950/60 border-stone-800 text-stone-400 hover:text-stone-200'
              }">
                <span class="w-2 h-2 rounded-full" style="background:${dim.color}"></span>
                <span>第${dim.index}章 · ${dim.shortTitle}</span>
              </button>`;
            })
            .join('')}
        </div>

        ${
          activeDim
            ? `
          <div class="mt-4 p-4 rounded-xl bg-stone-950/80 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div class="text-[11px] font-mono text-amber-400">CHAPTER ${activeDim.index} // 第二层宏观维度</div>
              <div class="text-base font-bold text-stone-100 font-serif-title mt-0.5">第 ${activeDim.index} 章：${activeDim.title}（下辖 ${activeDim.count} 个微观节）</div>
            </div>
            <div class="flex flex-wrap gap-2 shrink-0">
              <button id="dim-deduce-btn" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 border border-amber-400/50 text-amber-200 hover:bg-amber-500/30 flex items-center gap-1.5">
                <i data-lucide="book-open-text" class="w-3.5 h-3.5"></i>
                生成本章具体推演文本
              </button>
              <button id="dim-ask-ai-btn" class="px-3 py-1.5 rounded-lg text-xs bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 flex items-center gap-1.5">
                <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                AI 白话概览本章
              </button>
            </div>
          </div>`
            : ''
        }

        <div class="mt-5">
          ${
            st.viewMode === 'matrix'
              ? renderMatrixView(dimensions, nodes, matchedNodes)
              : renderAnatomyView(dimensions, matchedNodes)
          }
        </div>
      </div>
    `;

    const searchInput = document.getElementById('node-search-input');
    searchInput?.addEventListener('input', (e) => {
      window.SingularityAppState.searchQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderArchitecture();
      const el = document.getElementById('node-search-input');
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });

    document.getElementById('risk-filter-select')?.addEventListener('change', (e) => {
      window.SingularityAppState.filterRisk = e.target.value;
      renderArchitecture();
    });

    document.getElementById('phase-filter-select')?.addEventListener('change', (e) => {
      window.SingularityAppState.filterPhase = e.target.value;
      renderArchitecture();
    });

    container.querySelectorAll('[data-view-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SingularityAppState.viewMode = btn.getAttribute('data-view-mode');
        renderArchitecture();
      });
    });

    container.querySelectorAll('[data-dim-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SingularityAppState.activeDimensionId = btn.getAttribute('data-dim-btn');
        renderArchitecture();
      });
    });

    document.getElementById('dim-deduce-btn')?.addEventListener('click', () => {
      if (activeDim && window.SingularityWorkbench) {
        window.SingularityWorkbench.generateDeduction({
          type: 'dimension',
          id: activeDim.id,
          levelPath: `卷二·宏观维度层 / 第 ${activeDim.index} 章 ${activeDim.title}`,
          title: `第 ${activeDim.index} 章：${activeDim.title}`,
        });
      }
    });

    document.getElementById('dim-ask-ai-btn')?.addEventListener('click', () => {
      if (activeDim && window.SingularityWorkbench) {
        window.SingularityWorkbench.openAiWithFocus({
          type: 'dimension',
          id: activeDim.id,
          levelPath: `卷二·宏观维度层 / 第 ${activeDim.index} 章 ${activeDim.title}`,
          title: `第 ${activeDim.index} 章：${activeDim.title}`,
        });
      }
    });

    container.querySelectorAll('[data-open-node]').forEach((el) => {
      el.addEventListener('click', () => {
        openNodeModal(el.getAttribute('data-open-node'));
      });
    });

    container.querySelectorAll('[data-queue-node]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.SingularityWorkbench?.addNode(btn.getAttribute('data-queue-node'));
      });
    });

    container.querySelectorAll('[data-ai-node]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nid = btn.getAttribute('data-ai-node');
        const node = nodes.find((n) => n.id === nid);
        const dim = dimensions.find((d) => d.id === node?.dimensionId);
        if (node && window.SingularityWorkbench) {
          window.SingularityWorkbench.openAiWithFocus({
            type: 'node',
            id: node.id,
            levelPath: `卷二 / 第${dim ? dim.index : ''}章 ${dim ? dim.shortTitle : ''} / ${node.id} ${node.title}`,
            title: `${node.id} ${node.title}`,
          });
        }
      });
    });

    container.querySelectorAll('[data-deduce-node]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nid = btn.getAttribute('data-deduce-node');
        const node = nodes.find((n) => n.id === nid);
        const dim = dimensions.find((d) => d.id === node?.dimensionId);
        if (node && window.SingularityWorkbench) {
          window.SingularityWorkbench.generateDeduction({
            type: 'node',
            id: node.id,
            levelPath: `卷二 / 第${dim ? dim.index : ''}章 ${dim ? dim.shortTitle : ''} / ${node.id} ${node.title}`,
            title: `${node.id} ${node.title}`,
          });
        }
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }

  function renderAnatomyView(dimensions, matchedNodes) {
    if (matchedNodes.length === 0) {
      return `<div class="p-10 text-center text-sm text-stone-400 border border-dashed border-stone-800 rounded-xl">找不到符合当前筛选条件的微观节点，请放宽搜索关键词或重设引擎/风险筛选。</div>`;
    }

    return `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        ${matchedNodes
          .map((node) => {
            const dim = dimensions.find((d) => d.id === node.dimensionId);
            const risk = RISK_META[node.riskLevel] || RISK_META.high;
            return `
            <div data-open-node="${node.id}" class="cursor-pointer group rounded-xl p-5 bg-stone-950/75 border border-stone-800/90 hover:border-amber-400/60 hover:bg-stone-950/95 transition flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 mb-2">
                  <span class="text-[11px] font-mono text-stone-400 flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full" style="background:${dim?.color || '#38BDF8'}"></span>
                    ${node.id.toUpperCase()} · 第${dim ? dim.index : ''}章 ${dim ? dim.title : ''}
                  </span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-stone-900 text-stone-300 border border-stone-800">${PHASE_LABELS[node.phase] || node.phase}</span>
                    <span class="px-2 py-0.5 rounded text-[10px] font-mono border ${risk.badge}">${risk.short}</span>
                  </div>
                </div>
                <h3 class="text-base font-bold text-stone-100 group-hover:text-amber-300 transition mb-3 font-serif-title">${node.title}</h3>
                <div class="space-y-2 text-xs leading-relaxed mb-4 font-serif-prose">
                  <div class="p-2.5 rounded-lg bg-stone-900/60 border border-stone-800/70">
                    <span class="text-stone-400 font-semibold">旧秩序范式：</span>
                    <span class="text-stone-300">${node.oldParadigm}</span>
                  </div>
                  <div class="p-2.5 rounded-lg bg-sky-500/5 border border-sky-500/20">
                    <span class="text-sky-300 font-semibold">系统动力学颠覆：</span>
                    <span class="text-stone-200">${node.disruptionMechanism}</span>
                  </div>
                  <div class="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/20">
                    <span class="text-rose-300 font-semibold">过渡期断裂风险：</span>
                    <span class="text-stone-200">${node.transitionRisk}</span>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div class="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                      <div class="text-emerald-300 font-semibold mb-0.5">新秩序稳态</div>
                      <p class="text-stone-300">${node.newOrder}</p>
                    </div>
                    <div class="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20">
                      <div class="text-amber-300 font-semibold mb-0.5">人文与权力博弈</div>
                      <p class="text-stone-300">${node.powerGame}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div class="pt-3 border-t border-stone-800/70 flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap gap-1.5">
                  <button data-deduce-node="${node.id}" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 border border-amber-500/40 text-amber-200 hover:bg-amber-500/25 flex items-center gap-1">
                    <i data-lucide="book-open-text" class="w-3.5 h-3.5"></i>
                    生成具体推演文本
                  </button>
                  <button data-ai-node="${node.id}" class="px-2.5 py-1.5 rounded-lg text-[11px] bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25 flex items-center gap-1">
                    <i data-lucide="sparkles" class="w-3 h-3"></i>
                    AI 解释
                  </button>
                </div>
                <div class="flex items-center gap-2">
                  <button data-queue-node="${node.id}" class="px-2.5 py-1.5 rounded-lg text-[11px] bg-stone-900 border border-stone-700 text-stone-300 hover:text-amber-300 flex items-center gap-1">
                    <i data-lucide="plus" class="w-3 h-3"></i>
                    研讨
                  </button>
                  <span class="text-xs text-amber-400 group-hover:translate-x-0.5 transition">详情 →</span>
                </div>
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `;
  }

  function renderMatrixView(dimensions, allNodes, matchedNodes) {
    const matchedSet = new Set(matchedNodes.map((n) => n.id));
    return `
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
        ${dimensions
          .map((dim) => {
            const dimNodes = allNodes.filter((n) => n.dimensionId === dim.id);
            return `
            <div class="rounded-xl p-3 bg-stone-950/70 border border-stone-800/80">
              <div class="flex items-center justify-between gap-1.5 pb-2 mb-2.5 border-b border-stone-800/80">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${dim.color}"></span>
                  <div class="text-xs font-bold text-stone-200 truncate">第${dim.index}章 · ${dim.shortTitle}</div>
                </div>
              </div>
              <div class="space-y-1.5">
                ${dimNodes
                  .map((n) => {
                    const risk = RISK_META[n.riskLevel] || RISK_META.high;
                    const isMatch = matchedSet.has(n.id);
                    return `
                    <button data-open-node="${n.id}" class="w-full text-left px-2.5 py-1.5 rounded-lg border text-[11px] transition flex items-center justify-between gap-1.5 ${
                      isMatch
                        ? 'bg-stone-900/90 border-stone-700/80 text-stone-200 hover:border-amber-400'
                        : 'bg-stone-950/30 border-stone-900 text-stone-600 opacity-40'
                    }">
                      <span class="truncate">${n.title}</span>
                      <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${risk.color}"></span>
                    </button>`;
                  })
                  .join('')}
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `;
  }

  function renderTimelineAndCascades() {
    const container = document.getElementById('timeline-section');
    if (!container) return;
    const { phases, cascades } = getData();
    const st = window.SingularityAppState;
    const activePhase = phases.find((p) => p.id === st.activePhaseId) || phases[0];
    const activeCascade = cascades.find((c) => c.id === st.activeCascadeId) || cascades[0];

    container.innerHTML = `
      <div class="book-folio rounded-2xl border border-amber-500/20 bg-[#0D111A]/90 backdrop-blur-xl p-6 shadow-2xl space-y-8">
        <div>
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5 pb-4 border-b border-stone-800/80">
            <div>
              <div class="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-400">
                <i data-lucide="clock" class="w-4 h-4"></i>
                <span>VOLUME III // 相变编年层 · 2026–2045+ 四阶段文明相变时间轴</span>
              </div>
              <h2 class="text-xl font-bold text-stone-100 mt-1 font-serif-title">卷三：相变临界指标、系统警报与跨系统骨牌链</h2>
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="timeline-filter-btn" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500/15 border border-sky-500/40 text-sky-300 hover:bg-sky-500/25">
                筛选此阶段节点 (${activePhase.years})
              </button>
              <button id="timeline-deduce-btn" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 border border-amber-500/40 text-amber-200 hover:bg-amber-500/25 flex items-center gap-1.5">
                <i data-lucide="book-open-text" class="w-3.5 h-3.5"></i>
                生成具体推演文本
              </button>
              <button id="timeline-ask-ai-btn" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 flex items-center gap-1.5">
                <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                AI 解释此阶段
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            ${phases
              .map(
                (ph) => `
              <button data-phase-tab="${ph.id}" class="text-left p-3.5 rounded-xl border transition ${
                ph.id === activePhase.id
                  ? 'bg-stone-950/95 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                  : 'bg-stone-950/50 border-stone-800 hover:border-stone-700'
              }">
                <div class="text-[10px] font-mono font-bold" style="color:${ph.color}">${ph.code} · ${ph.years}</div>
                <div class="text-sm font-bold text-stone-100 mt-0.5 font-serif-title">${ph.title}</div>
                <div class="text-[11px] text-stone-400 mt-1 line-clamp-1">${ph.subtitle}</div>
              </button>`
              )
              .join('')}
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 p-5 rounded-xl bg-stone-950/75 border border-stone-800 font-serif-prose">
            <div class="space-y-3">
              <div class="p-3.5 rounded-lg bg-stone-900/70 border border-stone-800/80">
                <div class="text-xs font-mono text-sky-400 mb-1.5">转折指标 (Tipping Indicators)</div>
                <ul class="space-y-1.5 text-xs text-stone-200 list-disc pl-4">
                  ${activePhase.tippingIndicators.map((t) => `<li>${t}</li>`).join('')}
                </ul>
              </div>
              <div class="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30">
                <div class="text-xs font-mono text-rose-400 mb-1">系统性危机警报</div>
                <p class="text-xs text-stone-200 leading-relaxed">${activePhase.systemicCrisis}</p>
              </div>
            </div>
            <div class="space-y-3">
              <div class="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                <div class="text-xs font-mono text-emerald-400 mb-1">制度补丁与对策</div>
                <p class="text-xs text-stone-200 leading-relaxed">${activePhase.institutionalPatch}</p>
              </div>
              <div class="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
                <div class="text-xs font-mono text-amber-400 mb-1">人文与社会结构冲击</div>
                <p class="text-xs text-stone-200 leading-relaxed">${activePhase.humanitiesImpact}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="pt-6 border-t border-stone-800/80">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div>
              <div class="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-rose-400">
                <i data-lucide="git-commit-horizontal" class="w-4 h-4"></i>
                <span>CROSS-SYSTEM CASCADES // 5 条跨系统骨牌效应链（点击节点跳转详情）</span>
              </div>
              <h3 class="text-lg font-bold text-stone-100 mt-1 font-serif-title">${activeCascade.title}</h3>
              <p class="text-xs text-stone-400 mt-0.5 font-serif-prose">${activeCascade.summary}</p>
            </div>
            <div class="flex flex-wrap gap-2 self-start shrink-0">
              <button id="cascade-deduce-btn" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 border border-amber-500/40 text-amber-200 hover:bg-amber-500/25 flex items-center gap-1.5">
                <i data-lucide="book-open-text" class="w-3.5 h-3.5"></i>
                生成具体推演文本
              </button>
              <button id="cascade-ask-ai-btn" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 flex items-center gap-1.5">
                <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                AI 解释此骨牌链
              </button>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 mb-4">
            ${cascades
              .map(
                (c, i) => `
              <button data-cascade-tab="${c.id}" class="px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                c.id === activeCascade.id
                  ? 'bg-rose-500/15 border-rose-400/60 text-rose-200'
                  : 'bg-stone-950/60 border-stone-800 text-stone-400 hover:text-stone-200'
              }">骨牌链 ${i + 1}</button>`
              )
              .join('')}
          </div>

          <div class="p-4 rounded-xl bg-stone-950/80 border border-stone-800 overflow-x-auto">
            ${renderCascadeSvg(activeCascade)}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-phase-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SingularityAppState.activePhaseId = btn.getAttribute('data-phase-tab');
        renderTimelineAndCascades();
      });
    });

    container.querySelectorAll('[data-cascade-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SingularityAppState.activeCascadeId = btn.getAttribute('data-cascade-tab');
        renderTimelineAndCascades();
      });
    });

    container.querySelectorAll('[data-cascade-node]').forEach((g) => {
      g.addEventListener('click', () => {
        openNodeModal(g.getAttribute('data-cascade-node'));
      });
    });

    document.getElementById('timeline-filter-btn')?.addEventListener('click', () => {
      window.SingularityAppState.filterPhase = activePhase.id;
      renderArchitecture();
      document.getElementById('architecture-section')?.scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('timeline-ask-ai-btn')?.addEventListener('click', () => {
      window.SingularityWorkbench?.openAiWithFocus({
        type: 'phase',
        id: activePhase.id,
        levelPath: `卷三·相变编年层 / ${activePhase.code} (${activePhase.years}) ${activePhase.title}`,
        title: `${activePhase.code} (${activePhase.years}) ${activePhase.title}`,
      });
    });

    document.getElementById('timeline-deduce-btn')?.addEventListener('click', () => {
      window.SingularityWorkbench?.generateDeduction({
        type: 'phase',
        id: activePhase.id,
        levelPath: `卷三·相变编年层 / ${activePhase.code} (${activePhase.years}) ${activePhase.title}`,
        title: `${activePhase.code} (${activePhase.years}) ${activePhase.title}`,
      });
    });

    document.getElementById('cascade-ask-ai-btn')?.addEventListener('click', () => {
      window.SingularityWorkbench?.openAiWithFocus({
        type: 'cascade',
        id: activeCascade.id,
        levelPath: `卷三·跨系统骨牌层 / ${activeCascade.title}`,
        title: activeCascade.title,
      });
    });

    document.getElementById('cascade-deduce-btn')?.addEventListener('click', () => {
      window.SingularityWorkbench?.generateDeduction({
        type: 'cascade',
        id: activeCascade.id,
        levelPath: `卷三·跨系统骨牌层 / ${activeCascade.title}`,
        title: activeCascade.title,
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }

  function renderCascadeSvg(cascade) {
    const width = 920;
    const height = 136;
    const stepX = 180;
    const startX = 95;
    const cy = 68;

    const lines = cascade.nodes
      .slice(0, -1)
      .map((_, i) => {
        const x1 = startX + i * stepX + 68;
        const x2 = startX + (i + 1) * stepX - 68;
        return `
          <line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="${cascade.color}" stroke-width="2" stroke-dasharray="4 3" />
          <polygon points="${x2},${cy} ${x2 - 7},${cy - 4} ${x2 - 7},${cy + 4}" fill="${cascade.color}" />
        `;
      })
      .join('');

    const boxes = cascade.nodes
      .map((n, i) => {
        const cx = startX + i * stepX;
        return `
        <g data-cascade-node="${n.nodeId}" class="cursor-pointer group">
          <rect x="${cx - 68}" y="${cy - 34}" width="136" height="68" rx="10" fill="#0F172A" stroke="${cascade.color}" stroke-opacity="0.65" stroke-width="1.5" />
          <text x="${cx}" y="${cy - 12}" text-anchor="middle" fill="${cascade.color}" font-size="10" font-family="ui-monospace, monospace">${n.role} · ${n.nodeId}</text>
          <text x="${cx}" y="${cy + 10}" text-anchor="middle" fill="#F1F5F9" font-size="12" font-weight="bold">${n.label}</text>
          <text x="${cx}" y="${cy + 25}" text-anchor="middle" fill="#64748B" font-size="9">点击查看节点 →</text>
        </g>`;
      })
      .join('');

    return `
      <svg viewBox="0 0 ${width} ${height}" class="w-full min-w-[760px] h-auto select-none">
        ${lines}
        ${boxes}
      </svg>
    `;
  }

  function openNodeModal(nodeId) {
    const { nodes, dimensions, engines } = getData();
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;

    const dim = dimensions.find((d) => d.id === node.dimensionId);
    const risk = RISK_META[node.riskLevel] || RISK_META.high;
    const driverEngines = (node.techDrivers || [])
      .map((tid) => engines.find((e) => e.id === tid))
      .filter(Boolean);

    const modal = document.getElementById('node-modal');
    const body = document.getElementById('node-modal-body');
    if (!modal || !body) return;

    const levelPath = `卷二 / 第${dim ? dim.index : ''}章 ${dim ? dim.shortTitle : ''} / ${node.id} ${node.title}`;

    body.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-stone-800">
        <div>
          <div class="flex items-center gap-2 text-xs font-mono text-stone-400">
            <span class="px-2 py-0.5 rounded bg-stone-900 border border-stone-700 text-amber-300">${node.id.toUpperCase()}</span>
            <span>${dim ? `第${dim.index}章 · ${dim.title}` : ''}</span>
            <span>·</span>
            <span>${PHASE_LABELS[node.phase] || node.phase}</span>
          </div>
          <h3 class="text-xl font-bold text-stone-100 mt-1.5 font-serif-title">${node.title}</h3>
        </div>
        <span class="px-3 py-1 rounded-full text-xs font-mono border ${risk.badge}">${risk.label}</span>
      </div>

      <div class="flex flex-wrap items-center gap-2 my-4">
        <span class="text-xs text-stone-400">驱动奇点引擎：</span>
        ${driverEngines
          .map(
            (e) =>
              `<span class="px-2 py-0.5 rounded-md text-[11px] font-mono border" style="color:${e.color}; border-color:${e.color}55; background:${e.color}15">${e.code} ${e.name}</span>`
          )
          .join('')}
      </div>

      <div class="space-y-3 text-xs leading-relaxed font-serif-prose">
        <div class="p-3.5 rounded-xl bg-stone-950/70 border border-stone-800">
          <div class="text-stone-400 font-semibold mb-1">1. 旧秩序范式 (Old Paradigm)</div>
          <p class="text-stone-200">${node.oldParadigm}</p>
        </div>
        <div class="p-3.5 rounded-xl bg-sky-500/10 border border-sky-500/30">
          <div class="text-sky-300 font-semibold mb-1">2. 系统动力学颠覆机制 (Disruption Mechanism)</div>
          <p class="text-stone-200">${node.disruptionMechanism}</p>
        </div>
        <div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30">
          <div class="text-rose-300 font-semibold mb-1">3. 过渡期断裂风险 (Transition Risk)</div>
          <p class="text-stone-200">${node.transitionRisk}</p>
        </div>
        <div class="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
          <div class="text-emerald-300 font-semibold mb-1">4. 新秩序稳态 (New Order Attractor)</div>
          <p class="text-stone-200">${node.newOrder}</p>
        </div>
        <div class="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <div class="text-amber-300 font-semibold mb-1">5. 人文社科权力博弈 (Power & Legitimacy Game)</div>
          <p class="text-stone-200">${node.powerGame}</p>
        </div>
      </div>

      <div class="mt-5 pt-4 border-t border-stone-800 flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap gap-2">
          <button id="modal-deduce-btn" class="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500/20 border border-amber-400/50 text-amber-200 hover:bg-amber-500/30 transition flex items-center gap-1.5">
            <i data-lucide="book-open-text" class="w-4 h-4"></i>
            生成具体推演文本
          </button>
          <button id="modal-ai-explain-btn" class="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30 transition flex items-center gap-1.5">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            AI 白话解释此节点
          </button>
        </div>
        <button id="modal-queue-btn" class="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500/20 border border-sky-400/50 text-sky-200 hover:bg-sky-500/30 transition flex items-center gap-1.5">
          <i data-lucide="plus-circle" class="w-4 h-4"></i>
          加入研讨队列
        </button>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');

    document.getElementById('modal-queue-btn')?.addEventListener('click', () => {
      window.SingularityWorkbench?.addNode(node.id);
    });
    document.getElementById('modal-ai-explain-btn')?.addEventListener('click', () => {
      closeNodeModal();
      window.SingularityWorkbench?.openAiWithFocus({
        type: 'node',
        id: node.id,
        levelPath,
        title: `${node.id} ${node.title}`,
      });
    });
    document.getElementById('modal-deduce-btn')?.addEventListener('click', () => {
      closeNodeModal();
      window.SingularityWorkbench?.generateDeduction({
        type: 'node',
        id: node.id,
        levelPath,
        title: `${node.id} ${node.title}`,
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }

  function closeNodeModal() {
    const modal = document.getElementById('node-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function init() {
    renderEngines();
    renderArchitecture();
    renderTimelineAndCascades();
    window.SingularitySimulator?.render();
    window.SingularityWorkbench?.render();
    window.SingularityWorkbench?.initAiDrawerEvents();

    document.getElementById('node-modal-close')?.addEventListener('click', closeNodeModal);
    document.getElementById('node-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'node-modal') closeNodeModal();
    });

    if (window.lucide) window.lucide.createIcons();
  }

  return { init, openNodeModal, closeNodeModal };
})();

document.addEventListener('DOMContentLoaded', () => {
  window.SingularityApp.init();
});

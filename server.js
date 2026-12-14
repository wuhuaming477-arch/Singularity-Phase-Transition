import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 載入 .env 檔案（Node 24 內建或手動解析）
function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(__dirname, '.env'));

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
// 單次請求的最大輸出 token 數（原先未設定，走模型預設值，長文容易被 max_output_tokens 截斷）
const MAX_OUTPUT_TOKENS = Number(process.env.GEMINI_MAX_OUTPUT_TOKENS || 8192);

// ===== 單實例保護（PID 鎖檔案） =====
const LOCK_FILE = path.join(__dirname, 'server.pid');

function isProcessAlive(pid) {
  if (!pid) return false;
  try {
    // signal 0 不會真的傳送訊號，僅用於探測進程是否存在
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function acquireSingleInstanceLock() {
  try {
    if (fs.existsSync(LOCK_FILE)) {
      const existingPid = Number(fs.readFileSync(LOCK_FILE, 'utf-8').trim());
      if (existingPid && existingPid !== process.pid && isProcessAlive(existingPid)) {
        console.error(
          `\n[單實例保護] 偵測到另一個實例正在運行 (PID ${existingPid})，本次啟動已中止。\n`
        );
        return false;
      }
      // 殘留的過期鎖檔案，清理後繼續
      fs.unlinkSync(LOCK_FILE);
    }
    fs.writeFileSync(LOCK_FILE, String(process.pid), 'utf-8');
    return true;
  } catch (err) {
    console.error('[單實例保護] 鎖檔案處理失敗：', err.message);
    return true; // 發生異常時不阻塞啟動，交由端口綁定兜底
  }
}

function releaseSingleInstanceLock() {
  try {
    if (fs.existsSync(LOCK_FILE)) {
      const ownerPid = Number(fs.readFileSync(LOCK_FILE, 'utf-8').trim());
      if (ownerPid === process.pid) fs.unlinkSync(LOCK_FILE);
    }
  } catch {
    /* 忽略清理異常 */
  }
}

function getApiKey() {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  if (!key || key === 'your_google_api_key_here') return '';
  return key.trim();
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

async function handleAiStream(req, res) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return sendJson(res, 400, {
      error: 'MISSING_API_KEY',
      message: '尚未在 .env 文件中配置有效的 GEMINI_API_KEY 或 GOOGLE_API_KEY。请编辑项目根目录的 .env 后重试。',
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: err.message });
  }

  const {
    prompt,
    systemInstruction,
    previousInteractionId,
    continuationToken,
    model = DEFAULT_MODEL,
  } = body;

  // 續寫（帶 continuationToken）時允許沒有新的 prompt
  const hasPrompt = typeof prompt === 'string' && prompt.trim().length > 0;
  if (!hasPrompt && !continuationToken) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: '缺少 prompt 内容。' });
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  });

  const writeSse = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const ai = new GoogleGenAI({ apiKey });
    const params = {
      model: model || DEFAULT_MODEL,
      stream: true,
      // 調高單次輸出上限，減少長文被截斷的機率
      generation_config: { max_output_tokens: MAX_OUTPUT_TOKENS },
    };

    if (hasPrompt) {
      params.input = prompt;
    }
    if (systemInstruction) {
      params.system_instruction = systemInstruction;
    }
    if (previousInteractionId) {
      params.previous_interaction_id = previousInteractionId;
    }
    // 手動續寫：回傳上一次截斷時的 continuation_token
    if (continuationToken) {
      params.continuation_token = continuationToken;
    }

    const stream = await ai.interactions.create(params);

    // automatic_continuation 預設開啟，SDK 會自動跨越 requires_continuation 的多個 hop，
    // 因此必須以「最後一個」interaction.completed 的 status 為準，而非把第一個當成結束。
    let interactionId = null;
    let lastStatus = null;
    let lastUsage = null;
    let lastContinuationToken = null;
    let sawError = false;
    let errorMessage = '';
    for await (const event of stream) {
      if (event.event_type === 'interaction.created') {
        interactionId = event.interaction?.id || null;
        if (interactionId) {
          writeSse('meta', { interactionId });
        }
      } else if (event.event_type === 'step.delta') {
        if (event.delta?.type === 'text' && event.delta.text) {
          writeSse('delta', { text: event.delta.text });
        }
      } else if (event.event_type === 'interaction.completed') {
        interactionId = event.interaction?.id || interactionId;
        lastStatus = event.interaction?.status || lastStatus;
        lastUsage = event.interaction?.usage || lastUsage;
        lastContinuationToken = event.interaction?.continuation_token || lastContinuationToken;
      } else if (event.event_type === 'error') {
        // 串流中途的 service_unavailable / 限流等錯誤必須上報，否則前端會誤當成正常完成
        sawError = true;
        errorMessage = event.error?.message || 'Gemini 服务暂时不可用或响应中断';
      }
    }

    // 判定結束狀態：乾淨 completed → done；其餘（長度截斷 / 中途打斷）→ truncated，讓前端顯示「點此繼續」
    const clean = lastStatus === 'completed' && !sawError;
    if (clean) {
      writeSse('done', { interactionId, usage: lastUsage });
    } else {
      writeSse('truncated', {
        interactionId,
        continuationToken: lastContinuationToken || null,
        reason: sawError ? 'interrupted' : (lastStatus || 'interrupted'),
        message: sawError ? errorMessage : '',
        usage: lastUsage,
      });
    }
    res.end();
  } catch (err) {
    console.error('[Gemini API Error]', err);
    writeSse('error', {
      message: err?.message || '调用 Gemini API 时发生未知错误',
    });
    res.end();
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);

  if (req.method === 'GET' && pathname === '/api/health') {
    const hasApiKey = Boolean(getApiKey());
    return sendJson(res, 200, {
      ok: true,
      hasApiKey,
      model: DEFAULT_MODEL,
      envFile: fs.existsSync(path.join(__dirname, '.env')),
    });
  }

  if (req.method === 'POST' && pathname === '/api/ai/stream') {
    return handleAiStream(req, res);
  }

  if (req.method === 'POST' && pathname === '/api/reports') {
    try {
      const body = await readJsonBody(req);
      const { title, content, level, focusId } = body;
      if (!content || typeof content !== 'string') {
        return sendJson(res, 400, { error: 'BAD_REQUEST', message: '缺少要保存的推演文本内容。' });
      }
      const dir = path.join(__dirname, 'saved_deductions');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const safeTitle = String(title || focusId || 'deduction')
        .replace(/[\\/:*?"<>|\s]+/g, '_')
        .slice(0, 48);
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const filename = `${stamp}_${safeTitle}.md`;
      const md = `# ${title || '奇点相变具体推演文本'}\n\n- 层级类型：${level || '通用'}\n- 焦点标识：${focusId || 'N/A'}\n- 生成时间：${new Date().toLocaleString('zh-CN')}\n\n---\n\n${content}\n`;
      fs.writeFileSync(path.join(dir, filename), md, 'utf-8');
      return sendJson(res, 200, { ok: true, filename, path: `saved_deductions/${filename}` });
    } catch (err) {
      return sendJson(res, 500, { error: 'SAVE_FAILED', message: err.message });
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }

  const safePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.normalize(path.join(__dirname, safePath));

  // 防止路徑穿越與禁止讀取 .env
  if (!resolved.startsWith(__dirname) || path.basename(resolved).startsWith('.env')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not Found');
  }

  const ext = path.extname(resolved).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
  });
  fs.createReadStream(resolved).pipe(res);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `\n[單實例保護] 端口 ${PORT} 已被占用，另一個實例可能正在運行。本次啟動已中止。\n`
    );
    releaseSingleInstanceLock();
    process.exit(0);
  }
  console.error('[伺服器錯誤]', err);
  releaseSingleInstanceLock();
  process.exit(1);
});

for (const sig of ['SIGINT', 'SIGTERM', 'exit']) {
  process.on(sig, releaseSingleInstanceLock);
}

if (!acquireSingleInstanceLock()) {
  process.exit(0);
}

server.listen(PORT, () => {
  const hasKey = Boolean(getApiKey());
  console.log(`\n[奇点相变战略沙盘] 服务器已启动: http://localhost:${PORT}`);
  console.log(`[模型] ${DEFAULT_MODEL}`);
  console.log(`[PID] ${process.pid}  (锁文件: ${path.basename(LOCK_FILE)})`);
  console.log(`[API Key 状态] ${hasKey ? '已从 .env 加载' : '尚未配置（请编辑 .env 中的 GEMINI_API_KEY）'}\n`);
});

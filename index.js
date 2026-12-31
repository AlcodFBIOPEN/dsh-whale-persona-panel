import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export const name = 'persona-panel';
export const inject = ['systemPrompt', 'webServer'];

const DAY = 24 * 60 * 60 * 1000;
const CARD_FIELDS = [
  'name', 'relation', 'gender', 'age', 'selfAddress', 'userAddress',
  'identity', 'appearance', 'personality', 'style', 'habits', 'taboos',
  'likes', 'dislikes', 'background', 'examples', 'opening', 'memory', 'digitalLife',
];
const DEFAULT_DATA_DIR = path.join(os.homedir(), '.dsh', 'persona-panel');
const STATE_ROUTE = '/api/persona-panel/state';
const ACTION_ROUTE = '/api/persona-panel/action';
const DIGITAL_LOG_ROUTE = '/api/persona-panel/digital-log';

function defaultState() {
  return {
    version: 1,
    activeCardId: 'card-her',
    user: { avatar: '' },
    chatAvatar: { enabled: false, size: 40, radius: 100, assistantGap: 6 },
    memoryCandidates: [],
    cards: [{
      id: 'card-her',
      name: '她',
      relation: '持续陪伴的助手',
      avatar: '',
      gender: '',
      age: '',
      selfAddress: '我',
      userAddress: '你',
      identity: '',
      appearance: '',
      personality: '',
      style: '',
      habits: '',
      taboos: '',
      likes: '',
      dislikes: '',
      digitalLifeEnabled: false,
      digitalLife: '',
      background: '',
      examples: '',
      opening: '',
      memory: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }],
    watch: { items: [], lastCheckedAt: 0 },
    updatedAt: Date.now(),
  };
}

function cleanText(value, max = 60000) {
  return String(value ?? '').slice(0, max);
}

function cleanAvatar(value) {
  const raw = String(value ?? '');
  if (!raw) return '';
  if (!/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(raw)) return '';
  if (raw.length > 1500000) return '';
  return raw;
}

function normalizeChatAvatar(input) {
  const number = (value, min, max, fallback) => {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.max(min, Math.min(max, Math.round(parsed)));
  };
  return {
    enabled: input?.enabled === true,
    size: number(input?.size, 24, 72, 40),
    radius: number(input?.radius, 0, 100, 100),
    assistantGap: number(input?.assistantGap, 1, 30, 6),
  };
}

function cleanCard(input, fallbackId = '') {
  const card = {};
  for (const field of CARD_FIELDS) card[field] = cleanText(input?.[field]);
  card.avatar = cleanAvatar(input?.avatar);
  let id = cleanText(input?.id).trim();
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) id = fallbackId || `card-${randomUUID().slice(0, 8)}`;
  card.id = id;
  card.digitalLifeEnabled = input?.digitalLifeEnabled === true;
  card.createdAt = Number(input?.createdAt) || Date.now();
  card.updatedAt = Date.now();
  return card;
}

function normalizeWatchItem(input) {
  const item = {
    id: cleanText(input?.id).trim() || `watch-${randomUUID().slice(0, 8)}`,
    name: cleanText(input?.name, 120).trim(),
    kind: input?.kind === 'npm' ? 'npm' : 'github',
    target: cleanText(input?.target, 300).trim(),
    url: cleanText(input?.url, 500).trim(),
    enabled: input?.enabled !== false,
    lastKey: cleanText(input?.lastKey, 200),
    lastVersion: cleanText(input?.lastVersion, 200),
    lastCommit: cleanText(input?.lastCommit, 60),
    lastCheckedAt: Number(input?.lastCheckedAt) || 0,
    lastError: cleanText(input?.lastError, 400),
    updates: Array.isArray(input?.updates) ? input.updates.filter(update => update && typeof update === 'object').slice(0, 30).map(update => ({
      id: cleanText(update.id, 80) || `u-${randomUUID().slice(0, 8)}`,
      at: Number(update.at) || Date.now(),
      from: cleanText(update.from, 200),
      to: cleanText(update.to, 200),
      summary: cleanText(update.summary, 4000),
      suggestion: cleanText(update.suggestion, 1000),
      sourceUrl: cleanText(update.sourceUrl, 500),
    })) : [],
  };
  // Earlier builds mixed package version and commit into the key. If the raw
  // package.json fetch failed once, that produced a spurious "update" when it
  // succeeded later. Commit SHA alone is the stable signal for GitHub repos.
  if (item.kind === 'github' && item.lastKey.includes('|') && item.lastCommit) item.lastKey = item.lastCommit;
  if (!item.name) item.name = item.target;
  return item;
}

function normalizeState(input) {
  const base = defaultState();
  const state = {
    version: 1,
    activeCardId: typeof input?.activeCardId === 'string' ? input.activeCardId : '',
    user: { avatar: cleanAvatar(input?.user?.avatar) },
    chatAvatar: normalizeChatAvatar(input?.chatAvatar),
    memoryCandidates: [],
    cards: [],
    watch: {
      items: [],
      lastCheckedAt: Number(input?.watch?.lastCheckedAt) || 0,
    },
    updatedAt: Number(input?.updatedAt) || Date.now(),
  };
  if (Array.isArray(input?.cards)) {
    const seen = new Set();
    for (const raw of input.cards) {
      if (!raw || typeof raw !== 'object') continue;
      const card = cleanCard(raw);
      if (seen.has(card.id)) card.id = `card-${randomUUID().slice(0, 8)}`;
      seen.add(card.id);
      state.cards.push(card);
    }
  }
  if (Array.isArray(input?.watch?.items)) {
    const seen = new Set();
    for (const raw of input.watch.items) {
      const item = normalizeWatchItem(raw);
      if (seen.has(item.id)) item.id = `watch-${randomUUID().slice(0, 8)}`;
      seen.add(item.id);
      state.watch.items.push(item);
    }
  }
  if (Array.isArray(input?.memoryCandidates)) {
    const seen = new Set();
    for (const raw of input.memoryCandidates) {
      if (!raw || typeof raw !== 'object') continue;
      const text = cleanText(raw.text, 1000).trim();
      const cardId = cleanText(raw.cardId, 80).trim();
      if (!text || !cardId || !state.cards.some(card => card.id === cardId)) continue;
      const card = state.cards.find(item => item.id === cardId);
      const item = {
        id: cleanText(raw.id, 80).trim() || `mem-${randomUUID().slice(0, 8)}`,
        cardId,
        cardName: cleanText(raw.cardName, 120).trim() || card.name || '人物卡',
        text,
        at: Number(raw.at) || Date.now(),
      };
      if (seen.has(item.id)) item.id = `mem-${randomUUID().slice(0, 8)}`;
      seen.add(item.id);
      state.memoryCandidates.push(item);
    }
  }
  if (state.cards.length === 0) state.cards = base.cards;
  if (state.watch.items.length === 0 && !Array.isArray(input?.watch?.items)) state.watch.items = base.watch.items;
  if (!state.cards.some(card => card.id === state.activeCardId)) state.activeCardId = '';
  return state;
}

function writeJsonAtomic(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}

function loadState(file) {
  try {
    return normalizeState(JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch (error) {
    if (error?.code !== 'ENOENT' && fs.existsSync(file)) {
      try { fs.copyFileSync(file, `${file}.broken-${Date.now()}`); } catch {}
    }
    const fresh = defaultState();
    try { writeJsonAtomic(file, fresh); } catch {}
    return fresh;
  }
}

function cardText(card) {
  const lines = [];
  const add = (label, key) => {
    const value = cleanText(card?.[key]).trim();
    if (value) lines.push(`${label}：${value}`);
  };
  add('名字', 'name');
  add('关系', 'relation');
  add('性别', 'gender');
  add('年龄', 'age');
  add('自称', 'selfAddress');
  add('对用户的称呼', 'userAddress');
  add('身份 / 职业', 'identity');
  add('外貌 / 形象', 'appearance');
  add('性格', 'personality');
  add('语气风格', 'style');
  add('说话习惯', 'habits');
  add('禁忌', 'taboos');
  add('喜好', 'likes');
  add('厌恶', 'dislikes');
  add('背景', 'background');
  add('示例对话', 'examples');
  add('开场白', 'opening');
  if (cleanText(card?.memory).trim()) lines.push(`长期记忆：\n${cleanText(card.memory).trim()}`);
  return lines.join('\n');
}

function promptText(state, memoryToolReady = false) {
  const card = state.cards.find(item => item.id === state.activeCardId);
  if (!card) {
    return '【人物面板】当前没有启用任何人物卡。请按默认助手的方式说话和做事，不要套用任何自定义人物设定。';
  }
  const lines = [
    '【人物面板 · 当前生效的人物卡】',
    '以下设定在本次对话和之后的任务中生效；说话、称呼、性格和做事尺度都以它为准。',
    '如果和更早的其他人物描述冲突，以这里为准。',
    cardText(card),
  ].filter(Boolean);
  if (card.digitalLifeEnabled === true) {
    const digital = cleanText(card.digitalLife).trim();
    lines.push('【数字生活】已开启。' + (digital ? `设定如下：\n${digital}` : '还没填写设定，按人物卡的性格和兴趣自行安排。'));
    lines.push('数字生活是角色在数字环境里自主安排的活动；不要为了打卡硬凑，不编造没有实际发生的经历，不主动发 QQ 消息，不自己另开新会话。');
  } else {
    lines.push('【数字生活】未开启，不进行自主数字生活。');
  }
  if (memoryToolReady) {
    lines.push('【成长记忆】每次回复结束前，检查这轮对话里有没有值得长期记住的稳定内容：例如用户明确说出的称呼偏好、习惯、喜好或厌恶、重要背景和约定，或者你自己在相处中形成并被用户认可的做事方式、喜好和界限。有的话，先调用 persona_memory 的 propose 记成一条简短候选（此时不会写入长期记忆），再用一句话告诉用户你想记什么，等用户明确确认后才调用 confirm 写入；用户没有确认就不得写入，用户拒绝就用 discard 忽略。没有值得记的内容就不要提、不要调用工具；不要记临时信息、猜测或用户没说过的内容。');
  }
  return lines.join('\n');
}

function syncBridge(state, config, logger) {
  if (config?.syncBridge !== true) return;
  const file = config?.bridgeSettings || path.join(os.homedir(), '.dsh', 'profiles', 'desktop', '.dsh', 'im-bridge', 'settings.json');
  try {
    if (!fs.existsSync(file)) return;
    const bridge = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!bridge || typeof bridge !== 'object') return;
    const others = Array.isArray(bridge.personae)
      ? bridge.personae.filter(item => !(item && typeof item.id === 'string' && item.id.startsWith('pp-')))
      : [];
    bridge.personae = others.concat(state.cards.map(card => ({
      id: `pp-${card.id}`,
      name: card.name || '人物卡',
      preset: '',
      prompt: cardText(card),
    })));
    const active = state.cards.find(card => card.id === state.activeCardId);
    if (active) bridge.activePersonaId = `pp-${active.id}`;
    else if (typeof bridge.activePersonaId === 'string' && bridge.activePersonaId.startsWith('pp-')) bridge.activePersonaId = '';
    writeJsonAtomic(file, bridge);
  } catch (error) {
    logger?.warn?.('persona panel: bridge sync failed: ' + (error?.message || error));
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > 2 * 1024 * 1024) {
        reject(new Error('请求体过大'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (error) { reject(new Error('请求体不是有效 JSON')); }
    });
    req.on('error', reject);
  });
}

function parseTarget(input) {
  const raw = cleanText(input?.target, 300).trim();
  if (!raw) return null;
  const kind = input?.kind === 'npm' || input?.kind === 'github' ? input.kind : '';
  const fromUrl = raw.match(/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/?#]|$)/i);
  if (kind !== 'npm' && fromUrl) {
    const target = `${fromUrl[1]}/${fromUrl[2]}`;
    return { kind: 'github', target, url: `https://github.com/${target}` };
  }
  if (kind === 'npm' || raw.startsWith('@') || !raw.includes('/')) {
    return { kind: 'npm', target: raw, url: `https://www.npmjs.com/package/${raw}` };
  }
  if (kind !== 'npm' && /^[\w.-]+\/[\w.-]+$/.test(raw)) {
    return { kind: 'github', target: raw, url: `https://github.com/${raw}` };
  }
  return { kind: 'npm', target: raw, url: `https://www.npmjs.com/package/${raw}` };
}

function watchSuggestion(text) {
  const value = cleanText(text);
  const persona = /(人设|人格|记忆|称呼|性格|语气|风格|提示词|对话|情绪|学习|prompt|persona|memory)/i.test(value);
  const channel = /(QQ|NapCat|OneBot|SnowCat|群聊|频道|空间|语音|图片|媒体|视频)/i.test(value);
  if (persona) return '更新内容涉及人设、记忆或对话相关功能：建议检查人物面板是否要增加对应字段，并评估是否要调整同步。';
  if (channel) return '更新主要在原插件的 QQ / 媒体通道功能，不直接影响人物面板；可以看看有没有值得借鉴的人设或记忆改动。';
  return '建议查看更新说明，判断有没有值得搬到人物面板的改进。';
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'dsh-whale-persona-panel', Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'dsh-whale-persona-panel' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

async function checkWatchItem(item) {
  if (!item || item.enabled === false) return;
  item.lastCheckedAt = Date.now();
  item.lastError = '';
  try {
    if (item.kind === 'npm') {
      const url = 'https://registry.npmjs.org/' + encodeURIComponent(item.target).replace('%40', '@');
      const data = await fetchJson(url);
      const latest = cleanText(data?.['dist-tags']?.latest, 100).trim();
      if (!latest) throw new Error('没有 latest 版本');
      const key = `npm:${latest}`;
      if (!item.lastKey) {
        item.lastVersion = latest;
        item.lastKey = key;
      } else if (item.lastKey !== key) {
        const summary = `npm 包 ${item.target} 发布新版本 ${latest}`;
        item.updates.unshift({
          id: `u-${randomUUID().slice(0, 8)}`,
          at: Date.now(),
          from: item.lastVersion || '未知',
          to: latest,
          summary,
          suggestion: watchSuggestion(summary),
          sourceUrl: item.url,
        });
        item.lastVersion = latest;
        item.lastKey = key;
      }
      return;
    }
    const repo = item.target;
    let release = null;
    try { release = await fetchJson(`https://api.github.com/repos/${repo}/releases/latest`); } catch {}
    let info = null;
    try { info = await fetchJson(`https://api.github.com/repos/${repo}`); } catch {}
    let commit = null;
    try {
      const commits = await fetchJson(`https://api.github.com/repos/${repo}/commits?per_page=1`);
      commit = Array.isArray(commits) ? commits[0] : null;
    } catch {}
    const branch = info?.default_branch || 'main';
    let pkg = null;
    try { pkg = JSON.parse(await fetchText(`https://raw.githubusercontent.com/${repo}/${branch}/package.json`)); } catch {}
    const version = cleanText(pkg?.version || release?.tag_name, 120).trim();
    const sha = cleanText(commit?.sha, 40).slice(0, 10);
    const label = [version, sha].filter(Boolean).join(' @ ') || '未知版本';
    const key = sha || (version ? `v:${version}` : '');
    if (!item.lastKey) {
      item.lastVersion = label;
      item.lastKey = key;
      item.lastCommit = sha;
    } else if (item.lastKey !== key) {
      let summary = '';
      try {
        const log = await fetchText(`https://raw.githubusercontent.com/${repo}/${branch}/CHANGELOG.md`);
        summary = log.slice(0, 2000);
      } catch {}
      if (!summary && release?.body) summary = cleanText(release.body, 2000);
      if (!summary && commit?.commit?.message) summary = cleanText(commit.commit.message, 800);
      if (!summary) summary = '有新的提交或发布，但没有可读的更新说明。';
      item.updates.unshift({
        id: `u-${randomUUID().slice(0, 8)}`,
        at: Date.now(),
        from: item.lastVersion || '未知',
        to: label,
        summary,
        suggestion: watchSuggestion(summary),
        sourceUrl: item.url || `https://github.com/${repo}`,
      });
      item.lastVersion = label;
      item.lastKey = key;
      item.lastCommit = sha;
    }
    item.lastVersion = label;
    item.lastCommit = sha;
  } catch (error) {
    item.lastError = cleanText(error?.message || error, 300);
  }
}

export function apply(ctx, config = {}) {
  const dataDir = config.dataDir || DEFAULT_DATA_DIR;
  const stateFile = path.join(dataDir, 'state.json');
  const digitalLogFile = path.join(dataDir, '数字生活', '日志.md');
  const legacySessionsFile = path.join(dataDir, '数字生活', '旧会话清单.json');
  let marketTarget = '';
  try {
    const manifest = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
    marketTarget = cleanText(manifest.name, 200).trim();
  } catch {}
  marketTarget = cleanText(config.marketTarget, 200).trim() || marketTarget;
  let state = loadState(stateFile);
  let checking = null;

  const save = () => {
    state.updatedAt = Date.now();
    writeJsonAtomic(stateFile, state);
    syncBridge(state, config, ctx.logger);
  };
  try { syncBridge(state, config, ctx.logger); } catch {}

  const activeCard = () => state.cards.find(card => card.id === state.activeCardId) || null;
  const proposeMemory = text => {
    const card = activeCard();
    if (!card) return { ok: false, error: '当前没有启用人物卡，无法记录成长记忆候选。' };
    const cleaned = cleanText(text, 800).trim().replace(/\s+/g, ' ');
    if (!cleaned) return { ok: false, error: '候选内容为空。' };
    const existing = state.memoryCandidates.find(item => item.cardId === card.id && item.text === cleaned);
    if (existing) return { ok: true, duplicate: true, candidate: existing };
    if (cleanText(card.memory).includes(cleaned)) return { ok: true, alreadyRemembered: true, cardName: card.name, text: cleaned };
    const item = { id: `mem-${randomUUID().slice(0, 8)}`, cardId: card.id, cardName: card.name || '人物卡', text: cleaned, at: Date.now() };
    state.memoryCandidates.unshift(item);
    state.memoryCandidates = state.memoryCandidates.slice(0, 30);
    save();
    return { ok: true, candidate: item };
  };
  const confirmMemory = id => {
    const item = state.memoryCandidates.find(candidate => candidate.id === id);
    if (!item) return { ok: false, error: '找不到这条待确认候选。' };
    const card = state.cards.find(candidate => candidate.id === item.cardId);
    if (!card) {
      state.memoryCandidates = state.memoryCandidates.filter(candidate => candidate.id !== id);
      save();
      return { ok: false, error: '这张人物卡已不存在，候选已移除。' };
    }
    if (!cleanText(card.memory).includes(item.text)) {
      card.memory = [cleanText(card.memory).trimEnd(), `- ${item.text}`].filter(Boolean).join('\n');
      card.updatedAt = Date.now();
    }
    state.memoryCandidates = state.memoryCandidates.filter(candidate => candidate.id !== id);
    save();
    return { ok: true, cardId: card.id, cardName: card.name, text: item.text };
  };
  const discardMemory = id => {
    const item = state.memoryCandidates.find(candidate => candidate.id === id);
    if (!item) return { ok: false, error: '找不到这条待确认候选。' };
    state.memoryCandidates = state.memoryCandidates.filter(candidate => candidate.id !== id);
    save();
    return { ok: true, text: item.text };
  };

  let memoryToolReady = false;
  const hostTools = typeof ctx.get === 'function' ? ctx.get('tools') : undefined;
  if (hostTools && typeof hostTools.register === 'function') {
    const stopMemoryTool = hostTools.register({
      name: 'persona_memory',
      description: '人物面板的成长记忆。聊天中出现值得长期记住的稳定内容时，先用 propose 记成候选（此时不会写入长期记忆），并告诉用户你想记什么；用户明确确认后才用 confirm 写入候选所属的人物卡；用户拒绝就用 discard 忽略。list 查看当前启用人物卡、长期记忆和待确认候选。一次只处理一条。',
      parameters: {
        type: 'object',
        additionalProperties: false,
        properties: {
          action: { type: 'string', enum: ['propose', 'confirm', 'discard', 'list'], description: 'propose=记成待确认候选；confirm=用户确认后写入长期记忆；discard=用户拒绝后忽略；list=查看当前候选和长期记忆。' },
          text: { type: 'string', description: 'propose 用：一条简短、确定、值得长期保留的内容。' },
          id: { type: 'string', description: 'confirm/discard 用：候选 id，来自 propose 或 list。' },
        },
        required: ['action'],
      },
      output: {
        schema: { type: 'string' },
        render: (_args, value) => [{ type: 'text', text: String(value) }],
      },
      async execute(args, exec) {
        if (exec?.signal?.aborted) throw new Error('操作已取消');
        const action = cleanText(args?.action, 30);
        if (action === 'propose') {
          const result = proposeMemory(args?.text);
          if (!result.ok) throw new Error(result.error);
          if (result.alreadyRemembered) return `这条内容已在「${result.cardName}」的长期记忆中，无需重复提议。`;
          if (result.duplicate) return `这条候选已在待确认列表中（${result.candidate.id}），请等用户确认。`;
          return `已记成待确认候选（还没有写入长期记忆）：[${result.candidate.id}] ${result.candidate.text}。请把这条内容告诉用户并等待确认；用户明确同意后再调用 confirm。`;
        }
        if (action === 'confirm') {
          const id = cleanText(args?.id, 80).trim();
          if (!id) throw new Error('confirm 需要候选 id');
          const result = confirmMemory(id);
          if (!result.ok) throw new Error(result.error);
          return `已写入「${result.cardName}」的长期记忆：${result.text}`;
        }
        if (action === 'discard') {
          const id = cleanText(args?.id, 80).trim();
          if (!id) throw new Error('discard 需要候选 id');
          const result = discardMemory(id);
          if (!result.ok) throw new Error(result.error);
          return `已忽略候选：${result.text}`;
        }
        if (action === 'list') {
          const card = activeCard();
          const lines = [`当前启用人物卡：${card ? (card.name || '未命名') : '无'}`];
          if (card) {
            const memory = cleanText(card.memory).trim();
            lines.push(memory ? `长期记忆：\n${memory}` : '长期记忆：暂无');
          }
          const items = state.memoryCandidates || [];
          lines.push(items.length
            ? `待确认候选（${items.length}）：\n${items.map(item => `[${item.id}]（${item.cardName || '人物卡'}）${item.text}`).join('\n')}`
            : '待确认候选：无');
          return lines.join('\n').slice(0, 9000);
        }
        throw new Error('未知 action：' + action);
      },
    });
    if (typeof stopMemoryTool === 'function') ctx.effect(() => stopMemoryTool);
    memoryToolReady = true;
    ctx.logger?.info?.('persona panel: persona_memory tool registered');
  } else {
    ctx.logger?.warn?.('persona panel: tools service unavailable; persona_memory tool not registered');
  }

  ctx.effect(() => ctx.systemPrompt.section({
    name: 'persona-panel:active-card',
    order: 10300,
    interpolate: false,
    text: () => promptText(state, memoryToolReady),
    replacement: '人物面板的人物卡已更新。',
    retirement: '人物面板的人物卡已停用。',
  }), 'persona panel: active card prompt');

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: STATE_ROUTE,
    auth: 'required',
    handler: async (_req, res) => {
      sendJson(res, 200, { ok: true, state, dataDir, marketTarget });
    },
  }), 'persona panel: state route');

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: DIGITAL_LOG_ROUTE,
    auth: 'required',
    handler: async (_req, res) => {
      let text = '';
      try { text = fs.readFileSync(digitalLogFile, 'utf8'); } catch {}
      sendJson(res, 200, { ok: true, text });
    },
  }), 'persona panel: digital life log route');

  const archiveLegacySessions = async () => {
    if (!fs.existsSync(legacySessionsFile)) return;
    let ids = [];
    try { ids = JSON.parse(fs.readFileSync(legacySessionsFile, 'utf8')); } catch { return; }
    if (!Array.isArray(ids) || ids.length === 0) return;
    const workspace = typeof ctx.get === 'function' ? ctx.get('workspaceController') : undefined;
    if (!workspace) {
      ctx.logger?.warn?.('persona panel: workspaceController unavailable; legacy digital-life sessions not archived');
      return;
    }
    const failed = [];
    let done = 0;
    for (const sessionId of ids.map(String)) {
      try {
        if (typeof workspace.unpinSession !== 'function' || typeof workspace.archiveSession !== 'function') {
          throw new Error('workspace archive API unavailable');
        }
        await workspace.unpinSession({ sessionId });
        await workspace.archiveSession({ sessionId });
        done++;
      } catch (error) {
        failed.push({ sessionId, error: cleanText(error?.message || error, 200) });
      }
    }
    if (failed.length === 0) {
      fs.renameSync(legacySessionsFile, legacySessionsFile.replace(/\.json$/i, '.done.json'));
      ctx.logger?.info?.('persona panel: archived legacy digital-life sessions: ' + done);
    } else {
      ctx.logger?.warn?.('persona panel: legacy digital-life archive partially failed: ' + JSON.stringify(failed));
    }
  };
  void archiveLegacySessions().catch(error => ctx.logger?.warn?.('persona panel: archive legacy sessions failed: ' + (error?.message || error)));

  const runWatch = async () => {
    if (checking) return checking;
    checking = (async () => {
      for (const item of state.watch.items) {
        if (item.enabled !== false) await checkWatchItem(item);
      }
      state.watch.lastCheckedAt = Date.now();
      save();
    })();
    try { await checking; } finally { checking = null; }
  };

  const handleAction = async body => {
    const action = cleanText(body?.action, 60);
    if (action === 'save-card') {
      const incoming = body?.card && typeof body.card === 'object' ? body.card : {};
      const existing = state.cards.find(card => card.id === incoming.id);
      const card = cleanCard(incoming, existing ? existing.id : '');
      if (existing) state.cards = state.cards.map(item => item.id === existing.id ? card : item);
      else state.cards.push(card);
      save();
      return { ok: true, state, cardId: card.id };
    }
    if (action === 'confirm-memory') {
      const result = confirmMemory(cleanText(body?.id, 80));
      if (!result.ok) return result;
      return { ok: true, state, message: `已写入「${result.cardName}」的长期记忆。` };
    }
    if (action === 'discard-memory') {
      const result = discardMemory(cleanText(body?.id, 80));
      if (!result.ok) return result;
      return { ok: true, state };
    }
    if (action === 'set-active') {
      const id = cleanText(body?.id, 80);
      state.activeCardId = state.cards.some(card => card.id === id) ? id : '';
      save();
      return { ok: true, state };
    }
    if (action === 'save-user') {
      const avatar = cleanAvatar(body?.avatar);
      if (body?.avatar && !avatar) return { ok: false, error: '头像图片无效' };
      state.user = { ...(state.user || {}), avatar };
      save();
      return { ok: true, state };
    }
    if (action === 'save-chat-avatar') {
      state.chatAvatar = normalizeChatAvatar(body?.chatAvatar);
      save();
      return { ok: true, state };
    }
    if (action === 'delete-card') {
      const id = cleanText(body?.id, 80);
      state.cards = state.cards.filter(card => card.id !== id);
      if (state.activeCardId === id) state.activeCardId = '';
      save();
      return { ok: true, state };
    }
    if (action === 'add-watch') {
      const parsed = parseTarget(body);
      if (!parsed) return { ok: false, error: '请填写 GitHub 仓库（owner/repo）或 npm 包名' };
      if (state.watch.items.some(item => item.kind === parsed.kind && item.target === parsed.target)) {
        return { ok: false, error: '这个插件已经在关注列表里了' };
      }
      const item = normalizeWatchItem({
        id: `watch-${randomUUID().slice(0, 8)}`,
        name: cleanText(body?.name, 120).trim() || parsed.target,
        kind: parsed.kind,
        target: parsed.target,
        url: parsed.url,
        enabled: true,
      });
      state.watch.items.push(item);
      save();
      return { ok: true, state };
    }
    if (action === 'remove-watch') {
      const id = cleanText(body?.id, 80);
      state.watch.items = state.watch.items.filter(item => item.id !== id);
      save();
      return { ok: true, state };
    }
    if (action === 'check-watch') {
      await runWatch();
      return { ok: true, state };
    }
    return { ok: false, error: `未知操作：${action}` };
  };

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ACTION_ROUTE,
    auth: 'required',
    handler: async (req, res) => {
      if (req.method !== 'POST') {
        sendJson(res, 405, { ok: false, error: '只支持 POST' });
        return;
      }
      try {
        const body = await readBody(req);
        const result = await handleAction(body);
        sendJson(res, result.ok ? 200 : 400, { ...result, dataDir, marketTarget });
      } catch (error) {
        sendJson(res, 400, { ok: false, error: cleanText(error?.message || error, 300) });
      }
    },
  }), 'persona panel: action route');

  const hours = Math.min(24 * 7, Math.max(1, Number(config.checkIntervalHours) || 24));
  ctx.effect(() => {
    const tick = () => {
      if (Date.now() - (state.watch.lastCheckedAt || 0) >= hours * 60 * 60 * 1000) {
        void runWatch().catch(error => ctx.logger?.warn?.('persona panel: watch check failed: ' + (error?.message || error)));
      }
    };
    const first = setTimeout(tick, 5000);
    const timer = setInterval(tick, Math.min(DAY, Math.max(60000, hours * 60 * 60 * 1000)));
    return () => { clearTimeout(first); clearInterval(timer); };
  }, 'persona panel: watch timer');
}

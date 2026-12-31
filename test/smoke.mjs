import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { apply } from '../index.js';

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'persona-panel-test-'));
let section = null;
const routes = {};
const tools = new Map();
const toolsService = {
  register(definition) {
    tools.set(definition.name, definition);
    return () => tools.delete(definition.name);
  },
};
const ctx = {
  effect(fn) { return fn(); },
  systemPrompt: { section(definition) { section = definition; return () => {}; } },
  webServer: { register(route) { routes[route.path] = route; return () => {}; } },
  get(name) { return name === 'tools' ? toolsService : undefined; },
  logger: { warn: (...args) => console.warn(...args) },
};
apply(ctx, { dataDir: temp, bridgeSettings: path.join(temp, 'none.json'), syncBridge: false, checkIntervalHours: 24 });
if (!section || typeof section.text !== 'function') throw new Error('system prompt section missing');

function invoke(route, method, body) {
  return new Promise((resolve, reject) => {
    const req = new EventEmitter();
    req.method = method;
    const res = {
      status: 0,
      writeHead(status) { this.status = status; },
      end(buffer) {
        try { resolve({ status: this.status, json: JSON.parse(String(buffer)) }); }
        catch (error) { reject(error); }
      },
    };
    Promise.resolve(route.handler(req, res)).catch(reject);
    if (body !== undefined) req.emit('data', Buffer.from(JSON.stringify(body)));
    req.emit('end');
  });
}

const stateRoute = routes['/api/persona-panel/state'];
const actionRoute = routes['/api/persona-panel/action'];
if (!stateRoute || !actionRoute) throw new Error('routes missing');
const memoryTool = tools.get('persona_memory');
if (!memoryTool) throw new Error('persona_memory tool missing');
const exec = { signal: new AbortController().signal };

let result = await invoke(stateRoute, 'GET');
if (!result.json.ok || result.json.state.cards.length !== 1) throw new Error('initial state invalid');
if (!section.text().includes('名字：她')) throw new Error('default persona not injected');

result = await invoke(actionRoute, 'POST', { action: 'save-card', card: { name: '测试卡', personality: '冷静', style: '简短', memory: '测试记忆' } });
const newId = result.json.cardId;
if (!newId || result.json.state.cards.length !== 2) throw new Error('save-card failed');
result = await invoke(actionRoute, 'POST', { action: 'set-active', id: newId });
if (result.json.state.activeCardId !== newId) throw new Error('set-active failed');
const text = section.text();
if (!text.includes('名字：测试卡') || !text.includes('测试记忆') || text.includes('名字：她')) throw new Error('prompt did not switch card');
if (!text.includes('【成长记忆】')) throw new Error('growth memory guidance missing from prompt');

let toolResult = await memoryTool.execute({ action: 'propose', text: '测试成长记忆' }, exec);
if (!toolResult.includes('待确认候选')) throw new Error('memory propose did not create a candidate');
result = await invoke(stateRoute, 'GET');
if (result.json.state.memoryCandidates.length !== 1) throw new Error('memory candidate not saved');
if (result.json.state.cards.find(card => card.id === newId).memory.includes('测试成长记忆')) throw new Error('proposal must not write memory');
if (section.text().includes('测试成长记忆')) throw new Error('pending candidate leaked into system prompt');
const memoryId = result.json.state.memoryCandidates[0].id;
toolResult = await memoryTool.execute({ action: 'confirm', id: memoryId }, exec);
if (!toolResult.includes('已写入')) throw new Error('memory confirm failed');
result = await invoke(stateRoute, 'GET');
if (!result.json.state.cards.find(card => card.id === newId).memory.includes('- 测试成长记忆')) throw new Error('confirmed memory not written');
if (result.json.state.memoryCandidates.length !== 0) throw new Error('confirmed candidate not removed');
if (!section.text().includes('- 测试成长记忆')) throw new Error('confirmed memory not injected');
toolResult = await memoryTool.execute({ action: 'propose', text: '测试忽略候选' }, exec);
result = await invoke(stateRoute, 'GET');
const discardId = result.json.state.memoryCandidates[0].id;
result = await invoke(actionRoute, 'POST', { action: 'discard-memory', id: discardId });
if (!result.json.ok || result.json.state.memoryCandidates.length !== 0) throw new Error('discard-memory failed');
if (result.json.state.cards.find(card => card.id === newId).memory.includes('测试忽略候选')) throw new Error('discarded candidate was written');

const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
result = await invoke(actionRoute, 'POST', { action: 'save-card', card: { ...result.json.state.cards.find(card => card.id === newId), avatar: tinyPng } });
let saved = result.json.state.cards.find(card => card.id === newId);
if (!saved || saved.avatar !== tinyPng) throw new Error('avatar was not saved');
if (section.text().includes('data:image')) throw new Error('avatar leaked into system prompt');
result = await invoke(actionRoute, 'POST', { action: 'save-card', card: { ...saved, avatar: 'javascript:alert(1)' } });
saved = result.json.state.cards.find(card => card.id === newId);
if (saved.avatar !== '') throw new Error('invalid avatar should be rejected');

result = await invoke(actionRoute, 'POST', { action: 'save-user', avatar: tinyPng });
if (!result.json.ok || result.json.state.user.avatar !== tinyPng) throw new Error('user avatar was not saved');
if (section.text().includes('data:image')) throw new Error('user avatar leaked into system prompt');
result = await invoke(actionRoute, 'POST', { action: 'save-user', avatar: 'javascript:alert(1)' });
if (result.json.ok !== false) throw new Error('invalid user avatar should be rejected');

result = await invoke(actionRoute, 'POST', { action: 'save-chat-avatar', chatAvatar: { enabled: true, size: 100, radius: -5, assistantGap: 99 } });
const chatAvatar = result.json.state.chatAvatar;
if (!chatAvatar || chatAvatar.enabled !== true || chatAvatar.size !== 72 || chatAvatar.radius !== 0 || chatAvatar.assistantGap !== 30) throw new Error('chat avatar settings not normalized');

result = await invoke(actionRoute, 'POST', { action: 'set-active', id: null });
if (!section.text().includes('当前没有启用任何人物卡')) throw new Error('no-card prompt wrong');
result = await invoke(actionRoute, 'POST', { action: 'delete-card', id: newId });
if (result.json.state.cards.length !== 1) throw new Error('delete-card failed');

result = await invoke(actionRoute, 'POST', { action: 'add-watch', name: 'bad', target: '' });
if (result.json.ok !== false) throw new Error('empty watch target should fail');
result = await invoke(actionRoute, 'POST', { action: 'add-watch', name: 'npm 测试', target: 'left-pad' });
if (!result.json.state.watch.items.some(item => item.target === 'left-pad')) throw new Error('add-watch failed');
console.log('PERSONA PANEL SMOKE OK', { cards: result.json.state.cards.length, watchItems: result.json.state.watch.items.length });

fs.rmSync(temp, { recursive: true, force: true });
process.exit(0);

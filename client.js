window.__ModuleLoader__.load({
  id: 'dsh-whale-persona-panel',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useRef, useState } = React;

    const PANEL_ID = 'dsh-whale-persona-panel';
    const STATE_URL = '/api/persona-panel/state';
    const ACTION_URL = '/api/persona-panel/action';
    let panelDataDir = '';
    let panelMarketTarget = '';
    const EMPTY = {
      id: '', name: '', relation: '', avatar: '', gender: '', age: '', selfAddress: '', userAddress: '',
      identity: '', appearance: '', personality: '', style: '', habits: '', taboos: '',
      likes: '', dislikes: '', background: '', examples: '', opening: '', memory: '',
      digitalLifeEnabled: false, digitalLife: '',
    };
    const TOP_FIELDS = [
      ['name', '名字'], ['relation', '关系 / 定位'], ['gender', '性别'], ['age', '年龄'],
      ['selfAddress', '她怎么称呼自己'], ['userAddress', '她怎么称呼你'],
      ['identity', '身份 / 职业'], ['appearance', '外貌 / 形象'],
    ];
    const AREA_FIELDS = [
      ['personality', '性格', 2], ['style', '语气风格', 2], ['habits', '说话习惯', 2],
      ['taboos', '禁忌', 2], ['likes', '喜好', 2], ['dislikes', '厌恶 / 雷区', 2],
      ['background', '背景 / 经历', 3],
      ['examples', '示例对话', 3], ['opening', '开场白', 2],
    ];

    const CSS = `
.pp-root{--pp-accent:#2f6bff;--pp-accent-soft:#8fb2ff;height:100%;overflow:auto;padding:22px 26px 40px;box-sizing:border-box;color:var(--dsw-alias-label-primary,#e8eaf0);font:14px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--dsw-alias-bg-layer-0,transparent)}
.pp-wrap{width:100%;max-width:none;margin:0}
.pp-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:16px}
.pp-title{font-size:22px;font-weight:600;margin:0 0 4px}
.pp-sub{color:var(--dsw-alias-label-secondary,#9aa1ad);font-size:13px}
.pp-tabs{display:flex;gap:4px;border-bottom:1px solid var(--dsw-alias-border-l2,#333845);margin-bottom:14px;padding-bottom:8px}
.pp-tab{border:1px solid transparent;background:rgba(128,128,128,.12);color:inherit;border-radius:7px;padding:4px 10px;cursor:pointer;font:inherit;font-size:12.5px;line-height:1.6}
.pp-tab.on{background:rgba(128,128,128,.10);border-color:rgba(175,185,205,.45);color:inherit}
.pp-btn{border:1px solid var(--dsw-alias-border-l2,#3b4150);background:rgba(128,128,128,.10);color:inherit;border-radius:8px;padding:6px 11px;cursor:pointer;font:inherit;font-size:13px}
.pp-btn:hover{background:rgba(128,128,128,.2)}
.pp-btn.primary{background:rgba(128,128,128,.10);border-color:rgba(175,185,205,.45);color:inherit}
.pp-btn.danger{color:var(--dsw-alias-state-error-primary,#ff7b7b)}
.pp-btn:disabled{opacity:1 !important;filter:none !important;cursor:default}
.pp-btn:disabled:hover{background:rgba(128,128,128,.10)}
.pp-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:stretch}
@media (max-width:1100px){.pp-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){.pp-cards{grid-template-columns:minmax(0,1fr)}}
.pp-card{height:100%;border:1px solid var(--dsw-alias-border-l2,#333845);border-radius:10px;padding:12px;background:var(--dsw-alias-bg-layer-1,rgba(255,255,255,.035));display:flex;flex-direction:column;gap:8px;box-sizing:border-box}
.pp-card.pp-active{border-color:rgba(175,185,205,.5);box-shadow:0 0 0 1px rgba(175,185,205,.18) inset}
.pp-clickable{cursor:pointer}
.pp-clickable:hover{border-color:rgba(175,185,205,.4)}
.pp-clickable:focus-visible{outline:2px solid var(--pp-accent);outline-offset:2px}
.pp-cardhead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.pp-nameRow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.pp-cardname{font-weight:600;font-size:16px}
.pp-meta{font-size:12px;color:var(--dsw-alias-label-secondary,#9aa1ad)}
.pp-avatar{display:inline-flex;align-items:center;justify-content:center;overflow:hidden;flex:none;box-sizing:border-box;border:1px solid rgba(175,185,205,.3);border-radius:14px;background:rgba(128,128,128,.14);color:var(--dsw-alias-label-secondary,#9aa1ad);font-weight:600;line-height:1;white-space:nowrap;text-align:center}
.pp-avatar img{width:100%;height:100%;object-fit:cover;display:block}
.pp-avatar-box{display:flex;flex-direction:column;align-items:center;gap:4px;flex:none}
.pp-avatar-btn{padding:0;border:0;background:transparent;cursor:pointer;border-radius:14px;line-height:0}
.pp-avatar-btn:disabled{cursor:default;opacity:1 !important;filter:none !important}
.pp-avatar-hint{font-size:11.5px;color:var(--dsw-alias-label-secondary,#9aa1ad);white-space:nowrap}
.pp-avatar-row{display:flex;align-items:center;gap:12px;margin-bottom:12px}
.pp-cardbody{display:grid;grid-template-columns:64px minmax(0,1fr);gap:12px;align-items:start}
.pp-preview{display:flex;flex-direction:column;gap:8px;height:150px;overflow:hidden;font-size:12.5px;line-height:1.65;color:var(--dsw-alias-label-secondary,#aab1bd)}
.pp-preview-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.pp-preview-row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;align-items:start}
.pp-preview-label{flex:none;margin-top:1px;padding:1px 7px;border-radius:6px;border:1px solid rgba(175,185,205,.28);font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary,#9aa1ad);white-space:nowrap}
.pp-preview-text{min-width:0;white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary,#dfe3ea);opacity:.86;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}
.pp-clamp-1{-webkit-line-clamp:1;height:20.625px}
.pp-clamp-2{-webkit-line-clamp:2;height:41.25px}
.pp-clamp-3{-webkit-line-clamp:3;height:61.875px}
.pp-preview-empty{font-size:12px;color:var(--dsw-alias-label-secondary,#9aa1ad);opacity:.8}
.pp-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}
.pp-tag{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:11.5px;background:rgba(128,128,128,.14);color:var(--dsw-alias-label-secondary,#9aa1ad);white-space:nowrap}
.pp-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto}
.pp-switch{width:44px;height:24px;border-radius:999px;border:1px solid rgba(190,200,215,.45);background:rgba(175,185,205,.14);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:inset 0 1px 1px rgba(255,255,255,.12),0 1px 3px rgba(0,0,0,.22);position:relative;cursor:pointer;padding:0;transition:background .15s,border-color .15s;flex:none}
.pp-switch:after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.82);transition:left .15s;box-shadow:0 1px 4px rgba(0,0,0,.3),inset 0 1px 1px rgba(255,255,255,.6)}
.pp-switch.on{background:rgba(200,210,225,.26);border-color:rgba(210,220,235,.62)}
.pp-switch:disabled{opacity:1 !important;filter:none !important;cursor:default}
.pp-switch.on:after{left:22px}
.pp-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.pp-field{display:flex;flex-direction:column;gap:4px;margin-bottom:10px}
.pp-field>span{font-size:12px;color:var(--dsw-alias-label-secondary,#9aa1ad)}
.pp-input,.pp-textarea{width:100%;box-sizing:border-box;background:transparent;color:inherit;border:1px solid var(--dsw-alias-border-l2,#353b49);border-radius:8px;padding:8px 10px;font:inherit;outline:none}
.pp-textarea{resize:vertical;min-height:58px;white-space:pre-wrap}
.pp-input:focus,.pp-textarea:focus{border-color:var(--pp-accent)}
.pp-msg{padding:8px 12px;border-radius:8px;background:rgba(128,128,128,.14);margin-bottom:12px;font-size:13px}
.pp-msg.error{color:var(--dsw-alias-state-error-primary,#ff7b7b)}
.pp-help{padding:12px 14px;border-radius:10px;border:1px solid rgba(175,185,205,.25);background:rgba(128,128,128,.08);font-size:12.5px;line-height:1.65;white-space:pre-wrap;margin-bottom:14px;color:var(--dsw-alias-label-secondary,#b4bac5)}
.pp-log{white-space:pre-wrap;max-height:420px;overflow:auto;font-size:12.5px;line-height:1.65;background:rgba(128,128,128,.08);border:1px solid rgba(175,185,205,.2);border-radius:10px;padding:12px;color:var(--dsw-alias-label-secondary,#c0c6d0)}
.pp-logwrap{max-height:460px;overflow:auto;font-size:12.5px;line-height:1.65;background:rgba(128,128,128,.08);border:1px solid rgba(175,185,205,.2);border-radius:10px;padding:8px 10px;color:var(--dsw-alias-label-secondary,#c0c6d0)}
.pp-logintro{white-space:pre-wrap;padding:4px 6px 8px;border-bottom:1px dashed rgba(175,185,205,.18);margin-bottom:6px;font-size:12px;color:var(--dsw-alias-label-secondary,#9aa1ad)}
.pp-logtoggle{display:flex;align-items:center;gap:8px;width:100%;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;text-align:left;padding:5px 6px;border-radius:6px}
.pp-logtoggle:hover{background:rgba(128,128,128,.12)}
.pp-logarrow{width:12px;flex:none;opacity:.8}
.pp-logcount{margin-left:auto;font-size:11.5px;color:var(--dsw-alias-label-secondary,#9aa1ad);white-space:nowrap}
.pp-logyear>.pp-logtoggle{font-weight:600;font-size:13px}
.pp-logchildren{margin-left:10px;padding-left:10px;border-left:1px solid rgba(175,185,205,.18)}
.pp-logmonth>.pp-logtoggle{font-weight:500}
.pp-logday>.pp-logtoggle{color:var(--dsw-alias-label-primary,#e8eaf0)}
.pp-logentries{display:flex;flex-direction:column;gap:8px;padding:4px 6px 8px 14px}
.pp-logentry{border-left:2px solid rgba(175,185,205,.3);padding-left:10px}
.pp-logtitle{font-weight:500;color:var(--dsw-alias-label-primary,#e8eaf0)}
.pp-logtime{font-size:11.5px;color:var(--dsw-alias-label-secondary,#9aa1ad);margin-bottom:1px}
.pp-logbody{white-space:pre-wrap;margin-top:3px}
.pp-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.pp-chip{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:11.5px;background:rgba(128,128,128,.16);color:var(--dsw-alias-label-secondary,#9aa1ad)}
.pp-update{border-left:3px solid var(--pp-accent);padding:8px 10px;margin-top:8px;background:rgba(127,127,127,.08);border-radius:0 8px 8px 0}
.pp-pre{white-space:pre-wrap;word-break:break-word;font-size:12.5px;max-height:150px;overflow:auto;margin:6px 0 0}
.pp-candidate{border:1px solid rgba(175,185,205,.22);border-radius:10px;padding:10px 12px;margin-top:10px;background:rgba(128,128,128,.06);display:flex;flex-direction:column;gap:8px}
.pp-candidate-text{white-space:pre-wrap;word-break:break-word;line-height:1.65;font-size:13px;color:var(--dsw-alias-label-primary,#e8eaf0)}
.pp-range-row{display:grid;grid-template-columns:auto minmax(120px,1fr) auto;gap:10px;align-items:center;margin-top:8px;font-size:13px}
.pp-range-row input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:18px;margin:0;background:transparent;cursor:pointer;outline:none}
.pp-range-row input[type=range]::-webkit-slider-runnable-track{height:2px;border-radius:999px;background:rgba(200,210,225,.32);box-shadow:inset 0 1px 1px rgba(255,255,255,.12)}
.pp-range-row input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:14px;height:14px;margin-top:-6px;border-radius:50%;border:1px solid rgba(220,228,240,.65);background:rgba(255,255,255,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 1px 4px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.5)}
.pp-range-row input[type=range]:focus-visible::-webkit-slider-thumb{border-color:rgba(230,238,250,.9);box-shadow:0 0 0 2px rgba(200,210,225,.25),0 1px 4px rgba(0,0,0,.28)}
.pp-range-value{min-width:52px;text-align:right;font-size:12px;color:var(--dsw-alias-label-secondary,#9aa1ad)}
.pp-suggestion{font-size:12.5px;color:var(--pp-accent-soft);margin-top:6px}
.pp-link{color:var(--pp-accent-soft);font-size:12.5px;text-decoration:none}
.pp-link:hover{text-decoration:underline}
.pp-endnote{font-size:12px;color:var(--dsw-alias-label-secondary,#9aa1ad);margin-top:18px}
.pp-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:18px;flex-wrap:wrap}
.pp-foot .pp-endnote{margin-top:0}
`;

    async function requestState() {
      const response = await fetch(`${STATE_URL}?t=${Date.now()}`, { credentials: 'same-origin', cache: 'no-store' });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.ok === false) throw new Error(json.error || `HTTP ${response.status}`);
      if (typeof json.dataDir === 'string' && json.dataDir) panelDataDir = json.dataDir;
      if (typeof json.marketTarget === 'string' && json.marketTarget) panelMarketTarget = json.marketTarget;
      return json.state;
    }

    async function sendAction(payload) {
      const response = await fetch(ACTION_URL, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.ok === false) throw new Error(json.error || `HTTP ${response.status}`);
      if (typeof json.dataDir === 'string' && json.dataDir) panelDataDir = json.dataDir;
      if (typeof json.marketTarget === 'string' && json.marketTarget) panelMarketTarget = json.marketTarget;
      return json;
    }

    function openMarketCard() {
      const target = panelMarketTarget || 'dsh-whale-persona-panel';
      try {
        const event = new CustomEvent('dsh:market:open', {
          cancelable: true,
          detail: { action: 'install', target },
        });
        const handled = !window.dispatchEvent(event);
        if (!handled) return { ok: false, error: '没找到插件市场：请确认已安装并启用插件市场，插件上架后即可从卡片留言。' };
        return { ok: true };
      } catch (err) {
        return { ok: false, error: '打开插件市场失败：' + (err?.message || err) };
      }
    }

    const CHAT_AVATAR_DEFAULT = { enabled: false, size: 40, radius: 100, assistantGap: 6 };
    const chatAvatarStore = {
      state: null,
      wallpaperPresent: false,
      wallpaperEnabled: false,
      listeners: new Set(),
      polling: 0,
      layerStarted: false,
      autoDisabling: false,
      styleEl: null,
    };
    const CHAT_AVATAR_CSS = `
body[data-pp-avatar="on"] [data-pp-avatar-row]{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:8px}
body[data-pp-avatar="on"] [data-pp-avatar-row="user"]{grid-template-columns:minmax(0,1fr) auto}
body[data-pp-avatar="on"] [data-pp-avatar-row] > :not(.pp-chat-avatar):not([data-slot]),
body[data-pp-avatar="on"] [data-pp-avatar-row] > [data-slot] > :not(.pp-chat-avatar){grid-column:2;min-width:0}
body[data-pp-avatar="on"] [data-pp-avatar-row="user"] > :not(.pp-chat-avatar):not([data-slot]),
body[data-pp-avatar="on"] [data-pp-avatar-row="user"] > [data-slot] > :not(.pp-chat-avatar){grid-column:1}
.pp-chat-avatar{box-sizing:border-box;order:-1;grid-column:1;grid-row:1;align-self:start;flex:0 0 auto;display:flex;align-items:center;justify-content:center;width:var(--pp-avatar-size,40px);height:var(--pp-avatar-size,40px);border-radius:calc(var(--pp-avatar-round,100) * 0.5%);overflow:hidden;color:var(--dsw-alias-label-secondary,currentColor);background:var(--dsw-alias-bg-layer-1,rgba(128,128,128,0.16));border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,0.28));font-size:calc(var(--pp-avatar-size,40px) * 0.36);font-weight:600;line-height:1}
body[data-pp-avatar="on"] [data-pp-avatar-row="user"] > .pp-chat-avatar{grid-column:2}
.pp-chat-avatar__img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
.pp-chat-avatar__text{display:flex;align-items:center;justify-content:center;width:100%;height:100%;pointer-events:none}
.pp-chat-avatar--cont{visibility:hidden}
body[data-pp-avatar="on"] [data-pp-avatar-row="ai"][data-pp-avatar-cont]{grid-template-columns:minmax(0,1fr);column-gap:0}
body[data-pp-avatar="on"] [data-pp-avatar-row="ai"][data-pp-avatar-cont] > .pp-chat-avatar{position:absolute;visibility:hidden;pointer-events:none}
body[data-pp-avatar="on"] [data-pp-avatar-row="ai"][data-pp-avatar-cont] > :not(.pp-chat-avatar):not([data-slot]),
body[data-pp-avatar="on"] [data-pp-avatar-row="ai"][data-pp-avatar-cont] > [data-slot] > :not(.pp-chat-avatar){grid-column:1}
body[data-pp-avatar="on"] [data-pp-avatar-row] > img{grid-column:2;justify-self:start;order:1}
body[data-pp-avatar="on"] [data-pp-avatar-row="user"] > img{grid-column:1;justify-self:end}
body[data-pp-avatar="on"] .we-avatar{display:none !important}
`;
    const PP_AVATAR_SIDES = { user: 'user', steering: 'user', 'assistant-step': 'ai' };
    const PP_AVATAR_ROW_SELECTOR = '[data-chat-flow-kind="user"], [data-chat-flow-kind="steering"], [data-chat-flow-kind="assistant-step"]';
    const PP_AVATAR_FLOW_SELECTOR = '[data-chat-flow-kind]';
    const PP_AVATAR_ROW_ATTR = 'data-pp-avatar-row';
    const PP_AVATAR_CONT_ROW_ATTR = 'data-pp-avatar-cont';
    const PP_AVATAR_FOLD_ATTR = 'data-turn-process-hidden';
    const PP_AVATAR_TURN_ATTR = 'data-chat-turn';
    let ppAvatarObserver = null;
    let ppAvatarActive = false;
    let ppAvatarGroupRaf = 0;

    function getChatAvatarSettings() {
      return { ...CHAT_AVATAR_DEFAULT, ...(chatAvatarStore.state?.chatAvatar || {}) };
    }

    async function fetchWallpaperAvatarStatus() {
      try {
        const response = await fetch('/wallpaper-engine/settings', { credentials: 'same-origin', cache: 'no-store' });
        if (!response.ok) return { present: false, enabled: false };
        const json = await response.json().catch(() => null);
        if (!json || typeof json !== 'object') return { present: false, enabled: false };
        return { present: true, enabled: json?.settings?.avatarEnabled === true };
      } catch { return { present: false, enabled: false }; }
    }

    async function setWallpaperAvatarEnabled(enabled) {
      try {
        const response = await fetch('/wallpaper-engine/settings/mascot', {
          method: 'PUT',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ avatarEnabled: enabled === true }),
        });
        if (!response.ok) return false;
        const json = await response.json().catch(() => null);
        return !!json && json.ok !== false;
      } catch { return false; }
    }

    function notifyChatAvatarStore() {
      for (const listener of Array.from(chatAvatarStore.listeners)) {
        try { listener(); } catch {}
      }
      syncChatAvatarLayer();
    }

    async function refreshWallpaperAvatarStatus() {
      const status = await fetchWallpaperAvatarStatus();
      let changed = status.present !== chatAvatarStore.wallpaperPresent || status.enabled !== chatAvatarStore.wallpaperEnabled;
      chatAvatarStore.wallpaperPresent = status.present;
      chatAvatarStore.wallpaperEnabled = status.enabled;
      if (status.enabled && chatAvatarStore.state?.chatAvatar?.enabled === true && !chatAvatarStore.autoDisabling) {
        chatAvatarStore.autoDisabling = true;
        try {
          const nextAvatar = { ...getChatAvatarSettings(), enabled: false };
          const result = await sendAction({ action: 'save-chat-avatar', chatAvatar: nextAvatar });
          if (result.state) {
            chatAvatarStore.state = result.state;
            changed = true;
          }
        } catch {}
        finally { chatAvatarStore.autoDisabling = false; }
      }
      if (changed) notifyChatAvatarStore();
      else syncChatAvatarLayer();
    }

    function ppAvatarCurrentCard() {
      const current = chatAvatarStore.state;
      if (!current) return null;
      return (current.cards || []).find(card => card.id === current.activeCardId) || null;
    }

    function ppAvatarFillNode(node, side) {
      const card = side === 'ai' ? ppAvatarCurrentCard() : null;
      const url = side === 'user' ? String(chatAvatarStore.state?.user?.avatar || '') : String(card?.avatar || '');
      const fallback = side === 'user' ? '我' : (String(card?.name || '').trim().slice(0, 1) || '?');
      const label = side === 'user' ? '我的头像' : `${card?.name || '助手'}的头像`;
      const key = url || `text:${fallback}`;
      if (node._ppAvatarKey === key) return;
      node._ppAvatarKey = key;
      node.textContent = '';
      node.setAttribute('aria-label', label);
      if (url) {
        const img = document.createElement('img');
        img.className = 'pp-chat-avatar__img';
        img.alt = label;
        img.draggable = false;
        img.src = url;
        node.appendChild(img);
      } else {
        const span = document.createElement('span');
        span.className = 'pp-chat-avatar__text';
        span.textContent = fallback;
        node.appendChild(span);
      }
    }

    function ppAvatarNodeOf(row) {
      if (!row || !row.children) return null;
      for (let i = 0; i < row.children.length; i++) {
        const child = row.children[i];
        if (child && child.classList && child.classList.contains('pp-chat-avatar')) return child;
      }
      return null;
    }

    function ppAvatarDecorateRow(row) {
      if (!row || typeof row.getAttribute !== 'function') return false;
      const side = PP_AVATAR_SIDES[row.getAttribute('data-chat-flow-kind')];
      if (!side) return false;
      const existing = ppAvatarNodeOf(row);
      const marked = row.getAttribute(PP_AVATAR_ROW_ATTR);
      if (existing && marked === side) {
        ppAvatarFillNode(existing, side);
        return false;
      }
      if (existing) { try { existing.remove(); } catch {} }
      if (marked) { try { row.removeAttribute(PP_AVATAR_ROW_ATTR); } catch {} }
      try { row.removeAttribute(PP_AVATAR_CONT_ROW_ATTR); } catch {}
      const node = document.createElement('div');
      node.className = 'pp-chat-avatar pp-chat-avatar--' + side;
      node.setAttribute('data-pp-avatar-node', side);
      ppAvatarFillNode(node, side);
      try {
        row.setAttribute(PP_AVATAR_ROW_ATTR, side);
        row.insertBefore(node, row.firstChild);
      } catch {}
      return true;
    }

    function ppAvatarRowHidden(row) {
      if (!row || typeof row.getAttribute !== 'function') return false;
      if (row.hasAttribute && row.hasAttribute('hidden')) return true;
      if (row.getAttribute(PP_AVATAR_FOLD_ATTR) !== null) return true;
      try { return !!(row.closest && row.closest('[data-step-process-body][hidden]')); } catch { return false; }
    }

    function ppAvatarApplyGrouping() {
      if (!ppAvatarActive || typeof document.querySelectorAll !== 'function') return;
      let rows;
      try { rows = document.querySelectorAll(PP_AVATAR_FLOW_SELECTOR); } catch { return; }
      const repeatRows = Math.max(1, Math.min(30, Number(getChatAvatarSettings().assistantGap) || 6));
      let prevSide = '';
      let turn;
      let aiFacePending = true;
      let aiSince = 0;
      for (const row of rows) {
        const turnAttr = row.getAttribute(PP_AVATAR_TURN_ATTR);
        if (turnAttr !== null && turnAttr !== turn) {
          turn = turnAttr;
          aiFacePending = true;
          aiSince = 0;
        }
        const side = PP_AVATAR_SIDES[row.getAttribute('data-chat-flow-kind')];
        const hidden = ppAvatarRowHidden(row);
        const node = ppAvatarNodeOf(row);
        if (!side || !node) {
          prevSide = '';
          if (!hidden) aiSince++;
          continue;
        }
        let cont;
        if (side === 'ai') {
          const show = !hidden && (aiFacePending || aiSince >= repeatRows);
          cont = !show;
          if (!hidden) {
            if (show) { aiFacePending = false; aiSince = 0; } else aiSince++;
          }
          prevSide = 'ai';
        } else {
          cont = prevSide === 'user';
          prevSide = 'user';
          aiFacePending = true;
          aiSince = 0;
        }
        try { node.classList.toggle('pp-chat-avatar--cont', cont); } catch {}
        try {
          const collapse = cont && side === 'ai';
          if (row.hasAttribute(PP_AVATAR_CONT_ROW_ATTR) !== collapse) {
            if (collapse) row.setAttribute(PP_AVATAR_CONT_ROW_ATTR, '');
            else row.removeAttribute(PP_AVATAR_CONT_ROW_ATTR);
          }
        } catch {}
      }
    }

    function ppAvatarScheduleGrouping() {
      if (ppAvatarGroupRaf) return;
      if (typeof requestAnimationFrame !== 'function') { ppAvatarApplyGrouping(); return; }
      ppAvatarGroupRaf = requestAnimationFrame(() => {
        ppAvatarGroupRaf = 0;
        ppAvatarApplyGrouping();
      });
    }

    function ppAvatarSweep() {
      if (!ppAvatarActive || typeof document.querySelectorAll !== 'function') return;
      let rows;
      try { rows = document.querySelectorAll(PP_AVATAR_ROW_SELECTOR); } catch { return; }
      for (const row of rows) ppAvatarDecorateRow(row);
      ppAvatarApplyGrouping();
    }

    function ppAvatarOnMutations(records) {
      if (!ppAvatarActive) return;
      let decorated = false;
      let regroup = false;
      for (const record of records) {
        if (record.type === 'attributes') {
          const name = record.attributeName;
          if (name === 'hidden' || name === PP_AVATAR_FOLD_ATTR || name === PP_AVATAR_TURN_ATTR || name === 'data-chat-flow-kind' || name === 'style' || name === 'class') regroup = true;
          continue;
        }
        if (record.type !== 'childList') continue;
        const added = record.addedNodes;
        if (!added || !added.length) continue;
        for (const node of added) {
          if (!node || node.nodeType !== 1) continue;
          try {
            if (node.matches && node.matches(PP_AVATAR_ROW_SELECTOR)) {
              if (ppAvatarDecorateRow(node)) decorated = true;
              continue;
            }
            if (node.closest && node.closest('[data-pp-avatar-row]')) continue;
            const inner = node.querySelectorAll ? node.querySelectorAll(PP_AVATAR_ROW_SELECTOR) : [];
            for (const row of inner) { if (ppAvatarDecorateRow(row)) decorated = true; }
          } catch {}
        }
      }
      if (decorated || regroup) ppAvatarScheduleGrouping();
    }

    function ppAvatarStop() {
      ppAvatarActive = false;
      if (ppAvatarObserver) { try { ppAvatarObserver.disconnect(); } catch {} ppAvatarObserver = null; }
      if (ppAvatarGroupRaf) {
        try { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(ppAvatarGroupRaf); } catch {}
        ppAvatarGroupRaf = 0;
      }
      if (typeof document === 'undefined' || !document.body) return;
      const body = document.body;
      body.removeAttribute('data-pp-avatar');
      body.style.removeProperty('--pp-avatar-size');
      body.style.removeProperty('--pp-avatar-round');
      try { document.querySelectorAll('[data-pp-avatar-node]').forEach(node => node.remove()); } catch {}
      try {
        document.querySelectorAll('[data-pp-avatar-row]').forEach(row => {
          row.removeAttribute('data-pp-avatar-row');
          row.removeAttribute('data-pp-avatar-cont');
        });
      } catch {}
    }

    function ensureChatAvatarStyle() {
      if (typeof document === 'undefined' || !document.head) return;
      if (chatAvatarStore.styleEl && chatAvatarStore.styleEl.isConnected) return;
      const style = document.createElement('style');
      style.setAttribute('data-pp-chat-avatar-style', '');
      style.textContent = CHAT_AVATAR_CSS;
      document.head.appendChild(style);
      chatAvatarStore.styleEl = style;
    }

    function syncChatAvatarLayer() {
      if (typeof document === 'undefined' || !document.body || !chatAvatarStore.layerStarted) return;
      const settings = getChatAvatarSettings();
      const on = settings.enabled === true && chatAvatarStore.wallpaperEnabled !== true;
      const body = document.body;
      if (!on || typeof MutationObserver !== 'function') {
        if (ppAvatarActive || ppAvatarObserver) ppAvatarStop();
        else {
          body.removeAttribute('data-pp-avatar');
          body.style.removeProperty('--pp-avatar-size');
          body.style.removeProperty('--pp-avatar-round');
        }
        return;
      }
      body.setAttribute('data-pp-avatar', 'on');
      body.style.setProperty('--pp-avatar-size', Math.round(settings.size) + 'px');
      body.style.setProperty('--pp-avatar-round', String(Math.round(settings.radius)));
      if (!ppAvatarObserver) {
        try {
          ppAvatarObserver = new MutationObserver(ppAvatarOnMutations);
          ppAvatarObserver.observe(body, {
            childList: true, subtree: true, attributes: true,
            attributeFilter: ['hidden', PP_AVATAR_FOLD_ATTR, PP_AVATAR_TURN_ATTR, 'data-chat-flow-kind', 'style', 'class'],
          });
        } catch { ppAvatarObserver = null; }
      }
      ppAvatarActive = true;
      ppAvatarSweep();
    }

    function disposeChatAvatarLayer() {
      ppAvatarStop();
      if (chatAvatarStore.styleEl) { try { chatAvatarStore.styleEl.remove(); } catch {} chatAvatarStore.styleEl = null; }
    }

    function startChatAvatarLayer() {
      if (typeof document === 'undefined' || typeof window === 'undefined') return () => {};
      if (chatAvatarStore.layerStarted) return () => {};
      chatAvatarStore.layerStarted = true;
      ensureChatAvatarStyle();
      const load = async () => {
        try {
          chatAvatarStore.state = await requestState();
        } catch {}
        await refreshWallpaperAvatarStatus();
        notifyChatAvatarStore();
      };
      void load();
      chatAvatarStore.polling = window.setInterval(() => {
        if (!document.hidden) void refreshWallpaperAvatarStatus();
      }, 2500);
      return () => {
        chatAvatarStore.layerStarted = false;
        if (chatAvatarStore.polling) { window.clearInterval(chatAvatarStore.polling); chatAvatarStore.polling = 0; }
        disposeChatAvatarLayer();
      };
    }

    function fmtTime(ms) {
      if (!ms) return '还没检查';
      try { return new Date(ms).toLocaleString('zh-CN', { hour12: false }); } catch { return String(ms); }
    }

    function parseDigitalLog(text) {
      const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
      const introLines = [];
      const entries = [];
      let current = null;
      const heading = /^##\s+(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:\s+(\d{1,2}:\d{2}))?\s*[·・\-—:：]?\s*(.*)$/;
      for (const line of lines) {
        const match = heading.exec(line.trim());
        if (match) {
          if (current) entries.push(current);
          current = {
            year: String(match[1]),
            month: String(Number(match[2])).padStart(2, '0'),
            day: String(Number(match[3])).padStart(2, '0'),
            time: match[4] || '',
            title: (match[5] || '').trim(),
            body: [],
          };
          continue;
        }
        if (current) current.body.push(line);
        else introLines.push(line);
      }
      if (current) entries.push(current);
      const intro = introLines.filter(line => !/^#\s+/.test(line.trim())).join('\n').trim();
      const years = [];
      const yearMap = new Map();
      for (const entry of entries) {
        const item = { time: entry.time, title: entry.title, body: entry.body.join('\n').trim() };
        let year = yearMap.get(entry.year);
        if (!year) { year = { year: entry.year, months: [], monthMap: new Map() }; yearMap.set(entry.year, year); years.push(year); }
        let month = year.monthMap.get(entry.month);
        if (!month) { month = { month: entry.month, days: [], dayMap: new Map() }; year.monthMap.set(entry.month, month); year.months.push(month); }
        let day = month.dayMap.get(entry.day);
        if (!day) { day = { day: entry.day, entries: [] }; month.dayMap.set(entry.day, day); month.days.push(day); }
        day.entries.push(item);
      }
      const desc = (a, b) => (a < b ? 1 : a > b ? -1 : 0);
      years.sort((a, b) => desc(a.year, b.year));
      for (const year of years) {
        year.months.sort((a, b) => desc(a.month, b.month));
        for (const month of year.months) {
          month.days.sort((a, b) => desc(a.day, b.day));
          for (const day of month.days) day.entries.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
        }
      }
      return { intro, years, count: entries.length };
    }

    function defaultLogOpen(text) {
      const parsed = parseDigitalLog(text);
      const year = parsed.years[0];
      const month = year && year.months[0];
      const day = month && month.days[0];
      const set = new Set();
      if (day) {
        set.add(`y:${year.year}`);
        set.add(`m:${year.year}-${month.month}`);
        set.add(`d:${year.year}-${month.month}-${day.day}`);
      }
      return set;
    }

    function DigitalLogView({ text, open, onToggle }) {
      const parsed = parseDigitalLog(text);
      if (!parsed.count) {
        return h('div', { className: 'pp-log' }, parsed.intro || text || '还没有数字生活日志。');
      }
      const isOpen = key => !!open && open.has(key);
      const toggle = key => onToggle(key);
      const chevron = key => h('span', { key: 'arrow', className: 'pp-logarrow' }, isOpen(key) ? '▾' : '▸');
      const countMonth = month => month.days.reduce((sum, day) => sum + day.entries.length, 0);
      const countYear = year => year.months.reduce((sum, month) => sum + countMonth(month), 0);
      const days = (year, month) => month.days.map(day => {
        const key = `d:${year.year}-${month.month}-${day.day}`;
        return h('div', { key, className: 'pp-logday' }, [
          h('button', { key: 'btn', type: 'button', className: 'pp-logtoggle', 'aria-expanded': isOpen(key) ? 'true' : 'false', onClick: () => toggle(key) }, [
            chevron(key),
            h('span', { key: 'label' }, `${Number(day.day)} 日`),
            h('span', { key: 'count', className: 'pp-logcount' }, `${day.entries.length} 条`),
          ]),
          isOpen(key) ? h('div', { key: 'entries', className: 'pp-logentries' }, day.entries.map((entry, index) => h('div', { key: `${key}#${index}`, className: 'pp-logentry' }, [
            entry.time ? h('div', { key: 'time', className: 'pp-logtime' }, entry.time) : null,
            entry.title ? h('div', { key: 'title', className: 'pp-logtitle' }, entry.title) : null,
            entry.body ? h('div', { key: 'body', className: 'pp-logbody' }, entry.body) : null,
          ]))) : null,
        ]);
      });
      const months = year => year.months.map(month => {
        const key = `m:${year.year}-${month.month}`;
        return h('div', { key, className: 'pp-logmonth' }, [
          h('button', { key: 'btn', type: 'button', className: 'pp-logtoggle', 'aria-expanded': isOpen(key) ? 'true' : 'false', onClick: () => toggle(key) }, [
            chevron(key),
            h('span', { key: 'label' }, `${Number(month.month)} 月`),
            h('span', { key: 'count', className: 'pp-logcount' }, `${countMonth(month)} 条`),
          ]),
          isOpen(key) ? h('div', { key: 'children', className: 'pp-logchildren' }, days(year, month)) : null,
        ]);
      });
      const years = parsed.years.map(year => {
        const key = `y:${year.year}`;
        return h('div', { key, className: 'pp-logyear' }, [
          h('button', { key: 'btn', type: 'button', className: 'pp-logtoggle', 'aria-expanded': isOpen(key) ? 'true' : 'false', onClick: () => toggle(key) }, [
            chevron(key),
            h('span', { key: 'label' }, `${year.year} 年`),
            h('span', { key: 'count', className: 'pp-logcount' }, `${countYear(year)} 条`),
          ]),
          isOpen(key) ? h('div', { key: 'children', className: 'pp-logchildren' }, months(year)) : null,
        ]);
      });
      return h('div', { className: 'pp-logwrap' }, [
        parsed.intro ? h('div', { key: 'intro', className: 'pp-logintro' }, parsed.intro) : null,
        ...years,
      ]);
    }

    function Toggle({ checked, onChange, disabled, title }) {
      return h('button', {
        type: 'button', role: 'switch', 'aria-checked': checked ? 'true' : 'false', title: title || '',
        className: `pp-switch${checked ? ' on' : ''}`, disabled: !!disabled,
        onClick: onChange,
      });
    }

    function TextField({ label, value, onChange, multiline, rows }) {
      return h('label', { className: 'pp-field' }, [
        h('span', { key: 'l' }, label),
        multiline
          ? h('textarea', { key: 'c', className: 'pp-textarea', rows: rows || 2, value: value || '', onChange: e => onChange(e.target.value) })
          : h('input', { key: 'c', className: 'pp-input', value: value || '', onChange: e => onChange(e.target.value) }),
      ]);
    }

    function readAvatarFile(file) {
      return new Promise((resolve, reject) => {
        if (!file || !/^image\//i.test(file.type || '')) { reject(new Error('请选择图片文件')); return; }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('读取图片失败'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('这张图片打不开'));
          img.onload = () => {
            try {
              const size = 256;
              const canvas = document.createElement('canvas');
              canvas.width = size;
              canvas.height = size;
              const ctx = canvas.getContext('2d');
              const scale = Math.max(size / img.width, size / img.height);
              const width = Math.max(1, Math.round(img.width * scale));
              const height = Math.max(1, Math.round(img.height * scale));
              ctx.drawImage(img, Math.round((size - width) / 2), Math.round((size - height) / 2), width, height);
              let dataUrl = canvas.toDataURL('image/webp', 0.86);
              if (!dataUrl.startsWith('data:image/')) dataUrl = canvas.toDataURL('image/png');
              if (!dataUrl.startsWith('data:image/')) throw new Error('浏览器无法生成头像图片');
              resolve(dataUrl);
            } catch (err) { reject(err); }
          };
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });
    }

    function Avatar({ src, name, size, fallback }) {
      const dimension = size || 64;
      const initial = fallback != null ? String(fallback) : String(name || '').trim().slice(0, 1);
      return h('span', {
        className: 'pp-avatar',
        style: { width: dimension, height: dimension, fontSize: Math.round(dimension * (fallback != null ? 0.2 : 0.36)) },
      }, src ? h('img', { src, alt: `${name || '用户'}的头像` }) : (initial || null));
    }

    function CardEditor({ draft, setDraft, onSave, onCancel, busy }) {
      const fileRef = useRef(null);
      const [avatarError, setAvatarError] = useState('');
      const set = (key, value) => setDraft({ ...draft, [key]: value });
      const pickAvatar = async event => {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (!file) return;
        setAvatarError('');
        try { set('avatar', await readAvatarFile(file)); }
        catch (err) { setAvatarError(err?.message || '头像处理失败'); }
      };
      return h('div', { className: 'pp-card', style: { marginTop: 16, marginBottom: 16 } }, [
        h('h3', { key: 'title', style: { margin: 0 } }, draft.id ? '编辑人物卡' : '新建人物卡'),
        h('div', { key: 'avatarRow', className: 'pp-avatar-row' }, [
          h(Avatar, { key: 'avatar', src: draft.avatar, name: draft.name, size: 64 }),
          h('div', { key: 'col' }, [
            h('div', { key: 'label', className: 'pp-meta', style: { marginBottom: 4 } }, '头像'),
            h('div', { key: 'btns', className: 'pp-row' }, [
              h('button', { key: 'up', type: 'button', className: 'pp-btn', disabled: busy, onClick: () => fileRef.current && fileRef.current.click() }, draft.avatar ? '更换头像' : '上传头像'),
              draft.avatar ? h('button', { key: 'rm', type: 'button', className: 'pp-btn', disabled: busy, onClick: () => set('avatar', '') }, '移除头像') : null,
            ]),
            avatarError ? h('div', { key: 'err', className: 'pp-msg error', style: { margin: '6px 0 0' } }, avatarError) : null,
          ]),
          h('input', { key: 'file', ref: fileRef, type: 'file', accept: 'image/*', style: { display: 'none' }, onChange: pickAvatar }),
        ]),
        h('div', { key: 'top', className: 'pp-grid2' },
          TOP_FIELDS.map(([key, label]) => h(TextField, { key, label, value: draft[key], onChange: v => set(key, v) }))),
        ...AREA_FIELDS.map(([key, label, rows]) => h(TextField, { key, label, multiline: true, rows, value: draft[key], onChange: v => set(key, v) })),
        h('div', { key: 'memory' }, h(TextField, { label: '长期记忆（这张卡专用）', multiline: true, rows: 4, value: draft.memory, onChange: v => set('memory', v) })),
        h('div', { key: 'actions', className: 'pp-row' }, [
          h('button', { key: 'save', type: 'button', className: 'pp-btn primary', disabled: busy, onClick: onSave }, busy ? '保存中…' : '保存人物卡'),
          h('button', { key: 'cancel', type: 'button', className: 'pp-btn', disabled: busy, onClick: onCancel }, '取消'),
        ]),
      ]);
    }

    function PersonaPanelPage() {
      const [state, setState] = useState(null);
      const [error, setError] = useState('');
      const [tab, setTab] = useState('cards');
      const [draft, setDraft] = useState(null);
      const [busy, setBusy] = useState(false);
      const [watchName, setWatchName] = useState('');
      const [watchTarget, setWatchTarget] = useState('');
      const [memoryDraft, setMemoryDraft] = useState('');
      const [digitalLifeDraft, setDigitalLifeDraft] = useState('');
      const [digitalLog, setDigitalLog] = useState('');
      const [openLog, setOpenLog] = useState(null);
      const [logBusy, setLogBusy] = useState(false);
      const [showHelp, setShowHelp] = useState(false);
      const [myAvatar, setMyAvatar] = useState('');
      const [chatAvatarDraft, setChatAvatarDraft] = useState({ ...CHAT_AVATAR_DEFAULT });
      const [wallpaperAvatar, setWallpaperAvatar] = useState({ present: false, enabled: false });
      const [chatAvatarBusy, setChatAvatarBusy] = useState(false);
      const myAvatarTouched = useRef(false);
      const avatarSaveChain = useRef(Promise.resolve());
      const avatarInputRef = useRef(null);
      const chatAvatarSaveTimer = useRef(0);
      const toggleBusyRef = useRef(false);

      const applyState = useCallback(next => {
        setState(next);
        const active = next.cards.find(card => card.id === next.activeCardId);
        setMemoryDraft(active?.memory || '');
        setDigitalLifeDraft(active?.digitalLife || '');
        if (!myAvatarTouched.current) setMyAvatar(next.user?.avatar || '');
        setChatAvatarDraft({ ...CHAT_AVATAR_DEFAULT, ...(next.chatAvatar || {}) });
        chatAvatarStore.state = next;
        notifyChatAvatarStore();
      }, []);

      const load = useCallback(async () => {
        setError('');
        try { applyState(await requestState()); }
        catch (err) { setError('人物面板暂时不可用：' + (err?.message || err)); }
      }, [applyState]);
      const loadDigitalLog = useCallback(async () => {
        setLogBusy(true);
        try {
          const response = await fetch(`/api/persona-panel/digital-log?t=${Date.now()}`, { credentials: 'same-origin', cache: 'no-store' });
          const json = await response.json().catch(() => ({}));
          if (response.ok && json.ok) {
            const text = json.text || '';
            setDigitalLog(text);
            setOpenLog(prev => (prev === null ? defaultLogOpen(text) : prev));
          }
        } catch {}
        finally { setLogBusy(false); }
      }, []);
      const toggleLog = useCallback(key => {
        setOpenLog(prev => {
          const next = new Set(prev || []);
          if (next.has(key)) next.delete(key);
          else next.add(key);
          return next;
        });
      }, []);

      useEffect(() => { void load(); }, [load]);
      useEffect(() => { if (tab === 'digital') void loadDigitalLog(); }, [tab, loadDigitalLog]);
      useEffect(() => { if (tab === 'memory') void load(); }, [tab, load]);
      useEffect(() => {
        const syncFromStore = () => {
          const nextAvatar = { ...CHAT_AVATAR_DEFAULT, ...(chatAvatarStore.state?.chatAvatar || {}) };
          if (chatAvatarStore.wallpaperEnabled) nextAvatar.enabled = false;
          setChatAvatarDraft(prev => (JSON.stringify(prev) === JSON.stringify(nextAvatar) ? prev : nextAvatar));
          setWallpaperAvatar(prev => (
            prev.present === chatAvatarStore.wallpaperPresent && prev.enabled === chatAvatarStore.wallpaperEnabled
              ? prev : { present: chatAvatarStore.wallpaperPresent, enabled: chatAvatarStore.wallpaperEnabled }
          ));
        };
        chatAvatarStore.listeners.add(syncFromStore);
        syncFromStore();
        void refreshWallpaperAvatarStatus();
        return () => {
          chatAvatarStore.listeners.delete(syncFromStore);
          if (chatAvatarSaveTimer.current) { clearTimeout(chatAvatarSaveTimer.current); chatAvatarSaveTimer.current = 0; }
        };
      }, []);

      const run = async payload => {
        setBusy(true);
        setError('');
        try {
          const result = await sendAction(payload);
          if (result.state) applyState(result.state);
          return result;
        } catch (err) {
          setError('操作失败：' + (err?.message || err));
          return null;
        } finally {
          setBusy(false);
        }
      };
      const persistChatAvatar = async payload => {
        try {
          const result = await sendAction(payload);
          if (result.state) applyState(result.state);
          return result;
        } catch (err) {
          setError('操作失败：' + (err?.message || err));
          return null;
        }
      };

      if (!state) {
        return h('div', { className: 'pp-root' }, h('style', null, CSS), h('div', { className: 'pp-wrap' }, [
          h('div', { key: 'title', className: 'pp-title' }, '人物面板'),
          error ? h('div', { key: 'err', className: 'pp-msg error' }, error) : h('div', { key: 'load', className: 'pp-meta' }, '正在加载…'),
          error ? h('button', { key: 'retry', type: 'button', className: 'pp-btn', onClick: () => void load() }, '重试') : null,
        ]));
      }

      const active = state.cards.find(card => card.id === state.activeCardId) || null;
      const updates = state.watch.items.reduce((sum, item) => sum + (item.updates?.length || 0), 0);
      const saveUserAvatar = value => {
        const task = avatarSaveChain.current.catch(() => {}).then(async () => {
          setError('');
          try {
            const result = await sendAction({ action: 'save-user', avatar: value });
            if (result.state) applyState(result.state);
          } catch (err) {
            setError('保存头像失败：' + (err?.message || err));
          }
        });
        avatarSaveChain.current = task;
        return task;
      };
      const pickUserAvatar = async event => {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (!file) return;
        myAvatarTouched.current = true;
        try {
          const avatar = await readAvatarFile(file);
          setMyAvatar(avatar);
          await saveUserAvatar(avatar);
        } catch (err) {
          setError('头像处理失败：' + (err?.message || err));
        }
      };

      const toggleCard = async card => {
        if (toggleBusyRef.current) return;
        toggleBusyRef.current = true;
        setError('');
        try {
          const result = await sendAction({ action: 'set-active', id: state.activeCardId === card.id ? null : card.id });
          if (result.state) applyState(result.state);
        } catch (err) {
          setError('操作失败：' + (err?.message || err));
        } finally {
          toggleBusyRef.current = false;
        }
      };
      const saveDraft = async () => {
        if (!draft.name.trim()) { setError('人物卡至少要有名字'); return; }
        const result = await run({ action: 'save-card', card: draft }, '人物卡已保存。');
        if (result) setDraft(null);
      };
      const deleteCard = card => {
        if (!window.confirm(`删除人物卡「${card.name || '未命名'}」？这个操作不能撤销。`)) return;
        void run({ action: 'delete-card', id: card.id }, '人物卡已删除。');
      };
      const addWatch = async () => {
        if (!watchTarget.trim()) { setError('请填写 GitHub 仓库（owner/repo）或 npm 包名'); return; }
        const result = await run({ action: 'add-watch', name: watchName.trim(), target: watchTarget.trim() }, '已加入关注。');
        if (result) { setWatchName(''); setWatchTarget(''); }
      };
      const removeWatch = item => {
        if (!window.confirm(`不再关注「${item.name || item.target}」？`)) return;
        void run({ action: 'remove-watch', id: item.id }, '已取消关注。');
      };
      const checkWatch = async () => {
        await run({ action: 'check-watch' }, '关注检查完成。');
      };
      const saveMemory = () => {
        if (!active) return;
        void run({ action: 'save-card', card: { ...active, memory: memoryDraft } }, '记忆已保存。');
      };
      const changeChatAvatar = patch => {
        const next = { ...CHAT_AVATAR_DEFAULT, ...chatAvatarDraft, ...patch };
        setChatAvatarDraft(next);
        if (chatAvatarStore.state) chatAvatarStore.state = { ...chatAvatarStore.state, chatAvatar: next };
        notifyChatAvatarStore();
        if (chatAvatarSaveTimer.current) clearTimeout(chatAvatarSaveTimer.current);
        chatAvatarSaveTimer.current = setTimeout(() => {
          chatAvatarSaveTimer.current = 0;
          void persistChatAvatar({ action: 'save-chat-avatar', chatAvatar: next });
        }, 350);
      };
      const toggleChatAvatar = async () => {
        if (chatAvatarBusy) return;
        if (chatAvatarSaveTimer.current) { clearTimeout(chatAvatarSaveTimer.current); chatAvatarSaveTimer.current = 0; }
        const current = { ...CHAT_AVATAR_DEFAULT, ...chatAvatarDraft };
        setChatAvatarBusy(true);
        setError('');
        try {
          if (current.enabled) {
            await persistChatAvatar({ action: 'save-chat-avatar', chatAvatar: { ...current, enabled: false } });
            return;
          }
          const status = await fetchWallpaperAvatarStatus();
          chatAvatarStore.wallpaperPresent = status.present;
          chatAvatarStore.wallpaperEnabled = status.enabled;
          setWallpaperAvatar({ present: status.present, enabled: status.enabled });
          let switchedFromWallpaper = false;
          if (status.present && status.enabled) {
            const ok = await setWallpaperAvatarEnabled(false);
            if (!ok) {
              setError('没法关闭壁纸引擎的「自定义会话头像」，先在壁纸引擎里关掉再开这边。');
              notifyChatAvatarStore();
              return;
            }
            chatAvatarStore.wallpaperEnabled = false;
            setWallpaperAvatar({ present: true, enabled: false });
            switchedFromWallpaper = true;
          }
          const result = await persistChatAvatar({ action: 'save-chat-avatar', chatAvatar: { ...current, enabled: true } });
          if (!result) {
            if (switchedFromWallpaper) {
              await setWallpaperAvatarEnabled(true);
              await refreshWallpaperAvatarStatus();
            } else {
              notifyChatAvatarStore();
            }
            return;
          }
          if (switchedFromWallpaper) {
            try { window.sessionStorage.setItem('pp-reopen-panel', '1'); } catch {}
            setTimeout(() => { try { window.location.reload(); } catch {} }, 50);
          }
        } finally {
          setChatAvatarBusy(false);
        }
      };
      const confirmMemory = id => {
        void run({ action: 'confirm-memory', id }, '已写入长期记忆。');
      };
      const discardMemory = id => {
        void run({ action: 'discard-memory', id }, '已忽略这条候选。');
      };
      const saveDigitalLife = () => {
        if (!active) return;
        void run({ action: 'save-card', card: { ...active, digitalLife: digitalLifeDraft } }, '数字生活设定已保存。');
      };
      const toggleDigitalLife = async () => {
        if (!active || toggleBusyRef.current) return;
        toggleBusyRef.current = true;
        setError('');
        try {
          const result = await sendAction({ action: 'save-card', card: { ...active, digitalLifeEnabled: !active.digitalLifeEnabled } });
          if (result.state) applyState(result.state);
        } catch (err) {
          setError('操作失败：' + (err?.message || err));
        } finally {
          toggleBusyRef.current = false;
        }
      };
      const deleteDigitalLife = () => {
        if (!active) return;
        if (!window.confirm('删除数字生活设定会清空文本并关闭开关，继续？')) return;
        void run({ action: 'save-card', card: { ...active, digitalLife: '', digitalLifeEnabled: false } }, '数字生活设定已删除。');
      };
      const copyCard = async card => {
        try {
          await navigator.clipboard.writeText(JSON.stringify(card, null, 2));
          setError('');
        } catch (err) {
          setError('复制到剪贴板失败：' + (err?.message || err));
        }
      };
      const goMarket = () => {
        const result = openMarketCard();
        if (result.ok) setError('');
        else setError(result.error);
      };
      const pasteCard = async () => {
        setError('');
        let text = '';
        try { text = await navigator.clipboard.readText(); }
        catch (err) {
          setError('读不了剪贴板（可能没有权限）；可以点「新建」后手动粘贴。');
          return;
        }
        if (!text.trim()) { setError('剪贴板是空的。'); return; }
        let parsed = null;
        try { parsed = JSON.parse(text); } catch {}
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const source = parsed.card && typeof parsed.card === 'object' ? parsed.card : parsed;
          const known = Object.keys(EMPTY).filter(key => key !== 'id');
          if (known.some(key => source[key] !== undefined)) {
            const next = { ...EMPTY };
            for (const key of known) if (source[key] !== undefined) next[key] = source[key];
            next.id = '';
            next.name = `${String(next.name || '人物卡')} 副本`;
            next.digitalLifeEnabled = next.digitalLifeEnabled === true;
            if (next.avatar && !/^data:image\/(png|jpeg|webp|gif);base64,/.test(String(next.avatar))) next.avatar = '';
            setDraft(next);
            return;
          }
        }
        const labelMap = {
          '名字': 'name', '姓名': 'name', '关系': 'relation', '关系定位': 'relation',
          '性别': 'gender', '年龄': 'age', '自称': 'selfAddress',
          '对用户的称呼': 'userAddress', '她怎么称呼你': 'userAddress',
          '身份职业': 'identity', '职业': 'identity', '身份': 'identity',
          '外貌形象': 'appearance', '外貌': 'appearance', '形象': 'appearance',
          '性格': 'personality', '语气风格': 'style', '风格': 'style',
          '说话习惯': 'habits', '习惯': 'habits', '禁忌': 'taboos',
          '喜好': 'likes', '厌恶雷区': 'dislikes', '厌恶': 'dislikes', '雷区': 'dislikes',
          '背景经历': 'background', '背景': 'background', '经历': 'background',
          '示例对话': 'examples', '开场白': 'opening', '长期记忆': 'memory', '记忆': 'memory',
          '数字生活': 'digitalLife',
        };
        const next = { ...EMPTY, name: '粘贴的人物卡' };
        const extras = [];
        let matched = false;
        for (const raw of text.split(/\r?\n/)) {
          const m = raw.match(/^\s*[【\[]?([^：:】\]]+)[】\]]?\s*[：:]\s*(.*)$/);
          if (m) {
            const key = labelMap[m[1].trim().replace(/[\s/／]/g, '')];
            if (key && m[2].trim()) { next[key] = m[2].trim(); matched = true; continue; }
          }
          extras.push(raw);
        }
        if (matched) next.background = [next.background, extras.join('\n').trim()].filter(Boolean).join('\n');
        else next.background = text.trim();
        setDraft(next);
      };

      const tabButton = (id, label, badge) => h('button', {
        key: `tab-${id}`, type: 'button', className: `pp-tab${!showHelp && tab === id ? ' on' : ''}`,
        onClick: () => { setShowHelp(false); setTab(id); },
      }, badge ? `${label}（${badge}）` : label);

      const header = h('div', { key: 'header', className: 'pp-header' }, [
        h('div', { key: 'left' }, [
          h('div', { key: 'title', className: 'pp-title' }, '人物面板'),
          h('div', { key: 'sub', className: 'pp-sub' }, active ? `当前启用：${active.name || '未命名人物卡'}` : '当前没有启用人物卡，按默认助手说话'),
          h('div', { key: 'note', className: 'pp-meta', style: { marginTop: 4 } }, '人物卡和长期记忆会注入桌面端与官方 QQ 机器人的所有对话。'),
        ]),
        h('div', { key: 'avatarBox', className: 'pp-avatar-box' }, [
          h('button', {
            key: 'avatarBtn', type: 'button', className: 'pp-avatar-btn', disabled: busy,
            title: myAvatar ? '更换我的头像' : '添加我的头像',
            onClick: () => {
              myAvatarTouched.current = true;
              if (myAvatar) {
                setMyAvatar('');
                void saveUserAvatar('');
              }
              if (avatarInputRef.current) avatarInputRef.current.click();
            },
          }, h(Avatar, { key: 'avatar', src: myAvatar, name: '', fallback: '我的头像', size: 66 })),
          h('input', { key: 'avatarFile', ref: avatarInputRef, type: 'file', accept: 'image/*', style: { display: 'none' }, onChange: pickUserAvatar }),
        ]),
      ]);

      const help = showHelp ? h('div', { key: 'help', className: 'pp-help' }, [
        '【本插件及功能说明】',
        '这是独立的通用人物面板插件，桌面端和官方 QQ 机器人共用同一份人物设定。',
        '',
        '角色卡：新建、编辑、复制、删除人物卡；每张卡右上角开关控制启用，同一时间只启用一张，点另一张会自动切换；点卡片本身打开编辑。卡片和编辑框里可以设置头像、名字、关系、性别、年龄、自称 / 称呼、身份、外貌、性格、语气、说话习惯、禁忌、喜好、厌恶、背景、示例对话、开场白和长期记忆。卡片预览显示头像、性别、年龄、自称、叫你、外貌、性格；宽屏时一行三张，窄屏自动减少。',
        '我的头像：面板右上角是自己的头像，独立于人物卡；点击后选择图片就显示，没选图片时保持空白（原头像会先清掉）。',
        '自定义会话头像：在角色卡页面上方。开启后消息按好友聊天排布：你的消息在右、助手消息在左，头像直接使用「我的头像」和当前启用人物卡的头像，不需要另外上传。可以调头像大小、圆角强度和助手头像间隔；关闭时滑块仍显示但不可拖动。它和壁纸引擎的「自定义会话头像」互斥：壁纸引擎开着时这里显示关闭；点这里的开关会先把壁纸引擎那项关掉并刷新一次桌面端同步状态；壁纸引擎再打开时这里也会自动关闭。',
        '复制/粘贴：卡片上的「复制」会把人物卡内容复制到剪贴板；点上方「粘贴」可从剪贴板新建一张，也可以直接粘贴网上的人设文字，字段能认的会自动填进去。',
        '记忆：每张人物卡有自己的长期记忆，切卡时使用对应卡的记忆。成长记忆：聊天里值得长期记住的内容会先提炼成「待确认的成长记忆」候选，在「记忆」页点「写入记忆」或在聊天里确认后才会写入候选所属的人物卡；不确认不会写入，可以「忽略」或点「刷新」查看新候选。',
        '关注：可以添加 GitHub 仓库（owner/repo）或 npm 包；每天检查一次，有新版本或提交时列出更新摘要和规则化建议，也可以点「立即检查更新」。目前已关注 QQ 桥接和壁纸引擎。',
        '留言：插件上架插件市场后，点面板底部的「去市场留言」会打开市场里的人物面板卡片，可以在卡片评论区留言交流（评论来自 GitHub Discussions，发表需要 GitHub 账号）。',
        '数字生活：跟着当前启用的人物卡走。打开开关后，设定会一起注入人物卡；关闭时不进行自主数字生活。目前不会自动另开会话，也不会主动发 QQ 消息。日志按年 / 月 / 日折叠显示，点年份 / 月份 / 日期逐级展开或收起。',
        `数据保存在 ${panelDataDir || '插件配置的数据目录'}：人物卡、头像和设置在同目录的 state.json，数字生活日志在 数字生活/日志.md；桥接插件存在时会把人物卡同步到它的设置里。`,
        '',
        '【特别鸣谢】',
        '感谢 QQ 桥接插件（cheems135/dsh-qq-bridge）提供人设与长期记忆管理的设计思路，并作为人物卡同步与数字生活数据迁移的兼容基础。',
        '感谢壁纸引擎（dsh-plugin-wallpaper-engine）提供自定义会话头像的功能与交互思路（消息左右分列、头像大小、圆角强度、助手头像间隔），本插件的会话头像据此实现，并与它双向互斥。',
        '',
        '【更新说明】',
        '1.0.0（2026-12-30）首发',
        '· 独立人物面板：人物卡新建、编辑、复制、删除，同一时间只启用一张，桌面端和官方 QQ 机器人共用。',
        '· 人物卡字段：头像、名字、关系、性别、年龄、自称 / 称呼、身份、外貌、性格、语气、说话习惯、禁忌、喜好、厌恶、背景、示例对话、开场白、长期记忆；预览显示头像、性别、年龄、自称、叫你、外貌、性格。',
        '· 复制 / 粘贴；成长记忆候选与确认写入；关注列表：每天检查 GitHub 仓库或 npm 包的更新。',
        '· 数字生活：设定、开关、按年 / 月 / 日折叠日志；旧数字生活记录已迁入工作区。',
        '· 我的头像与每张人物卡头像分开管理；面板右上角显示自己的头像。',
        '· 自定义会话头像：复用已有头像，可调头像大小 / 圆角强度 / 助手头像间隔，并与壁纸引擎的同名功能互斥。',
        '· 界面：角色卡宽屏一行三张、窄屏自适应；开关和滑块使用透明磨砂样式；操作结果直接看界面状态，不再弹出顶部提示条，切换开关不会让整块区域闪动；底部自动显示当前数据保存目录。',
      ].join('\n')) : null;

      const tabs = h('div', { key: 'tabs', className: 'pp-tabs' }, [
        tabButton('cards', '角色卡'),
        tabButton('memory', '记忆'),
        tabButton('digital', '数字生活'),
        tabButton('watch', '关注', updates),
        h('button', {
          key: 'tab-help', type: 'button', className: `pp-tab${showHelp ? ' on' : ''}`,
          onClick: () => setShowHelp(value => !value),
        }, '说明'),
      ]);

      const messages = [
        error ? h('div', { key: 'err', className: 'pp-msg error' }, error) : null,
      ];

      let content;
      if (showHelp) {
        content = help;
      } else if (tab === 'cards') {
        const cards = state.cards.map(card => {
          const isActive = card.id === state.activeCardId;
          const fieldRow = (key, label, value, clampClass) => h('div', { key, className: 'pp-preview-row' }, [
            h('span', { key: 'label', className: 'pp-preview-label' }, label),
            h('span', { key: 'text', className: `pp-preview-text ${clampClass}` }, value && String(value).trim() ? String(value) : '—'),
          ]);
          const openCard = () => {
            if (busy) return;
            if (draft && draft.id === card.id) setDraft(null);
            else setDraft({ ...EMPTY, ...card });
          };
          return h('div', {
            key: card.id,
            className: `pp-card pp-clickable${isActive ? ' pp-active' : ''}`,
            role: 'button',
            tabIndex: 0,
            title: '点击打开编辑',
            onClick: event => {
              if (event.target?.closest?.('button,a')) return;
              openCard();
            },
            onKeyDown: event => {
              if (event.target !== event.currentTarget) return;
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openCard();
              }
            },
          }, [
            h('div', { key: 'head', className: 'pp-cardhead' }, [
              h('div', { key: 'name', style: { minWidth: 0, flex: 1 } }, [
                h('div', { key: 'n', className: 'pp-nameRow' }, [
                  h('span', { key: 'nameText', className: 'pp-cardname' }, card.name || '未命名人物卡'),
                  isActive ? h('span', { key: 'activeTag', className: 'pp-chip' }, '已启用') : null,
                ]),
              ]),
              h(Toggle, { key: 'sw', checked: isActive, disabled: busy, title: isActive ? '关闭人物卡' : '启用人物卡', onChange: () => toggleCard(card) }),
            ]),
            h('div', { key: 'cardbody', className: 'pp-cardbody' }, [
              h(Avatar, { key: 'avatar', src: card.avatar, name: card.name, size: 64 }),
              h('div', { key: 'preview', className: 'pp-preview' }, [
                h('div', { key: 'pair', className: 'pp-preview-pair' }, [
                  fieldRow('gender', '性别', card.gender, 'pp-clamp-1'),
                  fieldRow('age', '年龄', card.age, 'pp-clamp-1'),
                ]),
                h('div', { key: 'pair2', className: 'pp-preview-pair' }, [
                  fieldRow('self', '自称', card.selfAddress, 'pp-clamp-1'),
                  fieldRow('user', '叫你', card.userAddress, 'pp-clamp-1'),
                ]),
                fieldRow('appearance', '外貌', card.appearance, 'pp-clamp-1'),
                fieldRow('personality', '性格', card.personality, 'pp-clamp-3'),
              ]),
            ]),
            h('div', { key: 'actions', className: 'pp-actions' }, [
              h('button', { key: 'edit', type: 'button', className: 'pp-btn', disabled: busy, onClick: () => setDraft({ ...EMPTY, ...card }) }, '编辑'),
              h('button', { key: 'copy', type: 'button', className: 'pp-btn', disabled: busy, title: '复制卡片内容到剪贴板', onClick: () => void copyCard(card) }, '复制'),
              h('button', { key: 'del', type: 'button', className: 'pp-btn danger', disabled: busy, onClick: () => deleteCard(card) }, '删除'),
            ]),
          ]);
        });
        const chatAvatarActive = chatAvatarDraft.enabled === true && !wallpaperAvatar.enabled;
        const chatAvatarCard = h('div', { key: 'chatAvatar', className: 'pp-card', style: { marginBottom: 12 } }, [
          h('div', { key: 'head', className: 'pp-cardhead' }, [
            h('div', { key: 'title', style: { minWidth: 0, flex: 1 } }, [
              h('h3', { key: 't', style: { margin: 0 } }, '自定义会话头像'),
              h('div', { key: 'desc', className: 'pp-meta', style: { marginTop: 4 } }, '开启后消息像好友聊天一样左右分列：你的头像用「我的头像」，助手头像用当前启用人物卡的头像，不需要另外上传。'),
            ]),
            h(Toggle, { key: 'sw', checked: chatAvatarActive, disabled: chatAvatarBusy, title: chatAvatarActive ? '关闭会话头像' : '开启会话头像', onChange: () => void toggleChatAvatar() }),
          ]),
          h('div', {
            key: 'status', className: 'pp-meta',
            style: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: '1.65em' },
            title: wallpaperAvatar.enabled
              ? '壁纸引擎的「自定义会话头像」正在开启，面板这边已自动关闭；点上面的开关会先把壁纸引擎那项关掉。'
              : chatAvatarActive ? '已开启：你的消息在右，助手消息在左。' : '已关闭。',
          }, wallpaperAvatar.enabled
            ? '壁纸引擎的「自定义会话头像」正在开启，面板这边已自动关闭；点开关会切换过来。'
            : chatAvatarActive ? '已开启：你的消息在右，助手消息在左。' : '已关闭。'),
          h('div', { key: 'sliders', style: { opacity: chatAvatarActive ? 1 : 0.45 } }, [
            h('div', { key: 'size', className: 'pp-range-row' }, [
              h('span', { key: 'l' }, '头像大小'),
              h('input', { key: 'r', type: 'range', min: 24, max: 72, step: 1, disabled: !chatAvatarActive || chatAvatarBusy, value: chatAvatarDraft.size, onChange: e => changeChatAvatar({ size: Number(e.target.value) }) }),
              h('span', { key: 'v', className: 'pp-range-value' }, `${chatAvatarDraft.size} px`),
            ]),
            h('div', { key: 'radius', className: 'pp-range-row' }, [
              h('span', { key: 'l' }, '圆角强度'),
              h('input', { key: 'r', type: 'range', min: 0, max: 100, step: 1, disabled: !chatAvatarActive || chatAvatarBusy, value: chatAvatarDraft.radius, onChange: e => changeChatAvatar({ radius: Number(e.target.value) }) }),
              h('span', { key: 'v', className: 'pp-range-value' }, `${chatAvatarDraft.radius}%`),
            ]),
            h('div', { key: 'gap', className: 'pp-range-row' }, [
              h('span', { key: 'l' }, '助手头像间隔'),
              h('input', { key: 'r', type: 'range', min: 1, max: 30, step: 1, disabled: !chatAvatarActive || chatAvatarBusy, value: chatAvatarDraft.assistantGap, onChange: e => changeChatAvatar({ assistantGap: Number(e.target.value) }) }),
              h('span', { key: 'v', className: 'pp-range-value' }, `${chatAvatarDraft.assistantGap} 条`),
            ]),
          ]),
        ]);
        content = h('div', { key: 'cards' }, [
          h('div', { key: 'toolbar', className: 'pp-row', style: { marginBottom: 12 } }, [
            h('button', { key: 'new', type: 'button', className: 'pp-btn primary', disabled: busy, onClick: () => setDraft({ ...EMPTY }) }, '新建'),
            h('button', { key: 'paste', type: 'button', className: 'pp-btn', disabled: busy, title: '从剪贴板新建人物卡', onClick: () => void pasteCard() }, '粘贴'),
            h('span', { key: 'hint', className: 'pp-meta' }, '同一时间只启用一张卡；打开新卡会自动关掉别的。'),
          ]),
          chatAvatarCard,
          h('div', { key: 'grid', className: 'pp-cards' }, cards),
          draft ? h(CardEditor, { key: 'editor', draft, setDraft, onSave: saveDraft, onCancel: () => setDraft(null), busy }) : null,
        ]);
      } else if (tab === 'memory') {
        const candidates = Array.isArray(state.memoryCandidates) ? state.memoryCandidates : [];
        content = !active
          ? h('div', { key: 'nomem', className: 'pp-card' }, h('div', { className: 'pp-meta' }, '先到「人物卡」里启用一张卡，再编辑它的长期记忆。'))
          : h('div', { key: 'memwrap' }, [
            h('div', { key: 'mem', className: 'pp-card' }, [
              h('h3', { key: 't', style: { margin: 0 } }, `${active.name || '未命名'} 的长期记忆`),
              h('div', { key: 'm', className: 'pp-meta' }, '只属于这张人物卡。切到别的卡时，用的是那张卡自己的记忆。'),
              h('textarea', { key: 'a', className: 'pp-textarea', rows: 12, value: memoryDraft, onChange: e => setMemoryDraft(e.target.value) }),
              h('div', { key: 'r', className: 'pp-row' }, [
                h('button', { key: 's', type: 'button', className: 'pp-btn primary', disabled: busy, onClick: saveMemory }, busy ? '保存中…' : '保存记忆'),
              ]),
            ]),
            h('div', { key: 'candidates', className: 'pp-card', style: { marginTop: 12 } }, [
              h('div', { key: 'head', className: 'pp-cardhead' }, [
                h('h3', { key: 't', style: { margin: 0 } }, `待确认的成长记忆${candidates.length ? `（${candidates.length}）` : ''}`),
                h('button', { key: 'refresh', type: 'button', className: 'pp-btn', disabled: busy, onClick: () => void load() }, '刷新'),
              ]),
              h('div', { key: 'hint', className: 'pp-meta' }, '聊天里提炼出的内容会先放在这里，确认后才会写进对应人物卡的长期记忆。'),
              ...candidates.map(candidate => h('div', { key: candidate.id, className: 'pp-candidate' }, [
                h('div', { key: 'meta', className: 'pp-row' }, [
                  h('span', { key: 'card', className: 'pp-chip' }, candidate.cardId === active.id ? `当前卡 · ${candidate.cardName || active.name || '未命名'}` : (candidate.cardName || '其他人物卡')),
                  h('span', { key: 'time', className: 'pp-meta' }, fmtTime(candidate.at)),
                ]),
                h('div', { key: 'text', className: 'pp-candidate-text' }, candidate.text),
                h('div', { key: 'actions', className: 'pp-row' }, [
                  h('button', { key: 'ok', type: 'button', className: 'pp-btn primary', disabled: busy, onClick: () => confirmMemory(candidate.id) }, '写入记忆'),
                  h('button', { key: 'no', type: 'button', className: 'pp-btn', disabled: busy, onClick: () => discardMemory(candidate.id) }, '忽略'),
                ]),
              ])),
              candidates.length ? null : h('div', { key: 'none', className: 'pp-meta' }, '目前没有待确认的候选。'),
            ]),
          ]);
      } else if (tab === 'watch') {
        const items = state.watch.items.map(item => h('div', { key: item.id, className: 'pp-card' }, [
          h('div', { key: 'head', className: 'pp-cardhead' }, [
            h('div', { key: 'name' }, [
              h('div', { key: 'n', className: 'pp-cardname' }, item.name || item.target),
              h('div', { key: 'm', className: 'pp-meta' }, `${item.kind === 'github' ? 'GitHub' : 'npm'} · ${item.target}`),
            ]),
            h('div', { key: 'actions', className: 'pp-row' }, [
              item.url ? h('a', { key: 'url', className: 'pp-link', href: item.url, target: '_blank', rel: 'noreferrer' }, '来源') : null,
              h('button', { key: 'rm', type: 'button', className: 'pp-btn danger', disabled: busy, onClick: () => removeWatch(item) }, '移除'),
            ]),
          ]),
          h('div', { key: 'ver', className: 'pp-meta' }, `当前最新：${item.lastVersion || '还没检查'} · 上次检查：${fmtTime(item.lastCheckedAt)}`),
          item.lastError ? h('div', { key: 'err', className: 'pp-sub pp-danger' }, `检查失败：${item.lastError}`) : null,
          (item.updates && item.updates.length)
            ? item.updates.map(update => h('div', { key: update.id, className: 'pp-update' }, [
              h('div', { key: 'top', className: 'pp-row' }, [
                h('span', { key: 'time', className: 'pp-chip' }, fmtTime(update.at)),
                h('strong', { key: 'ver' }, `${update.from} → ${update.to}`),
              ]),
              h('div', { key: 'sum', className: 'pp-pre' }, update.summary),
              h('div', { key: 'sug', className: 'pp-suggestion' }, `给你的建议：${update.suggestion}`),
            ]))
            : h('div', { key: 'none', className: 'pp-meta', style: { marginTop: 4 } }, '还没有更新记录；第一次检查只记基线，之后有变化才会提示。'),
        ]));
        content = h('div', { key: 'watch' }, [
          h('div', { key: 'toolbar', className: 'pp-row', style: { marginBottom: 12 } }, [
            h('button', { key: 'check', type: 'button', className: 'pp-btn primary', disabled: busy, onClick: checkWatch }, busy ? '检查中…' : '立即检查更新'),
            h('span', { key: 'last', className: 'pp-meta' }, `上次整体检查：${fmtTime(state.watch.lastCheckedAt)}`),
          ]),
          h('div', { key: 'add', className: 'pp-card', style: { marginBottom: 14 } }, [
            h('h3', { key: 't', style: { margin: 0 } }, '关注一个插件'),
            h('div', { key: 'row', className: 'pp-grid2' }, [
              h('label', { key: 'name', className: 'pp-field' }, [
                h('span', null, '名字（可选）'),
                h('input', { className: 'pp-input', value: watchName, placeholder: '比如：QQ 桥接', onChange: e => setWatchName(e.target.value) }),
              ]),
              h('label', { key: 'target', className: 'pp-field' }, [
                h('span', null, 'GitHub 仓库 owner/repo 或 npm 包名'),
                h('input', { className: 'pp-input', value: watchTarget, placeholder: '比如 cheems135/dsh-qq-bridge 或 @scope/package', onChange: e => setWatchTarget(e.target.value) }),
              ]),
            ]),
            h('div', { key: 'row2', className: 'pp-row' }, [
              h('button', { key: 'addb', type: 'button', className: 'pp-btn primary', disabled: busy, onClick: addWatch }, '加入关注'),
              h('span', { key: 'hint', className: 'pp-meta' }, '默认每天自动检查一次；有公开更新日志的会一起摘出来。'),
            ]),
          ]),
          ...items,
        ]);
      } else {
        content = !active
          ? h('div', { key: 'nodigital', className: 'pp-card' }, h('div', { className: 'pp-meta' }, '先到「角色卡」里启用一张卡，再设置它的数字生活。'))
          : h('div', { key: 'digital', className: 'pp-card' }, [
            h('h3', { key: 't', style: { margin: 0 } }, `${active.name || '未命名'} 的数字生活`),
            h('div', { key: 'desc', className: 'pp-meta' }, '数字生活是她自己的兴趣、活动范围和做事节奏。打开开关后，她会按这段设定安排活动，把真实学到和做到的记进这张卡的长期记忆，慢慢积累自己的偏好和判断。目前只作为设定注入，不会自动另开会话，也不会主动发 QQ 消息，不编造没有实际发生的经历。'),
            h('div', { key: 'row', className: 'pp-row', style: { marginTop: 10 } }, [
              h('span', { key: 'l' }, '数字生活'),
              h(Toggle, { key: 'sw', checked: active.digitalLifeEnabled === true, disabled: busy, title: active.digitalLifeEnabled ? '关闭数字生活' : '开启数字生活', onChange: toggleDigitalLife }),
              h('span', { key: 'st', className: 'pp-meta' }, active.digitalLifeEnabled ? '已开启' : '已关闭'),
            ]),
            h('div', { key: 'settingLabel', className: 'pp-meta', style: { marginTop: 12 } }, '当前数字生活设定'),
            h('textarea', { key: 'ta', className: 'pp-textarea', rows: 8, placeholder: '写她平时喜欢做什么、可以做和不能做的范围、节奏等', value: digitalLifeDraft, onChange: e => setDigitalLifeDraft(e.target.value) }),
            h('div', { key: 'actions', className: 'pp-row' }, [
              h('button', { key: 'save', type: 'button', className: 'pp-btn primary', disabled: busy, onClick: saveDigitalLife }, busy ? '保存中…' : '保存'),
              h('button', { key: 'del', type: 'button', className: 'pp-btn danger', disabled: busy, onClick: deleteDigitalLife }, '删除'),
            ]),
            h('div', { key: 'loghead', className: 'pp-cardhead', style: { marginTop: 14 } }, [
              h('h3', { key: 't', style: { margin: 0 } }, '数字生活日志'),
              h('button', { key: 'refresh', type: 'button', className: 'pp-btn', disabled: logBusy, onClick: () => void loadDigitalLog() }, logBusy ? '刷新中…' : '刷新日志'),
            ]),
            h('div', { key: 'logmeta', className: 'pp-meta' }, '保存在工作区 助手人格/人物面板/数字生活/日志.md；旧会话、旧作品和旧数据也都在同目录。'),
            h('div', { key: 'logbox' }, h(DigitalLogView, { text: digitalLog, open: openLog, onToggle: toggleLog })),
          ]);
      }

      return h('div', { className: 'pp-root' }, h('style', null, CSS), h('div', { className: 'pp-wrap' }, [
        header, tabs, ...messages, content,
        h('div', { key: 'end', className: 'pp-foot' }, [
          h('div', { key: 'path', className: 'pp-endnote' }, panelDataDir ? `数据保存在 ${panelDataDir}` : '数据保存在工作区 助手人格/人物面板。'),
          h('button', { key: 'market', type: 'button', className: 'pp-btn', title: '打开插件市场里的人物面板卡片，在评论区留言', onClick: goMarket }, '去市场留言'),
        ]),
      ]));
    }

    function SidebarEntry({ size, active }) {
      const dimension = Number.isFinite(size) && size > 0 ? size : 20;
      return h('svg', {
        viewBox: '0 0 24 24', width: dimension, height: dimension, fill: 'none', stroke: 'currentColor',
        strokeWidth: active ? 2 : 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: 'false', style: { display: 'block' },
      }, [
        h('rect', { key: 'r', x: 3, y: 4, width: 18, height: 16, rx: 3 }),
        h('circle', { key: 'c', cx: 9, cy: 10.5, r: 2.1, fill: 'currentColor', stroke: 'none' }),
        h('path', { key: 'p', d: 'M5.9 15.6c.8-2 1.8-2.8 3.1-2.8s2.3.8 3.1 2.8' }),
        h('path', { key: 'l1', d: 'M15 10h3' }),
        h('path', { key: 'l2', d: 'M15 13.5h3' }),
      ]);
    }

    function apply(ctx) {
      const PageEntry = () => h(PersonaPanelPage);
      ctx.effect(() => startChatAvatarLayer(), 'persona panel: chat avatar layer');
      ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 22,
        label: () => '人物面板',
      }, SidebarEntry)), 'persona panel: sidebar entry');
      ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
      }, PageEntry)), 'persona panel: main panel');
      ctx.effect(() => {
        let timer = 0;
        try {
          if (window.sessionStorage.getItem('pp-reopen-panel') !== '1') return () => {};
          window.sessionStorage.removeItem('pp-reopen-panel');
          let attempts = 0;
          timer = window.setInterval(() => {
            attempts += 1;
            try {
              const layout = ctx.get('layout');
              if (layout?.panelInfo?.getSnapshot?.().activePanelId === PANEL_ID) {
                window.clearInterval(timer);
                timer = 0;
                return;
              }
              if (layout?.selectPanel) layout.selectPanel(PANEL_ID);
            } catch {}
            if (attempts >= 12) {
              window.clearInterval(timer);
              timer = 0;
            }
          }, 300);
        } catch {}
        return () => { if (timer) window.clearInterval(timer); };
      }, 'persona panel: reopen after reload');
      ctx.effect(() => () => {
        try {
          const layout = typeof ctx.get === 'function' ? ctx.get('layout') : undefined;
          if (!layout?.panelInfo) return;
          if (layout.panelInfo.getSnapshot().activePanelId === PANEL_ID) layout.selectPanel(null);
        } catch {}
      }, 'persona panel: release selected panel');
    }

    return { inject: ['slots', 'layout'], apply };
  },
});

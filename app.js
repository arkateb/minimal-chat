'use strict';
/* Minimal multi-provider chat. Everything stays on this device (localStorage).
   Keys are only ever sent to the provider's own API. */
const VERSION = '1.2.0';
const BUILD_DATE = '2026-12-06';

// ---------- Providers ----------
const PROVIDERS = {
  runcrate:   { name: 'Runcrate', base: 'https://api.runcrate.ai/v1', models: ['deepseek-ai/DeepSeek-V4.1-Flash'], balance: 'runcrate', usageOpt: true, keyHint: 'rc_live_…' },
  deepseek:   { name: 'DeepSeek', base: 'https://api.deepseek.com', models: ['deepseek-flash', 'deepseek-v4-pro'], balance: 'deepseek', usageOpt: true, thinking: true },
  openai:     { name: 'OpenAI', base: 'https://api.openai.com/v1', models: ['gpt-4o-mini', 'gpt-4o'], usageOpt: true },
  gemini:     { name: 'Google Gemini', base: 'https://generativelanguage.googleapis.com/v1beta/openai', models: ['gemini-2.5-flash', 'gemini-2.5-pro'], usageOpt: true },
  openrouter: { name: 'OpenRouter', base: 'https://openrouter.ai/api/v1', models: ['openrouter/auto'], balance: 'openrouter', usageOpt: true },
  custom:     { name: 'Custom (OpenAI-compatible)', base: '', models: [], usageOpt: false },
};

// ---------- i18n ----------
const I18N = {
  fa: {
    about: 'درباره‌ی ما', history: 'گفتگوها', cancel: 'انصراف', search: 'جستجوی مدل…', useModel: m => `استفاده از «${m}»`, aboutDesc: 'چت‌بات مینیمال با چند سرویس‌دهنده و چند مدل. همه‌چیز روی همین دستگاه می‌ماند.', version: 'نسخه', build: 'تاریخ ساخت', providers: 'سرویس‌دهنده‌ها', keysCount: 'تعداد کلیدها', chatsCount: 'تعداد گفتگوها', storage: 'حافظه‌ی مصرفی', platform: 'اجرا روی', source: 'کد منبع',
    newChat: 'گفتگوی جدید', settings: 'تنظیمات', model: 'مدل', key: 'کلید', thinking: 'حالت تفکر (DeepSeek)', done: 'تایید',
    language: 'زبان', theme: 'پوسته', themeSystem: 'سیستم', themeLight: 'روشن', themeDark: 'تاریک', systemPrompt: 'پیام سیستمی (اختیاری)',
    apiKeys: 'کلیدهای API', addKey: 'افزودن کلید', editKey: 'ویرایش کلید', provider: 'سرویس‌دهنده', label: 'نام کلید', baseUrl: 'آدرس پایه (Base URL)',
    apiKey: 'کلید API', save: 'ذخیره', exportChats: 'خروجی گرفتن از گفتگوها (JSON)', wipe: 'پاک کردن همه‌ی داده‌ها',
    privacy: 'کلیدها و گفتگوها فقط روی همین دستگاه ذخیره می‌شوند و کلید فقط به سرور همان سرویس‌دهنده فرستاده می‌شود.',
    placeholder: 'پیام…', emptyNoKey: 'برای شروع، از منو ☰ ← کلیدها یک کلید API اضافه کن.', emptyReady: 'چی تو ذهنته؟',
    del: 'حذف', edit: 'ویرایش', check: 'بررسی موجودی', confirmDel: 'این گفتگو حذف شود؟', confirmDelKey: 'این کلید حذف شود؟',
    confirmWipe: 'همه‌ی کلیدها و گفتگوها پاک شوند؟', needKey: 'اول از منو ← کلیدها یک کلید اضافه کن.', needModel: 'یک مدل انتخاب کن.',
    needFields: 'کلید و (برای Custom) آدرس پایه لازم است.', saved: 'ذخیره شد', copied: 'کپی شد', copy: 'کپی',
    modelsLoaded: n => `${n} مدل دریافت شد`, modelsFail: 'دریافت فهرست مدل‌ها نشد؛ نام مدل را دستی بنویس.',
    balance: 'موجودی', notAvail: 'موجودی/محدودیت: از طرف این سرویس در دسترس نیست', usage: 'توکن مصرفی (شمارش محلی)',
    reasoning: 'فکر کردن', seeDashboard: 'موجودی: مرورگر اجازه‌ی خواندنش را نداد؛ از داشبورد runcrate.ai ببین (در نسخه‌ی APK کار می‌کند).', untitled: 'گفتگوی بی‌نام', stopped: '(متوقف شد)', loading: 'در حال بررسی…',
  },
  en: {
    about: 'About', history: 'Chats', cancel: 'Cancel', search: 'Search models…', useModel: m => `Use “${m}”`, aboutDesc: 'Minimal multi-provider, multi-model AI chat. Everything stays on this device.', version: 'Version', build: 'Build date', providers: 'Providers', keysCount: 'Keys', chatsCount: 'Chats', storage: 'Storage used', platform: 'Running as', source: 'Source code',
    newChat: 'New chat', settings: 'Settings', model: 'Model', key: 'Key', thinking: 'Thinking mode (DeepSeek)', done: 'Done',
    language: 'Language', theme: 'Theme', themeSystem: 'System', themeLight: 'Light', themeDark: 'Dark', systemPrompt: 'System prompt (optional)',
    apiKeys: 'API keys', addKey: 'Add key', editKey: 'Edit key', provider: 'Provider', label: 'Label', baseUrl: 'Base URL',
    apiKey: 'API key', save: 'Save', exportChats: 'Export chats (JSON)', wipe: 'Delete all data',
    privacy: 'Keys and chats are stored only on this device; a key is only sent to its own provider.',
    placeholder: 'Message…', emptyNoKey: 'Add an API key from ☰ → API keys to start.', emptyReady: 'What’s on your mind?',
    del: 'Delete', edit: 'Edit', check: 'Check balance', confirmDel: 'Delete this chat?', confirmDelKey: 'Delete this key?',
    confirmWipe: 'Delete all keys and chats?', needKey: 'Add a key first (Menu → API keys).', needModel: 'Pick a model.',
    needFields: 'Key (and base URL for Custom) required.', saved: 'Saved', copied: 'Copied', copy: 'Copy',
    modelsLoaded: n => `${n} models loaded`, modelsFail: 'Could not load models; type the model name.',
    balance: 'Balance', notAvail: 'Balance/limit: not available from this provider', usage: 'Tokens used (counted locally)',
    reasoning: 'Thinking', seeDashboard: 'Balance: blocked by the browser (CORS); see the runcrate.ai dashboard (works in the APK).', untitled: 'Untitled chat', stopped: '(stopped)', loading: 'Checking…',
  },
};

// ---------- State ----------
const LS = { settings: 'mc.settings', chats: 'mc.chats', models: 'mc.models', usage: 'mc.usage' };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let settings = Object.assign({ lang: 'fa', theme: 'dark', system: '', keys: [], lastKeyId: null, lastModel: '', thinking: false, currentChatId: null }, load(LS.settings, {}));
if (settings.themeV !== 2) { settings.theme = 'dark'; settings.themeV = 2; } // v1.2: dark is the default
let chats = load(LS.chats, []);
let modelCache = load(LS.models, {});   // keyId -> [model ids]
let usage = load(LS.usage, {});         // keyId -> {prompt, completion, requests}
let editingKeyId = null;
let controller = null;

const $ = s => document.querySelector(s);
const t = (k, ...a) => { const v = (I18N[settings.lang] || I18N.en)[k]; return typeof v === 'function' ? v(...a) : (v ?? k); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const persistSettings = () => save(LS.settings, settings);
const persistChats = () => save(LS.chats, chats);
const keyById = id => settings.keys.find(k => k.id === id);
const baseOf = k => (k.provider === 'custom' ? k.base : PROVIDERS[k.provider].base).replace(/\/+$/, '');
const curChat = () => chats.find(c => c.id === settings.currentChatId);

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.add('hidden'), 2200);
}

// ---------- Theme / language ----------
const mq = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && mq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = dark ? '#0f0f0f' : '#ffffff';
}
mq.addEventListener?.('change', applyTheme);

function applyLang() {
  const fa = settings.lang === 'fa';
  document.documentElement.lang = settings.lang;
  document.documentElement.dir = fa ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $('#input').placeholder = t('placeholder');
  document.querySelectorAll('.back').forEach(b => b.textContent = fa ? '→' : '←');
  if (currentView === 'about') renderAbout();
  renderAll();
}

// ---------- Chats ----------
function newChat() {
  const k = keyById(settings.lastKeyId) || settings.keys[0];
  const c = { id: uid(), title: '', keyId: k?.id || null, model: settings.lastModel || (k ? PROVIDERS[k.provider].models[0] || '' : ''), messages: [], created: Date.now(), updated: Date.now() };
  chats.unshift(c); settings.currentChatId = c.id;
  persistChats(); persistSettings(); renderAll(); closeDrawer();
  $('#input').focus();
}

function ensureChat() {
  if (!curChat()) {
    if (chats.length) settings.currentChatId = chats[0].id; else newChat();
  }
  return curChat();
}

function deleteChat(id) {
  if (!confirm(t('confirmDel'))) return;
  chats = chats.filter(c => c.id !== id);
  if (settings.currentChatId === id) settings.currentChatId = chats[0]?.id || null;
  persistChats(); persistSettings();
  if (!chats.length) newChat(); else renderAll();
}

// ---------- Rendering ----------
function renderAll() { renderChatList(); renderModelLabel(); renderMessages(); renderKeys(); }

function renderChatList() {
  const ul = $('#chatList'); ul.innerHTML = '';
  chats.forEach(c => {
    const li = document.createElement('li');
    if (c.id === settings.currentChatId) li.className = 'active';
    const b = document.createElement('button'); b.className = 't'; b.dir = 'auto';
    b.textContent = c.title || t('untitled');
    b.onclick = () => { settings.currentChatId = c.id; persistSettings(); renderAll(); closeDrawer(); };
    const d = document.createElement('button'); d.className = 'd'; d.textContent = '✕'; d.title = t('del');
    d.onclick = () => deleteChat(c.id);
    li.append(b, d); ul.append(li);
  });
}

function renderModelLabel() {
  const c = curChat(); const k = c && keyById(c.keyId);
  $('#modelLabel').textContent = k ? `${c.model || '?'} · ${k.label || PROVIDERS[k.provider].name}` : t('model');
}

function msgEl(m) {
  const wrap = document.createElement('div');
  wrap.className = 'msg ' + m.role + (m.error ? ' error' : '');
  const bubble = document.createElement('div'); bubble.className = 'bubble'; bubble.dir = 'auto';
  if (m.role === 'user') bubble.textContent = m.content;
  else fillAssistant(bubble, m);
  wrap.append(bubble);
  if (m.role === 'assistant' && (m.model || m.usage)) {
    const meta = document.createElement('div'); meta.className = 'meta';
    meta.textContent = [m.model, m.usage ? `${m.usage.prompt_tokens ?? '?'}→${m.usage.completion_tokens ?? '?'} tok` : ''].filter(Boolean).join(' · ');
    wrap.append(meta);
  }
  return wrap;
}

function fillAssistant(bubble, m, streaming) {
  let html = '';
  if (m.reasoning) {
    html += `<details class="think"${streaming && !m.content ? ' open' : ''}><summary>💭 ${t('reasoning')}</summary><div dir="auto"></div></details>`;
  }
  html += window.renderMarkdown(m.content || '');
  bubble.innerHTML = html;
  if (m.reasoning) bubble.querySelector('.think div').textContent = m.reasoning;
  if (streaming) bubble.classList.add('cursor'); else bubble.classList.remove('cursor');
  bubble.querySelectorAll('pre').forEach(pre => {
    const b = document.createElement('button'); b.className = 'copy'; b.textContent = t('copy');
    b.onclick = () => navigator.clipboard?.writeText(pre.querySelector('code').textContent).then(() => toast(t('copied')));
    pre.append(b);
  });
}

function renderMessages() {
  const box = $('#messages'); box.innerHTML = '';
  const c = curChat();
  (c?.messages || []).forEach(m => box.append(msgEl(m)));
  const empty = $('#empty');
  if (!c || !c.messages.length) { empty.textContent = settings.keys.length ? t('emptyReady') : t('emptyNoKey'); empty.classList.remove('hidden'); }
  else empty.classList.add('hidden');
  box.scrollTop = box.scrollHeight;
}

// ---------- Settings: keys ----------
function renderProviderSelect() {
  const sel = $('#selProvider'); sel.innerHTML = '';
  Object.entries(PROVIDERS).forEach(([id, p]) => { const o = document.createElement('option'); o.value = id; o.textContent = p.name; sel.append(o); });
}
function syncBaseRow() { const p = $('#selProvider').value; $('#baseRow').classList.toggle('hidden', p !== 'custom'); $('#inpKey').placeholder = PROVIDERS[p].keyHint || 'sk-…'; }

function renderKeys() {
  const ul = $('#keyList'); ul.innerHTML = '';
  settings.keys.forEach(k => {
    const li = document.createElement('li');
    const u = usage[k.id];
    li.innerHTML = `<div class="top"><div><div class="name" dir="auto"></div><div class="prov"></div></div><div class="acts"></div></div><div class="bal"></div>`;
    li.querySelector('.name').textContent = k.label || PROVIDERS[k.provider].name;
    li.querySelector('.prov').textContent = PROVIDERS[k.provider].name + ' · ••••' + k.key.slice(-4) + (k.provider === 'custom' ? ' · ' + k.base : '');
    const acts = li.querySelector('.acts');
    const mk = (txt, fn) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = fn; acts.append(b); };
    const bal = li.querySelector('.bal');
    const usageLine = `${t('usage')}: ${u ? (u.prompt + u.completion).toLocaleString() + ` (in ${u.prompt.toLocaleString()} / out ${u.completion.toLocaleString()}, ${u.requests} req)` : '0'}`;
    bal.textContent = (PROVIDERS[k.provider].balance ? '' : t('notAvail') + '\n') + usageLine;
    if (PROVIDERS[k.provider].balance) mk(t('check'), () => checkBalance(k, bal, usageLine));
    mk(t('edit'), () => startEditKey(k));
    mk(t('del'), () => {
      if (!confirm(t('confirmDelKey'))) return;
      settings.keys = settings.keys.filter(x => x.id !== k.id); delete modelCache[k.id]; save(LS.models, modelCache);
      persistSettings(); renderAll();
    });
    ul.append(li);
  });
}

function startEditKey(k) {
  editingKeyId = k.id;
  $('#selProvider').value = k.provider; $('#inpLabel').value = k.label; $('#inpBase').value = k.base || ''; $('#inpKey').value = k.key;
  document.querySelector('#keyForm h4').textContent = t('editKey'); $('#btnCancelEdit').classList.remove('hidden'); syncBaseRow();
  $('#keyForm').scrollIntoView({ behavior: 'smooth' });
}

function saveKey() {
  const provider = $('#selProvider').value, label = $('#inpLabel').value.trim(), key = $('#inpKey').value.trim(), base = $('#inpBase').value.trim();
  if (!key || (provider === 'custom' && !/^https?:\/\//.test(base))) return toast(t('needFields'));
  if (editingKeyId) {
    const k = keyById(editingKeyId); Object.assign(k, { provider, label, key, base }); delete modelCache[k.id]; save(LS.models, modelCache);
  } else {
    const k = { id: uid(), provider, label, key, base };
    settings.keys.push(k);
    if (!settings.lastKeyId) { settings.lastKeyId = k.id; settings.lastModel = PROVIDERS[provider].models[0] || ''; }
    const c = curChat(); if (c && !c.keyId) { c.keyId = k.id; c.model = c.model || PROVIDERS[provider].models[0] || ''; persistChats(); }
  }
  resetKeyForm();
  persistSettings(); renderAll(); toast(t('saved'));
}
function resetKeyForm() {
  editingKeyId = null;
  ['#inpLabel', '#inpKey', '#inpBase'].forEach(s => $(s).value = '');
  document.querySelector('#keyForm h4').textContent = t('addKey');
  $('#btnCancelEdit').classList.add('hidden');
}

async function checkBalance(k, el, usageLine) {
  el.textContent = t('loading');
  try {
    let lines = [];
    if (PROVIDERS[k.provider].balance === 'deepseek') {
      const r = await fetch('https://api.deepseek.com/user/balance', { headers: { Authorization: 'Bearer ' + k.key, Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 200));
      const j = await r.json();
      lines.push(`${t('balance')}: ${j.is_available ? '✓' : '✗'}`);
      (j.balance_infos || []).forEach(b => lines.push(`${b.total_balance} ${b.currency} (granted ${b.granted_balance}, topped-up ${b.topped_up_balance})`));
    } else if (PROVIDERS[k.provider].balance === 'runcrate') {
      let j;
      try {
        const r = await fetch('https://www.runcrate.ai/api/v1/billing/balance', { headers: { Authorization: 'Bearer ' + k.key, Accept: 'application/json' } });
        if (!r.ok) throw new Error(r.status);
        j = await r.json();
      } catch (e) { el.textContent = t('seeDashboard') + '\n' + usageLine; return; }
      const d = j.data || j;
      lines.push(`${t('balance')}: ${d.credits_balance ?? JSON.stringify(d).slice(0, 120)}`);
    } else {
      const r = await fetch('https://openrouter.ai/api/v1/key', { headers: { Authorization: 'Bearer ' + k.key } });
      if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 200));
      const d = (await r.json()).data || {};
      const fmt = v => v == null ? '∞' : '$' + Number(v).toFixed(4);
      lines.push(`limit ${fmt(d.limit)} · used ${fmt(d.usage)}` + (d.limit_remaining != null ? ` · left ${fmt(d.limit_remaining)}` : ''));
      if (d.is_free_tier != null) lines.push('free tier: ' + (d.is_free_tier ? 'yes' : 'no'));
    }
    el.textContent = lines.join('\n') + '\n' + usageLine;
  } catch (e) { el.textContent = '⚠ ' + e.message + '\n' + usageLine; }
}

// ---------- Model sheet (models from all keys, grouped by key) ----------
function openModelSheet() {
  if (!settings.keys.length) { toast(t('needKey')); return; }   // no key → nothing to pick
  ensureChat();
  $('#modelSearch').value = ''; $('#modelSearch').placeholder = t('search');
  $('#modelMsg').textContent = '';
  $('#chkThinking').checked = !!settings.thinking;
  $('#thinkRow').classList.toggle('hidden', !settings.keys.some(k => PROVIDERS[k.provider].thinking));
  renderModelList();
  $('#modelSheet').classList.remove('hidden');
  settings.keys.forEach(k => { if (!modelCache[k.id]) fetchModels(k); });
}

function modelsFor(k) { return [...new Set([...(PROVIDERS[k.provider].models), ...(modelCache[k.id] || [])])]; }

function renderModelList() {
  const c = curChat(); const q = $('#modelSearch').value.trim().toLowerCase();
  const box = $('#modelList'); box.innerHTML = '';
  let total = 0;
  settings.keys.forEach(k => {
    const list = modelsFor(k).filter(m => !q || m.toLowerCase().includes(q));
    const head = document.createElement('div'); head.className = 'model-group';
    const pn = PROVIDERS[k.provider].name; head.textContent = `${k.label && k.label !== pn ? k.label + ' · ' + pn : pn} (${list.length})`;
    box.append(head);
    list.forEach(m => {
      total++;
      const b = document.createElement('button'); b.className = 'model-item' + (c && c.keyId === k.id && c.model === m ? ' active' : '');
      b.textContent = m; b.dir = 'ltr';
      b.onclick = () => pickModel(k.id, m);
      box.append(b);
    });
    if (q && !modelsFor(k).includes($('#modelSearch').value.trim())) {
      const raw = $('#modelSearch').value.trim();
      const b = document.createElement('button'); b.className = 'model-item custom'; b.dir = 'auto';
      b.textContent = t('useModel', raw); b.onclick = () => pickModel(k.id, raw); box.append(b);
    }
  });
  if (!total && !q) $('#modelMsg').textContent = t('loading');
}

function pickModel(keyId, model) {
  const c = ensureChat();
  c.keyId = keyId; c.model = model; settings.lastKeyId = keyId; settings.lastModel = model;
  persistChats(); persistSettings(); renderModelLabel(); closeModelSheet();
}

async function fetchModels(k, verbose) {
  if (verbose) $('#modelMsg').textContent = t('loading');
  try {
    const r = await fetch(baseOf(k) + '/models', { headers: { Authorization: 'Bearer ' + k.key } });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    const ids = (j.data || j.models || []).map(m => (m.id || m.name || '').replace(/^models\//, '')).filter(Boolean).sort();
    if (!ids.length) throw new Error('empty');
    modelCache[k.id] = ids; save(LS.models, modelCache);
    $('#modelMsg').textContent = '';
  } catch (e) {
    $('#modelMsg').textContent = `${k.label || PROVIDERS[k.provider].name}: ${t('modelsFail')} (${e.message})`;
  }
  if (!$('#modelSheet').classList.contains('hidden')) renderModelList();
}

function closeModelSheet() {
  settings.thinking = $('#chkThinking').checked; persistSettings();
  $('#modelSheet').classList.add('hidden');
}


// ---------- Sending / streaming ----------
async function send() {
  if (controller) { controller.abort(); return; }
  const text = $('#input').value.trim(); if (!text) return;
  const c = ensureChat();
  const k = keyById(c.keyId) || settings.keys[0];
  if (!k) { toast(t('needKey')); return go('keys'); }
  if (!c.model) { toast(t('needModel')); return openModelSheet(); }
  c.keyId = k.id;

  c.messages.push({ role: 'user', content: text });
  if (!c.title) c.title = text.slice(0, 40);
  c.updated = Date.now();
  // move chat to top
  chats = [c, ...chats.filter(x => x.id !== c.id)];
  $('#input').value = ''; autosize();
  persistChats(); renderChatList(); renderMessages();

  const am = { role: 'assistant', content: '', reasoning: '', model: c.model };
  c.messages.push(am);
  const node = msgEl(am); $('#messages').append(node); $('#empty').classList.add('hidden');
  const bubble = node.querySelector('.bubble');
  fillAssistant(bubble, am, true);
  setSending(true);

  const prov = PROVIDERS[k.provider];
  const history = c.messages.slice(0, -1).filter(m => !m.error).map(m => ({ role: m.role, content: m.content }));
  if (settings.system.trim()) history.unshift({ role: 'system', content: settings.system.trim() });
  const body = { model: c.model, messages: history, stream: true };
  if (prov.usageOpt) body.stream_options = { include_usage: true };
  if (prov.thinking) body.thinking = { type: settings.thinking ? 'enabled' : 'disabled' }; // DeepSeek thinks by default; send explicit choice

  controller = new AbortController();
  const box = $('#messages');
  let raf = 0;
  const paint = () => { raf = 0; const stick = box.scrollHeight - box.scrollTop - box.clientHeight < 80; fillAssistant(bubble, am, true); if (stick) box.scrollTop = box.scrollHeight; };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };

  try {
    const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k.key };
    if (k.provider === 'openrouter') { headers['X-Title'] = 'Minimal Chat'; }
    let r = await fetch(baseOf(k) + '/chat/completions', { method: 'POST', headers, body: JSON.stringify(body), signal: controller.signal });
    if ((r.status === 400 || r.status === 422) && body.stream_options) {
      // some OpenAI-compatible servers reject stream_options; retry once without it
      delete body.stream_options;
      r = await fetch(baseOf(k) + '/chat/completions', { method: 'POST', headers, body: JSON.stringify(body), signal: controller.signal });
    }
    if (!r.ok) {
      let detail = await r.text();
      try { const j = JSON.parse(detail); detail = j.error?.message || j.message || detail; } catch {}
      throw new Error(`HTTP ${r.status}: ${String(detail).slice(0, 400)}`);
    }
    const ct = r.headers.get('content-type') || '';
    if (!r.body || ct.includes('application/json')) {
      const j = await r.json(); // non-streaming fallback
      const m = j.choices?.[0]?.message || {};
      am.content = m.content || ''; am.reasoning = m.reasoning_content || m.reasoning || '';
      if (j.usage) am.usage = j.usage;
    } else {
      const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = '';
      for (;;) {
        const { value, done } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let idx;
        while ((idx = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, idx).trim(); buf = buf.slice(idx + 1);
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (data === '[DONE]') continue;
          let j; try { j = JSON.parse(data); } catch { continue; }
          if (j.error) throw new Error(j.error.message || JSON.stringify(j.error));
          const d = j.choices?.[0]?.delta || {};
          if (d.reasoning_content) am.reasoning += d.reasoning_content;
          else if (typeof d.reasoning === 'string') am.reasoning += d.reasoning;
          if (d.content) am.content += d.content;
          if (j.usage) am.usage = j.usage;
          schedule();
        }
      }
    }
  } catch (e) {
    if (e.name === 'AbortError') am.content += (am.content ? '\n\n' : '') + t('stopped');
    else { am.error = true; am.content = (am.content ? am.content + '\n\n' : '') + '⚠ ' + (e.message === 'Failed to fetch' ? 'Network/CORS error (Failed to fetch)' : e.message); }
  } finally {
    if (raf) cancelAnimationFrame(raf);
    controller = null; setSending(false);
    if (!am.reasoning) delete am.reasoning;
    if (am.usage) {
      const u = usage[k.id] || (usage[k.id] = { prompt: 0, completion: 0, requests: 0 });
      u.prompt += am.usage.prompt_tokens || 0; u.completion += am.usage.completion_tokens || 0; u.requests++;
      save(LS.usage, usage);
    }
    c.updated = Date.now(); persistChats();
    node.replaceWith(msgEl(am));
    box.scrollTop = box.scrollHeight;
  }
}

function setSending(on) {
  const b = $('#btnSend'); b.textContent = on ? '■' : '➤'; b.classList.toggle('stop', on);
}

// ---------- Views ----------
const VIEWS = ['chat', 'settings', 'keys', 'about'];
let currentView = 'chat';
function setView(name) {
  currentView = name;
  VIEWS.forEach(v => $('#' + v + 'View').classList.toggle('hidden', v !== name));
  if (name === 'settings') { $('#selLang').value = settings.lang; $('#selTheme').value = settings.theme; $('#inpSystem').value = settings.system; }
  if (name === 'keys') { renderKeys(); syncBaseRow(); }
  if (name === 'about') renderAbout();
  if (name === 'chat') renderAll();
}
function go(name) { closeDrawer(); if (name !== 'chat') { history.pushState({ v: name }, ''); } setView(name); }
function openDrawer() { $('#drawer').classList.add('open'); $('#scrim').classList.remove('hidden'); }
function closeDrawer() { $('#drawer').classList.remove('open'); $('#scrim').classList.add('hidden'); }

function renderAbout() {
  const bytes = Object.values(LS).reduce((n, k) => n + (localStorage.getItem(k) || '').length * 2, 0);
  const rows = [
    [t('version'), VERSION],
    [t('build'), BUILD_DATE],
    [t('providers'), Object.values(PROVIDERS).map(p => p.name.replace(/ \(.*\)/, '')).join(settings.lang === 'fa' ? '، ' : ', ')],
    [t('keysCount'), settings.keys.length],
    [t('chatsCount'), chats.length],
    [t('storage'), (bytes / 1024).toFixed(1) + ' KB'],
    [t('platform'), window.Capacitor ? 'Android (APK)' : (matchMedia('(display-mode: standalone)').matches ? 'PWA (installed)' : 'Browser')],
    [t('source'), '<a href="https://github.com/arkateb/minimal-chat" target="_blank" rel="noopener">github.com/arkateb/minimal-chat</a>'],
  ];
  $('#aboutTable').innerHTML = rows.map(([a, b]) => `<tr><td class="muted">${a}</td><td dir="auto">${b}</td></tr>`).join('');
}

function autosize() { const el = $('#input'); el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, window.innerHeight * 0.4) + 'px'; }

// ---------- Wire up ----------
function init() {
  renderProviderSelect();
  $('#btnMenu').onclick = openDrawer; $('#scrim').onclick = closeDrawer;
  $('#btnNew').onclick = newChat; $('#btnNew2').onclick = newChat;
  document.querySelectorAll('.menu-item').forEach(b => b.onclick = () => go(b.dataset.go));
  document.querySelectorAll('.back').forEach(b => b.onclick = () => history.back());
  window.addEventListener('popstate', () => { if (currentView !== 'chat') setView('chat'); });
  $('#btnModel').onclick = openModelSheet;
  $('#modelSheet').onclick = e => { if (e.target.id === 'modelSheet') closeModelSheet(); };
  $('#modelSearch').addEventListener('input', renderModelList);
  $('#btnRefreshModels').onclick = () => settings.keys.forEach(k => fetchModels(k, true));
  $('#chkThinking').onchange = e => { settings.thinking = e.target.checked; persistSettings(); };
  $('#btnSend').onclick = send;
  $('#input').addEventListener('input', autosize);
  $('#input').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); send(); }
  });
  $('#selLang').onchange = e => { settings.lang = e.target.value; persistSettings(); applyLang(); };
  $('#selTheme').onchange = e => { settings.theme = e.target.value; persistSettings(); applyTheme(); };
  $('#inpSystem').onchange = e => { settings.system = e.target.value; persistSettings(); };
  $('#selProvider').onchange = syncBaseRow;
  $('#btnAddKey').onclick = saveKey;
  $('#btnCancelEdit').onclick = resetKeyForm;
  $('#btnExport').onclick = () => {
    const blob = new Blob([JSON.stringify(chats, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'chats-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $('#btnWipe').onclick = () => {
    if (!confirm(t('confirmWipe'))) return;
    Object.values(LS).forEach(k => localStorage.removeItem(k)); location.reload();
  };

  applyTheme(); ensureChat(); applyLang();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) location.reload(); });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
document.addEventListener('DOMContentLoaded', init);

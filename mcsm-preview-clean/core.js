'use strict';
// Веб-панель ShardDeck MC: ядро (язык, DOM-помощники, API, окна, графики). Работает через тот же API, что и приложение.
// Все тексты выводятся через textContent: разметка из данных сервера не разбирается. Стили задаются классами (CSP без inline-стилей).

const STATUS_RU = ['Создан', 'Установка', 'Установлен', 'Запускается', 'Работает', 'Останавливается', 'Остановлен', 'Перезапуск', 'Сбой', 'Восстановление'];
const STATUS_EN = ['Created', 'Installing', 'Installed', 'Starting', 'Running', 'Stopping', 'Stopped', 'Restarting', 'Crashed', 'Recovering'];
const CORES = ['Vanilla', 'Paper', 'Purpur', 'Fabric', 'Forge', 'NeoForge', 'Spigot', 'Bukkit', 'Bedrock Dedicated', 'PowerNukkitX', 'PocketMine-MP'];

let lang = (navigator.language || 'ru').toLowerCase().startsWith('en') ? 'en' : 'ru';
try { const saved = localStorage.getItem('lang'); if (saved === 'en' || saved === 'ru') lang = saved; } catch { /* хранилище недоступно */ }

// Тема: сохранённый выбор, иначе системная (prefers-color-scheme), по умолчанию тёмная.
let theme = 'dark';
try {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme;
  else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) theme = 'light';
} catch { /* хранилище недоступно */ }
function applyTheme() { document.documentElement.setAttribute('data-theme', theme); }
function toggleTheme() {
  theme = theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', theme); } catch { /* ignore */ }
  applyTheme();
}
applyTheme();

/** Русский текст служит ключом, английский берётся из словаря EN (en.js). */
function t(text, ...args) {
  let s = lang === 'en' && typeof EN !== 'undefined' && EN[text] ? EN[text] : text;
  args.forEach((a, i) => { s = s.split('{' + i + '}').join(a); });
  return s;
}

const state = { auth: null, servers: [], serverId: null, message: null, timers: [], gen: 0 };
try { const raw = sessionStorage.getItem('sharddeck-auth'); if (raw) state.auth = JSON.parse(raw); } catch { /* sessionStorage недоступен */ }
function saveAuth() {
  try { if (state.auth) sessionStorage.setItem('sharddeck-auth', JSON.stringify(state.auth)); else sessionStorage.removeItem('sharddeck-auth'); } catch { /* ignore */ }
}
function isOwner() { return !!state.auth && (state.auth.roles || []).includes('Owner'); }
function savedServerId() { try { return localStorage.getItem('serverId'); } catch { return null; } }

// ───────── DOM ─────────

function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = !!v;
    else if (k === 'disabled') el.disabled = !!v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  return el;
}

// Пустые значения (null, false) и вложенные массивы допустимы в append/replaceChildren: без этого в страницу попадало бы слово «null».
for (const name of ['append', 'replaceChildren']) {
  const native = Element.prototype[name];
  Element.prototype[name] = function (...nodes) {
    return native.apply(this, nodes.flat(Infinity).filter(n => n != null && n !== false));
  };
}

const SVG_NS = 'http://www.w3.org/2000/svg';
function svg(tag, attrs, ...children) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) el.setAttribute(k, String(v));
  for (const c of children.flat()) if (c) el.append(typeof c === 'string' ? document.createTextNode(c) : c);
  return el;
}

/** Inline line-иконка 24×24, stroke=currentColor (класс .icon в CSS). */
function S(path, extra) {
  return svg('svg', { class: 'icon', viewBox: '0 0 24 24', ...(extra || {}) }, svg('path', {
    d: path, fill: 'none', stroke: 'currentColor',
    'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
  }));
}

/** Набор иконок для разделов ShardDeck MC. */
const ICONS = {
  dashboard: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  servers: 'M3 3v18h18V3H3zM17 17H7v-6h10v6z',
  console: 'M18 16.5H6c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h12c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2zM16 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2z',
  players: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2',
  backups: 'M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16m14 0h2m-2 0h-2m-7-3V5m7 16V5m-7 16H7m0 0V5m0 0 7 16m7-16 7 16',
  addons: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4',
  worlds: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z',
  audit: 'M9 12h2m-9 0h2m-9 0h2m7 0h2m2 0h2m2 0h2m3-1h3m-9 0h-3m9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h11a2 2 0 012 2v11a2 2 0 01-2 2z',
  notes: 'M8 10H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2v-6M8 10H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2v-6M16 12a2 2 0 10-4 0v5a2 2 0 002-2 2 2 0 002-2zm0-5h.01M16 12a2 2 0 10-4 0v5a2 2 0 002-2 2 2 0 002-2zm0-7a2 2 0 100-4v.01z',
  settings: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z'
};

/** Иконка раздела по id (заглушка — кружок, если нет в ICONS). */
function navIcon(id) {
  const path = ICONS[id];
  if (!path) return svg('svg', { class: 'icon', viewBox: '0 0 24 24' }, svg('circle', { cx: '12', cy: '12', r: '10', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }));
  return S(path);
}

function $(id) { return document.getElementById(id); }

// ───────── Сообщения ─────────

function showMessage(text, isError) {
  state.message = { text, isError: !!isError };
  renderMessage();
}
function renderMessage() {
  const slot = $('msg');
  if (!slot) return;
  slot.replaceChildren();
  if (!state.message) return;
  slot.append(h('div', { class: 'msg ' + (state.message.isError ? 'err' : 'ok'), role: 'status' },
    h('span', {}, state.message.text),
    h('button', { title: t('Скрыть'), 'aria-label': t('Скрыть'), onclick: () => { state.message = null; renderMessage(); } }, '✕')));
}

// ───────── API ─────────

async function api(path, opts = {}, retry = true) {
  const headers = { 'Accept-Language': lang, ...(opts.headers || {}) };
  if (state.auth) headers.Authorization = 'Bearer ' + state.auth.accessToken;
  let body = opts.body;
  if (body !== undefined && typeof body !== 'string') { body = JSON.stringify(body); headers['Content-Type'] = 'application/json'; }
  let res;
  try { res = await fetch(path, { method: opts.method || 'GET', headers, body }); } catch { throw new Error(t('Ошибка сети')); }
  if (res.status === 401 && retry && state.auth && await refreshToken()) return api(path, opts, false);
  if (res.status === 401 && state.auth) { logout(true); state.message = { text: t('Сессия истекла. Войдите снова.'), isError: true }; throw new Error(t('Сессия истекла. Войдите снова.')); }
  if (!res.ok) {
    let msg = 'HTTP ' + res.status;
    try { const j = await res.json(); msg = j.message || j.detail || j.title || msg; } catch { /* не JSON */ }
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return text; }
}

// Несколько запросов могут получить 401 одновременно (опрос и действие): обновление токена одно на всех,
// иначе второй обмен по уже использованному токену не удаётся, и пользователя выбрасывает из панели.
let refreshing = null;
function refreshToken() {
  refreshing ??= doRefreshToken().finally(() => { refreshing = null; });
  return refreshing;
}
async function doRefreshToken() {
  try {
    const res = await fetch('/api/auth/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: state.auth.refreshToken }) });
    if (!res.ok) return false;
    state.auth = { ...state.auth, ...(await res.json()) };
    saveAuth();
    return true;
  } catch { return false; }
}

function logout(silent) {
  if (!silent && state.auth) api('/api/auth/logout', { method: 'POST' }, false).catch(() => {});
  state.auth = null; saveAuth(); stopTimers(); state.message = null; render();
}

/** Выполняет запрос, показывает итог. Возвращает результат или undefined при ошибке. */
async function action(promise, okText) {
  try { const r = await promise; if (okText) showMessage(okText, false); return r === undefined ? null : r; }
  catch (e) { showMessage(e.message, true); return undefined; }
}

// ───────── Опросы ─────────

function stopTimers() { state.timers.forEach(clearInterval); state.timers = []; }
/** Периодически вызывает fn, пока открыт текущий раздел. Если fn вернул false, опрос прекращается. */
function poll(fn, ms) {
  const gen = state.gen;
  const id = setInterval(async () => {
    if (gen !== state.gen || document.hidden) return;
    try { if (await fn() === false) clearInterval(id); } catch { /* повторим в следующий раз */ }
  }, ms);
  state.timers.push(id);
}

// ───────── Форматы ─────────

function statusName(n) { return (lang === 'en' ? STATUS_EN : STATUS_RU)[n] || String(n); }
function statusClass(n) { return n === 4 ? 'running' : (n === 3 || n === 5 || n === 7 || n === 9 || n === 1) ? 'busy' : n === 8 ? 'crashed' : ''; }
function isRunning(n) { return n === 3 || n === 4 || n === 5 || n === 7; }
function coreName(n) { return CORES[n] ?? String(n); }
function list(x) { return Array.isArray(x) ? x : (x && (x.items || x.players || x.values || x.worlds)) || []; }
function fmtSize(b) {
  b = b || 0;
  if (b >= 1073741824) return (b / 1073741824).toFixed(1) + ' GB';
  const mb = b / 1048576;
  return mb >= 10 ? Math.round(mb) + ' MB' : mb >= 0.1 ? mb.toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB';
}
function fmtMb(mb) { return mb >= 1024 ? (mb / 1024).toFixed(1) + ' GB' : Math.round(mb) + ' MB'; }
function fmtBytes(b) { return fmtSize(b); }
function fmtRate(bytesPerSecond) { return fmtSize(bytesPerSecond || 0) + '/s'; }
function fmtDate(s) { if (!s) return '—'; try { return new Date(s).toLocaleString(lang === 'en' ? 'en-GB' : 'ru-RU'); } catch { return String(s); } }
function fmtTime(s) { try { return new Date(s).toLocaleTimeString(lang === 'en' ? 'en-GB' : 'ru-RU'); } catch { return String(s); } }
function fmtDuration(sec) {
  sec = Math.max(0, Math.round(sec || 0));
  const d = Math.floor(sec / 86400), hh = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60);
  if (d) return t('{0} д {1} ч', d, hh);
  if (hh) return t('{0} ч {1} мин', hh, m);
  return t('{0} мин', m);
}
function pct(v) { return (v == null || isNaN(v)) ? '—' : Math.round(v) + '%'; }
/** TPS и MSPT сервер отдаёт как -1, пока значение неизвестно: такие точки не показываем. */
// crypto.randomUUID есть только в защищённом контексте (https или localhost): по http://адрес он не определён.
function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function known(v) { return v == null || isNaN(v) || v < 0 ? null : v; }
function num(v, digits = 1) { return (v == null || isNaN(v)) ? '—' : Number(v).toFixed(digits); }

// ───────── Компоненты ─────────

function card(...children) { return h('div', { class: 'card' }, children); }
function empty(text) { return h('div', { class: 'card muted' }, text); }
function badge(text, cls) { return h('span', { class: 'badge ' + (cls || '') }, text); }
function btn(label, onclick, cls, extra) { return h('button', { class: 'btn ' + (cls || ''), onclick, ...(extra || {}) }, label); }
function field(label, input, hint) { return h('label', { class: 'field' }, h('span', { class: 'field-label' }, label), input, hint ? h('span', { class: 'muted' }, hint) : null); }
function textInput(value, attrs) {
  const input = h('input', { type: 'text', value: value ?? '', autocomplete: 'off', ...(attrs || {}) });
  const wrap = h('div', { class: 'custom-input' }, input);
  Object.defineProperty(wrap, 'value', { get: () => input.value, set: v => { input.value = v; } });
  wrap.addEventListener = (type, listener, opts) => input.addEventListener(type, listener, opts);
  wrap.removeEventListener = (type, listener, opts) => input.removeEventListener(type, listener, opts);
  wrap.focus = () => input.focus(); wrap.blur = () => input.blur();
  wrap.classList = input.classList; wrap.setAttribute = (k, v) => input.setAttribute(k, v);
  wrap.getAttribute = (k) => input.getAttribute(k);
  return wrap;
}
function numInput(value, attrs) {
  const input = h('input', { type: 'number', value: value ?? '', ...(attrs || {}) });
  const wrap = h('div', { class: 'custom-input' }, input);
  Object.defineProperty(wrap, 'value', { get: () => input.value, set: v => { input.value = v; } });
  wrap.addEventListener = (type, listener, opts) => input.addEventListener(type, listener, opts);
  wrap.removeEventListener = (type, listener, opts) => input.removeEventListener(type, listener, opts);
  wrap.focus = () => input.focus(); wrap.blur = () => input.blur();
  wrap.classList = input.classList; wrap.setAttribute = (k, v) => input.setAttribute(k, v);
  wrap.getAttribute = (k) => input.getAttribute(k);
  return wrap;
}
/** Любый input (password/time/…) в кастомной обёртке .custom-input. */
function rawInput(attrs) {
  const input = h('input', attrs);
  const wrap = h('div', { class: 'custom-input' }, input);
  Object.defineProperty(wrap, 'value', { get: () => input.value, set: v => { input.value = v; } });
  wrap.addEventListener = (type, listener, opts) => input.addEventListener(type, listener, opts);
  wrap.removeEventListener = (type, listener, opts) => input.removeEventListener(type, listener, opts);
  wrap.focus = () => input.focus(); wrap.blur = () => input.blur();
  wrap.classList = input.classList; wrap.setAttribute = (k, v) => input.setAttribute(k, v);
  wrap.getAttribute = (k) => input.getAttribute(k);
  return wrap;
}
function check(label, checked, attrs) {
  const i = h('input', { type: 'checkbox', checked, ...(attrs || {}) });
  return { el: h('label', { class: 'custom-toggle' }, i, h('div', { class: 'track' }, h('div', { class: 'thumb' })), h('span', {}, label)), input: i };
}
function rangeInput(value, min, max, step, attrs) {
  const input = h('input', { type: 'range', min: String(min), max: String(max), step: String(step ?? 1), value: String(value ?? min), ...(attrs || {}) });
  const wrap = h('div', { class: 'custom-range' }, input, h('span', { class: 'range-value' }, input.value));
  input.addEventListener('input', () => { wrap.querySelector('.range-value').textContent = input.value; });
  Object.defineProperty(wrap, 'value', { get: () => input.value, set: v => { input.value = v; wrap.querySelector('.range-value').textContent = v; } });
  wrap.addEventListener = (type, listener, opts) => input.addEventListener(type, listener, opts);
  wrap.removeEventListener = (type, listener, opts) => input.removeEventListener(type, listener, opts);
  wrap.focus = () => input.focus(); wrap.blur = () => input.blur();
  return wrap;
}
function select(options, value, attrs) {
  const s = h('select', { ...(attrs || {}) }, options.map(([v, l]) => h('option', { value: v }, l)));
  s.value = String(value ?? options[0]?.[0] ?? '');
  const wrap = h('div', { class: 'custom-select' }, s);
  Object.defineProperty(wrap, 'value', { get: () => s.value, set: v => { s.value = v; } });
  wrap.addEventListener = (type, listener, opts) => s.addEventListener(type, listener, opts);
  wrap.removeEventListener = (type, listener, opts) => s.removeEventListener(type, listener, opts);
  wrap.focus = () => s.focus(); wrap.blur = () => s.blur();
  wrap.classList = s.classList; wrap.setAttribute = (k, v) => s.setAttribute(k, v);
  wrap.getAttribute = (k) => s.getAttribute(k);
  return wrap;
}
function table(head, rows) {
  return h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, head.map(c => h('th', {}, c)))), h('tbody', {}, rows)));
}
function row(...cells) { return h('tr', {}, cells.map(c => h('td', {}, c))); }
function progress(percent) { return h('div', { class: 'progress' }, h('div', { class: 'progress-bar w' + Math.max(0, Math.min(100, Math.round((percent || 0) / 5) * 5)) })); }
function meter(percent, tone) { return h('div', { class: 'meter' }, h('div', { class: 'meter-bar ' + (tone || '') + ' w' + Math.max(0, Math.min(100, Math.round((percent || 0) / 5) * 5)) })); }
function stat(label, value, sub) { return h('div', { class: 'stat' }, h('span', { class: 'muted' }, label), h('b', {}, value), sub ? h('span', { class: 'muted' }, sub) : null); }
function section(title, ...children) { return h('div', { class: 'card' }, title ? h('h2', {}, title) : null, children); }
function ask(question) { return confirmModal(question); }
/** Кастомный confirm через модалку. Возвращает Promise<boolean>. */
function confirmModal(question, okLabel) {
  return new Promise(resolve => {
    modal(t('Подтверждение'), (body, close) => {
      body.append(h('div', { class: 'muted' }, question));
      body.append(h('div', { class: 'modal-actions' },
        btn(t('Отмена'), () => { close(); resolve(false); }),
        btn(okLabel || t('Ок'), () => { close(); resolve(true); }, 'primary')));
    });
  });
}
/** Кастомный prompt через модалку. Возвращает Promise<string|null>. */
function promptModal(placeholder, defaultValue) {
  return new Promise(resolve => {
    const input = rawInput({ type: 'text', value: defaultValue ?? '', placeholder, autocomplete: 'off' });
    modal(t('Ввод'), (body, close) => {
      body.append(field(placeholder, input));
      body.append(h('div', { class: 'modal-actions' },
        btn(t('Отмена'), () => { close(); resolve(null); }),
        btn(t('Ок'), () => { close(); resolve(input.value); }, 'primary')));
      input.focus();
    });
  });
}

/** Вкладки внутри раздела. tabs: [[id, title, drawFn]]. */
function tabs(items, current, onSelect) {
  return h('div', { class: 'tabs', role: 'tablist' }, items.map(([id, title]) =>
    h('button', { class: 'tab' + (id === current ? ' active' : ''), role: 'tab', 'aria-selected': id === current ? 'true' : 'false', onclick: () => onSelect(id) }, title)));
}

/** Модальное окно. Возвращает { close, body }. */
function modal(title, build) {
  const body = h('div', { class: 'modal-body' });
  const overlay = h('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
  const opener = document.activeElement;
  const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); if (opener?.isConnected) opener.focus(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('mousedown', e => { if (e.target === overlay) close(); });
  overlay.append(h('div', { class: 'modal' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, title), h('button', { class: 'btn', 'aria-label': t('Закрыть'), onclick: close }, '✕')), body));
  document.body.append(overlay);
  build(body, close);
  (body.querySelector('input, select, textarea') || overlay.querySelector('button'))?.focus();
  return { close, body };
}

/** Линейный график. series: [{ name, color: 'c1'..'c4', values: [number|null] }], labels: подписи по оси X (необязательно). */
function lineChart(series, opts = {}) {
  const w = 640, hgt = opts.height || 160, padL = 38, padB = 18, padT = 8, padR = 8;
  const all = series.flatMap(s => s.values.filter(v => v != null && !isNaN(v)));
  const root = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, class: 'chart', role: 'img', 'aria-label': opts.label || '' });
  if (!all.length) { root.append(svg('text', { x: w / 2, y: hgt / 2, 'text-anchor': 'middle', class: 'chart-empty' }, t('Нет данных'))); return root; }
  const max = opts.max ?? Math.max(1, ...all) * 1.1, min = opts.min ?? 0;
  const n = Math.max(...series.map(s => s.values.length));
  const x = i => padL + (n <= 1 ? 0 : i * (w - padL - padR) / (n - 1));
  const y = v => hgt - padB - (v - min) / (max - min || 1) * (hgt - padB - padT);
  for (let g = 0; g <= 4; g++) {
    const gv = min + (max - min) * g / 4;
    root.append(svg('line', { x1: padL, x2: w - padR, y1: y(gv), y2: y(gv), class: 'chart-grid' }),
      svg('text', { x: padL - 4, y: y(gv) + 4, 'text-anchor': 'end', class: 'chart-axis' }, opts.fmt ? opts.fmt(gv) : String(Math.round(gv * 10) / 10)));
  }
  if (opts.labels?.length) {
    const idx = [0, Math.floor((n - 1) / 2), n - 1];
    idx.forEach((i, k) => { if (opts.labels[i]) root.append(svg('text', { x: x(i), y: hgt - 3, 'text-anchor': k === 0 ? 'start' : k === 2 ? 'end' : 'middle', class: 'chart-axis' }, opts.labels[i])); });
  }
  series.forEach(s => {
    let d = '', pen = false;
    s.values.forEach((v, i) => {
      if (v == null || isNaN(v)) { pen = false; return; }
      d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true;
    });
    root.append(svg('path', { d, class: 'chart-line ' + (s.color || 'c1') }));
  });
  return root;
}
function legend(series) { return h('div', { class: 'legend' }, series.map(s => h('span', {}, h('i', { class: 'dot ' + (s.color || 'c1') }), s.name))); }

// ───────── Выбор сервера ─────────

async function loadServers() {
  // Сервер принимает не больше 100 записей на страницу.
  let all = [];
  for (let page = 1; page <= 20; page++) {
    const items = list(await api('/api/servers?page=' + page + '&pageSize=100'));
    all = all.concat(items);
    if (items.length < 100) break;
  }
  state.servers = all;
  const stored = savedServerId();
  if (!state.serverId || !state.servers.some(s => s.serverId === state.serverId))
    state.serverId = state.servers.some(s => s.serverId === stored) ? stored : state.servers[0]?.serverId || null;
}
function currentServer() { return state.servers.find(s => s.serverId === state.serverId) || null; }
function setServer(id) { state.serverId = id; try { localStorage.setItem('serverId', id); } catch { /* ignore */ } }
function serverPicker(onChange) {
  const sel = select(state.servers.map(s => [s.serverId, s.name]), state.serverId, { 'aria-label': t('Сервер') });
  sel.addEventListener('change', () => { setServer(sel.value); onChange(); });
  return sel;
}
function serverBar(onChange, ...extra) {
  return h('div', { class: 'card' }, h('div', { class: 'row' }, h('div', { class: 'grow' }, serverPicker(onChange)), extra));
}
function sid() { return state.serverId; }
function srv(path) { return '/api/servers/' + state.serverId + path; }
function view() { return $('view'); }

// ───────── Загрузка файлов ─────────

/** Отправляет файл Agent (во временную папку его компьютера) и возвращает путь для запроса установки. onProgress(0..100). */
function uploadFile(file, onProgress, retried = false) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/uploads?name=' + encodeURIComponent(file.name));
    xhr.setRequestHeader('Authorization', 'Bearer ' + state.auth.accessToken);
    xhr.setRequestHeader('Accept-Language', lang);
    xhr.upload.onprogress = e => { if (e.lengthComputable && onProgress) onProgress(Math.round(e.loaded / e.total * 100)); };
    xhr.onerror = () => reject(new Error(t('Ошибка сети')));
    xhr.onload = () => {
      let j = null; try { j = JSON.parse(xhr.responseText); } catch { /* не JSON */ }
      if (xhr.status === 401 && state.auth && !retried) { refreshToken().then(ok => ok ? uploadFile(file, onProgress, true).then(resolve, reject) : reject(new Error(t('Сессия истекла. Войдите снова.')))); return; }
      if (xhr.status >= 200 && xhr.status < 300 && j?.path) resolve(j.path);
      else reject(new Error((j && (j.message || j.title)) || 'HTTP ' + xhr.status));
    };
    xhr.send(file);
  });
}

/**
 * Выбор источника: файл с этого компьютера (загрузится на компьютер с Agent) или путь на компьютере с Agent.
 * resolve() возвращает путь для запроса установки либо null, если ничего не выбрано.
 */
function sourcePicker(accept, placeholder) {
  const file = h('input', { type: 'file', accept: accept || null, 'aria-label': t('Выбрать файл') });
  const path = textInput('', { placeholder: placeholder || '/путь/к/файлу', 'aria-label': t('Путь к файлу') });
  const bar = h('div', {});
  const chosen = h('div', { class: 'muted', style: 'font-size:12px; margin-top:8px;' });
  const dz = h('div', { class: 'drop-zone' },
    h('div', { class: 'dz-icon' }, S('M5 19L9 15l2 2L16 5l2 2l-6 6z')),
    h('div', { class: 'dz-title' }, t('Перетащите файл сюда')),
    h('div', { class: 'dz-hint' }, t('Нажмите на зону или перетащите файл')),
    chosen,
    h('div', { class: 'dz-footer' }, t('Поддерживаемые форматы: {0}', accept || 'все файлы')),
    file);
  dz.addEventListener('click', () => file.click());
  file.addEventListener('change', () => {
    const f = file.files?.[0];
    chosen.textContent = f ? t('Выбрано: {0}', f.name) : '';
  });
  const el = h('div', { class: 'stack' },
    dz,
    field(t('или путь на компьютере, где работает Agent'), path), bar);
  dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('drag-over'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
  dz.addEventListener('drop', (e) => {
    e.preventDefault(); dz.classList.remove('drag-over');
    const dt = e.dataTransfer; if (dt && dt.files.length) file.files = dt.files;
    const f = file.files?.[0];
    chosen.textContent = f ? t('Выбрано: {0}', f.name) : '';
  });
  return {
    el,
    async resolve() {
      const f = file.files?.[0];
      if (f) {
        const out = h('div', { class: 'muted' }, '0%');
        bar.replaceChildren(progress(0), out);
        const p = await uploadFile(f, v => { bar.replaceChildren(progress(v), h('div', { class: 'muted' }, t('Загрузка файла: {0}%', v))); });
        bar.replaceChildren();
        return p;
      }
      return path.value.trim() || null;
    },
    clear() { file.value = ''; path.value = ''; chosen.textContent = ''; bar.replaceChildren(); }
  };
}

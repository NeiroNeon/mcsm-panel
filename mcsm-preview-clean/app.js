'use strict';
// Каркас веб-панели: вход, боковое меню, переходы между разделами по адресу вида #/servers.

const root = document.getElementById('app');

/** Разделы: [id, название, функция отрисовки, только владелец]. Функции определены в views-*.js. */
const PAGES = [
  ['dashboard', 'Дашборд', v => drawDashboard(v)],
  ['servers', 'Серверы', v => drawServers(v)],
  ['console', 'Консоль', v => drawConsole(v)],
  ['monitoring', 'Мониторинг', v => drawMonitoring(v)],
  ['players', 'Игроки', v => drawPlayers(v)],
  ['backups', 'Резервные копии', v => drawBackups(v)],
  ['addons', 'Плагины и моды', v => drawAddons(v)],
  ['worlds', 'Миры', v => drawWorlds(v)],
  ['audit', 'Журнал действий', v => drawAudit(v)],
  ['notes', 'Уведомления', v => drawNotes(v)],
  ['settings', 'Настройки', v => drawSettings(v)]
];

function currentPage() {
  const id = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || 'dashboard';
  return PAGES.some(p => p[0] === id) ? id : 'dashboard';
}
function pageParam(name) { return new URLSearchParams(location.hash.split('?')[1] || '').get(name); }
function go(page, params) {
  const q = params ? '?' + new URLSearchParams(params).toString() : '';
  const next = '#/' + page + q;
  if (location.hash === next) renderPage(); else location.hash = next;
}

function render() {
  root.replaceChildren();
  stopTimers();
  document.documentElement.lang = lang;
  if (!state.auth) return renderLogin();
  const page = currentPage();
  const nav = h('nav', { class: 'side', 'aria-label': t('Разделы') },
    PAGES.map(([id, title]) =>
      h('a', { class: 'nav-item' + (id === page ? ' active' : ''), href: '#/' + id, onclick: () => closeMenu() },
        h('span', {}, navIcon(id)),
        h('span', { id: 'nav-' + id }, t(title)), id === 'notes' ? h('span', { class: 'count', id: 'note-count' }) : null)));
  const langBtn = h('button', { class: 'btn', title: t('Язык'), onclick: () => { lang = lang === 'en' ? 'ru' : 'en'; try { localStorage.setItem('lang', lang); } catch { /* ignore */ } render(); } }, lang === 'en' ? 'RU' : 'EN');
  root.append(
    h('div', { class: 'shell' },
      h('header', { class: 'top' },
        h('button', { class: 'btn menu-btn', 'aria-label': t('Меню'), onclick: () => root.classList.toggle('menu-open') },
          h('span', {}), h('span', {}), h('span', {})),
        h('div', { class: 'row' },
          h('div', { class: 'grow' }, navIcon('dashboard'), h('span', { class: 'brand' }, 'ShardDeck MC')),
          h('span', { class: 'muted who' }, state.auth.username || '')),
        h('div', { class: 'accent-line' }),
        h('span', { class: 'spacer' }),
        themeBtn(),
        langBtn,
        h('button', { class: 'btn', onclick: () => logout(false) }, t('Выйти'))),
      h('div', { class: 'body' }, nav, h('main', {}, h('div', { id: 'msg' }), h('div', { id: 'view' })))));
  renderMessage();
  renderPage();
}
function closeMenu() { root.classList.remove('menu-open'); }

/** Кнопка смены темы: ☀ светлая / ☾ тёмная. */
function themeBtn() {
  return h('button', {
    class: 'btn theme-btn', title: t('Тема'), 'aria-label': t('Тема'),
    onclick: () => { toggleTheme(); render(); }
  }, theme === 'dark' ? '☀' : '☾');
}

async function refreshNoteCount() {
  const el = $('note-count');
  if (!el) return;
  const items = list(await api('/api/notifications?limit=100&unreadOnly=true'));
  el.textContent = items.length ? String(items.length) : '';
  el.classList.toggle('on', items.length > 0);
}

async function renderPage() {
  const gen = ++state.gen;
  stopTimers();
  state.message = null; renderMessage();
  document.querySelectorAll('.nav-item').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#/' + currentPage()));
  const container = view();
  if (!container) return;
  container.classList.add('page-exit');
  setTimeout(() => container.classList.remove('page-exit'), 200);
  container.replaceChildren(h('div', { class: 'muted' }, t('Загрузка…')));
  const page = PAGES.find(p => p[0] === currentPage());
  try {
    await loadServers();
    container.replaceChildren();
    container.classList.add('page-enter');
    setTimeout(() => container.classList.remove('page-enter'), 320);
    await page[2](container);
  } catch (e) { if (gen === state.gen) showMessage(e.message, true); }
  if (gen !== state.gen) return; // раздел уже сменился: опрос создаст новый вызов
  poll(refreshNoteCount, 30000);
  refreshNoteCount().catch(() => {});
}
window.addEventListener('hashchange', () => { if (state.auth) renderPage(); });

/** Перерисовывает текущий раздел, не сбрасывая сообщения. */
async function redraw() {
  const c = view(); if (!c) return;
  const gen = state.gen;
  stopTimers();
  try { await loadServers(); if (gen !== state.gen) return; c.replaceChildren(); await PAGES.find(p => p[0] === currentPage())[2](c); }
  catch (e) { showMessage(e.message, true); }
}

// ───────── Вход ─────────

async function renderLogin() {
  try {
    const st = await fetch('/api/auth/setup-status').then(r => r.json());
    if (st.requiresOwnerSetup) return renderSetup();
  } catch { /* покажем обычный вход */ }
  const user = rawInput({ type: 'text', autocomplete: 'username', 'aria-label': t('Имя пользователя'), placeholder: t('Имя пользователя') });
  const pass = rawInput({ type: 'password', autocomplete: 'current-password', 'aria-label': t('Пароль'), placeholder: t('Пароль') });
  const submit = async () => {
    try {
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept-Language': lang }, body: JSON.stringify({ username: user.value.trim(), password: pass.value, deviceName: 'Web' }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.message || t('Не удалось войти'));
      state.auth = j; saveAuth(); history.replaceState(null, '', '#/dashboard'); render();
    } catch (e) { showMessage(e.message, true); }
  };
  for (const input of [user, pass]) input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
  const langBtn = h('button', { class: 'btn', onclick: () => { lang = lang === 'en' ? 'ru' : 'en'; try { localStorage.setItem('lang', lang); } catch { /* ignore */ } render(); } }, lang === 'en' ? 'RU' : 'EN');
  const recover = h('a', { href: '#', class: 'muted', onclick: e => { e.preventDefault(); drawRecover(); } }, t('Забыли пароль?'));
  root.append(h('div', { class: 'login' }, h('div', { class: 'card' },
    h('div', { class: 'row' },
      h('div', { class: 'grow' }, navIcon('dashboard'), h('span', { class: 'brand' }, 'ShardDeck MC')),
      themeBtn(), langBtn),
    h('div', { class: 'accent-line' }),
    user, pass,
    h('button', { class: 'btn primary', onclick: submit }, t('Войти')), recover, h('div', { id: 'msg' }))));
  renderMessage();
}

/** Первый запуск: создание владельца (как в приложении). Резервный код показывается один раз. */
function renderSetup() {
  root.replaceChildren();
  const user = textInput('', { 'aria-label': t('Имя пользователя'), placeholder: t('Имя пользователя') });
  const p1 = rawInput({ type: 'password', autocomplete: 'new-password', placeholder: t('Пароль') });
  const p2 = rawInput({ type: 'password', autocomplete: 'new-password', placeholder: t('Повторите пароль') });
  const card1 = h('div', { class: 'card' },
    h('div', { class: 'row' },
      h('div', { class: 'grow' }, navIcon('settings'), h('h1', {}, t('Первая настройка')))),
    h('div', { class: 'accent-line' }),
    h('div', { class: 'muted' }, t('Создайте аккаунт владельца.')), user, p1, p2);
  const post = (path, body) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept-Language': lang }, body: JSON.stringify(body) })
    .then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.message || 'HTTP ' + r.status); return j; });
  card1.append(h('button', { class: 'btn primary', onclick: async () => {
    try {
      const r = await post('/api/auth/setup-owner', { username: user.value.trim(), password: p1.value, confirmPassword: p2.value });
      card1.replaceChildren(h('h1', {}, t('Резервный код')), h('div', { class: 'msg warn' }, t('Запишите код: он нужен для восстановления пароля и больше не показывается.')), h('pre', { class: 'log big' }, r.recoveryCode),
        h('button', { class: 'btn primary', onclick: async () => {
          try { await post('/api/auth/confirm-registration', { username: r.username, recoveryCode: r.recoveryCode }); state.message = null; renderLogin(); }
          catch (e) { showMessage(e.message, true); }
        } }, t('Я записал код')), h('div', { id: 'msg' }));
    } catch (e) { showMessage(e.message, true); }
  } }, t('Создать аккаунт')), h('div', { id: 'msg' }));
  root.append(h('div', { class: 'login' }, card1));
}

/** Восстановление пароля по резервному коду (как в приложении). */
function drawRecover() {
  modal(t('Восстановление пароля'), (body, close) => {
    const u = textInput('', { 'aria-label': t('Имя пользователя') });
    const code = textInput('', { 'aria-label': t('Резервный код') });
    const p1 = rawInput({ type: 'password', autocomplete: 'new-password' });
    const p2 = rawInput({ type: 'password', autocomplete: 'new-password' });
    const out = h('div', { class: 'muted' });
    body.append(field(t('Имя пользователя'), u), field(t('Резервный код'), code), field(t('Новый пароль'), p1), field(t('Повторите пароль'), p2), out,
      btn(t('Сменить пароль'), async () => {
        try {
          const r = await fetch('/api/auth/recover-password', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept-Language': lang }, body: JSON.stringify({ username: u.value.trim(), recoveryCode: code.value.trim(), newPassword: p1.value, confirmPassword: p2.value }) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(j.message || 'HTTP ' + r.status);
          out.textContent = t('Пароль изменён. Войдите с новым паролем.');
          setTimeout(close, 1500);
        } catch (e) { out.textContent = e.message; }
      }, 'primary'));
  });
}

render();

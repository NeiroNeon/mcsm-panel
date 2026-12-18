'use strict';
// Журнал действий и уведомления.

/** Названия действий журнала (как в приложении). Русский текст служит ключом перевода. */
const AUDIT_TEXT = {
  'Server.Create': 'создал сервер',
  'Server.Import': 'импортировал сервер',
  'Server.Update': 'изменил настройки сервера',
  'Server.Delete': 'удалил сервер',
  'Server.Clone': 'клонировал сервер',
  'Server.Start': 'запустил сервер',
  'Server.Stop': 'остановил сервер',
  'Server.Restart': 'перезапустил сервер',
  'Server.Kill': 'принудительно остановил сервер',
  'Server.Properties': 'изменил параметры игры на сервере (server.properties)',
  'Server.PropertiesReset': 'пересоздал параметры игры (server.properties) по умолчанию',
  'Runtime.CustomCore': 'поставил своё ядро',
  'Resources.Settings': 'изменил настройки ресурсов',
  'Monitoring.Settings': 'изменил срок хранения истории мониторинга',
  'Storage.Settings': 'изменил сроки хранения данных',
  'Storage.Clean': 'очистил накопившиеся данные',
  'Storage.DeleteOrphans': 'удалил лишние папки серверов',
  'Pack.Install': 'установил аддон Bedrock',
  'Pack.Toggle': 'подключил или отключил аддон Bedrock',
  'Pack.Enable': 'подключил аддон Bedrock',
  'Pack.Disable': 'отключил аддон Bedrock',
  'Pack.Remove': 'удалил аддон Bedrock',
  'World.Settings': 'изменил настройки мира',
  'World.Activate': 'выбрал активный мир',
  'World.New': 'создал новый мир',
  'World.Import': 'импортировал мир',
  'World.Rename': 'переименовал мир',
  'World.Export': 'выгрузил мир в архив',
  'World.Delete': 'удалил мир',
  'Runtime.Install': 'установил ядро',
  'Console.Command': 'отправил команду в консоль',
  'Console.Clear': 'очистил консоль',
  'Console.Export': 'выгрузил логи',
  'Backup.Create': 'создал копию',
  'Backup.Restore': 'восстановил копию',
  'Backup.Verify': 'проверил копию',
  'Backup.Delete': 'удалил копию',
  'Backup.Schedule': 'изменил расписание копий',
  'Player.Kick': 'кикнул игрока',
  'Player.Ban': 'забанил игрока',
  'Player.Unban': 'разбанил игрока',
  'Player.Op': 'выдал права оператора',
  'Player.Whitelist': 'добавил в белый список',
  'Addon.Install': 'установил плагин или мод',
  'Plugin.Install': 'установил плагин или мод',
  'Mod.Install': 'установил плагин или мод',
  'Addon.Toggle': 'включил или выключил плагин или мод',
  'Addon.Enable': 'включил плагин или мод',
  'Plugin.Enable': 'включил плагин или мод',
  'Mod.Enable': 'включил плагин или мод',
  'Addon.Disable': 'выключил плагин или мод',
  'Plugin.Disable': 'выключил плагин или мод',
  'Mod.Disable': 'выключил плагин или мод',
  'Addon.Remove': 'удалил плагин или мод',
  'Plugin.Remove': 'удалил плагин или мод',
  'Mod.Remove': 'удалил плагин или мод',
  'Addon.Update': 'обновил плагин или мод',
  'Plugin.Update': 'обновил плагин или мод',
  'Mod.Update': 'обновил плагин или мод',
  'Remote.Settings': 'изменил доступ по сети',
  'Remote.Invite': 'создал приглашение администратора',
  'Remote.InviteRevoke': 'отозвал приглашение',
  'Remote.Restart': 'перезапустил WebHub',
  'Access.Update': 'изменил доступ администратора',
  'Access.Delete': 'удалил администратора',
  'Access.Block': 'заблокировал человека',
  'Access.Unblock': 'разблокировал человека',
  'Access.IdleStop': 'изменил автоостановку серверов',
  'System.IdleStop': 'сервер остановлен автоматически: никого не было',
  'User.Create': 'создал пользователя',
  'User.Update': 'изменил пользователя',
  'User.Delete': 'удалил пользователя',
  'Auth.Login': 'вошёл в приложение',
  'Auth.Logout': 'вышел из приложения',
  'Auth.AcceptInvite': 'зарегистрировался по приглашению',
  'Auth.RegistrationCompleted': 'создал аккаунт владельца',
  'Auth.PasswordChanged': 'сменил пароль',
  'Auth.PasswordRecovered': 'восстановил пароль по резервному коду',
  'Auth.RecoveryCodeRegenerated': 'создал новый резервный код'
};

function auditText(raw) {
  const bar = (raw || '').indexOf('|');
  let code = bar >= 0 ? raw.slice(0, bar) : (raw || '');
  const detail = bar >= 0 ? raw.slice(bar + 1) : '';
  const denied = code.startsWith('Denied.');
  if (denied) code = code.slice(7);
  const text = AUDIT_TEXT[code] ? t(AUDIT_TEXT[code]) : code;
  return { code, denied, text: denied ? t('Отказано: {0}', text) : text, detail: detail.replace(/\[nochange\]/g, t('без изменений')).split('; ').join('\n') };
}

async function drawAudit(view) {
  const cur = pageParam('tab') || 'actions';
  const body = h('div', {});
  view.append(tabs([['actions', t('Действия')], ['security', t('События безопасности')]], cur, tab => go('audit', { tab })), body);
  const names = new Map(state.servers.map(s => [s.serverId, s.name]));
  const rowsFor = (items) => items.map(e => { const a = auditText(e.action); return { e, a, obj: e.entityType === 'Server' ? (names.get(e.entityId) || t('удалённый сервер')) : '' }; });
  const search = h('input', { type: 'text', placeholder: t('Поиск'), 'aria-label': t('Поиск') });
  const days = select([['1', t('За сутки')], ['7', t('За неделю')], ['30', t('За месяц')], ['0', t('За всё время')]], '7', { 'aria-label': t('Период') });
  const server = select([['', t('Все серверы')], ...state.servers.map(s => [s.serverId, s.name])], '', { 'aria-label': t('Сервер') });
  const box = h('div', {});
  let rows = [];
  const draw = () => {
    const q = search.value.toLowerCase();
    const shown = rows.filter(r => !q || (r.a.text + r.a.detail + (r.e.username || '') + r.obj).toLowerCase().includes(q));
    box.replaceChildren(card(shown.length ? table([t('Время'), t('Кто'), t('Действие'), t('Объект'), t('Подробности'), 'IP'], shown.map(r =>
      row(fmtDate(r.e.createdAt), r.e.username || t('система'), h('span', { class: r.a.denied ? 'bad-text' : '' }, r.a.text), r.obj, h('div', { class: 'pre-line' }, r.a.detail), r.e.ipAddress || ''))) : h('div', { class: 'muted' }, t('Записей нет.'))));
  };
  const load = async () => {
    if (cur === 'security') rows = rowsFor(list(await api('/api/audit/security-events?limit=200')));
    else {
      const q = new URLSearchParams({ limit: '500' });
      if (server.value) q.set('serverId', server.value);
      if (days.value !== '0') q.set('since', new Date(Date.now() - Number(days.value) * 864e5).toISOString());
      rows = rowsFor(list(await api('/api/audit?' + q)));
    }
    draw();
  };
  const csv = () => {
    // Ячейка, начинающаяся с = + - @, в Excel выполняется как формула: имена и подробности приходят от пользователей, поэтому ставим перед ней апостроф.
    const esc = v => { let x = String(v ?? ''); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };
    downloadText('audit.csv', '\uFEFF' + rows.map(r => [fmtDate(r.e.createdAt), r.e.username || '', r.a.text, r.obj, r.a.detail.replace(/\n/g, '; '), r.e.ipAddress || ''].map(esc).join(';')).join('\n'));
  };
  search.addEventListener('input', draw); days.addEventListener('change', load); server.addEventListener('change', load);
  body.append(card(h('div', { class: 'row' }, h('div', { class: 'grow' }, search), cur === 'actions' ? [days, server] : null, btn(t('Экспорт в CSV'), csv))), box);
  await load();
}

// ───────── Уведомления ─────────

const SEVERITY = ['', 'running', 'busy', 'crashed'];

async function drawNotes(view) {
  const box = h('div', {});
  const fill = async () => {
    const items = list(await api('/api/notifications?limit=100'));
    box.replaceChildren(
      h('div', { class: 'row between' }, h('h1', {}, t('Уведомления')), btn(t('Отметить всё прочитанным'), async () => { await action(api('/api/notifications/read-all', { method: 'POST' })); await fill(); refreshNoteCount().catch(() => {}); })),
      items.length ? items.map(n => h('div', { class: 'card' + (n.read ? '' : ' unread') },
        h('div', { class: 'row' }, h('b', { class: 'grow' }, n.title), badge(n.source || '', SEVERITY[n.severity]), h('span', { class: 'muted' }, fmtDate(n.createdAt))),
        h('div', {}, n.message),
        n.read ? null : btn(t('Прочитано'), async () => { await action(api('/api/notifications/' + n.notificationId + '/read', { method: 'POST' })); await fill(); refreshNoteCount().catch(() => {}); }))) : empty(t('Нет уведомлений.')));
  };
  view.append(box);
  await fill();
  poll(fill, 8000);
}

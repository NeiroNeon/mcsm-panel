'use strict';
// Консоль, игроки, резервные копии.

function downloadText(name, text) {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ───────── Консоль ─────────

const LEVEL_CLASS = { 3: 'lvl-warn', 4: 'lvl-err', 5: 'lvl-err' };

async function drawConsole(view) {
  if (!state.servers.length) { view.append(empty(t('Нет серверов.'))); return; }
  const out = h('div', { class: 'console', id: 'console', role: 'log', tabindex: '0' });
  const input = h('input', { type: 'text', placeholder: t('Команда'), 'aria-label': t('Команда'), autocomplete: 'off' });
  const search = h('input', { type: 'text', placeholder: t('Поиск в консоли'), 'aria-label': t('Поиск в консоли') });
  const minLevel = select([['0', t('Все')], ['3', t('Предупреждения и ошибки')], ['4', t('Только ошибки')]], '0', { 'aria-label': t('Уровень') });
  const history = []; let hi = 0, lines = [];
  const server = () => currentServer();
  let drawn = '';
  const draw = (force) => {
    // Журнал опрашивается каждые две секунды: без изменений не перерисовываем, иначе пропадает выделение текста для копирования.
    const signature = lines.length + '|' + (lines[lines.length - 1]?.message || '') + '|' + search.value + '|' + minLevel.value;
    if (!force && signature === drawn) return;
    drawn = signature;
    const q = search.value.toLowerCase(), lv = Number(minLevel.value);
    const shown = lines.filter(l => l.level >= lv && (!q || l.message.toLowerCase().includes(q)));
    const stick = out.scrollTop + out.clientHeight >= out.scrollHeight - 40;
    out.replaceChildren(...shown.map(l => h('div', { class: LEVEL_CLASS[l.level] || '' }, l.message)));
    if (stick) out.scrollTop = out.scrollHeight;
  };
  const fill = async () => {
    lines = list(await api(srv('/logs?limit=500')));
    draw();
    // Состояние сервера в списке загружается один раз при открытии раздела: освежаем его, иначе значок не меняется после запуска и остановки.
    const s = server(); const badgeEl = $('con-status');
    if (s) { try { const fresh = await api('/api/servers/' + s.serverId); if (fresh?.status != null) s.status = fresh.status; } catch { /* оставим прежний */ } }
    if (s && badgeEl) { badgeEl.textContent = statusName(s.status); badgeEl.className = 'badge ' + statusClass(s.status); }
  };
  const send = async () => {
    const cmd = input.value.trim(); if (!cmd) return;
    history.push(cmd); hi = history.length; input.value = '';
    await action(api(srv('/command'), { method: 'POST', body: { command: cmd } }));
    fill().catch(() => {});
  };
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') send();
    else if (e.key === 'ArrowUp' && history.length) { hi = Math.max(0, hi - 1); input.value = history[hi]; e.preventDefault(); }
    else if (e.key === 'ArrowDown' && history.length) { hi = Math.min(history.length, hi + 1); input.value = history[hi] || ''; e.preventDefault(); }
  });
  search.addEventListener('input', () => draw()); minLevel.addEventListener('change', () => draw());
  const s0 = server();
  view.append(
    serverBar(() => go('console'), h('span', { id: 'con-status', class: 'badge ' + statusClass(s0?.status) }, statusName(s0?.status)),
      btn(t('Запустить'), async () => { await serverAction(s0, '/start'); fill().catch(() => {}); }),
      btn(t('Остановить'), async () => { if (await confirmModal(t('Остановить сервер?'))) { await serverAction(s0, '/stop'); fill().catch(() => {}); } }),
      btn(t('Очистить'), async () => { await action(api(srv('/console/clear'), { method: 'POST' })); fill().catch(() => {}); }),
      btn(t('Скачать журнал'), () => downloadText((s0?.name || 'server') + '-console.txt', lines.map(l => l.message).join('\n')))),
    h('div', { class: 'row card' }, h('div', { class: 'grow' }, search), minLevel),
    out, h('div', { class: 'row card' }, h('div', { class: 'grow' }, input), btn(t('Отправить'), send, 'primary')));
  await fill();
  out.scrollTop = out.scrollHeight;
  poll(fill, 2000);
}

// ───────── Игроки ─────────

async function drawPlayers(view) {
  if (!state.servers.length) { view.append(empty(t('Нет серверов.'))); return; }
  const cur = pageParam('tab') || 'online';
  const body = h('div', {});
  const show = tab => go('players', { tab });
  view.append(serverBar(() => go('players', { tab: cur })), tabs([['online', t('Онлайн')], ['known', t('Все игроки')], ['history', t('История')]], cur, show), body);
  const post = (kind, player, extra) => action(api(srv('/players/' + kind), { method: 'POST', body: { player, ...(extra || {}) } }), t('Готово.'));
  const kick = async n => { const reason = await promptModal(t('Причина (необязательно):'), ''); if (reason === null) return; await post('kick', n, { reason }); };
  const ban = async n => { if (!(await confirmModal(t('Забанить игрока «{0}»?', n)))) return; const reason = await promptModal(t('Причина (необязательно):'), ''); if (reason === null) return; await post('ban', n, { reason }); };
  const op = async n => {
    const level = await promptModal(t('Уровень оператора (1-4):'), '4'); if (level === null) return;
    const r = await action(api(srv('/players/op'), { method: 'POST', body: { player: n, level: Math.min(4, Math.max(1, Number(level) || 4)) } }));
    if (r) showMessage(r.outcome === 1 ? t('Права будут выданы, когда игрок войдёт на сервер.') : t('Оператор назначен (уровень {0}).', r.level), false);
  };
  if (cur === 'online') {
    const fill = async () => {
      const players = list(await api(srv('/players'))).filter(p => p.online !== false);
      const add = textInput('', { placeholder: t('Ник игрока'), 'aria-label': t('Ник игрока') });
      body.replaceChildren(
        card(h('h2', {}, t('Игрок по нику')), h('div', { class: 'row' }, h('div', { class: 'grow' }, add),
          btn(t('В белый список'), () => add.value.trim() && post('whitelist', add.value.trim())), btn(t('Оператор'), () => add.value.trim() && op(add.value.trim())),
          btn(t('Забанить'), () => add.value.trim() && ban(add.value.trim()), 'danger'), btn(t('Разбанить'), () => add.value.trim() && post('unban', add.value.trim())))),
        card(h('h2', {}, t('Сейчас на сервере')), players.length ? table([t('Игрок'), 'UUID', t('Действия')], players.map((p, i) => h('tr', { class: 'cardIn', style: 'animation-delay:' + (i * 0.05) + 's' }, row(p.username, p.uuid || '—',
          h('div', { class: 'row' }, btn(t('Выгнать'), () => kick(p.username)), btn(t('Оператор'), () => op(p.username)), btn(t('Белый список'), () => post('whitelist', p.username)), btn(t('Забанить'), () => ban(p.username), 'danger'))))) : h('div', { class: 'muted' }, t('Нет игроков онлайн.'))));
    };
    await fill(); poll(async () => { if (document.activeElement?.tagName !== 'INPUT') await fill(); }, 5000);
  } else if (cur === 'known') {
    const [known, pt] = await Promise.all([api(srv('/players/known')), api(srv('/players/playtime')).catch(() => [])]);
    const times = new Map(list(pt).map(p => [p.name.toLowerCase(), p.seconds]));
    let sort = 'recent';
    const box = h('div', {});
    const sorter = select([['recent', t('Сначала недавние')], ['time', t('Сначала больше всех игравшие')], ['name', t('По имени')]], 'recent', { 'aria-label': t('Сортировка') });
    const draw = () => {
      const rows = list(known).map(k => ({ ...k, secs: times.get(k.name.toLowerCase()) ?? k.playTimeSeconds ?? 0 }));
      rows.sort((a, b) => sort === 'time' ? b.secs - a.secs : sort === 'name' ? a.name.localeCompare(b.name) : new Date(b.lastSeen) - new Date(a.lastSeen));
      box.replaceChildren(rows.length ? table([t('Игрок'), t('Входов'), t('Первый вход'), t('Последний вход'), t('Время в игре'), t('Действия')], rows.map(k =>
        row(h('span', {}, k.name, ' ', k.isBanned ? badge(t('в бане'), 'crashed') : null, k.sessionSince ? badge(t('онлайн'), 'running') : null),
          String(k.joins), fmtDate(k.firstSeen), fmtDate(k.lastSeen), k.secs ? fmtDuration(k.secs) : '—',
          h('div', { class: 'row' }, k.isBanned ? btn(t('Разбанить'), async () => { await post('unban', k.name); go('players', { tab: 'known' }); }) : btn(t('Забанить'), async () => { await ban(k.name); go('players', { tab: 'known' }); }, 'danger'))))) : h('div', { class: 'muted' }, t('Пока никто не заходил.')));
    };
    sorter.addEventListener('change', () => { sort = sorter.value; draw(); });
    body.append(card(h('div', { class: 'row' }, sorter)), card(box)); draw();
  } else {
    const hist = list(await api(srv('/players/history?page=1&pageSize=100')));
    body.append(card(hist.length ? table([t('Время'), t('Игрок'), t('Событие'), t('Причина')], hist.map(e => row(fmtDate(e.timestamp), e.username, e.eventType, e.reason || ''))) : h('div', { class: 'muted' }, t('История пуста.'))));
  }
}

// ───────── Резервные копии ─────────

const BACKUP_TYPES = ['Полная', 'Инкрементальная', 'Разностная', 'Страховочная'];

async function drawBackups(view) {
  if (!state.servers.length) { view.append(empty(t('Нет серверов.'))); return; }
  const cur = pageParam('tab') || 'list';
  const body = h('div', {});
  view.append(serverBar(() => go('backups', { tab: cur })), tabs([['list', t('Копии')], ['schedule', t('Расписание')]], cur, tab => go('backups', { tab })), body);
  if (cur === 'schedule') return drawSchedule(body);
  const items = list(await api(srv('/backups')));
  const type = select([['0', t('Полная')], ['1', t('Инкрементальная')]], '0', { 'aria-label': t('Тип копии') });
  const reload = () => go('backups');
  const create = async () => { const r = await action(api(srv('/backups'), { method: 'POST', body: { backupType: Number(type.value) } }), t('Копия создана.')); if (r) reload(); };
  const running = isRunning(currentServer()?.status);
  body.append(card(h('div', { class: 'row' }, type, btn(t('Создать копию'), create, 'primary')), running ? h('div', { class: 'muted' }, t('Сервер запущен: мир на время копии временно не записывается.')) : null),
    card(items.length ? table([t('Создана'), t('Тип'), t('Размер'), t('Проверена'), t('Действия')], items.map((b, i) => h('tr', { class: 'cardIn', style: 'animation-delay:' + (i * 0.05) + 's' }, row(
      h('span', {}, fmtDate(b.createdAt), b.preUpdateVersion ? h('div', { class: 'muted' }, t('Перед обновлением с {0}', b.preUpdateVersion)) : null, b.pinned ? badge(t('закреплена')) : null),
      t(BACKUP_TYPES[b.backupType] || ''), fmtBytes(b.sizeBytes), b.verified ? '✓' : '—',
      h('div', { class: 'row' },
        btn(t('Проверить'), async () => { const r = await action(api(srv('/backups/' + b.backupId + '/verify'), { method: 'POST' })); if (r) { showMessage(r.valid ? t('Копия целая.') : t('Копия повреждена.'), !r.valid); } }),
        btn(t('Восстановить'), async () => { if (!(await confirmModal(t('Восстановить сервер из копии от {0}? Текущие файлы будут заменены.', fmtDate(b.createdAt))))) return; await action(api(srv('/backups/' + b.backupId + '/restore'), { method: 'POST' }), t('Копия восстановлена.')); }),
        btn(t('Удалить'), async () => { if (!(await confirmModal(t('Удалить копию от {0}?', fmtDate(b.createdAt))))) return; const r = await action(api(srv('/backups/' + b.backupId), { method: 'DELETE' }), t('Копия удалена.')); if (r !== undefined) reload(); }, 'danger'))))) : h('div', { class: 'muted' }, t('Нет копий.'))));
}

async function drawSchedule(body) {
  const sch = await api(srv('/backups/schedule'));
  const enabled = check(t('Делать копии автоматически'), sch.enabled);
  const mode = select([['0', t('Раз в день')], ['1', t('Через интервал')]], sch.mode);
  const time = h('input', { type: 'time', value: sch.timeOfDay || '04:00' });
  const hours = numInput(sch.intervalHours, { min: 1, max: 168 });
  const keep = numInput(sch.keep, { min: 1, max: 1000 });
  const pause = check(t('Приостанавливать запись мира на время копии'), sch.pauseWrites);
  const sync = () => { time.disabled = mode.value !== '0'; hours.disabled = mode.value !== '1'; };
  mode.addEventListener('change', sync); sync();
  body.append(card(h('h2', {}, t('Расписание копий')), h('div', { class: 'stack' }, enabled.el),
    h('div', { class: 'form-grid' }, field(t('Режим'), mode), field(t('Время'), time), field(t('Интервал, часов'), hours), field(t('Хранить копий'), keep)), pause.el,
    btn(t('Сохранить'), async () => {
      const r = await action(api(srv('/backups/schedule'), { method: 'PUT', body: { enabled: enabled.input.checked, mode: Number(mode.value), timeOfDay: time.value, intervalHours: Number(hours.value), keep: Number(keep.value), pauseWrites: pause.input.checked } }), t('Сохранено.'));
      if (r) go('backups', { tab: 'schedule' });
    }, 'primary'),
    h('div', { class: 'muted' }, sch.nextRunUtc ? t('Следующая копия: {0}', fmtDate(sch.nextRunUtc)) : ''),
    h('div', { class: 'muted' }, sch.lastRunUtc ? t('Последняя копия: {0}', fmtDate(sch.lastRunUtc)) : ''),
    sch.lastError ? h('div', { class: 'msg err' }, sch.lastError) : null));
}

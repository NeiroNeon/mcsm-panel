'use strict';
// Настройки: профиль, мониторинг, хранение, ресурсы, команда и доступ, удалённый доступ, веб-панель, обслуживание, диагностика.

async function drawSettings(view) {
  const owner = isOwner();
  const items = [['profile', t('Профиль')]];
  if (owner) items.push(['access', t('Команда и доступ')], ['remote', t('Доступ по сети')]);
  items.push(['monitoring', t('Мониторинг')], ['storage', t('Хранение')], ['resources', t('Ресурсы')]);
  if (owner) items.push(['system', t('Система')]);
  const cur = items.some(i => i[0] === pageParam('tab')) ? pageParam('tab') : 'profile';
  const body = h('div', {});
  view.append(tabs(items, cur, tab => go('settings', { tab })), body);
  const draw = { profile: drawProfile, access: drawAccess, remote: drawRemote, monitoring: drawMonitoringSettings, storage: drawStorage, resources: drawResources, system: drawSystem }[cur];
  await draw(body);
}

function ownerOnlyNote() { return isOwner() ? null : h('div', { class: 'muted' }, t('Менять эти настройки может только владелец.')); }

// ───────── Профиль ─────────

async function drawProfile(body) {
  const me = await api('/api/auth/me').catch(() => null);
  const cur = h('input', { type: 'password', autocomplete: 'current-password' }), n1 = h('input', { type: 'password', autocomplete: 'new-password' }), n2 = h('input', { type: 'password', autocomplete: 'new-password' });
  const codeOut = h('div', {});
  const pw = h('input', { type: 'password', autocomplete: 'current-password' });
  body.append(
    card(h('h2', {}, t('Аккаунт')), table([t('Параметр'), t('Значение')], [row(t('Имя'), state.auth.username), row(t('Роли'), (state.auth.roles || []).join(', ')), row(t('Последний вход'), me?.lastLogin ? fmtDate(me.lastLogin) : '—')])),
    card(h('h2', {}, t('Смена пароля')), h('div', { class: 'form-grid' }, field(t('Текущий пароль'), cur), field(t('Новый пароль'), n1), field(t('Повторите пароль'), n2)),
      btn(t('Сменить пароль'), async () => {
        if (n1.value !== n2.value) return showMessage(t('Пароли не совпадают.'), true);
        const r = await action(api('/api/auth/change-password', { method: 'POST', body: { currentPassword: cur.value, newPassword: n1.value } }), t('Пароль изменён.'));
        if (r !== undefined) { cur.value = n1.value = n2.value = ''; }
      }, 'primary')),
    card(h('h2', {}, t('Резервный код')), h('div', { class: 'muted' }, t('Нужен для восстановления пароля. Новый код заменит прежний и будет показан один раз.')),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, field(t('Текущий пароль'), pw)), btn(t('Создать новый код'), async () => {
        const r = await action(api('/api/auth/recovery-code', { method: 'POST', body: { currentPassword: pw.value } }));
        if (r) { pw.value = ''; codeOut.replaceChildren(h('div', { class: 'msg warn' }, t('Запишите код, повторно он не показывается:')), h('pre', { class: 'log big' }, r.recoveryCode)); }
      }, 'primary')), codeOut),
    card(h('h2', {}, t('Удаление аккаунта')), h('div', { class: 'muted' }, t('Владельца удалить нельзя.')),
      btn(t('Удалить мой аккаунт'), async () => {
        const p = await promptModal(t('Введите пароль для подтверждения удаления аккаунта:'), ''); if (!p) return;
        const r = await action(api('/api/auth/delete-account', { method: 'POST', body: { currentPassword: p } }));
        if (r !== undefined) logout(true);
      }, 'danger', { disabled: isOwner() })));
}

// ───────── Мониторинг ─────────

async function drawMonitoringSettings(body) {
  const s = await api('/api/system/monitoring');
  const choices = [1, 2, 3, 5, 7, 10, 14, 21, 30, 45, 60, 90, 120, 180, 270, 365];
  const sel = select(choices.map(d => [String(d), t('{0} дн.', d)]), s.retentionDays);
  body.append(card(h('h2', {}, t('Хранение истории мониторинга')), h('div', { class: 'muted' }, t('Более старые показатели удаляются. Подробные данные хранятся 6 часов, дальше они сжимаются.')),
    ownerOnlyNote(), field(t('Хранить историю'), sel),
    btn(t('Сохранить'), async () => { await action(api('/api/system/monitoring', { method: 'PUT', body: { retentionDays: Number(sel.value) } }), t('Сохранено.')); }, 'primary', { disabled: !isOwner() })));
}

// ───────── Хранение ─────────

const STORAGE_LABELS = [
  ['updateFilesDays', 'Файлы обновлений'], ['installLogsDays', 'Журналы установки'], ['crashReportsDays', 'Отчёты о сбоях'], ['serviceLogsDays', 'Журналы служб'],
  ['serverLogsDays', 'Консоль серверов в базе'], ['notificationsDays', 'Уведомления'], ['auditLogDays', 'Журнал действий'], ['oldAddonVersionsDays', 'Старые версии модов'],
  ['worldArchivesDays', 'Архивы миров'], ['manualBackupsDays', 'Ручные копии'], ['exportsDays', 'Выгрузки'], ['minecraftLogsDays', 'Журналы Minecraft']
];

async function drawStorage(body) {
  const owner = isOwner();
  const s = await api('/api/system/storage');
  const choices = [0, 1, 3, 7, 14, 30, 90, 180, 365, 1095, 3650];
  const inputs = STORAGE_LABELS.map(([k, label]) => {
    const opts = choices.includes(s[k]) ? choices : [...choices, s[k]].sort((a, b) => a - b);
    return [k, label, select(opts.map(d => [String(d), d === 0 ? t('никогда') : t('{0} дн.', d)]), s[k])];
  });
  const out = h('div', {});
  body.append(card(h('h2', {}, t('Сроки хранения')), h('div', { class: 'muted' }, t('Через сколько дней удалять накопившееся. «Никогда» оставляет данные навсегда.')), ownerOnlyNote(),
    h('div', { class: 'form-grid' }, inputs.map(([, label, sel]) => field(t(label), sel))),
    h('div', { class: 'row' },
      btn(t('Сохранить'), async () => { const o = {}; inputs.forEach(([k, , sel]) => { o[k] = Number(sel.value); }); await action(api('/api/system/storage', { method: 'PUT', body: o }), t('Сохранено.')); }, 'primary', { disabled: !owner }),
      btn(t('Очистить сейчас'), async () => {
        if (!(await confirmModal(t('Удалить накопившееся по этим срокам прямо сейчас?')))) return;
        const r = await action(api('/api/system/storage/clean', { method: 'POST' })); if (r) showMessage(t('Удалено файлов: {0}, освобождено {1}.', r.filesDeleted, fmtBytes(r.bytesFreed)), false);
      }, '', { disabled: !owner }))),
    owner ? card(h('h2', {}, t('Лишние папки')), h('div', { class: 'muted' }, t('Папки от удалённых серверов. Удаляются только те, что вы выберете.')),
      btn(t('Найти лишние папки'), async () => {
        const r = await action(api('/api/system/storage/orphans')); if (!r) return;
        if (!r.length) { out.replaceChildren(h('div', { class: 'muted' }, t('Лишних папок нет.'))); return; }
        const boxes = r.map(o => ({ o, c: check(o.name + ' · ' + fmtBytes(o.sizeBytes) + ' · ' + fmtDate(o.lastModifiedUtc), false) }));
        out.replaceChildren(h('div', { class: 'stack' }, boxes.map(b => b.c.el)), btn(t('Удалить выбранные'), async () => {
          const sel = boxes.filter(b => b.c.input.checked).map(b => ({ kind: b.o.kind, name: b.o.name })); if (!sel.length) return;
          if (!(await confirmModal(t('Удалить выбранные папки ({0})? Это нельзя отменить.', sel.length)))) return;
          const d = await action(api('/api/system/storage/orphans/delete', { method: 'POST', body: { folders: sel } })); if (d) { showMessage(t('Освобождено {0}.', fmtBytes(d.bytesFreed)), false); out.replaceChildren(); }
        }, 'danger'));
      }), out) : null);
}

// ───────── Ресурсы ─────────

async function drawResources(body) {
  const [s, hw] = await Promise.all([api('/api/system/resources'), api('/api/system/hardware').catch(() => null)]);
  const reserve = numInput(s.reserveMb, { min: 0, step: 256 });
  const block = check(t('Не запускать сервер, если не хватает памяти'), s.blockStartWhenNotEnough);
  body.append(card(h('h2', {}, t('Память компьютера')), hw ? h('div', { class: 'muted' }, t('Всего: {0}', fmtMb(hw.ramTotalMb))) : null, ownerOnlyNote(),
    field(t('Резерв для системы, МБ'), reserve, t('0 — подобрать автоматически')), block.el,
    btn(t('Сохранить'), async () => { await action(api('/api/system/resources', { method: 'PUT', body: { reserveMb: Number(reserve.value), blockStartWhenNotEnough: block.input.checked } }), t('Сохранено.')); }, 'primary', { disabled: !isOwner() })));
}

// ───────── Команда и доступ ─────────

async function drawAccess(body) {
  const [users, idle] = await Promise.all([api('/api/access/users'), api('/api/access/idle-stop')]);
  const idleOn = check(t('Останавливать пустые серверы, запущенные гостем'), idle.enabled);
  const idleMin = numInput(idle.minutes, { min: 1, max: 1440 });
  const addUser = () => modal(t('Новый пользователь'), (m, close) => {
    const u = textInput(''), p = h('input', { type: 'password', autocomplete: 'new-password' }), role = select([['Admin', t('Администратор')], ['Viewer', t('Наблюдатель')]], 'Admin');
    m.append(field(t('Имя пользователя'), u), field(t('Пароль'), p), field(t('Роль'), role), btn(t('Создать'), async () => {
      const r = await action(api('/api/users', { method: 'POST', body: { username: u.value.trim(), password: p.value, roles: [role.value] } }), t('Пользователь создан.'));
      if (r) { close(); redraw(); }
    }, 'primary'));
  });
  const edit = u => modal(t('Доступ: {0}', u.username), (m, close) => {
    const restricted = check(t('Ограничить доступ выбранными серверами'), u.restricted);
    const grants = new Map((u.servers || []).map(g => [g.serverId, g.level]));
    const rows = state.servers.map(s => {
      const sel = select([['', t('Нет доступа')], ['View', t('Просмотр')], ['Start', t('Запуск')], ['Manage', t('Управление')]], grants.get(s.serverId) || '');
      return [s, sel];
    });
    m.append(restricted.el, h('div', { class: 'muted' }, t('Без ограничения человек видит все серверы.')), rows.map(([s, sel]) => h('div', { class: 'prop' }, h('label', {}, s.name), sel)),
      btn(t('Сохранить'), async () => {
        const servers = rows.filter(([, sel]) => sel.value).map(([s, sel]) => ({ serverId: s.serverId, level: sel.value }));
        const r = await action(api('/api/access/users/' + u.userId, { method: 'PUT', body: { restricted: restricted.input.checked, servers } }), t('Сохранено.'));
        if (r) { close(); redraw(); }
      }, 'primary'));
  });
  const reset = u => modal(t('Новый пароль для {0}', u.username), (m, close) => {
    const p = h('input', { type: 'password', autocomplete: 'new-password' });
    m.append(field(t('Новый пароль'), p), btn(t('Сменить пароль'), async () => {
      const r = await action(api('/api/users/' + u.userId + '/reset-password', { method: 'POST', body: { newPassword: p.value } }), t('Пароль изменён.')); if (r !== undefined) close();
    }, 'primary'));
  });
  body.append(
    card(h('div', { class: 'row between' }, h('h2', {}, t('Люди')), btn(t('Добавить пользователя'), addUser, 'primary')),
      table([t('Имя'), t('Роль'), t('Доступ'), t('Последний вход'), t('Действия')], users.map(u => row(
        h('span', {}, u.username, ' ', u.blocked ? badge(t('заблокирован'), 'crashed') : null),
        (u.roles || []).join(', '), u.isOwner ? t('полный') : u.restricted ? t('серверов: {0}', (u.servers || []).length) : t('все серверы'), u.lastLogin ? fmtDate(u.lastLogin) : '—',
        u.isOwner ? '' : h('div', { class: 'row' },
          btn(t('Доступ'), () => edit(u)), btn(t('Пароль'), () => reset(u)),
          u.userId === state.auth.userId ? null : btn(u.blocked ? t('Разблокировать') : t('Заблокировать'), async () => { const r = await action(api('/api/access/users/' + u.userId + '/blocked', { method: 'PUT', body: { blocked: !u.blocked } })); if (r !== undefined) redraw(); }),
          u.userId === state.auth.userId ? null : btn(t('Удалить'), async () => { if (!(await confirmModal(t('Удалить пользователя «{0}»?', u.username)))) return; const r = await action(api('/api/access/users/' + u.userId, { method: 'DELETE' })); if (r !== undefined) redraw(); }, 'danger')))))),
    card(h('h2', {}, t('Автоостановка')), h('div', { class: 'muted' }, t('Если сервер запустил гость и игроков нет, он остановится сам.')),
      idleOn.el, field(t('Через сколько минут без игроков'), idleMin),
      btn(t('Сохранить'), async () => { await action(api('/api/access/idle-stop', { method: 'PUT', body: { enabled: idleOn.input.checked, minutes: Number(idleMin.value) } }), t('Сохранено.')); }, 'primary')));
}

// ───────── Доступ по сети ─────────

async function drawRemote(body) {
  const st = await api('/api/remote/status');
  const on = check(t('Разрешить подключаться другим администраторам'), st.enabled);
  const port = numInput(st.port, { min: 1024, max: 65535 });
  const out = h('div', {});
  body.append(
    card(h('h2', {}, t('Удалённое подключение')), h('div', { class: 'muted' }, t('Другие администраторы подключаются из приложения ShardDeck MC по приглашению. Нужен проброс порта или VPN.')),
      st.restartRequired ? h('div', { class: 'msg warn' }, t('Изменения вступят в силу после перезапуска WebHub.')) : null, st.lastError ? h('div', { class: 'msg err' }, st.lastError) : null,
      on.el, field(t('Порт'), port),
      h('div', { class: 'row' }, btn(t('Сохранить'), async () => { const r = await action(api('/api/remote/settings', { method: 'PUT', body: { enabled: on.input.checked, port: Number(port.value) } }), t('Сохранено.')); if (r) redraw(); }, 'primary'),
        btn(t('Перезапустить WebHub'), async () => { if (!(await confirmModal(t('Перезапустить WebHub? Панель недоступна несколько секунд.')))) return; await action(api('/api/remote/restart', { method: 'POST' }), t('Перезапуск…')); }))),
    card(h('h2', {}, t('Адрес')), table([t('Параметр'), t('Значение')], [row(t('Узел'), st.hostName), row(t('Адреса'), (st.addresses || []).join(', ') || '—'), row(t('Отпечаток сертификата'), st.fingerprint || '—'), row(t('Работает'), st.active ? t('да') + ' (' + st.activePort + ')' : t('нет'))])),
    card(h('h2', {}, t('Приглашения')),
      (st.invites || []).length ? table([t('Роль'), t('Создано'), t('Действует до'), ''], st.invites.map(i => row(i.role, fmtDate(i.createdAt), fmtDate(i.expiresAt),
        btn(t('Отозвать'), async () => { const r = await action(api('/api/remote/invites/' + i.id, { method: 'DELETE' })); if (r !== undefined) redraw(); }, 'danger')))) : h('div', { class: 'muted' }, t('Активных приглашений нет.')),
      btn(t('Создать приглашение'), () => modal(t('Новое приглашение'), (m, close) => {
        const role = select([['Admin', t('Администратор')], ['Viewer', t('Наблюдатель')]], 'Admin'), hours = numInput(24, { min: 1, max: 168 });
        m.append(field(t('Роль'), role), field(t('Действует, часов'), hours), btn(t('Создать'), async () => {
          const r = await action(api('/api/remote/invites', { method: 'POST', body: { role: role.value, hours: Number(hours.value) } })); if (!r) return;
          m.replaceChildren(h('div', { class: 'msg warn' }, t('Передайте код человеку. Он показывается один раз.')), h('pre', { class: 'log big' }, r.token),
            h('div', { class: 'muted' }, t('Порт: {0}. Отпечаток: {1}. Действует до {2}.', r.port, r.fingerprint, fmtDate(r.expiresAt))), btn(t('Готово'), () => { close(); redraw(); }, 'primary'));
        }, 'primary'));
      }), 'primary')), out);
}

// ───────── Система ─────────

async function drawSystem(body) {
  const [panel, maint] = await Promise.all([api('/api/web-panel'), api('/api/system/maintenance').catch(() => ({ enabled: false }))]);
  const logsBox = h('div', {});
  const hostInput = h('input', { type: 'text', placeholder: '203.0.113.5', value: panel.host || '' });
  body.append(
    card(h('h2', {}, t('Веб-панель')), h('div', { class: 'muted' }, t('Если выключить, эта страница перестанет открываться. Включить её обратно можно в приложении ShardDeck MC.')),
      h('div', { class: 'row' }, badge(panel.enabled ? t('включена') : t('выключена'), panel.enabled ? 'running' : ''),
        btn(panel.enabled ? t('Выключить') : t('Включить'), async () => {
          if (panel.enabled && !(await confirmModal(t('Выключить веб-панель? Вы потеряете доступ к ней из браузера.')))) return;
          const r = await action(api('/api/web-panel', { method: 'PUT', body: { enabled: !panel.enabled } })); if (r) redraw();
        }, panel.enabled ? 'danger' : 'primary')),
      h('div', { class: 'muted' }, t('Адрес веб-панели (белый IP или домен)')),
      h('div', { class: 'row' }, hostInput,
        btn(t('Сохранить'), async () => {
          const r = await action(api('/api/web-panel', { method: 'PUT', body: { enabled: panel.enabled, host: hostInput.value.trim() } })); if (r) redraw();
        }, 'primary')),
      h('div', { class: 'muted' }, panel.url ? panel.url : t('Внешний адрес показывается в ссылке панели и в списке адресов приглашений. Ссылка появится, когда включён сетевой доступ. Порт на роутере нужно открыть самому.'))),
    card(h('h2', {}, t('Режим обслуживания')), h('div', { class: 'muted' }, t('Во время обслуживания изменения запрещены, читать данные можно.')),
      h('div', { class: 'row' }, badge(maint.enabled ? t('включён') : t('выключен'), maint.enabled ? 'busy' : ''),
        btn(maint.enabled ? t('Выключить') : t('Включить'), async () => { const r = await action(api('/api/system/maintenance', { method: 'PUT', body: { enabled: !maint.enabled } })); if (r) redraw(); }))),
    card(h('h2', {}, t('Журналы служб')), h('div', { class: 'muted' }, t('Последние строки журналов Agent и WebHub (секреты скрыты).')),
      btn(t('Показать журналы'), async () => {
        const r = await action(api('/api/system/service-logs')); if (!r) return;
        logsBox.replaceChildren(...['sharddeck-agent', 'sharddeck-webhub'].map(svc => h('div', {}, h('h3', {}, svc), h('pre', { class: 'log' }, r.filter(l => l.service === svc).map(l => l.line).join('\n') || t('Журнал пуст.')))));
      }), logsBox));
}

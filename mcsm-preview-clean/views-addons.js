'use strict';
// Плагины, моды и аддоны Bedrock (через Agent: файлы лежат на компьютере с Agent).

async function drawAddons(view) {
  if (!state.servers.length) { view.append(empty(t('Нет серверов.'))); return; }
  const bedrock = currentServer()?.core === 8;
  const cur = pageParam('tab') || (bedrock ? 'packs' : 'addons');
  const tabList = bedrock ? [['packs', t('Аддоны Bedrock')]] : [['addons', t('Плагины и моды')], ['deps', t('Зависимости')], ['pack', t('Сборка модов')]];
  const body = h('div', {});
  view.append(serverBar(() => go('addons')), tabs(tabList, bedrock ? 'packs' : cur, tab => go('addons', { tab })), body);
  if (bedrock) await drawBedrockPacks(body);
  else if (cur === 'deps') await drawDeps(body);
  else if (cur === 'pack') await drawPack(body);
  else await drawAddonList(body);
}

const COMPAT = ['', 'warn', 'err'];

async function drawAddonList(body) {
  let data = await api(srv('/addons'));
  const infoMap = new Map(), updates = new Map();
  const box = h('div', {});
  const draw = () => {
    const items = data.items || [];
    box.replaceChildren(
      !data.supported ? empty(data.note || t('Это ядро не поддерживает плагины и моды.')) : null,
      data.supported ? card(
        data.note ? h('div', { class: 'muted' }, data.note) : null,
        items.length ? table([t('Название'), t('Версия'), t('Размер'), t('Совместимость'), t('Действия')], items.map(a => {
          const info = infoMap.get(a.fileName), upd = updates.get(a.fileName);
          const req = { fileName: a.fileName, isPlugin: a.isPlugin };
          return row(
            h('div', {}, h('b', {}, info?.title || a.name || a.fileName), h('div', { class: 'muted' }, info?.summary || a.description || a.fileName),
              (a.missingDependencies || []).length ? h('div', { class: 'msg warn' }, t('Не хватает: {0}', a.missingDependencies.join(', '))) : null),
            h('span', {}, a.version || '—', upd ? h('div', { class: 'muted' }, t('→ {0}', upd.latestVersion)) : null),
            fmtBytes(a.sizeBytes),
            h('span', { class: 'badge ' + COMPAT[a.compat] }, a.compat === 0 ? t('ок') : a.compat === 1 ? t('предупреждение') : t('несовместим'), a.compatMessage ? h('span', { class: 'muted' }, ' ' + a.compatMessage) : null),
            h('div', { class: 'row' },
              btn(a.enabled ? t('Выключить') : t('Включить'), async () => { const r = await action(api(srv('/addons/toggle'), { method: 'POST', body: { ...req, enabled: !a.enabled } })); if (r) { data = r; draw(); } }),
              upd ? btn(t('Обновить'), async () => { const r = await action(api(srv('/addons/update'), { method: 'POST', body: req }), t('Обновлено.')); if (r) { updates.delete(a.fileName); data = r; draw(); } }, 'primary') : null,
              btn(t('Удалить'), async () => { if (!(await confirmModal(t('Удалить «{0}»?', a.name || a.fileName)))) return; const r = await action(api(srv('/addons/remove'), { method: 'POST', body: req }), t('Удалено.')); if (r) { data = r; draw(); } }, 'danger')));
        })) : h('div', { class: 'muted' }, t('Ничего не установлено.'))) : null);
  };
  const src = sourcePicker('.jar,.phar', '/путь/к/файлу.jar');
  body.append(
    card(h('h2', {}, t('Установка')), h('div', { class: 'muted' }, t('Выберите файл (.jar, для PocketMine .phar). Он загрузится на компьютер, где работает Agent.')),
      src.el, btn(t('Установить'), async () => {
        const path = await action(src.resolve()); if (path === undefined) return; if (!path) return showMessage(t('Выберите файл или укажите путь.'), true);
        const r = await action(api(srv('/addons'), { method: 'POST', body: { sourcePath: path } }), t('Установлено.')); if (r) { data = r; src.clear(); draw(); }
      }, 'primary')),
    card(h('div', { class: 'row' },
      btn(t('Проверить обновления'), async () => {
        const r = await action(api(srv('/addons/updates'), { method: 'POST' })); if (!r) return;
        updates.clear(); (r.items || []).forEach(u => updates.set(u.fileName, u));
        showMessage(r.items?.length ? t('Найдено обновлений: {0}', r.items.length) : (r.note || t('Обновлений нет.')), false); draw();
      }),
      btn(t('Загрузить описания'), async () => {
        const r = await action(api(srv('/addons/info'), { method: 'POST' })); if (!r) return;
        infoMap.clear(); (r.items || []).forEach(i => infoMap.set(i.fileName, i)); draw();
      }))),
    box);
  draw();
}

async function drawDeps(body) {
  const out = h('div', {});
  const plan = async () => {
    const r = await action(api(srv('/addons/dependencies/plan'), { method: 'POST' })); if (!r) return;
    if (!r.items?.length) { out.replaceChildren(card(h('div', { class: 'muted' }, r.note || t('Все зависимости на месте.')), ...(r.notFound || []).map(n => h('div', { class: 'msg warn' }, t('Не найдено: {0}', n))))); return; }
    const boxes = r.items.map(i => ({ i, c: check(i.name + ' ' + i.version + ' · ' + fmtBytes(i.sizeBytes) + (i.requiredBy?.length ? ' (' + t('нужен для') + ' ' + i.requiredBy.join(', ') + ')' : ''), true) }));
    out.replaceChildren(card(h('h2', {}, t('Будет установлено')), h('div', { class: 'stack' }, boxes.map(b => b.c.el)),
      ...(r.notFound || []).map(n => h('div', { class: 'msg warn' }, t('Не найдено: {0}', n))),
      btn(t('Установить выбранное'), async () => {
        const slugs = boxes.filter(b => b.c.input.checked).map(b => b.i.slug);
        const job = await action(api(srv('/addons/dependencies/install'), { method: 'POST', body: { slugs } })); if (job) trackAddonJob(out, job);
      }, 'primary')));
  };
  body.append(card(h('div', { class: 'muted' }, t('Если модам нужны другие моды (например, Fabric API), ShardDeck MC найдёт их на Modrinth.')), btn(t('Проверить зависимости'), plan, 'primary')), out);
  const active = await api(srv('/addons/jobs/active')).catch(() => null);
  if (active && !active.isCompleted) trackAddonJob(out, active);
}

/** Ход фоновой задачи (установка сборки, зависимостей, выгрузка набора). */
function trackAddonJob(box, job) {
  const gen = state.gen;
  const draw = j => box.replaceChildren(card(h('h2', {}, t('Выполняется')), progress(j.percent), h('div', { class: 'muted' }, j.percent + '% · ' + (j.message || '') + (j.currentFile ? ' · ' + j.currentFile : '')),
    !j.isCompleted ? btn(t('Отменить'), async () => { await action(api(srv('/addons/jobs/' + j.jobId + '/cancel'), { method: 'POST' })); }) : null));
  draw(job);
  const tick = async () => {
    if (gen !== state.gen) return false;
    const j = await api(srv('/addons/jobs/' + job.jobId));
    draw(j);
    if (j.isCompleted || j.isFailed || j.isCancelled) {
      if (j.isFailed) showMessage(j.errorMessage || t('Не удалось.'), true);
      else if (j.isCancelled) showMessage(t('Отменено.'), false);
      else if (j.exportResult) { box.replaceChildren(card(h('h2', {}, t('Набор для игроков готов')), h('div', {}, j.exportResult.zipPath), h('div', { class: 'muted' }, t('Модов: {0}, размер {1}', j.exportResult.modCount, fmtBytes(j.exportResult.zipSizeBytes))), j.exportResult.warning ? h('div', { class: 'msg warn' }, j.exportResult.warning) : null)); return false; }
      else showMessage(t('Готово.'), false);
      return false;
    }
    return true;
  };
  poll(tick, 1500);
}

async function drawPack(body) {
  const info = await api(srv('/addons/pack/info')).catch(() => null);
  const src = sourcePicker('.mrpack,.zip', '/путь/к/сборке.mrpack');
  const addr = textInput('', { placeholder: 'play.example.com:25565', 'aria-label': t('Адрес сервера') });
  const out = h('div', {});
  body.append(
    info?.installed ? card(h('h2', {}, t('Установленная сборка')), table([t('Параметр'), t('Значение')], [
      row(t('Название'), info.name + ' ' + info.version), row(t('Источник'), info.source), row(t('Установлена'), fmtDate(info.installedAt)), row(t('Файлов'), String(info.fileCount)), row(t('Только для клиента'), String(info.clientFileCount))]),
      info.incomplete ? h('div', { class: 'msg warn' }, t('Установка сборки не завершена.')) : null,
      info.canRemove ? btn(t('Удалить сборку'), async () => { if (!(await confirmModal(t('Удалить установленную сборку вместе с её файлами?')))) return; const r = await action(api(srv('/addons/pack/remove'), { method: 'POST' }), t('Сборка удалена.')); if (r) go('addons', { tab: 'pack' }); }, 'danger') : null) : null,
    card(h('h2', {}, t('Установить сборку')), h('div', { class: 'muted' }, t('Файл .mrpack (Modrinth) или .zip. Он загрузится на компьютер, где работает Agent.')),
      src.el, btn(t('Установить'), async () => {
        const path = await action(src.resolve()); if (path === undefined) return; if (!path) return showMessage(t('Выберите файл или укажите путь.'), true);
        const j = await action(api(srv('/addons/pack/start'), { method: 'POST', body: { sourcePath: path } })); if (j) trackAddonJob(out, j);
      }, 'primary')),
    card(h('h2', {}, t('Собрать набор для игроков')), h('div', { class: 'muted' }, t('Один zip с модами, настройками и инструкцией по подключению.')),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, addr), btn(t('Собрать'), async () => { const j = await action(api(srv('/addons/pack/export/start'), { method: 'POST', body: { address: addr.value.trim() } })); if (j) trackAddonJob(out, j); }, 'primary'))),
    out);
  const active = await api(srv('/addons/jobs/active')).catch(() => null);
  if (active && !active.isCompleted) trackAddonJob(out, active);
}

async function drawBedrockPacks(body) {
  const sid0 = sid();
  const bp = '/api/servers/' + sid0 + '/bedrock-packs';
  const data = await api(bp);
  const src = sourcePicker('.mcpack,.mcaddon,.zip', '/путь/к/аддону.mcpack');
  const act = check(t('Сразу подключить к миру'), true);
  body.append(
    data.note ? card(h('div', { class: 'muted' }, data.note)) : null,
    data.supported ? card(h('h2', {}, t('Пакеты для мира «{0}»', data.worldName || '')),
      data.serverRunning ? h('div', { class: 'muted' }, t('Остановите сервер, чтобы подключать и отключать пакеты.')) : null,
      (data.packs || []).length ? table([t('Название'), t('Тип'), t('Версия'), t('Размер'), t('Действия')], data.packs.map(p => row(
        h('div', {}, h('b', {}, p.name), h('div', { class: 'muted' }, p.description || p.folderName), ...(p.warnings || []).map(w => h('div', { class: 'msg warn' }, w))),
        p.isBehavior ? t('Поведение') : t('Ресурсы'), p.version, fmtBytes(p.sizeBytes),
        h('div', { class: 'row' },
          btn(p.active ? t('Отключить') : t('Подключить'), async () => { const r = await action(api(bp + '/toggle', { method: 'POST', body: { isBehavior: p.isBehavior, folderName: p.folderName, enabled: !p.active } })); if (r !== undefined) go('addons'); }, '', { disabled: data.serverRunning || !data.canActivate }),
          btn(t('Удалить'), async () => { if (!(await confirmModal(t('Удалить пакет «{0}»?', p.name)))) return; const r = await action(api(bp + '/remove', { method: 'POST', body: { isBehavior: p.isBehavior, folderName: p.folderName, enabled: false } })); if (r !== undefined) go('addons'); }, 'danger', { disabled: data.serverRunning })))))
        : h('div', { class: 'muted' }, t('Пакетов нет.'))) : null,
    card(h('h2', {}, t('Установить пакет')), h('div', { class: 'muted' }, t('Файл .mcpack, .mcaddon или .zip. Он загрузится на компьютер, где работает Agent. Сервер должен быть остановлен.')),
      src.el, act.el, btn(t('Установить'), async () => {
        const path = await action(src.resolve()); if (path === undefined) return; if (!path) return showMessage(t('Выберите файл или укажите путь.'), true);
        const r = await action(api(bp, { method: 'POST', body: { sourcePath: path, activate: act.input.checked } })); if (!r) return;
        showMessage(t('Установлено: {0}. Обновлено: {1}.', (r.installed || []).join(', ') || '—', (r.updated || []).join(', ') || '—') + (r.warnings?.length ? ' ' + r.warnings.join(' ') : ''), false);
        go('addons');
      }, 'primary')));
}

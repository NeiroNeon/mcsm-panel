'use strict';
// Серверы: список, мастер создания, импорт, страница сервера (настройки, параметры, обновление игры, проверка подключения, своё ядро).

const JAVA_CORES = [0, 1, 2, 3, 4, 5, 6, 7];
const BEDROCK_CORES = [8, 9, 10];

async function drawServers(view) {
  const id = pageParam('id');
  if (id) return drawServerPage(view, id);
  if (pageParam('new')) return drawCreateWizard(view);
  if (pageParam('import')) return drawImport(view);
  view.append(
    h('div', { class: 'row between' }, h('h1', {}, t('Серверы')),
      h('div', { class: 'row' }, btn(t('Импорт сервера'), () => go('servers', { import: 1 })), btn(t('Новый сервер'), () => go('servers', { new: 1 }), 'primary'))),
    h('div', { id: 'srv-list' }));
  const fill = async () => {
    await loadServers();
    const box = $('srv-list'); if (!box) return;
    box.replaceChildren(state.servers.length ? h('div', { class: 'servers' }, state.servers.map((s, i) => h('div', { class: 'cardIn', style: 'animation-delay:' + (i * 0.06) + 's' }, serverCard(s, fill)))) : empty(t('Нет серверов.')));
  };
  await fill();
  poll(fill, 4000);
}

// ───────── Мастер создания ─────────

async function drawCreateWizard(view) {
  const name = textInput('', { 'aria-label': t('Название') });
  const type = select([['0', 'Java'], ['1', 'Bedrock']], '0');
  const core = select(JAVA_CORES.map(c => [String(c), coreName(c)]), '1');
  const version = select([['', t('Загрузка…')]], '');
  const port = numInput(25565, { min: 1024, max: 65535 });
  const ramMin = numInput(1024, { min: 1024, step: 256 });
  const ramMax = numInput(2048, { min: 1024, step: 256 });
  const desc = textInput('');
  const eula = check(t('Принимаю условия EULA Minecraft (minecraft.net/eula)'), false);
  const autoStart = check(t('Запускать вместе с ShardDeck MC'), false);
  const autoRestart = check(t('Перезапускать после сбоя'), true);
  const startAfter = check(t('Запустить после установки'), true);
  const installRt = check(t('Скачать и установить ядро и Java'), true);
  const hint = h('div', { class: 'muted' });
  const out = h('div', {});
  let builds = [];

  let versionsRequest = 0;
  const loadVersions = async () => {
    const mine = ++versionsRequest; // ответ на прежнее ядро не должен перезаписать список нового
    version.replaceChildren(h('option', { value: '' }, t('Загрузка…')));
    try {
      const loaded = list(await api('/api/servers/runtime/versions?core=' + core.value));
      if (mine !== versionsRequest) return;
      builds = loaded;
      const seen = new Set();
      const opts = builds.filter(b => !b.isPrerelease && !seen.has(b.version) && seen.add(b.version)).slice(0, 80);
      version.replaceChildren(...(opts.length ? opts : builds.slice(0, 80)).map(b => h('option', { value: b.version }, b.version)));
    } catch (e) { version.replaceChildren(h('option', { value: '' }, '—')); showMessage(e.message, true); }
  };
  const refreshCores = () => {
    const isBedrock = type.value === '1';
    core.replaceChildren(...(isBedrock ? BEDROCK_CORES : JAVA_CORES).map(c => h('option', { value: String(c) }, coreName(c))));
    core.value = String(isBedrock ? 8 : 1);
    port.value = isBedrock ? 19132 : 25565;
    loadVersions();
  };
  const updateHint = async () => {
    try {
      const res = await api('/api/system/resources');
      const hw = await api('/api/system/hardware').catch(() => null);
      hint.textContent = hw ? t('Память компьютера: {0}. Резерв под систему: {1}.', fmtMb(hw.ramTotalMb), fmtMb(res.reserveMb || 0)) : '';
    } catch { /* подсказка необязательна */ }
  };
  type.addEventListener('change', refreshCores);
  core.addEventListener('change', loadVersions);

  const create = async () => {
    const bedrock = type.value === '1';
    const n = name.value.trim();
    if (!n) return showMessage(t('Введите название сервера.'), true);
    if (!eula.input.checked) return showMessage(t('Нужно принять условия EULA.'), true);
    if (Number(ramMin.value) < 1024) return showMessage(t('Минимум памяти не может быть меньше 1024 МБ.'), true);
    if (Number(ramMax.value) < Number(ramMin.value)) return showMessage(t('Максимум памяти не может быть меньше минимума.'), true);
    const body = {
      server: {
        name: n, description: desc.value, serverType: Number(type.value), core: Number(core.value), version: version.value,
        port: Number(port.value), ramMinMb: Number(ramMin.value), ramMaxMb: Number(ramMax.value), autoStart: autoStart.input.checked,
        autoRestart: autoRestart.input.checked, eulaAccepted: eula.input.checked
      },
      installRuntime: installRt.input.checked, startAfterInstall: startAfter.input.checked && installRt.input.checked
    };
    if (bedrock) { body.server.ramMinMb = Math.min(body.server.ramMinMb, 1024); }
    const r = await action(api('/api/servers/create-operation', { method: 'POST', body }));
    if (r?.operationId) trackOperation(out, r.operationId, () => go('servers'));
  };

  view.append(
    h('div', { class: 'row between' }, h('h1', {}, t('Новый сервер')), btn(t('Назад'), () => go('servers'))),
    card(
      h('div', { class: 'form-grid' },
        field(t('Название'), name), field(t('Тип'), type), field(t('Ядро'), core), field(t('Версия игры'), version),
        field(t('Порт'), port), field(t('Памяти минимум, МБ'), ramMin), field(t('Памяти максимум, МБ'), ramMax), field(t('Описание'), desc)),
      hint,
      h('div', { class: 'stack' }, eula.el, autoStart.el, autoRestart.el, installRt.el, startAfter.el),
      h('div', { class: 'row' }, btn(t('Создать сервер'), create, 'primary'))),
    out);
  await Promise.all([loadVersions(), updateHint()]);
}

/** Показывает ход длительной операции создания сервера. */
function trackOperation(box, operationId, done) {
  const bar = h('div', {}), log = h('pre', { class: 'log' });
  box.replaceChildren(card(h('h2', {}, t('Создание сервера')), bar, log));
  const gen = state.gen;
  let finished = false; // первый вызов и опрос могут обогнать друг друга: завершаем один раз
  const tick = async () => {
    if (gen !== state.gen || finished) return false;
    const p = await api('/api/operations/' + operationId + '/progress');
    if (finished) return false;
    bar.replaceChildren(progress(p.percent), h('div', { class: 'muted' }, p.percent + '% · ' + p.message));
    log.textContent = (p.log || []).join('\n');
    if (p.isFailed) { finished = true; showMessage(p.errorMessage || t('Не удалось создать сервер.'), true); return false; }
    if (p.isCompleted) { finished = true; showMessage(t('Сервер создан.'), false); setTimeout(done, 800); return false; }
    return true;
  };
  tick().catch(e => showMessage(e.message, true));
  poll(tick, 1500);
}

// ───────── Импорт ─────────

async function drawImport(view) {
  const path = textInput('', { placeholder: '/путь/к/серверу', 'aria-label': t('Папка сервера') });
  const out = h('div', {});
  const scan = async () => {
    const r = await action(api('/api/servers/scan', { method: 'POST', body: { path: path.value.trim() } }));
    if (!r) return;
    const name = textInput(r.suggestedName || '');
    const port = numInput(r.port || 25565);
    const ramMax = numInput(2048, { min: 1024, step: 256 });
    const ver = textInput(r.version || '', { 'aria-label': t('Версия игры'), placeholder: '1.21.1' });
    out.replaceChildren(card(
      h('h2', {}, r.isValid ? t('Сервер найден') : t('Импорт невозможен')),
      table([t('Параметр'), t('Значение')], [
        row(t('Ядро'), coreName(r.core) + ' ' + (r.version || '')), row(t('Порт'), String(r.port)), row(t('Миры'), (r.worlds || []).join(', ') || '—'),
        row(t('Плагины'), String((r.plugins || []).length)), row(t('Моды'), String((r.mods || []).length)), row(t('Размер'), fmtBytes(r.sizeBytes))]),
      ...(r.problems || []).map(p => h('div', { class: 'msg err' }, p)), ...(r.warnings || []).map(p => h('div', { class: 'msg warn' }, p)),
      r.isValid ? h('div', {},
        h('div', { class: 'form-grid' }, field(t('Название'), name), field(t('Порт'), port), field(t('Версия игры'), ver), field(t('Памяти максимум, МБ'), ramMax)),
        btn(t('Импортировать'), async () => {
          const res = await action(api('/api/servers/import', { method: 'POST', body: {
            name: name.value.trim(), description: '', serverType: r.serverType, core: r.core, version: ver.value.trim(), importPath: r.path,
            port: Number(port.value), ramMinMb: 1024, ramMaxMb: Math.max(2048, Number(ramMax.value) || 2048), autoStart: false, autoRestart: true
          } }), t('Сервер импортирован.'));
          if (res) go('servers');
        }, 'primary')) : null));
  };
  view.append(
    h('div', { class: 'row between' }, h('h1', {}, t('Импорт сервера')), btn(t('Назад'), () => go('servers'))),
    card(h('div', { class: 'muted' }, t('Укажите путь к папке с готовым сервером на компьютере, где работает Agent.')),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, path), btn(t('Проверить'), scan, 'primary'))),
    out);
}

// ───────── Страница сервера ─────────

async function drawServerPage(view, id) {
  setServer(id);
  const s = await api('/api/servers/' + id);
  const cur = pageParam('tab') || 'general';
  const show = tab => go('servers', { id, tab });
  const body = h('div', {});
  const sum = state.servers.find(x => x.serverId === id);
  view.append(
    h('div', { class: 'row between' },
      h('div', { class: 'row' }, h('h1', {}, s.name), sum ? badge(statusName(sum.status), statusClass(sum.status)) : null),
      btn(t('Назад'), () => go('servers'))),
    tabs([['general', t('Основное')], ['props', t('Параметры')], ['update', t('Обновление игры')], ['net', t('Подключение')], ['core', t('Своё ядро')]], cur, show), body);
  if (cur === 'general') drawGeneral(body, s, sum);
  else if (cur === 'props') await drawProps(body, s);
  else if (cur === 'update') await drawGameUpdate(body, s);
  else if (cur === 'net') drawConnectivity(body, s);
  else drawCustomCore(body, s);
}

function drawGeneral(body, s, sum) {
  const name = textInput(s.name), desc = textInput(s.description), port = numInput(s.port);
  const rmin = numInput(s.ramMinMb, { min: 1024, step: 256 }), rmax = numInput(s.ramMaxMb, { min: 1024, step: 256 });
  const autoStart = check(t('Запускать вместе с ShardDeck MC'), s.autoStart), autoRestart = check(t('Перезапускать после сбоя'), s.autoRestart);
  const running = sum && isRunning(sum.status);
  const save = async () => {
    if (Number(rmin.value) < 1024) return showMessage(t('Минимум памяти не может быть меньше 1024 МБ.'), true);
    if (Number(rmax.value) < Number(rmin.value)) return showMessage(t('Максимум памяти не может быть меньше минимума.'), true);
    const r = await action(api('/api/servers/' + s.serverId, { method: 'PUT', body: {
      serverId: s.serverId, name: name.value.trim(), description: desc.value, port: Number(port.value),
      ramMinMb: Number(rmin.value), ramMaxMb: Number(rmax.value), autoStart: autoStart.input.checked, autoRestart: autoRestart.input.checked } }), t('Сохранено.'));
    if (r) go('servers', { id: s.serverId });
  };
  const clone = () => modal(t('Клонировать сервер'), (m, close) => {
    const n = textInput(s.name + ' (copy)'), p = numInput(s.port + 1);
    m.append(field(t('Название копии'), n), field(t('Порт'), p), btn(t('Клонировать'), async () => {
      const r = await action(api('/api/servers/' + s.serverId + '/clone', { method: 'POST', body: { cloneName: n.value.trim(), port: Number(p.value) } }), t('Сервер склонирован.'));
      if (r) { close(); go('servers'); }
    }, 'primary'));
  });
  const del = async () => {
    if (!(await confirmModal(t('Удалить сервер «{0}» вместе с папкой и копиями? Это нельзя отменить.', s.name)))) return;
    const name = await promptModal(t('Введите название сервера для подтверждения:'), '');
    if (name !== s.name) return;
    const r = await action(api('/api/servers/' + s.serverId, { method: 'DELETE' }), t('Сервер удалён.'));
    if (r !== undefined) go('servers');
  };
  body.append(
    card(h('h2', {}, t('Настройки')),
      running ? h('div', { class: 'muted' }, t('Часть настроек применится после перезапуска сервера.')) : null,
      h('div', { class: 'form-grid' }, field(t('Название'), name), field(t('Описание'), desc), field(t('Порт'), port), field(t('Памяти минимум, МБ'), rmin), field(t('Памяти максимум, МБ'), rmax)),
      h('div', { class: 'stack' }, autoStart.el, autoRestart.el), btn(t('Сохранить'), save, 'primary')),
    card(h('h2', {}, t('О сервере')), table([t('Параметр'), t('Значение')], [
      row(t('Тип'), s.serverType === 1 ? 'Bedrock' : 'Java'), row(t('Ядро'), coreName(s.coreType) + ' ' + s.minecraftVersion),
      row(t('Папка'), s.installPath), row(t('Создан'), fmtDate(s.createdAt)), row('EULA', s.eulaAccepted ? t('принята') : t('не принята'))])),
    card(h('h2', {}, t('Действия')), h('div', { class: 'row' }, btn(t('Клонировать'), clone), btn(t('Удалить сервер'), del, 'danger'))));
}

// ───────── Параметры server.properties ─────────

async function drawProps(body, s) {
  const [data, schema] = await Promise.all([api('/api/servers/' + s.serverId + '/properties'), api('/api/servers/property-schema').catch(() => [])]);
  const defs = new Map(schema.map(d => [d.key, d]));
  const values = data.values || [];
  const changed = {};
  let filter = '';
  const search = h('input', { type: 'text', placeholder: t('Поиск'), 'aria-label': t('Поиск') });
  const box = h('div', {});
  const status = h('span', { class: 'muted' }, t('Изменений нет.'));
  const save = h('button', { class: 'btn primary', disabled: true, onclick: async () => {
    const r = await action(api('/api/servers/' + s.serverId + '/properties', { method: 'PUT', body: { expectedRevision: data.revision, changes: changed, remove: [] } }), t('Сохранено. Новое значение вступит в силу после перезапуска сервера.'));
    if (r !== undefined) go('servers', { id: s.serverId, tab: 'props' });
  } }, t('Сохранить'));
  const refresh = () => { const n = Object.keys(changed).length; save.disabled = n === 0; status.textContent = n ? t('Изменено: {0}', n) : t('Изменений нет.'); };
  const control = v => {
    const d = defs.get(v.key);
    let input;
    if (d?.kind === 'bool') input = select([['true', t('Да')], ['false', t('Нет')]], v.value);
    else if (d?.kind === 'choice') input = select((d.options || []).map(o => [o, o]), v.value);
    else if (d?.kind === 'int') input = numInput(v.value, { min: d.min, max: d.max });
    else input = h('input', { type: v.isSecret ? 'password' : 'text', autocomplete: 'off', value: v.value });
    input.setAttribute('aria-label', v.key);
    const onChange = () => {
      const val = String(input.value);
      if (val === v.value) delete changed[v.key]; else changed[v.key] = val;
      input.classList.toggle('changed', val !== v.value); refresh();
    };
    input.addEventListener('input', onChange); input.addEventListener('change', onChange);
    if (changed[v.key] !== undefined) input.value = changed[v.key];
    return input;
  };
  const fill = () => {
    const q = filter.toLowerCase();
    const groups = new Map();
    values.filter(v => !q || v.key.toLowerCase().includes(q) || (defs.get(v.key)?.description || '').toLowerCase().includes(q)).forEach(v => {
      const cat = defs.get(v.key)?.category || t('Прочее');
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(v);
    });
    box.replaceChildren(...[...groups].map(([cat, items]) => card(h('h2', {}, cat), items.map(v => h('div', { class: 'prop' },
      h('div', {}, h('label', {}, v.key), defs.get(v.key) ? h('div', { class: 'muted' }, defs.get(v.key).description) : null), control(v))))));
    if (!groups.size) box.replaceChildren(empty(t('Ничего не найдено.')));
  };
  search.addEventListener('input', () => { filter = search.value; fill(); });
  if (!data.exists) { body.append(empty(t('Файл server.properties ещё не создан. Он появится после первого запуска сервера.'))); return; }
  body.append(card(h('div', { class: 'row' }, h('div', { class: 'grow' }, search)), h('div', { class: 'muted' }, t('Новое значение вступит в силу после перезапуска сервера.'))), box,
    h('div', { class: 'row sticky' }, save, status));
  fill(); refresh();
}

// ───────── Обновление версии игры ─────────

async function drawGameUpdate(body, s) {
  if (![0, 1, 2, 3, 4, 5, 8, 9, 10].includes(s.coreType)) { body.append(empty(t('Для этого ядра обновление версии через ShardDeck MC недоступно.'))); return; }
  const [opts, settings] = await Promise.all([api(srv2(s, '/game-update/options')), api(srv2(s, '/game-update/settings'))]);
  const target = select(opts.versions.map(v => [v, v]), opts.versions[0]);
  const build = select([['', t('Последняя')]], '');
  const out = h('div', {});
  const accept = check(t('Принимаю предупреждения совместимости'), false);
  let plan = null;
  const preview = async () => {
    plan = await action(api(srv2(s, '/game-update/preview'), { method: 'POST', body: { messageId: uuid(), currentVersion: opts.currentVersion, targetVersion: target.value, build: build.value || null, acceptCompatibilityWarnings: accept.input.checked, settings: collectSettings() } }));
    if (!plan) { out.replaceChildren(); return; }
    build.replaceChildren(h('option', { value: '' }, t('Последняя')), ...(plan.builds || []).map(b => h('option', { value: b }, b)));
    build.value = plan.build ?? '';
    out.replaceChildren(card(h('h2', {}, t('План обновления')),
      table([t('Параметр'), t('Значение')], [row(t('Сейчас'), plan.currentVersion), row(t('Станет'), plan.targetVersion + (plan.build ? ' #' + plan.build : '')), ...(plan.javaMajor > 0 ? [row('Java', String(plan.javaMajor))] : [])]),
      ...(plan.compatibilityWarnings || []).map(w => h('div', { class: 'msg warn' }, w)), plan.blocked ? h('div', { class: 'msg err' }, t('Обновление заблокировано: есть несовместимые дополнения.')) : null,
      accept.el, btn(t('Обновить'), start, 'primary', { disabled: plan.blocked })));
  };
  const start = async () => {
    if (!plan || plan.blocked || plan.targetVersion !== target.value || (plan.build ?? '') !== build.value) return;
    if (!(await confirmModal(t('Обновить сервер до версии {0}? Перед обновлением будет сделана копия.', plan.targetVersion)))) return;
    const r = await action(api(srv2(s, '/game-update'), { method: 'POST', body: { messageId: uuid(), currentVersion: opts.currentVersion, targetVersion: target.value, build: build.value || null, acceptCompatibilityWarnings: accept.input.checked, settings: collectSettings() } }));
    if (!r?.operationId) return;
    const bar = h('div', {});
    out.replaceChildren(card(h('h2', {}, t('Обновление')), bar));
    const tick = async () => {
      const st = await api(srv2(s, '/game-update/operations/' + r.operationId));
      bar.replaceChildren(progress(st.progressPercent || 0), h('div', { class: 'muted' }, st.progressMessage || st.message || ''));
      if (st.completed) { showMessage(st.message || (st.succeeded ? t('Готово.') : t('Обновление не удалось.')), !st.succeeded); return false; }
      return true;
    };
    tick().catch(() => {}); poll(tick, 2000);
  };
  const days = numInput(settings.retentionDays ?? 30, { min: 1 });
  const pre = check(t('Показывать пре-релизы'), settings.includePrereleases), block = check(t('Блокировать при несовместимых дополнениях'), settings.blockIncompatibleAddons);
  const rollback = check(t('Откатывать при неудаче'), settings.rollbackOnFailure), restore = check(t('Запускать после обновления, если был запущен'), settings.restoreRunningState);
  const collectSettings = () => ({ retentionDays: Number(days.value) || null, includePrereleases: pre.input.checked, blockIncompatibleAddons: block.input.checked, rollbackOnFailure: rollback.input.checked, restoreRunningState: restore.input.checked });
  target.addEventListener('change', () => { build.replaceChildren(h('option', { value: '' }, t('Последняя'))); out.replaceChildren(); plan = null; });
  build.addEventListener('change', () => { out.replaceChildren(); plan = null; });
  body.append(
    card(h('h2', {}, t('Ручное обновление Minecraft')), h('div', { class: 'muted' }, t('Сейчас: {0}', opts.currentVersion)),
      opts.versions.length
        ? h('div', { class: 'stack' }, h('div', { class: 'form-grid' }, field(t('Новая версия'), target), field(t('Сборка'), build)), btn(t('Проверить план'), preview, 'primary'))
        : empty(t('Более новых версий для этого ядра нет.'))),
    out,
    card(h('h2', {}, t('Параметры обновления')), field(t('Хранить копию перед обновлением, дней'), days),
      h('div', { class: 'stack' }, pre.el, block.el, rollback.el, restore.el),
      btn(t('Сохранить'), async () => { await action(api(srv2(s, '/game-update/settings'), { method: 'PUT', body: collectSettings() }), t('Сохранено.')); })));
}
function srv2(s, path) { return '/api/servers/' + s.serverId + path; }

// ───────── Проверка подключения ─────────

function drawConnectivity(body, s) {
  const out = h('div', {});
  const check1 = async () => {
    out.replaceChildren(h('div', { class: 'muted' }, t('Проверяю…')));
    const r = await action(api(srv2(s, '/connectivity'), { method: 'POST' }));
    const fw = await api(srv2(s, '/connectivity/firewall')).catch(() => null);
    if (!r) { out.replaceChildren(); return; }
    const cls = ['ok', 'info', 'warn', 'err'][r.verdict] || 'ok';
    out.replaceChildren(
      card(h('div', { class: 'msg ' + cls }, r.summary)),
      (r.findings || []).length ? card(h('h2', {}, t('Результаты')), (r.findings || []).map(f => h('div', { class: 'finding' }, h('b', {}, f.title), h('div', {}, f.detail), f.advice ? h('div', { class: 'muted' }, f.advice) : null))) : null,
      (r.probes || []).length ? card(h('h2', {}, t('Проверки')), table([t('Проверка'), t('Адрес'), t('Итог'), t('мс')], r.probes.map(p => row(p.label, p.host + ':' + p.port, p.outcome + (p.minecraftStatus ? ' · ' + p.minecraftStatus : ''), String(p.millis))))) : null,
      fw ? card(h('h2', {}, t('Брандмауэр')), h('div', {}, fw.state + (fw.detail ? ' · ' + fw.detail : '')), fw.command ? h('pre', { class: 'log' }, fw.command) : null) : null);
  };
  body.append(card(h('div', { class: 'muted' }, t('Проверит, виден ли сервер из локальной сети и из интернета.')), btn(t('Проверить подключение'), check1, 'primary')), out);
}

// ───────── Своё ядро ─────────

function drawCustomCore(body, s) {
  const src = sourcePicker('.jar,.phar,.zip', '/путь/к/ядру.jar');
  let corePath = null;
  const out = h('div', {});
  const inspect = async () => {
    corePath = await action(src.resolve()); if (corePath === undefined) return; if (!corePath) return showMessage(t('Выберите файл или укажите путь.'), true);
    const r = await action(api('/api/servers/scan-core', { method: 'POST', body: { path: corePath, serverId: s.serverId } }));
    if (!r) return;
    out.replaceChildren(card(
      h('h2', {}, r.valid ? t('Ядро подходит') : t('Ядро не подходит')),
      table([t('Параметр'), t('Значение')], [row(t('Файл'), r.fileName), row(t('Размер'), fmtBytes(r.sizeBytes)), row(t('Ядро'), r.detectedCore), row(t('Версия'), r.detectedVersion), row(t('Тип'), r.kind)]),
      ...(r.problems || []).map(p => h('div', { class: 'msg err' }, p)), ...(r.warnings || []).map(p => h('div', { class: 'msg warn' }, p)),
      r.valid ? btn(t('Установить ядро'), async () => {
        if (!(await confirmModal(t('Заменить ядро сервера? Прежний файл сохранится копией.')))) return;
        await action(api('/api/servers/' + s.serverId + '/runtime/custom-core', { method: 'POST', body: { sourcePath: corePath, extraJavaArgs: [], launchArgs: [], keepBackup: true } }), t('Ядро установлено.'));
      }, 'primary') : null));
  };
  body.append(card(h('h2', {}, t('Своё ядро')), h('div', { class: 'muted' }, t('Форки Paper, Fabric, Mohist, .phar PocketMine и пакеты Bedrock. Выберите файл: он загрузится на компьютер, где работает Agent. Сервер должен быть остановлен.')),
    src.el, btn(t('Проверить файл'), inspect, 'primary')), out);
}

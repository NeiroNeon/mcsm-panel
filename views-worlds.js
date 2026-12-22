'use strict';
// Миры: список, активный мир, новый, импорт, переименование, выгрузка, удаление, настройки level.dat.

const DIFFICULTY = ['Мирная', 'Лёгкая', 'Нормальная', 'Сложная'];
const GAME_TYPES = ['Выживание', 'Творческий', 'Приключение', 'Наблюдатель'];

async function drawWorlds(view) {
  if (!state.servers.length) { view.append(empty(t('Нет серверов.'))); return; }
  const wname = pageParam('world');
  if (wname) return drawWorldSettings(view, wname);
  const data = await api(srv('/worlds'));
  const worlds = data.worlds || [];
  const reload = () => go('worlds');
  const locked = data.serverRunning;
  const newWorld = () => modal(t('Новый мир'), (m, close) => {
    const n = textInput(''), seed = textInput('');
    m.append(field(t('Название'), n), field(t('Зерно (необязательно)'), seed), btn(t('Создать'), async () => {
      const r = await action(api(srv('/worlds/new'), { method: 'POST', body: { name: n.value.trim(), seed: seed.value.trim() } }), t('Мир создан.'));
      if (r !== undefined) { close(); redraw(); }
    }, 'primary'));
  });
  const importWorld = () => modal(t('Импорт мира'), (m, close) => {
    const src = sourcePicker('.zip,.mcworld', '/путь/к/миру или архиву.zip'), n = textInput('');
    m.append(src.el, field(t('Название мира'), n), btn(t('Импортировать'), async () => {
      const path = await action(src.resolve()); if (path === undefined) return; if (!path) return showMessage(t('Выберите файл или укажите путь.'), true);
      const r = await action(api(srv('/worlds/import'), { method: 'POST', body: { sourcePath: path, name: n.value.trim() } }), t('Мир импортирован.'));
      if (r) { close(); redraw(); }
    }, 'primary'));
  });
  const rename = w => modal(t('Переименовать мир'), (m, close) => {
    const n = textInput(w.name);
    m.append(field(t('Новое название'), n), btn(t('Сохранить'), async () => {
      const r = await action(api(srv('/worlds/' + encodeURIComponent(w.name) + '/rename'), { method: 'POST', body: { newName: n.value.trim() } }), t('Сохранено.'));
      if (r !== undefined) { close(); redraw(); }
    }, 'primary'));
  });
  view.append(
    serverBar(reload),
    card(h('div', { class: 'row' }, btn(t('Новый мир'), newWorld, 'primary', { disabled: locked }), btn(t('Импорт мира'), importWorld, '', { disabled: locked })),
      locked ? h('div', { class: 'muted' }, t('Остановите сервер, чтобы менять миры.')) : null),
    card(worlds.length ? table([t('Мир'), t('Размер'), t('Последний вход'), t('Версия'), t('Действия')], worlds.map((w, i) => h('tr', { class: 'cardIn', style: 'animation-delay:' + (i * 0.05) + 's' }, row(
      h('span', {}, w.name, ' ', w.isActive ? badge(t('активный'), 'running') : null, w.seed ? h('div', { class: 'muted' }, t('Зерно') + ': ' + w.seed) : null),
      fmtBytes(w.sizeBytes), w.lastPlayedUtc ? fmtDate(w.lastPlayedUtc) : '—', w.versionName || '—',
      h('div', { class: 'row' },
        w.isActive ? null : btn(t('Сделать активным'), async () => {
          const r = await action(api(srv('/worlds/activate'), { method: 'POST', body: { name: w.name } }), t('Мир выбран. Сервер загрузит его при следующем запуске.'));
          if (r !== undefined) redraw();
        }, '', { disabled: locked }),
        w.canEdit ? btn(t('Настройки'), () => go('worlds', { world: w.name })) : null,
        btn(t('Переименовать'), () => rename(w), '', { disabled: locked }),
        btn(t('Выгрузить в zip'), async () => {
          const r = await action(api(srv('/worlds/' + encodeURIComponent(w.name) + '/export'), { method: 'POST' }));
          if (r) showMessage(t('Архив сохранён на компьютере с Agent: {0} ({1})', r.path, fmtBytes(r.sizeBytes)), false);
        }, '', { disabled: locked }),
        btn(t('Удалить'), async () => {
          if (!(await confirmModal(t('Удалить мир «{0}»? Перед удалением он будет упакован в архив.', w.name)))) return;
          const r = await action(api(srv('/worlds/' + encodeURIComponent(w.name)), { method: 'DELETE' }));
          if (r) { await redraw(); showMessage(t('Мир удалён. Архив: {0}', r.path), false); }
        }, 'danger', { disabled: locked || w.isActive })))))) : h('div', { class: 'muted' }, t('Нет миров.')))) ;
}

async function drawWorldSettings(view, name) {
  const [w, wl] = await Promise.all([api(srv('/worlds/' + encodeURIComponent(name) + '/settings')), api(srv('/worlds')).catch(() => ({}))]);
  const locked = wl.serverRunning;
  const wname = textInput(w.name), sx = numInput(w.spawnX), sy = numInput(w.spawnY), sz = numInput(w.spawnZ);
  const day = numInput(w.dayTime), diff = select(DIFFICULTY.map((d, i) => [String(i), t(d)]), w.difficulty), gt = select(GAME_TYPES.map((d, i) => [String(i), t(d)]), w.gameType);
  const rain = check(t('Дождь'), w.raining), thunder = check(t('Гроза'), w.thundering), hard = check(t('Хардкор'), w.hardcore), cmds = check(t('Разрешить команды'), w.allowCommands);
  const border = check(t('Граница мира'), w.hasBorder), bsize = numInput(w.borderSize), bx = numInput(w.borderCenterX), bz = numInput(w.borderCenterZ);
  const rules = Object.entries(w.gameRules || {}).sort(([a], [b]) => a.localeCompare(b));
  const ruleInputs = rules.map(([k, v]) => [k, v === 'true' || v === 'false' ? select([['true', t('Да')], ['false', t('Нет')]], v) : textInput(v)]);
  const save = async () => {
    const gameRules = {}; ruleInputs.forEach(([k, i]) => { gameRules[k] = String(i.value); });
    const r = await action(api(srv('/worlds/' + encodeURIComponent(name) + '/settings'), { method: 'PUT', body: {
      name: wname.value.trim(), seed: w.seed, versionName: w.versionName, spawnX: Number(sx.value), spawnY: Number(sy.value), spawnZ: Number(sz.value),
      dayTime: Number(day.value), raining: rain.input.checked, thundering: thunder.input.checked, difficulty: Number(diff.value), hardcore: hard.input.checked,
      gameType: Number(gt.value), allowCommands: cmds.input.checked, hasBorder: border.input.checked, borderSize: Number(bsize.value),
      borderCenterX: Number(bx.value), borderCenterZ: Number(bz.value), gameRules } }), t('Сохранено.'));
    if (r !== undefined) go('worlds');
  };
  view.append(
    h('div', { class: 'row between' }, h('h1', {}, t('Настройки мира «{0}»', name)), btn(t('Назад'), () => go('worlds'))),
    locked ? h('div', { class: 'msg warn' }, t('Остановите сервер, чтобы менять настройки мира.')) : null,
    card(h('h2', {}, t('Основное')), h('div', { class: 'muted' }, t('Зерно') + ': ' + (w.seed || '—') + ' · ' + (w.versionName || '')),
      h('div', { class: 'form-grid' }, field(t('Название'), wname), field(t('Сложность'), diff), field(t('Режим игры'), gt), field(t('Время суток (тики)'), day)),
      h('div', { class: 'stack' }, rain.el, thunder.el, hard.el, cmds.el)),
    card(h('h2', {}, t('Точка появления')), h('div', { class: 'form-grid' }, field('X', sx), field('Y', sy), field('Z', sz))),
    card(h('h2', {}, t('Граница мира')), border.el, h('div', { class: 'form-grid' }, field(t('Размер'), bsize), field(t('Центр X'), bx), field(t('Центр Z'), bz))),
    card(h('h2', {}, t('Игровые правила')), ruleInputs.length ? ruleInputs.map(([k, i]) => h('div', { class: 'prop' }, h('label', {}, k), i)) : h('div', { class: 'muted' }, t('Правил нет.'))),
    h('div', { class: 'row sticky' }, btn(t('Сохранить'), save, 'primary', { disabled: locked })));
}

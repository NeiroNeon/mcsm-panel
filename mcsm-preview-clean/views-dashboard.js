'use strict';
// Дашборд и мониторинг.

function memUsed(m) {
  if (!m) return null;
  if (m.estimatedMemoryUsedBytes != null) return m.estimatedMemoryUsedBytes;
  if (m.memoryTotalBytes != null && m.memoryAvailableBytes != null) return m.memoryTotalBytes - m.memoryAvailableBytes;
  return null;
}
function tone(p) { return p >= 90 ? 'bad' : p >= 75 ? 'warn' : ''; }

async function serverAction(s, path, okText, query) {
  const r = await action(api('/api/servers/' + s.serverId + path + (query || ''), { method: 'POST' }), okText || t('Готово.'));
  return r;
}

// ───────── Дашборд ─────────

async function drawDashboard(view) {
  const box = h('div', {});
  view.append(box);
  const fill = async () => {
    const [host, disk, procs] = await Promise.all([
      api('/api/system/host-metrics').catch(() => null),
      api('/api/system/disk').catch(() => null),
      api('/api/system/processes').catch(() => null)
    ]);
    await loadServers();
    const used = memUsed(host), total = host?.memoryTotalBytes;
    const memP = used != null && total ? used / total * 100 : null;
    const diskP = disk && disk.totalBytes ? (disk.totalBytes - disk.freeBytes) / disk.totalBytes * 100 : null;
    const running = state.servers.filter(s => isRunning(s.status)).length;
    const players = state.servers.reduce((a, s) => a + (s.players || 0), 0);
    box.replaceChildren(
      h('div', { class: 'grid stats' },
        card(stat(t('Серверов'), String(state.servers.length), t('запущено: {0}', running))),
        card(stat(t('Игроков онлайн'), String(players))),
        card(stat(t('Процессор'), pct(host?.cpuPercent), host?.hostName || ''), meter(host?.cpuPercent || 0, tone(host?.cpuPercent || 0))),
        card(stat(t('Память'), pct(memP), used != null && total ? fmtBytes(used) + ' / ' + fmtBytes(total) : ''), meter(memP || 0, tone(memP || 0))),
        card(stat(t('Диск'), pct(diskP), disk ? t('свободно {0}', fmtBytes(disk.freeBytes)) : ''), meter(diskP || 0, tone(diskP || 0))),
        card(stat(t('Время работы'), host ? fmtDuration(host.uptimeSeconds) : '—'))),
      h('div', { class: 'row between' }, h('h2', {}, t('Серверы')), btn(t('Новый сервер'), () => go('servers', { new: 1 }), 'primary')),
      state.servers.length ? h('div', { class: 'servers' }, state.servers.map((s, i) => h('div', { class: 'cardIn', style: 'animation-delay:' + (i * 0.06) + 's' }, serverCard(s, redraw)))) : empty(t('Нет серверов.')),
      procs && procs.items?.length ? card(h('h2', {}, t('Процессы ShardDeck MC')),
        table([t('Название'), t('Сервер'), t('ЦП'), t('Память')], procs.items.map(p => row(p.name, p.serverName || '', p.cpuPercent == null ? '—' : num(p.cpuPercent) + '%', fmtMb(p.memoryMb)))),
        h('div', { class: 'muted' }, t('Всего: {0}', fmtMb(procs.totalMb)))) : null);
  };
  await fill();
  poll(fill, 5000);
}

/** Карточка сервера с кнопками запуска, остановки и перехода к настройкам. */
function serverCard(s, after) {
  const run = isRunning(s.status);
  const act = (path, ok, confirmText) => async () => {
    if (confirmText && !(await confirmModal(confirmText))) return;
    await serverAction(s, path, ok);
    after();
  };
  return h('div', { class: 'card server-card' },
    h('div', { class: 'row' }, h('h2', { class: 'grow' }, s.name), badge(statusName(s.status), statusClass(s.status))),
    h('div', { class: 'muted' }, coreName(s.core) + ' ' + (s.version || '') + ' · ' + t('порт') + ' ' + s.port),
    h('div', { class: 'metrics' },
      h('span', {}, h('b', {}, (s.players ?? 0) + '/' + (s.maxPlayers ?? 0)), t('Игроков')),
      h('span', {}, h('b', {}, run && known(s.tps) > 0 ? num(s.tps) : '—'), 'TPS')),
    h('div', { class: 'row' },
      btn(t('Запустить'), act('/start'), 'primary', { disabled: run }),
      btn(t('Остановить'), act('/stop', null, t('Остановить сервер?')), '', { disabled: !run }),
      btn(t('Перезапустить'), act('/restart', null, t('Перезапустить сервер?')), '', { disabled: !run }),
      btn(t('Убить процесс'), act('/kill', null, t('Принудительно завершить процесс сервера? Несохранённые данные могут быть потеряны.')), 'danger', { disabled: !run })),
    h('div', { class: 'row' },
      btn(t('Консоль'), () => { setServer(s.serverId); go('console'); }),
      btn(t('Настройки сервера'), () => { setServer(s.serverId); go('servers', { id: s.serverId }); })));
}

// ───────── Мониторинг ─────────

const RANGES = [['1', '1 ч'], ['6', '6 ч'], ['24', '24 ч'], ['168', '7 д']];

async function drawMonitoring(view) {
  const cur = pageParam('tab') || 'server';
  const show = id => go('monitoring', { tab: id });
  const body = h('div', {});
  view.append(tabs([['server', t('Сервер')], ['host', t('Компьютер')], ['procs', t('Процессы')]], cur, show), body);
  if (cur === 'server') await monitorServer(body);
  else if (cur === 'host') await monitorHost(body);
  else await monitorProcs(body);
}

async function monitorServer(body) {
  if (!state.servers.length) { body.append(empty(t('Нет серверов.'))); return; }
  let hours = 1;
  const content = h('div', {});
  const rangeSel = select(RANGES.map(([v, l]) => [v, t(l)]), '1', { 'aria-label': t('Период') });
  rangeSel.addEventListener('change', () => { hours = Number(rangeSel.value); fill(); });
  body.append(serverBar(() => fill(), h('div', {}, rangeSel)), content);
  const fill = async () => {
    const to = new Date(), from = new Date(to.getTime() - hours * 3600e3);
    const [m, hist, disk] = await Promise.all([
      api(srv('/metrics')).catch(() => null),
      api(srv('/metrics/history?from=' + encodeURIComponent(from.toISOString()) + '&to=' + encodeURIComponent(to.toISOString()) + '&maxPoints=240')).catch(() => null),
      api(srv('/disk-usage')).catch(() => null)
    ]);
    const pts = hist?.points || [];
    const labels = pts.map(p => hours > 24 ? fmtDate(p.time).slice(0, 5) : fmtTime(p.time).slice(0, 5));
    const ram = pts.map(p => p.ramMb);
    const sCpu = [{ name: t('ЦП, %'), color: 'c1', values: pts.map(p => p.cpu) }];
    const sRam = [{ name: t('Память, МБ'), color: 'c2', values: ram }];
    const sTps = [{ name: 'TPS', color: 'c3', values: pts.map(p => known(p.tps)) }, { name: 'MSPT', color: 'c4', values: pts.map(p => known(p.mspt)) }];
    const sPl = [{ name: t('Игроки'), color: 'c1', values: pts.map(p => p.players) }];
    content.replaceChildren(
      m && m.available !== false ? h('div', { class: 'grid stats' },
        card(stat(t('Процессор'), pct(m.cpu))), card(stat(t('Память'), fmtMb(m.ram))), card(stat('TPS', num(known(m.tps)))), card(stat('MSPT', num(known(m.mspt)))),
        card(stat(t('Игроки'), m.players + '/' + m.maxPlayers)),
        card(stat(t('Сеть'), '↓ ' + num(m.networkInKbps, 0) + ' / ↑ ' + num(m.networkOutKbps, 0), 'KB/s')),
        card(stat('JVM', m.heapMaxMb ? fmtMb(m.heapUsedMb) + ' / ' + fmtMb(m.heapMaxMb) : '—', t('сборок мусора: {0}', m.gcCount))),
        card(stat(t('Размер сервера'), disk?.sizeBytes != null ? fmtBytes(disk.sizeBytes) : '—'))) : card(h('span', { class: 'muted' }, t('Сервер не запущен: текущих показателей нет.'))),
      card(h('h2', {}, t('Процессор')), lineChart(sCpu, { max: 100, labels, fmt: v => Math.round(v) + '%' })),
      card(h('h2', {}, t('Память')), lineChart(sRam, { labels, fmt: v => Math.round(v) })),
      card(h('h2', {}, 'TPS / MSPT'), lineChart(sTps, { labels }), legend(sTps)),
      card(h('h2', {}, t('Игроки')), lineChart(sPl, { labels, fmt: v => String(Math.round(v)) })));
  };
  await fill();
  poll(fill, 10000);
}

async function monitorHost(body) {
  let hours = 1;
  const content = h('div', {});
  const rangeSel = select(RANGES.map(([v, l]) => [v, t(l)]), '1', { 'aria-label': t('Период') });
  rangeSel.addEventListener('change', () => { hours = Number(rangeSel.value); fill(); });
  body.append(card(h('div', { class: 'row' }, h('div', { class: 'grow muted' }, t('Нагрузка на компьютер, где работает Agent')), rangeSel)), content);
  const fill = async () => {
    const [host, hist, hw] = await Promise.all([
      api('/api/system/host-metrics').catch(() => null),
      api('/api/system/host-history?hours=' + hours).catch(() => []),
      api('/api/system/hardware').catch(() => null)
    ]);
    const pts = list(hist);
    const labels = pts.map(p => hours > 24 ? fmtDate(p.timestamp).slice(0, 5) : fmtTime(p.timestamp).slice(0, 5));
    const total = host?.memoryTotalBytes || 0;
    const sCpu = [{ name: t('ЦП, %'), color: 'c1', values: pts.map(p => p.cpuPercent) }];
    const sMem = [{ name: t('Память, %'), color: 'c2', values: pts.map(p => p.usedBytes != null && total ? p.usedBytes / total * 100 : null) }];
    const cores = host?.cpuCores || [];
    const nets = host?.networks || [];
    const disks = host?.disks || [];
    content.replaceChildren(
      host ? h('div', { class: 'grid stats' },
        card(stat(t('Процессор'), pct(host.cpuPercent), host.hostName)),
        card(stat(t('Память'), pct(memUsed(host) != null && total ? memUsed(host) / total * 100 : null), total ? fmtBytes(memUsed(host) || 0) + ' / ' + fmtBytes(total) : '')),
        card(stat(t('Подкачка'), host.swapUsedBytes != null ? fmtBytes(host.swapUsedBytes) : '—')),
        card(stat(t('Время работы'), fmtDuration(host.uptimeSeconds)))) : null,
      card(h('h2', {}, t('Процессор')), lineChart(sCpu, { max: 100, labels, fmt: v => Math.round(v) + '%' })),
      card(h('h2', {}, t('Память')), lineChart(sMem, { max: 100, labels, fmt: v => Math.round(v) + '%' })),
      cores.length ? card(h('h2', {}, t('Ядра процессора')), h('div', { class: 'cores' }, cores.map(c => h('div', {}, h('span', { class: 'muted' }, '#' + c.index), meter(c.cpuPercent || 0, tone(c.cpuPercent || 0)), h('span', {}, pct(c.cpuPercent)))))) : null,
      nets.length ? card(h('h2', {}, t('Сеть')), table([t('Интерфейс'), '↓', '↑'], nets.map(n => row(n.name, fmtRate(n.receivedBytesPerSecond), fmtRate(n.sentBytesPerSecond))))) : null,
      disks.length ? card(h('h2', {}, t('Диски')), table([t('Диск'), t('Чтение'), t('Запись')], disks.map(d => row(d.name, fmtRate(d.readBytesPerSecond), fmtRate(d.writtenBytesPerSecond))))) : null,
      host?.sensors?.length ? card(h('h2', {}, t('Датчики')), table([t('Датчик'), t('Значение')], host.sensors.map(s => row(s.label, num(s.value) + (s.kind === 0 ? ' °C' : ' RPM'))))) : null,
      hw ? card(h('h2', {}, t('Характеристики')),
        table([t('Параметр'), t('Значение')], [
          row(t('Процессор'), hw.cpuName + ' (' + hw.cpuCores + '/' + hw.cpuThreads + ')'),
          row(t('Память'), fmtMb(hw.ramTotalMb) + (hw.ramType ? ' ' + hw.ramType : '')),
          row(t('Система'), hw.operatingSystem + ' ' + hw.architecture),
          ...(hw.gpus || []).map(g => row(t('Видеокарта'), g.name))])) : null);
  };
  await fill();
  poll(fill, 10000);
}

async function monitorProcs(body) {
  const fill = async () => {
    const p = await api('/api/system/processes');
    body.replaceChildren(card(
      table([t('Название'), t('Сервер'), 'PID', t('ЦП'), t('Память'), t('Запущен')], (p.items || []).map(i =>
        row(i.name, i.serverName || '', String(i.processId), i.cpuPercent == null ? '—' : num(i.cpuPercent) + '%', fmtMb(i.memoryMb), fmtDate(i.startedAt)))),
      h('div', { class: 'muted' }, t('Всего: {0} из {1}', fmtMb(p.totalMb), fmtMb(p.systemTotalMb)))));
  };
  await fill();
  poll(fill, 5000);
}

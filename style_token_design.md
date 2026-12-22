# 🎨 Единый стиль ShardDeck MC — style_token_design.md

Единая дизайн-система веб-панели **ShardDeck MC**, объединяющая:
- базу токенов `design _token.md` (Dark SaaS & Fintech Dashboard: Podcaster / Finora / Iconsax Purple);
- фактический набор компонентов из эталона `wwwrot/wwwroot/` (style.css + views-*.js).

**Принципы**
- Тема по умолчанию — тёмная (Forest Black + фиолетовый акцент Iconsax Purple). Светлая — опциональная (`data-theme="light"`).
- Все цвета/отступы/радиусы — только через CSS-переменные. CSP: без inline-стилей.
- Сетка 4px/8px. Bento-карточки, стекло (backdrop-filter), мягкие свечения.
- Шрифты: **Inter** (текст), **Unbounded** (дисплей/бренд), **JetBrains Mono** (консоль, ключи).

---

## 1. Токены-основа (сокращённо из design _token.md)

### 1.1. Фоны и поверхности
| Токен проекта | Значение (dark) | Значение (light) | Источник-токен |
|---|---|---|---|
| `--bg` | `#0A0A0A` | `#F5EFE6` | `--color-bg-canvas-alt` / `--color-bg-surface-light` |
| `--bg-elev` | `#0D1110` | `#ffffff` | `--color-bg-sidebar` |
| `--card` | `#111615` | `#ffffff` | `--color-bg-surface` |
| `--card-2` | `#161B19` | `#F3F0EA` | `--color-bg-surface-2` |
| `--track` | `#1A211F` | `#e4e0ea` | `--color-bg-surface-elevated` |
| `--nav-bg` | `rgba(13,17,16,0.92)` | `rgba(255,255,255,0.92)` | стекло сайдбара/топа |
| `--console` | `#070B0A` | `#18181b` | `--color-bg-canvas` |
| `--console-text` | `#F3F4F6` | `#e4e4e7` | `--text-secondary` |

### 1.2. Рамки и разделители
| Токен проекта | Значение (dark) | Источник |
|---|---|---|
| `--card-border` | `rgba(255,255,255,0.08)` | `--border-subtle` |
| `--card-border-2` | `rgba(255,255,255,0.12)` | `--border-default` |
| `--row-line` | `rgba(255,255,255,0.06)` | `--divider-subtle` |
| `--border-purple` | `rgba(168,85,247,0.55)` | `--border-purple` |

### 1.3. Акцент и семантика
| Токен проекта | Значение (dark) | Источник |
|---|---|---|
| `--accent` | `#A855F7` | `--accent-purple-500` |
| `--accent-2` | `#9333EA` | purple-600 |
| `--accent-3` | `#7E22CE` | purple-700 |
| `--accent-light` | `#D8B4FE` | purple-300 |
| `--accent-glow` | `rgba(168,85,247,0.22)` | `--color-bg-active-purple` |
| `--accent-gradient` | `linear-gradient(135deg,#A855F7,#7E22CE)` | вариант `--gradient-purple-pill` |
| `--emerald` | `#10B981` | `--accent-emerald-500` |
| `--blue` | `#3B82F6` | `--status-info` |
| `--danger` | `#EF4444` | `--status-danger` |
| `--warn` | `#F59E0B` | `--status-warning` |

### 1.4. Текст
| Токен проекта | Значение (dark) | Источник |
|---|---|---|
| `--text` | `#FFFFFF` | `--text-primary` |
| `--text-muted` | `#9CA3AF` | `--text-tertiary` |
| `--text-dim` | `#6B7280` | `--text-muted` |
| `--on-accent` | `#FFFFFF` | текст на акценте |

### 1.5. Палитра графиков
| Токен | Значение (dark) | Источник |
|---|---|---|
| `--c1` | `#A855F7` | `--accent-purple-500` (ЦП) |
| `--c2` | `#34D399` | `--chart-1` (память) |
| `--c3` | `#FF6B35` | `--chart-6` (TPS) |
| `--c4` | `#38BDF8` | `--accent-cyan-400` (MSPT) |

### 1.6. Радиусы, тени, моушн
| Токен | Значение | Источник |
|---|---|---|
| `--radius-sm` | `10px` | `--radius-md` (кнопки, инпуты) |
| `--radius` | `16px` | `--radius-xl` (карточки) |
| `--radius-lg` | `24px` | `--radius-3xl` (крупные панели) |
| `--shadow` | `0 8px 24px rgba(0,0,0,0.35)` | `--shadow-md` |
| `--shadow-lg` | `0 16px 48px rgba(0,0,0,0.50)` | `--shadow-lg` |
| `--shadow-glow` | `0 0 20px rgba(168,85,247,0.35)` | `--glow-purple` |
| `--shadow-inset-card` | `inset 0 1px 0 rgba(255,255,255,0.06)` | `--shadow-inset-card` |
| `--dur-tap/quick/base/slow` | `80/140/220/360ms` | `--duration-*` |
| `--ease-spring` | `cubic-bezier(0.34,1.56,0.64,1)` | пружина |
| `--ease-out-expo` | `cubic-bezier(0.16,1,0.3,1)` | `--ease-out-standard` |

---

## 2. Типографическая шкала

| Роль в панели | Шрифт | Размер/интерлайн | Weight | Где |
|---|---|---|---|---|
| Бренд | Unbounded | 20px | 900 | `.top .brand` |
| H1 страницы | Inter | 24px/30px | 700 | заголовки views |
| H2 виджета | Inter | 20px/26px | 600 | заголовки карточек |
| KPI (`--text-display-xl`) | Inter, tnum | 32px/38px | 700 | `.stat b` |
| Метрика | Inter, tnum | 18px | 700 | `.metrics b` |
| Тело | Inter | 15px/1.5 | 400 | базовый текст |
| Вторичный | Inter | 13px | 400 | `.muted`, `.field-label` |
| Подпись | Inter | 12px | 400 | `th`, `.legend`, `.badge` |
| Монно | JetBrains Mono | 12.5–13px | 400 | `.log`, `.console`, `.prop label` |

Правило: KPI и числовые таблицы — `font-variant-numeric: tabular-nums` (`--font-feature-numeric`).

---

## 3. Стили по элементам из wwwrot

Каждый элемент — как в `wwwrot/wwwroot/style.css`, с приведением к токенам выше.

### 3.1. Каркас
| Элемент | Стиль |
|---|---|
| `.shell` | `min-height:100vh; flex column` |
| `.top` | sticky top; `background: var(--nav-bg)`; `backdrop-filter: blur(10px)`; `border-bottom: 1px solid var(--card-border)`; padding 10px 16px |
| `.top .brand` | Unbounded 900, 20px; градиентный текст `linear-gradient(100deg, var(--accent), var(--accent-light) 30%, var(--text) 45%, var(--accent-light) 60%, var(--accent-3))` |
| `nav.side` | 210px; `background: var(--nav-bg)`; blur(12px); `border-right: 1px solid var(--card-border)`; sticky top 53px |
| `nav.side` (mobile ≤800px) | fixed, `translateX(-100%)`, выезд `--ease-out-expo` 0.3s; тень `4px 0 16px rgba(0,0,0,0.25)` |
| `main` | max-width 1180px, padding 16px (mobile 12px) |
| `.spacer` / `.grow` | flex-раскладка, gap 8px |

### 3.2. Навигация
| Элемент | Стиль |
|---|---|
| `.nav-item` | height 40px; radius `--radius-sm`; padding 8px 12px; цвет `--text-muted`; gap 10px; иконка 18px |
| `.nav-item:hover` | `background: var(--sheet-hover)`; `color: var(--text)`; translateX(4px) |
| `.nav-item.active` | `background: var(--gradient-purple-pill)` (или `rgba(168,85,247,0.22)`); `border: 1px solid var(--border-purple)`; `box-shadow: var(--shadow-glow)`; левый индикатор 3px `--accent-purple-400` |
| `.count` | badge-count: bg `#FF4D4F`, текст `#fff`, radius-full, 11px |

### 3.3. Кнопки
| Элемент | Стиль |
|---|---|
| `.btn` | height 40px (`--btn-height-md`); padding 0 16px; radius `--radius-sm`; `background: rgba(255,255,255,0.06)`; `border: 1px solid var(--card-border-2)`; hover: `border-color: var(--accent)` + `box-shadow: 0 0 18px var(--accent-glow)`; transition `--dur-quick` |
| `.btn.primary` | `background: var(--accent-gradient)`; `color: var(--on-accent)`; `box-shadow: 0 0 26px var(--accent-glow)`; hover — подъём translateY(-1px) |
| `.btn.danger` | `color: var(--danger)`; `border-color: var(--danger)`; hover bg `rgba(239,68,68,0.12)` |
| `.btn:disabled` | opacity .5, cursor default |
| `.btn.menu-btn` | скрыт >800px; на мобильном — иконка-бургер |

### 3.4. Карточки
| Элемент | Стиль |
|---|---|
| `.card` | `background: var(--card)`; `border: 1px solid var(--card-border)`; radius `--radius`; padding 14px 16px; `box-shadow: var(--shadow-inset-card)`; ::before — sheen `linear-gradient(165deg, var(--card-sheen), transparent 45%)` |
| `.card:hover` | translateY(-2px); `box-shadow: var(--shadow)`; `border-color: var(--card-border-2)` |
| `.card.server-card` | radius `--radius-lg` |
| `.card.unread` | `border-left: 4px solid var(--accent)` |
| `.grid.stats` | auto-fill minmax(170px,1fr), gap 12px |
| `.servers` | auto-fill minmax(300px,1fr), gap 12px |
| `.stat b` | KPI: 22px→32px шкала, weight 900→700, tabular-nums |
| `.metrics b` | 18px, tabular-nums |
| `.cardIn` | stagger-появление: `cardRise` 0.36s `--ease-out-expo`, delay i*0.06s |

### 3.5. Формы
| Элемент | Стиль |
|---|---|
| `input/select` | height 40px; `background: rgba(255,255,255,0.04)`; `border: 1px solid var(--card-border)`; radius `--radius-sm`; padding 0 14px; focus: `border-color: var(--accent)` + glow; placeholder `--text-dim` |
| `.field-label` | 13px `--text-muted`, margin-bottom 3px |
| `.form-grid` | grid auto-fill minmax(220px,1fr), gap 10px 14px |
| `.check` | flex, gap 8px; кастомный чекбокс 18px, radius `--radius-xs`, checked — `--accent-gradient` |
| `.prop label` | JetBrains Mono 13px, `--text-dim`, word-break |
| `.sticky` (низ формы) | sticky bottom, `background: var(--bg)`, padding 10px 0 |

### 3.6. Бейджи, статусы, сообщения
| Элемент | Стиль |
|---|---|
| `.badge` | height 20px; padding 2px 9px; radius-full; 12px; `border: 1px solid var(--card-border)` |
| `.badge.running` | `--emerald` текст+рамка; bg `rgba(16,185,129,0.15)`; glow `0 0 12px rgba(16,185,129,0.25)` |
| `.badge.busy/.warn` | `--warn` |
| `.badge.crashed/.err` | `--danger` |
| `.msg` | padding 10px 12px; radius `--radius-sm`; border 1px `--card-border`; flex gap 8px |
| `.msg.err` | `--danger` + `box-shadow: 0 0 12px rgba(239,68,68,0.15)` |
| `.msg.ok` | `--emerald` + аналогичный glow |
| `.msg.warn` | `--accent` + `box-shadow: 0 0 12px rgba(168,85,247,0.15)` |
| `.msg.info` | `--blue` |

### 3.7. Таблицы и списки
| Элемент | Стиль |
|---|---|
| `table` | width 100%, collapse |
| `td/th` | padding 7px 6px; `border-bottom: 1px solid var(--row-line)` |
| `th` | 12px, `--text-muted`, weight 600, uppercase-опция (`--text-micro`) |
| `tr:hover` | `background: var(--sheet-hover)`; transition `--dur-quick` |
| `.finding` | padding 6px 0; border-bottom `--row-line` |
| `.tabs` | flex gap 4px; `border-bottom: 1px solid var(--card-border)` |
| `.tab` | padding 8px 14px; `--text-muted`; active — `--text` + `border-bottom: 2px solid var(--accent)` |

### 3.8. Прогресс и метрики
| Элемент | Стиль |
|---|---|
| `.progress/.meter` | height 8px (`--progress-height-md`); `background: var(--track)`; radius-full |
| `.progress-bar/.meter-bar` | `background: var(--accent-gradient)`; radius-full; `box-shadow: 0 0 10px var(--accent-glow)` |
| `.meter-bar.warn` | `--warn`; `.meter-bar.bad` | `--danger` |
| `.cores > div` | grid `30px 1fr 42px`, gap 6px |

### 3.9. Графики
| Элемент | Стиль |
|---|---|
| `.chart` | width 100%; SVG |
| `.chart-grid` | `stroke: var(--row-line)` (chart-grid token) |
| `.chart-axis` | `fill: var(--text-dim)`; 10px |
| `.chart-line` | `stroke-width: 2.5px` (`--chart-line-width`); round join |
| `.chart-line.c1..c4` | `--c1..--c4` |
| `.dot` | 10px круг; цвет c1..c4 |
| `.legend` | flex gap 14px; 12px `--text-muted` |
| `.chart-empty` | `--text-muted` 13px |

### 3.10. Логи и консоль
| Элемент | Стиль |
|---|---|
| `.log` | `background: var(--console)`; `color: var(--console-text)`; JetBrains Mono 12.5px/1.45; radius `--radius-sm`; padding 10px; max-height 280px |
| `.log.big` | 16px, user-select all |
| `.console` | то же + height 52vh; `.lvl-warn` — `--warn`; `.lvl-err` — `--danger` |

### 3.11. Окна и вход
| Элемент | Стиль |
|---|---|
| `.overlay` | fixed inset 0; `background: var(--scrim)`; blur(4px); padding 8vh 12px; z-20 |
| `.modal` | `background: var(--card)`; `border: 1px solid var(--card-border)`; radius `--radius-lg`; padding 16px; width min(520px,100%); `box-shadow: var(--shadow-lg)`; появление — scale 0.96→1 `--ease-spring` |
| `.modal-body` | стек gap 10px |
| `.login` | max-width 380px; margin 12vh auto; карточка с glow-иконкой |
| `.empty-state` | центрировано; иконка-контейнер 48px radius `--radius-lg`, `color: var(--accent)`, `box-shadow: var(--shadow-glow)`; H3 18px Unbounded |

### 3.12. Адаптив
- ≤800px: `.menu-btn` виден; сайдбар — fixed-выезд; `.who` скрыт; `.prop` в одну колонку; `main` padding 12px.
- Bento-сетки (`.grid.stats`, `.servers`, `.form-grid`, `.cores`) — auto-fill, без медиа-запросов.

---

## 4. Правила применения

1. Цвет — только через переменные из §1; новых hex в компонентах нет.
2. Радиусы — шкала `--radius-sm / --radius / --radius-lg`; отступы кратны 4px.
3. Состояния (hover/focus/active) — единый паттерн: смена border-color + glow, без `outline: none` без замены.
4. Числа (KPI, таблицы, TPS) — tabular-nums.
5. Анимации — только `--dur-*` и `--ease-*`; появление карточек — stagger.
6. Светлая тема переопределяет только переменные §1, разметка и классы не меняются.
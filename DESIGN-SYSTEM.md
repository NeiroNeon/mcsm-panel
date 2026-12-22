# Дизайн-система ShardDeck MC

> Свод правил дизайна веб-панели управления серверами Minecraft **ShardDeck MC**.
> Источник истины: `style.css`, `core.js` (DOM-хелперы и компоненты), `app.js` (каркас).
> Все цвета — только через CSS-переменные. CSP: без inline-стилей.

---

## 1. Философия

- **Тёмная тема по умолчанию** (чёрный + темно-фиолетовый), светлая — опциональная
  (`data-theme="light"`).
- **Стекло и градиенты**: карточки с полупрозрачными рамками, backdrop-filter blur,
  градиентный акцент (`#8b5cf6 → #6d28d9`).
- **Кастомный интерфейс**: нет системных инпутов, селектов, чекбоксов, радиокнопок,
  ползунков и системных окон (`alert`/`confirm`/`prompt`). Все элементы пересобраны
  через CSS/JS: `.custom-input`, `.custom-select`, `.custom-toggle`, `.custom-range`,
  `.drop-zone`, `.op-tracker`, `.accordion`, `.modal-card`.
- **Моушн-дизайн**: stagger-анимации появления карточек (`cardRise`), пульсация
  активных состояний (`opPulse`), блики (sheen) при наведении, плавные переходы
  (`--ease-spring`).
- **Не перегружать, не убирать функционал**: вся логика сохранена, меняется только вид.

---

## 2. Цвета (CSS-переменные, `:root`)

| Переменная | Тёмная тема | Светлая тема | Назначение |
|---|---|---|---|
| `--bg` | `#050507` | `#f4f1f7` | Фон приложения |
| `--bg-elev` | `#0a0a0f` | `#ffffff` | Повышенный слой (верх, навигация) |
| `--card` | `#0e0e14` | `#ffffff` | Карточки |
| `--card-2` | `#13131d` | `#f0eef5` | Повышенные блоки (поля, статистика) |
| `--card-border` | `#1a1a2e` | `#d8d2e3` | Рамки по умолчанию |
| `--card-border-2` | `#272740` | `#c9c2d8` | Рамки активные |
| `--accent` | `#8b5cf6` | `#7c3aed` | **Брендовый фиолетовый** |
| `--accent-2` | `#7c3aed` | `#6d28d9` | Фиолетовый активный |
| `--accent-glow` | `rgba(139,92,246,0.20)` | `rgba(124,58,237,0.15)` | Свечение акцента |
| `--emerald` | `#10b981` | `#15803d` | Успех / готов |
| `--blue` | `#3b82f6` | `#2563eb` | Инфо / время |
| `--danger` | `#ef4444` | `#dc2626` | Удаление / опасное |
| `--warn` | `#f59e0b` | `#b45309` | Предупреждение |
| `--text` | `#f8fafc` | `#18181b` | Основной текст |
| `--text-muted` | `#94a3b8` | `#6b7280` | Вторичный текст |
| `--text-dim` | `#64748b` | `#9ca3af` | Третичный текст / плейсхолдеры |
| `--on-accent` | `#ffffff` | `#ffffff` | Текст поверх акцента |

Производные: `--track` (дорожки прогрессов), `--row-line` (разделители),
`--nav-bg` (фон навигации), `--sheet-hover` (hover строк), `--handle` (ручка ползунка),
`--scrim` / `--scrim-strong` (затемнение фона), `--card-sheen` (блик карточек),
`--c1..c4` (цвета графиков).

**Правило**: все цвета только через переменные — новых hex в компонентах нет.

---

## 3. Типографика

- **Системный шрифт** (`--font-sys`): `-apple-system, BlinkMacSystemFont,
  "Segoe UI", Roboto, Ubuntu, "Helvetica Neue", Arial, sans-serif` — для всего текста.
- **Шрифт заголовков** (`--font-display`): **"Unbounded"** (Google Fonts) — для
  `.brand`, `h1-h2`, пустых состояний, акцентных цифр.
- **Весовая шкала**: 700 (имена, лейблы), 800 (подписи кнопок), 900 (заголовки экранов,
  бренд, акцентные цифры).
- Числа таймеров/сумм: `font-variant-numeric: tabular-nums` (не прыгают).
- Размеры: бренд 20px (900, letter-spacing −0.8), h2 18-20px, лейблы 13px (700),
  muted 13px, мелкий 11-12px.

---

## 4. Геометрия, отступы, тени

| Токен | Значение | Где |
|---|---|---|
| `--radius-sm` | 10px | Мелкие блоки, инпуты |
| `--radius` | 16px | Карточки, секции |
| `--radius-lg` | 24px | Карточки серверов, модалки, пустое состояние |
| `--shadow` | `0 8px 24px rgba(0,0,0,0.5)` | Карточки при hover |
| `--shadow-lg` | `0 20px 40px rgba(0,0,0,0.6)` | Модалки |
| `--shadow-glow` | `0 0 30px rgba(139,92,246,0.15)` | Активный акцент |

- **Карточка**: `border-radius: 16px`, padding 14-16px, рамка 1px `--card-border`,
  блик `linear-gradient(165deg, var(--card-sheen), transparent 45%)`.
- **Кнопки**: высота ~34px, radius 10px, active `scale(0.95)`;
  акцентная — градиент + `box-shadow 0 0 18px --accent-glow`.
- **Layout**: `.shell` min-height 100vh; `.top` sticky z-20; `.body` flex;
  `nav.side` width 210px; `main` max-width 1200px по центру.

---

## 5. Иконки

- Только **line-иконки, inline SVG**: `viewBox 0 0 24 24`, `fill="none"`,
  `stroke="currentColor"`, `stroke-width 1.8`, `stroke-linecap/linejoin="round"`
  (хелпер `S()` в `core.js`).
- Набор иконок разделов в `ICONS` (`core.js`): dashboard, servers, console, players,
  backups, addons, worlds, audit, notes, settings.
- Размер иконок: 22px.

---

## 6. Компоненты

### 6.1 Кастомные поля ввода (`.custom-input`)
Обёртка над `<input type=text|password|number>` и `<select>` с бликом (sheen) при
наведении и фокусе, градиентная обводка, focus-ringen с `--accent-glow`.

### 6.2 Кастомный селект (`.custom-select`)
Селект со стрелкой SVG, кастомный вид без системной стрелки браузера.

### 6.3 Переключатель (`.custom-toggle`)
Чекбокс в виде трека + пальца с пружинной анимацией (`--ease-spring`), градиент
активации, пульсация.

### 6.4 Ползунок (`.custom-range`)
`input type=range` с кастомным thumb (фиолетовый градиент, тень), масштабирование
при нажатии, отображение значения.

### 6.5 Drop-zone (`.drop-zone`)
Основной интерфейс загрузки файлов: плашка с иконкой, заголовком, подсказкой,
индикатором выбранного файла, поддерживает drag-and-drop и клик. Системный
`<input type=file>` скрыт под плашкой (opacity 0, z-index поверх).

### 6.6 Блики (sheen/glow)
- `.btn::before` / `.card.interactive::before` — градиентная обводка-блик при hover.
- `.custom-input input::after` — диагональный блик при наведении (animation `inputSheen`).
- `.menu-btn::before` — движущийся градиент на гамбургере как индикатор загрузки
  (медленно, 4с).

### 6.7 Модалки (замена системных окон)
- `confirmModal(question)` — кастомный confirm через `.modal-card` / `.modal-overlay`.
- `promptModal(placeholder, defaultValue)` — кастомный prompt через модалку.
- `.modal-card` — анимация появления `modalPop` (scale + translate), градиентная
  полоса сверху.

### 6.8 Аккордеон (`.accordion`)
Замена системных окон выбора: заголовок с chevron, раскрывающийся контент с плавной
анимацией высоты.

### 6.9 Трекер операции (`.op-tracker`)
Отображение шагов операции: pending → active → done с точками-индикаторами и
пульсацией на активном шаге.

### 6.10 Сетка с моушн-дизайном (`.grid.motion`, `.servers.motion`)
Stagger-анимации появления карточек (`cardRise`, задержки 0.04-0.34s),
пустое состояние с анимацией (`empty-motion`), теги `.tag` с hover-эффектом.

### 6.11 Навигация
- Гамбургер `.menu-btn` с градиентом, анимированным как загрузка (`hamburgerSheen`,
  4с), три полоски фиолетового градиента.
- Бренд ShardDeck MC — в шапке (`.top .brand`), с анимацией бегущего блика
  (`brandSheen`, 4с). В боковом меню названия нет — оно дублировалось.
- Текст пунктов навигации выровнен по левому краю (`justify-content: flex-start`,
  иконка слева, счётчик уведомлений прижат вправо через `.count { margin-left: auto }`).
- При открытии меню — сдвиг боковой панели + затемнение фона (`menu-open`).

---

## 7. Анимации и движение

| Имя | Параметры | Где |
|---|---|---|
| `cardRise` | 0.5s var(--ease-spring), stagger | Сетка карточек |
| `cardIn` | 0.4s ease, stagger 0.06s | Карточки (старый вариант) |
| `emptyPop` | 0.6s var(--ease-spring) | Пустое состояние |
| `modalPop` | 0.35s cubic-bezier(0.34,1.56,0.64,1) | Модалки |
| `slideDown/Up` | 0.3s / 0.22s | Модалки (старый вариант) |
| `opPulse` | 1.5s ease-in-out infinite | Активный шаг трекера |
| `inputSheen` | 1.6s ease-in-out infinite | Блик инпута при hover |
| `hamburgerSheen` | 4s ease-in-out infinite | Градиент на гамбургере |
| `shimmer` | var(--dur-slow) infinite | Скелетоны |
| `lineFade` | 0.25s ease | Строки консоли |

- **Motion tokens**: `--dur-tap 80ms`, `--dur-quick 140ms`, `--dur-base 220ms`,
  `--dur-slow 360ms`; `--ease-spring`, `--ease-out-soft`, `--ease-out-expo`.
- Обязателен `@media (prefers-reduced-motion: reduce)` — анимации усекаются.
- Press-feedback: `scale(0.95)` на кнопках, `scale(0.96)` на табах,
  `scale(0.92)` на чекбоксах.

---

## 8. Скелетоны и пустые состояния

- **Skeleton**: `.skeleton` блоки `--card-2` + shimmer-полоса; размеры `lg`/`sm`/`card`.
  Скелетон-загрузка при открытии — 8 секунд.
- **Empty state**: иконка-плашка 74px (radius 24px, градиент card-2→card,
  accent-цвет, glow), h3 18px/800 Unbounded, p 14px muted.

---

## 9. Доступность и техника

- `prefers-reduced-motion` — уважается.
- `-webkit-tap-highlight-color: transparent`.
- Кастомный скроллбар.
- Все попапы через `role="dialog"`, `aria-modal`, закрытие по Escape и клику вне.
- z-индексы: скелетон 9999, навигация 20, модалки 40/100, гамбургер 50.

---

## 10. Правила для новых компонентов (чек-лист)

1. Цвет — только через переменные (`--bg/--card/--accent/…`).
2. Radius: 10 (sm) / 16 (md) / 24 (lg); рамка 1px `--card-border`.
3. Кнопка нажатия: `scale(0.95)`, transition; акцент — градиент + glow.
4. Заголовок — Unbounded (`var(--font-display)`); тело — системный шрифт.
5. Иконки — только inline line-SVG 24×24, `stroke="currentColor"`, width 1.8.
6. Нет системных `confirm`/`prompt`/`alert` — только `confirmModal`/`promptModal`.
7. Нет системных инпутов/селектов/че크боксов/ползунков — только кастомные обёртки.
8. Новое движение — проверить `prefers-reduced-motion`.
9. Таймеры/суммы — `tabular-nums`.

---

*Состояние на релиз ShardDeck MC (ветка `main`).*

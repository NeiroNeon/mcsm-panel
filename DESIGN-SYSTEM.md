# Дизайн-система проекта «Трекер Игниса» (Profession Tracker)

> Свод правил дизайна v2.4. Источник истины: `css/style.css` (Design System v2),
> `js/config.js` (палитра, иконки, пресеты). Документ описывает текущее состояние
> проекта так, как оно закоммичено в ветку `main` репозитория
> `github.com/NeiroNeon/ignis-tracker`.

---

## 1. Философия

- **Mobile-first**: приложение рассчитано на телефон (max-width 500px), работает
  как Telegram Mini App и как PWA.
- **Тёмная тема по умолчанию**, светлая — опциональная (переключается в
  настройках, синхронизируется с темой Telegram).
- **«Огненный» акцент**: янтарный (amber) как основной бренд-цвет, зелёный —
  «готов/доход», синий — «ожидание/КД», красный — «опасное действие».
- **Глубина через слои**: фон → карточка → карточка-2 (elevated) → попап (sheet),
  каждый уровень светлее предыдущего, с тонкими рамками и мягкими тенями.
- **Мягкая тактильность**: все нажатия дают feedback `scale(0.92–0.98)`,
  переходы 0.12–0.22s ease, свечения (glow) у активных элементов.

---

## 2. Цвета (CSS-переменные, `:root`)

### 2.1 Тёмная тема (дефолт)

| Переменная | Значение | Назначение |
|---|---|---|
| `--bg` | `#0F1115` | Фон приложения |
| `--bg-elev` | `#14161D` | Фон bottom-sheet / модалок |
| `--card` | `#181B21` | Карточки |
| `--card-2` | `#1F232B` | Elevated-блоки (поля, статистика) |
| `--card-border` | `#262A34` | Рамки по умолчанию |
| `--card-border-2` | `#303645` | Рамки «активные»/пунктир |
| `--accent` | `#F59E0B` | **Брендовый amber** (кнопки, активные состояния) |
| `--accent-2` | `#D97706` | Amber при нажатии (hover/active) |
| `--accent-glow` | `rgba(245,158,11,0.25)` | Свечение акцента |
| `--emerald` | `#10B981` | «Готов», доход, успех |
| `--blue` | `#3B82F6` | КД (cooldown), время, инфо |
| `--danger` | `#EF4444` | Удаление, опасные действия |
| `--text` | `#FFFFFF` | Основной текст |
| `--text-muted` | `#94A3B8` | Вторичный текст |
| `--text-dim` | `#64748B` | Третичный текст, плейсхолдеры |
| `--on-accent` | `#000000` | Текст поверх amber |

Производные (тема-зависимые): `--track` (дорожки прогрессов `#232935`),
`--row-line` (разделители `#232935`), `--nav-bg` (`rgba(20,22,29,0.92)`),
`--sheet-hover` (`#2A3040`), `--handle` (`#475263`), `--scrim`
(`rgba(0,0,0,0.6)`), `--scrim-strong` (`rgba(0,0,0,0.75)`), `--card-sheen`
(`rgba(255,255,255,0.03)` — блик карточек), `--sk-shimmer`, `--leader-grad`,
`--cal-glow`.

### 2.2 Светлая тема (`:root[data-theme="light"]`)

Тот же набор переменных, переопределён: `--bg #F4F5F7`, `--card #FFFFFF`,
`--card-2 #EDF0F4`, `--accent #D97706` (темнее для контраста на белом),
`--text #171A20`, `--on-accent #FFFFFF`, `--scrim rgba(15,17,21,0.42)` и т.д.
Правило: **все цвета только через переменные** — новых hex в компонентах нет.

### 2.3 Палитра профессий (`PALETTE` в `js/config.js`)

8 цветов для перекраски карточек (задаются при создании профессии, живут в
`--pc` / `--pc-rgb` CSS-переменных карточки):

```
#F59E0B amber (кузнец) · #10B981 emerald · #3B82F6 blue · #8B5CF6 violet
#EC4899 pink · #EF4444 red · #14B8A6 teal · #F97316 orange
```

Карточка профессии перекрашивается через `--pc` и `--pc-rgb` (для
`color-mix`/`rgba`), с фолбэком для старых WebView без `color-mix()`
(`@supports not` блок задаёт `--pc-rgb` из hex).

---

## 3. Типографика

- **Системный шрифт** (`--font-sys`): `-apple-system, BlinkMacSystemFont,
  "Segoe UI", Roboto, Ubuntu, "Helvetica Neue", Arial, sans-serif` — для всего
  текста и интерфейса.
- **Шрифт заголовков** (`--font-display`): **"Unbounded"** (Google Fonts,
  `display=swap`) — для всех `h1–h6`, `.view-title`, `.header-title`,
  `.sheet-title`, `.pc-name`, `.sk-name`, `.empty-state h3`,
  `.leader-title`, `.confirm-title`, `.onboard-title` и т.д. (правило в конце
  CSS-файла, чтобы перебить ранние `font-family`).
- **Весовая шкала**: 700 (имена, заголовки), 800 (подписи кнопок, лейблы),
  900 (заголовки экранов, акцентные цифры).
- **Размеры** (px): view-title 24 (weight 900, letter-spacing −0.8),
  header-title 15 (700), sheet-title 17 (900), pc-name 15 (700),
  sk-name 13.5 (700), income-amount 26 (900), лейблы/меты 10–12.5.
- Числа таймеров/сумм: `font-variant-numeric: tabular-nums` (не прыгают).
- Деньги сокращаются: 1к / 1,5к / 15,9к / 100к / 10кк (функция
  `fmtMoneyShort` в `js/utils.js`); в аналитике итог — без сокращений.

---

## 4. Геометрия, отступы, тени

| Токен | Значение | Где |
|---|---|---|
| `--radius` | 16px | Карточки навыков, секции |
| `--radius-sm` | 10px | Мелкие блоки |
| `--radius-lg` | 22px | Карточки профессий, bottom-sheet |
| `--shadow` | `0 8px 24px rgba(0,0,0,0.45)` | Тосты, всплывашки |
| `--shadow-lg` | `0 20px 40px rgba(0,0,0,0.55)` | Модалки, onboarding |

- **Карточка профессии**: `border-radius: 22px`, padding 16px, рамка
  `--card-border`, блик `linear-gradient(165deg, var(--card-sheen), transparent 45%)`,
  цветная полоса слева `::before` 3px (цвет профессии), радиальное свечение
  `pc-glow` 160px в правом верхнем углу.
- **Иконки-плашки**: квадрат со скруглением 13–15px, фон `rgba(pc-rgb, 0.13–0.14)`,
  рамка `rgba(pc-rgb, 0.30–0.32)`, внутри — line-иконка `currentColor`.
- **Кнопки**: высота 42–46px, radius 11–12px, active `scale(0.97)`;
  акцентная — `--accent` + `box-shadow 0 0 18px --accent-glow`.
- **Layout**: `.app` max-width 500px по центру; `safe-area-inset` учёт
  (topbar, bottom-nav `calc(64px + env(safe-area-inset-bottom))`,
  контент `padding-bottom: 110px`).

---

## 5. Иконки

- Только **line-иконки, inline SVG**: `viewBox 0 0 24 24`, `fill="none"`,
  `stroke="currentColor"`, `stroke-width 1.8`, `stroke-linecap/linejoin="round"`
  (хелпер `S()` в `js/config.js`).
- **53 иконки** в `PROFESSION_ICONS` (hammer, sword, anvil, flame, shield,
  flask, potion, sparkles, star, gear, pickaxe, gem, crown, book, scroll,
  bow, staff, cauldron, chest, key, trophy…) + `NAV_ICONS` для навигации.
- Размер иконок: 22px в карточках навыков, 27px в иконке профессии,
  19px в кнопках шапки, 16px в эмблемах.
- **Пикер иконок** (`.icon-picker`): сетка 7 колонок, плитка `aspect-ratio: 1`,
  radius 11px, выбранная — `--accent` рамка + фон.
- Пустые слоты: **пунктирная рамка** (`border: 1px dashed`) + плюс — общий
  паттерн «добавить» (add-card, btn-dashed, empty эмблема).

---

## 6. Компоненты

### 6.1 Шапка (`.header`)
- z-index 20; фон — отдельный слой `::before`: градиент `--header-bg` сверху →
  прозрачный снизу + `backdrop-filter: blur(14px)`.
- Заголовок центрирован абсолютно по ширине, кнопки справа; скрытая кнопка —
  `visibility: hidden` (не display), чтобы раскладка не прыгала.

### 6.2 Карточка профессии (`.profession-card`)
- Цветная полоса слева + glow; stagger-анимация появления `cardIn`
  (0.4s, задержки 0.06s на карточку).
- Внутри: иконка 52px, имя (Unbounded 15px), описание, бейдж «готово»
  (emerald, пульсация `pulse 2s`), статистика 3 блока, кнопка «Открыть»
  (цвет профессии) + иконочные кнопки действий.
- **Эмблемы навыков** (`.pc-emb`): плашки с иконкой навыка и таймером;
  пустые — пунктир; **перетаскивание** (зажатие+движение, ghost-клон
  `.emb-ghost` fixed z-index 999, `.dragging` opacity 0.35; `touch-action: none`).

### 6.3 Карточка навыка (`.skill-card`)
- Сетка 1 колонка (<560px) / 2 колонки (≥560px), gap 12px.
- Статусы: **ready** — зелёная рамка `rgba(16,185,129,0.35)` + зелёный прогресс;
  **cd** — синяя рамка `rgba(59,130,246,0.22)` + прогресс-бар цвета профессии
  (`linear-gradient(90deg, var(--pc), rgba(255,255,255,0.35))`).
- Статус-точка 7px с пульсацией; таймер — `cd-clock` с иконкой часов.

### 6.4 Bottom Navigation
- Фикс. низ, `max-width: 500px`, высота 64px + safe-area, фон `--nav-bg` +
  `blur(14px)`, z-index 30.
- Активный пункт: `--accent` цвет + drop-shadow свечение иконки + чёрточка
  26×2.5px сверху.

### 6.5 Bottom Sheets / модалки
- Overlay: `--scrim` + `blur(6px)`, z-index 40; шторка выезжает снизу
  `translateY(100%) → 0`, `cubic-bezier(0.16,1,0.3,1)` 0.35s, radius 22px
  сверху, max-height 88dvh.
- Handle-полоска 34×5px (`--handle`), заголовок с иконкой-плашкой 30px.
- Confirm-модалка: z-index 50, карточка 320px, опасное действие — `--danger`.
- Toast: z-index 60, над навигацией (`bottom: 84px + safe-area`).

### 6.6 Календарь (`.cal-*`)
- Сетка 7 колонок, ячейка `min-height: 52px`: номер дня + **прогресс-кольцо**
  (SVG, `--accent`) с числом сделок + сумма дня (emerald, 8.5px).
- **«Огненные» ячейки** с продажами: градиент
  `linear-gradient(155deg, rgba(245,158,11,0.22), rgba(245,158,11,0.06) 55%, rgba(239,68,68,0.10))`,
  уровни интенсивности t1–t5; лучший день — пульсация `bestDayPulse 2.4s`.
- Сегодня — amber-рамка + лёгкий фон. Сводка месяца: 3 блока (продаж / доход /
  активные дни). Легенда под сеткой. Выходные — заголовки дней amber.

### 6.7 Аналитика
- Тоггл «месяц / всё время» — segmented control (`--card-2` фон, активный
  pill — `--card` + тень).
- **Лидер спроса** (`.leader-card`): градиентная шапка
  `linear-gradient(90deg, --accent, --emerald)` 3px сверху, прогресс-полоса
  accent→emerald.
- Бары: трек `--track` 8px, заполнение `--blue`, анимация ширины 0.7s.
- Доход: крупная цифра 26px emerald + иконка-плашка 46px.
- Блок «Данные» (`.data-card`): 2×2 сетка кнопок (экспорт/импорт/копировать/
  очистить), danger-кнопка — красная рамка.

### 6.8 Онбординг
- Overlay z-index 70 + `blur(10px)`; карточка 340px, radius 24px.
- Арт-иконка 92px с **вращающимся пунктирным кольцом** (`spinSlow 14s`).

### 6.9 Скрытое меню (contact-панель)
- Открывается долгим тапом (3с — название в шапке; 7с — число 21 в календаре),
  с кольцом прогресса удержания. Контакты — из `js/config.js` (`contact`).

### 6.10 Настройки
- Строки `.settings-row`: карточка с иконкой, заголовком, описанием.
- Переключатель темы — segmented control 2 опции (sun/moon), активный —
  `--accent` + свечение.

---

## 7. Анимации и движение

| Имя | Параметры | Где |
|---|---|---|
| `fadeIn` | 0.35s, opacity + translateY(10px) | Переключение экранов |
| `cardIn` | 0.4s ease, stagger 0.06s | Карточки |
| `pulse` | 2s infinite, box-shadow | Бейджи «готов», статус-точки |
| `shimmer` | 1.4s infinite, translateX | Скелетоны |
| `bestDayPulse` | 2.4s infinite | Лучший день календаря |
| `spinSlow` | 14s linear | Пунктир онбординга |
| `overlayFade` | 0.22s | Оверлеи |
| `slideDown` | 0.28s | Детали календаря |

- **Единый transition**: `--transition: 0.22s ease` (почему все состояния).
- **Обязателен** `@media (prefers-reduced-motion: reduce)` — анимации
  усекаются до 0.01ms (уже есть в файле).
- Press-feedback: `scale(0.92–0.98)` + смена фона; ховер-эффекты — только
  внутри `@media (hover: hover)`.

---

## 8. Скелетоны и пустые состояния

- **Skeleton**: `.skeleton` блоки `--card-2` + shimmer-полоса; размеры
  `sk-line-lg 28×55%`, `sk-line-sm 14×35%`, `sk-card 168px`. Показ 500 мс
  (`skeletonDelay` в конфиге).
- **Empty state**: иконка-плашка 74px (radius 22px, градиент card-2→card,
  accent-цвет), h3 18px/800, p 14px muted, затем `btn-primary`.

---

## 9. Доступность и техника

- `prefers-reduced-motion` — уважается.
- `prefers-color-scheme` не используется — тема только manual/Telegram-sync.
- Safe-area insets: topbar, bottom-nav, confirm-modal, toast, контент.
- `-webkit-tap-highlight-color: transparent`; `touch-action: none` на
  перетаскиваемых эмблемах.
- Кастомный скроллбар 5px (`--card-border` thumb) для контента и шторок.
- Утилиты: `.hidden` (display:none !important), `.sr-only`.
- Fallback без `color-mix()` — блок `@supports not` с `--pc-rgb`.
- Все попапы ниже z-index навигации не прячутся: scrim 40 < confirm 50 <
  toast 60 < onboarding 70.

---

## 10. Правила для новых компонентов (чек-лист)

1. Цвет — только через переменные (`--bg/--card/--accent/…`), в light-теме
   всё должно читаемо.
2. Radius: 10 (sm) / 16 (md) / 22 (lg); рамка 1px `--card-border`.
3. Кнопка нажатия: `scale(0.97)`, transition `--transition`; акцент —
   `--accent` + glow.
4. Заголовок — Unbounded (`var(--font-display)`); тело — системный шрифт.
5. Иконки — только inline line-SVG 24×24, `stroke="currentColor"`, width 1.8.
6. Пустое состояние/«добавить» — пунктирная рамка `--card-border-2`.
7. Попап — bottom-sheet (z 40) или confirm (z 50); не выше 60 (toast).
8. Новое движение — проверить `prefers-reduced-motion`.
9. Таймеры/деньги — `tabular-nums`; деньги — `fmtMoneyShort` (кроме итогов
   аналитики).
10. Цвет профессии всегда через `--pc`/`--pc-rgb` (с `@supports`-фолбэком).

---

*Сгенерировано по состоянию проекта на коммите `b634f92` (main, v2.4.0).*
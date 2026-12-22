# ShardDeck MC — Дизайн-гайд

> Концепт-дизайн веб-панели ShardDeck MC.
> Дизайн-доска: `design.html` (открыть в браузере или через GitHub Pages).

## Принципы

1. **Тёмная тема по умолчанию.** Светлая — опциональная (`data-theme="light"`).
2. **Трёхуровневые токены:** примитивы `--c-*` → семантические роли → компонентные.
3. **Иерархия поверхностей:** светлота вместо теней; верхняя грань-блик карточок
   через `--edge-highlight` (inset). Тени только у плавающих элементов (модалки, dropdown).
4. **Sheen-анимация:** блик заходит за элемент и выходит за элемент без паузы.
   Тайминг: 0%→40% проход, 40%→100% догон (бесконечный цикл).
5. **Слои (z-index):** scrim 100 → модалки 100 → dropdown 90 → сайд-нав 60 → шапка 40.
6. **Шрифты:**
   - `--font-display: "Unbounded"` — заголовки, бренд
   - `--font: "Inter"` — основной текст
   - `--font-mono: "JetBrains Mono"` — код, команды, числа
7. **Акцент:** `--accent` #8b5cf6 → #6d28d9 (фиолетовый градиент).
8. **Бренд:** везде **ShardDeck MC** (не MCSM).

## Компоненты

| Компонент | Класс | Описание |
|-----------|-------|----------|
| Кнопка | `.btn` | Базовая; `.primary`, `.danger`, `:disabled` |
| Инпут | `.custom-input` | Обёртка с sheen при hover/focus |
| Селект | `.custom-select` | Кастомная стрелка |
| Тоггл | `.custom-toggle` | Checkbox-styled switch |
| Слайдер | `.custom-range` | Range с отображением значения |
| Карточка | `.card` | С бликом сверху; `.interactive`, `.server-card`, `.unread` |
| Бейдж | `.badge` | `.running`, `.busy`, `.crashed`, `.warn` |
| Тег | `.tag` | `.accent`, `.emerald`, `.danger` |
| Сообщение | `.msg` | `.err`, `.ok`, `.warn`, `.info` |
| Таб | `.tab` | Внутри `.tabs`; `.active` |
| Нав-пункт | `.nav-item` | Внутри `nav.side`; `.active` |
| Прогресс | `.progress` / `.meter` | `.progress-bar`, `.meter-bar` + `.warn`/`.bad` |
| Скелетон | `.skeleton` | `.lg`, `.sm`, `.card` |
| Модалка | `.modal` | Внутри `.modal-overlay` |
| Drop zone | `.drop-zone` | `.drag-over` при перетаскивании |
| Аккордеон | `.accordion` | `.accordion-head.open`, `.accordion-body.open` |
| Спиннер | `.spinner` | Бесконечное вращение |
| Пустое состояние | `.empty-state` | Иконка + заголовок + описание + кнопка |
| Трекер операций | `.op-tracker` | `.op-step` + `.pending`/`.active`/`.done` |
| Строка настроек | `.settings-row` | Иконка + текст + контрол |

## Анимации

| Анимация | Где | Описание |
|----------|-----|----------|
| `inputSheen` | `.custom-input:hover` | Блик проходит через инпут |
| `hamburgerSheen` | `.menu-btn::before` | Блик на гамбургере |
| `brandSheen` | `.brand` | Градиентный блик на названии |
| `shimmer` | `.skeleton::after` | Блик на скелетонах |
| `cardIn` | `.cardIn` | Появление карточки (fade + slide) |
| `badgePulse` | `.badge.running` | Пульсация зелёного бейджа |
| `pageIn/pageOut` | `.page-enter/.page-exit` | Переход между страницами |

## Файлы

- `style.css` — все стили (токены + компоненты)
- `design.html` — визуальная дизайн-доска
- `mock.html` — статическое превью с мок-API
- `index.html` — рабочая панель (тот же каркас)

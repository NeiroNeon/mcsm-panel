# 🎨 Dark SaaS & Fintech Dashboard — Design Tokens (README)

Единая система дизайн-токенов для тёмных Bento-дашбордов (Analytics, Productivity, Fintech, Navigation), объединяющая референсы **Podcaster, Productivity/Growth, Finora, Fintrixity и Iconsax**.

- **Theme:** Dark Mode / Matte Glass / Neon Accents
- **Token Standard:** W3C Design Tokens / CSS Custom Properties
- **Base Grid:** 4px / 8px

---

## 1. Цветовые токены (Colors)

### 1.1. Фоны и поверхности (Backgrounds & Surfaces)
| Token | HEX / RGBA | Назначение |
| :--- | :--- | :--- |
| `--color-bg-canvas` | `#070B0A` | Глубокий фон приложения (Forest Black) |
| `--color-bg-canvas-alt` | `#0A0A0A` | Альтернативный чёрный фон (Iconsax) |
| `--color-bg-sidebar` | `#0D1110` | Фон боковой панели |
| `--color-bg-surface` | `#111615` | Основная карточка / панель |
| `--color-bg-surface-2` | `#161B19` | Вторичная карточка (Finora) |
| `--color-bg-surface-elevated` | `#1A211F` | Вложенные блоки, строки таблиц, инпуты |
| `--color-bg-surface-neutral` | `#141414` | Нейтральная тёмная поверхность |
| `--color-bg-surface-light` | `#F5EFE6` | Светлый акцентный блок / инверсная карточка |
| `--color-bg-hover` | `rgba(255, 255, 255, 0.05)` | Hover-состояние строк и пунктов меню |
| `--color-bg-active-pill` | `rgba(52, 211, 153, 0.16)` | Активный пункт меню (Emerald) |
| `--color-bg-active-purple` | `rgba(168, 85, 247, 0.22)` | Активный пункт меню (Iconsax Purple) |

### 1.2. Границы и разделители (Borders)
| Token | Value | Назначение |
| :--- | :--- | :--- |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | Стандартная обводка карточек |
| `--border-default` | `rgba(255, 255, 255, 0.12)` | Инпуты, неактивные пилюли |
| `--border-strong` | `rgba(255, 255, 255, 0.20)` | Hover-обводка, выделенные элементы |
| `--border-emerald` | `rgba(52, 211, 153, 0.45)` | Активная карточка / фокус (Emerald) |
| `--border-orange` | `rgba(255, 107, 53, 0.50)` | Акцентная карточка (Orange) |
| `--border-purple` | `rgba(168, 85, 247, 0.55)` | Активный пункт навигации (Purple) |
| `--divider-subtle` | `rgba(255, 255, 255, 0.06)` | Разделители в списках и таблицах |

### 1.3. Текст (Typography Colors)
| Token | HEX / RGBA | Назначение |
| :--- | :--- | :--- |
| `--text-primary` | `#FFFFFF` | Заголовки, KPI-значения |
| `--text-secondary` | `#F3F4F6` | Основной текст, названия элементов |
| `--text-tertiary` | `#9CA3AF` | Подписи, категории, оси графиков |
| `--text-muted` | `#6B7280` | Плейсхолдеры, неактивные иконки |
| `--text-disabled` | `#4B5563` | Отключённые элементы |
| `--text-on-accent` | `#06130E` | Тёмный текст на ярко-зелёных кнопках |
| `--text-on-orange` | `#FFFFFF` | Текст на оранжевых кнопках/карточках |

### 1.4. Акцентные и семантические цвета (Accents & Semantic)
| Token | HEX | Назначение |
| :--- | :--- | :--- |
| `--accent-emerald-500` | `#10B981` | Основной акцент аналитики и позитива |
| `--accent-emerald-400` | `#22C55E` | Графики, прогресс-бары |
| `--accent-emerald-300` | `#34D399` | Неоновый highlight, пики графиков |
| `--accent-mint-400` | `#00E676` | Яркая CTA-кнопка (Podcaster/Productivity) |
| `--accent-green-bright` | `#4CE89E` | Промо-карточка Growth Points |
| `--accent-emerald-900` | `#064E3B` | Глубокий градиентный фон |
| `--accent-orange-500` | `#FF6B35` | Fintech-акцент, CTA `+ Add new` |
| `--accent-orange-400` | `#FF8A00` | Градиент Main Task / Cash Flow |
| `--accent-orange-200` | `#FFB088` | Светлый градиент баланса |
| `--accent-purple-500` | `#A855F7` | Активная навигация (Iconsax) |
| `--accent-purple-400` | `#D946EF` | Неоновая подсветка слева (Iconsax) |
| `--accent-cyan-400` | `#38BDF8` | Вторичный инфо-акцент |
| `--status-success` | `#22C55E` | `Completed`, `done`, `+33.45%` |
| `--status-danger` | `#EF4444` | `-46.89%`, `+2.1%` расходы, `closed` |
| `--status-warning` | `#F59E0B` | `in progress`, предупреждения |
| `--status-info` | `#3B82F6` | Статус `in progress` (синий) |
| `--status-badge-red` | `#FF4D4F` | Счётчики уведомлений (`10`, `11`) |

### 1.5. Палитра графиков (Chart Palette)
| Token | HEX | Назначение |
| :--- | :--- | :--- |
| `--chart-1` | `#34D399` | Основная линия / сектор (Emerald) |
| `--chart-2` | `#A3E635` | Второй сектор Donut (Lime) |
| `--chart-3` | `#E5E7EB` | Третий сектор (Light Gray) |
| `--chart-4` | `#6B7280` | Четвёртый сектор (Dark Gray) |
| `--chart-5` | `#EF4444` | Вторичная негативная волна (Red) |
| `--chart-6` | `#FF6B35` | Активный бар / градиент (Orange) |
| `--chart-grid` | `rgba(255,255,255,0.06)` | Сетка координат |
| `--chart-axis-text` | `#6B7280` | Подписи осей X/Y |

---

## 2. Типографика (Typography)

### 2.1. Шрифты
| Token | Value |
| :--- | :--- |
| `--font-family-sans` | `'Inter', 'Plus Jakarta Sans', 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif` |
| `--font-family-display` | `'Plus Jakarta Sans', 'Inter', sans-serif` |
| `--font-family-mono` | `'JetBrains Mono', 'SF Mono', monospace` |
| `--font-feature-numeric` | `'tnum' 1, 'lnum' 1` (табличные цифры для KPI) |

### 2.2. Шкала размеров и стилей
| Token | Size | Line Height | Weight | Letter Spacing | Назначение |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-display-xl` | `32px` | `38px` | `700` | `-0.02em` | Крупные KPI (`£12,540.00`, `405,654`) |
| `--text-display-lg` | `28px` | `34px` | `700` | `-0.02em` | Баланс, Cash Flow (`$540,323.45`) |
| `--text-h1` | `24px` | `30px` | `700` | `-0.015em` | Заголовок страницы (`Dashboard`, `Overview`) |
| `--text-h2` | `20px` | `26px` | `600` | `-0.01em` | Заголовки крупных виджетов |
| `--text-h3` | `16px` | `22px` | `600` | `-0.005em` | Заголовки карточек (`Audience`, `Spending Trend`) |
| `--text-body-lg` | `14px` | `20px` | `500` | `0` | Основные элементы списков, кнопки |
| `--text-body-md` | `13px` | `18px` | `400` | `0` | Описания, пункты меню |
| `--text-body-sm` | `12px` | `16px` | `400` | `0` | Подписи, категории, даты |
| `--text-caption` | `11px` | `14px` | `500` | `0.01em` | Оси графиков, бейджи, мета |
| `--text-micro` | `10px` | `12px` | `600` | `0.03em` | Uppercase-лейблы, счётчики |

---

## 3. Отступы, сетка и размеры (Spacing & Layout)

### 3.1. Шкала отступов (4px base)
| Token | Value |
| :--- | :--- |
| `--space-0` | `0px` |
| `--space-1` | `4px` |
| `--space-2` | `8px` |
| `--space-3` | `12px` |
| `--space-4` | `16px` |
| `--space-5` | `20px` |
| `--space-6` | `24px` |
| `--space-8` | `32px` |
| `--space-10` | `40px` |
| `--space-12` | `48px` |

### 3.2. Каркас и сетка (Layout)
| Token | Value | Назначение |
| :--- | :--- | :--- |
| `--layout-grid-columns` | `12` | Desktop Bento-сетка |
| `--layout-gap` | `16px` / `20px` | Отступ между карточками |
| `--layout-padding-page` | `24px` | Внешний padding контента |
| `--layout-padding-card` | `20px` | Внутренний padding карточки |
| `--layout-sidebar-width-full` | `240px` | Полный сайдбар |
| `--layout-sidebar-width-wide` | `260px` | Сайдбар с вложенными группами |
| `--layout-sidebar-width-rail` | `72px` | Компактный иконочный рельс |
| `--layout-topbar-height` | `64px` | Верхняя панель |
| `--layout-max-content-width` | `1440px` | Максимальная ширина контента |

---

## 4. Скругления (Border Radius)

| Token | Value | Назначение |
| :--- | :--- | :--- |
| `--radius-xs` | `4px` | Мини-бейджи, точки |
| `--radius-sm` | `8px` | Теги, маленькие кнопки |
| `--radius-md` | `10px` | Кнопки, инпуты, пилюли |
| `--radius-lg` | `12px` | Вложенные карточки, иконки-контейнеры |
| `--radius-xl` | `16px` | Элементы списков, мини-карточки |
| `--radius-2xl` | `20px` | Стандартные Bento-карточки |
| `--radius-3xl` | `24px` | Крупные панели, контейнеры |
| `--radius-4xl` | `32px` | Внешняя рамка приложения / iPad-фрейм |
| `--radius-full` | `9999px` | Круглые аватары, пилюли, рельсы |

---

## 5. Тени, свечения и эффекты (Elevation & Effects)

### 5.1. Тени и Glow
| Token | Value | Назначение |
| :--- | :--- | :--- |
| `--shadow-sm` | `0 2px 8px rgba(0,0,0,0.25)` | Базовый подъём карточки |
| `--shadow-md` | `0 8px 24px rgba(0,0,0,0.35)` | Плавающие панели, тултипы |
| `--shadow-lg` | `0 16px 48px rgba(0,0,0,0.50)` | Модальные окна, внешний фрейм |
| `--glow-emerald` | `0 0 24px rgba(52, 211, 153, 0.25)` | Свечение активных графиков/кнопок |
| `--glow-emerald-strong` | `0 0 32px rgba(0, 230, 118, 0.40)` | Главная CTA (Podcaster/Productivity) |
| `--glow-orange` | `0 0 24px rgba(255, 107, 53, 0.30)` | Акцентная карточка баланса |
| `--glow-purple` | `0 0 20px rgba(168, 85, 247, 0.35)` | Активный пункт Iconsax |
| `--shadow-inset-card` | `inset 0 1px 0 rgba(255,255,255,0.06)` | Внутренний блик по верхнему краю |

### 5.2. Размытие и прозрачность (Blur & Glass)
| Token | Value |
| :--- | :--- |
| `--blur-sm` | `blur(8px)` |
| `--blur-md` | `blur(16px)` |
| `--blur-lg` | `blur(24px)` |
| `--bg-glass` | `rgba(17, 22, 21, 0.75)` |

### 5.3. Градиенты (Gradients)
| Token | Value | Назначение |
| :--- | :--- | :--- |
| `--gradient-emerald-card` | `linear-gradient(135deg, #10B981 0%, #064E3B 100%)` | Карточки Growth / Balance |
| `--gradient-emerald-area` | `linear-gradient(180deg, rgba(52,211,153,0.35) 0%, rgba(52,211,153,0) 100%)` | Заливка под графиком |
| `--gradient-orange-card` | `linear-gradient(135deg, #FF6B35 0%, #FFB088 100%)` | Карта My Balance / CTA |
| `--gradient-orange-bar` | `linear-gradient(180deg, #FF6B35 0%, rgba(255,107,53,0.1) 100%)` | Активный столбец Cash Flow |
| `--gradient-purple-pill` | `linear-gradient(90deg, rgba(168,85,247,0.35) 0%, rgba(168,85,247,0.08) 100%)` | Активный пункт Home (Iconsax) |
| `--gradient-gauge-task` | `conic-gradient(from 180deg, #22C55E 0%, #FF8A00 75%, transparent 75%)` | Radial Gauge Main Task |
| `--gradient-text-emerald` | `linear-gradient(90deg, #FFFFFF 0%, #34D399 100%)` | Акцентный заголовок Webinars |

---

## 6. Токены компонентов (Component Tokens)

### 6.1. Кнопки (Buttons)
| Token | Value |
| :--- | :--- |
| `--btn-height-sm` | `32px` |
| `--btn-height-md` | `40px` |
| `--btn-height-lg` | `48px` |
| `--btn-padding-x-md` | `16px` |
| `--btn-radius` | `var(--radius-md)` |
| `--btn-primary-bg` | `var(--accent-mint-400)` |
| `--btn-primary-text` | `var(--text-on-accent)` |
| `--btn-primary-glow` | `var(--glow-emerald-strong)` |
| `--btn-orange-bg` | `var(--accent-orange-500)` |
| `--btn-orange-text` | `#FFFFFF` |
| `--btn-secondary-bg` | `rgba(255,255,255,0.06)` |
| `--btn-secondary-border` | `var(--border-default)` |
| `--btn-secondary-text` | `var(--text-secondary)` |

### 6.2. Инпуты и поиск (Inputs)
| Token | Value |
| :--- | :--- |
| `--input-height` | `40px` |
| `--input-bg` | `rgba(255,255,255,0.04)` |
| `--input-border` | `var(--border-subtle)` |
| `--input-border-focus` | `var(--accent-emerald-400)` |
| `--input-radius` | `var(--radius-full)` / `var(--radius-md)` |
| `--input-placeholder` | `var(--text-muted)` |
| `--input-padding-x` | `14px` |

### 6.3. Карточки (Cards)
| Token | Value |
| :--- | :--- |
| `--card-bg` | `var(--color-bg-surface)` |
| `--card-border` | `1px solid var(--border-subtle)` |
| `--card-radius` | `var(--radius-2xl)` |
| `--card-padding` | `20px` |
| `--card-gap` | `16px` |
| `--card-inner-shadow` | `var(--shadow-inset-card)` |

### 6.4. Навигация (Navigation)
| Token | Value |
| :--- | :--- |
| `--nav-item-height` | `40px` |
| `--nav-item-radius` | `var(--radius-md)` |
| `--nav-item-padding-x` | `12px` |
| `--nav-item-gap` | `10px` |
| `--nav-item-icon-size` | `18px` |
| `--nav-item-active-bg` | `var(--color-bg-active-pill)` |
| `--nav-item-active-purple-bg`| `var(--gradient-purple-pill)` |
| `--nav-item-active-border` | `1px solid var(--border-purple)` |
| `--nav-indicator-width` | `3px` |
| `--nav-indicator-color` | `var(--accent-purple-400)` / `var(--accent-mint-400)` |

### 6.5. Бейджи и статусы (Badges)
| Token | Value |
| :--- | :--- |
| `--badge-height` | `20px` |
| `--badge-padding-x` | `8px` |
| `--badge-radius` | `var(--radius-full)` |
| `--badge-font-size` | `11px` |
| `--badge-success-bg` | `rgba(34, 197, 94, 0.15)` |
| `--badge-success-text` | `#4ADE80` |
| `--badge-danger-bg` | `rgba(239, 68, 68, 0.15)` |
| `--badge-danger-text` | `#F87171` |
| `--badge-warning-bg` | `rgba(245, 158, 11, 0.15)` |
| `--badge-warning-text` | `#FBBF24` |
| `--badge-info-bg` | `rgba(59, 130, 246, 0.15)` |
| `--badge-info-text` | `#60A5FA` |
| `--badge-count-bg` | `#FF4D4F` |
| `--badge-count-text` | `#FFFFFF` |

### 6.6. Графики и прогресс (Charts & Progress)
| Token | Value |
| :--- | :--- |
| `--chart-line-width` | `2.5px` |
| `--chart-point-size` | `8px` |
| `--chart-point-ring` | `3px solid rgba(52,211,153,0.30)` |
| `--chart-donut-thickness` | `14px` |
| `--chart-gauge-thickness` | `12px` |
| `--progress-height-sm` | `6px` |
| `--progress-height-md` | `8px` |
| `--progress-track-bg` | `rgba(255,255,255,0.08)` |
| `--progress-fill-emerald` | `var(--accent-emerald-400)` |
| `--progress-fill-orange` | `var(--accent-orange-500)` |
| `--progress-radius` | `var(--radius-full)` |

### 6.7. Аватары и иконки
| Token | Value |
| :--- | :--- |
| `--avatar-size-xs` | `24px` |
| `--avatar-size-sm` | `32px` |
| `--avatar-size-md` | `40px` |
| `--avatar-size-lg` | `48px` |
| `--avatar-radius` | `var(--radius-full)` |
| `--avatar-border` | `2px solid var(--color-bg-surface)` |
| `--icon-size-sm` | `16px` |
| `--icon-size-md` | `20px` |
| `--icon-size-lg` | `24px` |
| `--icon-stroke-width` | `1.75px` |

---

## 7. Анимация и переходы (Motion)

| Token | Value | Назначение |
| :--- | :--- | :--- |
| `--duration-fast` | `150ms` | Hover кнопок, иконок |
| `--duration-normal` | `250ms` | Переключение табов, карточек |
| `--duration-slow` | `400ms` | Появление графиков, модалок |
| `--ease-out-standard` | `cubic-bezier(0.16, 1, 0.3, 1)` | Плавное появление |
| `--ease-in-out-soft` | `cubic-bezier(0.4, 0, 0.2, 1)` | Стандартные переходы |

---

## 8. Готовые CSS-переменные (`tokens.css`)

```css
:root {
  /* Backgrounds */
  --color-bg-canvas: #070B0A;
  --color-bg-canvas-alt: #0A0A0A;
  --color-bg-sidebar: #0D1110;
  --color-bg-surface: #111615;
  --color-bg-surface-2: #161B19;
  --color-bg-surface-elevated: #1A211F;
  --color-bg-hover: rgba(255, 255, 255, 0.05);

  /* Borders */
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-default: rgba(255, 255, 255, 0.12);
  --border-strong: rgba(255, 255, 255, 0.20);
  --border-emerald: rgba(52, 211, 153, 0.45);
  --border-orange: rgba(255, 107, 53, 0.50);
  --border-purple: rgba(168, 85, 247, 0.55);

  /* Text */
  --text-primary: #FFFFFF;
  --text-secondary: #F3F4F6;
  --text-tertiary: #9CA3AF;
  --text-muted: #6B7280;
  --text-on-accent: #06130E;

  /* Accents */
  --accent-emerald-500: #10B981;
  --accent-emerald-400: #22C55E;
  --accent-emerald-300: #34D399;
  --accent-mint-400: #00E676;
  --accent-green-bright: #4CE89E;
  --accent-orange-500: #FF6B35;
  --accent-orange-400: #FF8A00;
  --accent-purple-500: #A855F7;
  --accent-purple-400: #D946EF;

  /* Status */
  --status-success: #22C55E;
  --status-danger: #EF4444;
  --status-warning: #F59E0B;
  --status-info: #3B82F6;

  /* Typography */
  --font-family-sans: 'Inter', 'Plus Jakarta Sans', 'Manrope', sans-serif;
  --text-display-xl: 700 32px/38px var(--font-family-sans);
  --text-display-lg: 700 28px/34px var(--font-family-sans);
  --text-h1: 700 24px/30px var(--font-family-sans);
  --text-h2: 600 20px/26px var(--font-family-sans);
  --text-h3: 600 16px/22px var(--font-family-sans);
  --text-body-lg: 500 14px/20px var(--font-family-sans);
  --text-body-md: 400 13px/18px var(--font-family-sans);
  --text-body-sm: 400 12px/16px var(--font-family-sans);
  --text-caption: 500 11px/14px var(--font-family-sans);

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;

  /* Layout */
  --sidebar-width: 240px;
  --sidebar-rail-width: 72px;
  --topbar-height: 64px;
  --page-padding: 24px;
  --card-padding: 20px;
  --card-gap: 16px;

  /* Radius */
  --radius-xs: 4px;
  --radius-sm: 8px;
  --radius-md: 10px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 20px;
  --radius-3xl: 24px;
  --radius-full: 9999px;

  /* Effects */
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.25);
  --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.35);
  --shadow-lg: 0 16px 48px rgba(0, 0, 0, 0.50);
  --glow-emerald: 0 0 24px rgba(52, 211, 153, 0.25);
  --glow-orange: 0 0 24px rgba(255, 107, 53, 0.30);
  --glow-purple: 0 0 20px rgba(168, 85, 247, 0.35);
  --shadow-inset-card: inset 0 1px 0 rgba(255, 255, 255, 0.06);

  /* Gradients */
  --gradient-emerald-card: linear-gradient(135deg, #10B981 0%, #064E3B 100%);
  --gradient-emerald-area: linear-gradient(180deg, rgba(52,211,153,0.35) 0%, rgba(52,211,153,0) 100%);
  --gradient-orange-card: linear-gradient(135deg, #FF6B35 0%, #FFB088 100%);
  --gradient-purple-pill: linear-gradient(90deg, rgba(168,85,247,0.35) 0%, rgba(168,85,247,0.08) 100%);

  /* Motion */
  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --duration-slow: 400ms;
  --ease-out-standard: cubic-bezier(0.16, 1, 0.3, 1);
}
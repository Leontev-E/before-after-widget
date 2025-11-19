# Виджет «До/После» (Before/After Widget)

Современный, лёгкий и готовый к встраиванию виджет сравнения картинок. Он не требует сборки, работает на чистом JavaScript и подключается одной строкой. Основной язык документации — русский, английская версия ниже.

[English version](#english-version)

## Возможности
- Плавная псевдо‑3D анимация с подсветкой «ручки» и стеклянным фоном.
- Полная адаптивность и корректная работа как мышью, так и на тач‑устройствах.
- Управление с клавиатуры и настроенный `aria-label` для доступности.
- Гибкая настройка внешнего вида через `BeforeAfterWidgetConfig` или `data-*` атрибуты.
- Поддержка нескольких инстансов на одной странице и предзаданного списка `items`.

## Быстрый старт
1. Скопируйте файлы `before-after-widget.js`, `index.html` и изображения `before.png` / `after.png` в ваш проект.
2. Подключите скрипт и задайте конфигурацию до подключения:

   ```html
   <script>
     window.BeforeAfterWidgetConfig = {
       selector: '.before-after',
       beforeImage: 'images/before.jpg',
       afterImage: 'images/after.jpg',
       beforeLabel: 'До',
       afterLabel: 'После',
       initialPosition: 55,
       borderRadius: 32,
       accentColor: '#92bfff'
     };
   </script>
   <script src="before-after-widget.js" defer></script>
   <div class="before-after"></div>
   ```
3. Откройте страницу в браузере — виджет отрисуется автоматически.

## Настройка
Параметры можно задавать глобально через `window.BeforeAfterWidgetConfig`, массив `items` (для генерации нескольких карточек) или локально через `data-*` атрибуты контейнера. Значения из `data-*` имеют наивысший приоритет.

| Параметр            | Тип                 | Назначение |
| ------------------- | ------------------- | ----------- |
| `selector`          | `string`            | CSS‑селектор контейнеров, в которых будет построен виджет. |
| `beforeImage`/`afterImage` | `string`    | Пути к изображениям «до» и «после». Поддерживаются локальные и абсолютные URL. |
| `beforeLabel`/`afterLabel` | `string`   | Подписи на «ручке» переключателя. |
| `beforeAlt`/`afterAlt`     | `string`   | Альты изображений для доступности и SEO. |
| `caption`            | `string`           | Дополнительный текст под слайдером (можно использовать HTML). |
| `initialPosition`   | `number` (1–99)     | Стартовая позиция бегунка в процентах. |
| `borderRadius`      | `number \| string`  | Скругление углов. Можно передать `px`, `%` или любое CSS‑значение. |
| `accentColor`, `trackColor`, `glassColor`, `haloColor` | `string` | Цвета виджета, задаются в любом CSS‑формате. |
| `aspectRatio`       | `string \| number`  | Соотношение сторон. Примеры: `62%`, `3:2`, `0.75`. |
| `ariaLabel`         | `string`            | Текст для скринридеров, описывающий сравниваемые изображения. |
| `items`             | `Array<Object>`     | Массив конфигураций, каждая порождает отдельный виджет внутри контейнера. |

### Пример с `items`
```html
<div class="before-after"></div>
<script>
window.BeforeAfterWidgetConfig = {
  selector: '.before-after',
  items: [
    { beforeImage: 'img/case-1-before.jpg', afterImage: 'img/case-1-after.jpg', caption: 'Проект №1' },
    { beforeImage: 'img/case-2-before.jpg', afterImage: 'img/case-2-after.jpg', caption: 'Проект №2', accentColor: '#ffb347' }
  ]
};
</script>
```

### Локальное переопределение через `data-*`
```html
<div
  class="before-after"
  data-before="img/before-mobile.jpg"
  data-after="img/after-mobile.jpg"
  data-before-label="Before"
  data-after-label="After"
  data-radius="24px"
  data-position="65"
></div>
```

## Распространённые сценарии
- **Несколько виджетов:** добавьте несколько контейнеров с общим селектором или используйте `items`.
- **Lazy-load изображений:** укажите пути на CDN или относительные ссылки — подгрузка пройдёт автоматически при создании элемента `<img>`.
- **Accessibility:** настройте `ariaLabel`, `beforeAlt`, `afterAlt`, чтобы описать контент людям с нарушением зрения.

## Авторство
BoostClicks — [Евгений Леонтьев](https://t.me/boostclicks)  
[BoostClicks.ru](https://boostclicks.ru)

---

## English Version

The widget above is documented in Russian by default. This section duplicates the core instructions for international collaborators.

### Features
- Lightweight vanilla JS, no build step.
- Responsive layout, pointer and touch interactions, keyboard support.
- Custom colors, radius, labels, captions, and aspect ratio via config or `data-*` attributes.
- Works with multiple instances using the `items` array or separate containers.
- Accessible by design (`aria-label`, alt texts, focusable handle).

### Quick Start
1. Copy `before-after-widget.js`, `index.html`, and your `before/after` images into your project.
2. Provide a global `window.BeforeAfterWidgetConfig` object before loading the script (see snippet above).
3. Place a container matching `selector` (default `.before-after`) in your markup and load the page.

### Configuration Highlights
- `beforeImage` / `afterImage`: URLs for comparison images.
- `beforeLabel` / `afterLabel`: Text displayed on the slider handle.
- `initialPosition`: Starting handle position (`1–99` percent).
- `borderRadius`: Accepts either a number (treated as `px`) or a CSS string (`24px`, `1.5rem`, `12%`).
- `accentColor`, `trackColor`, `glassColor`, `haloColor`: Customize the look & feel to match your brand.
- `aspectRatio`: Accepts values like `62%`, `3:2`, `0.8`, ensuring consistent layout.
- `items`: Optional array; each object can override any option and spawns its own widget.
- `data-*` attributes: `data-before`, `data-after`, `data-position`, etc., override every other source for individual containers.

### Credits
BoostClicks — [Evgeny Leontiev](https://t.me/boostclicks)  
[BoostClicks.ru](https://boostclicks.ru)


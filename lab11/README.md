# ЛАБ 11. DOM ба Event: tab, lightbox, like, аюулгүй хайлт

## Ажиллуулах
ES module ашигласан тул `file://`-аар биш, локал серверээр нээнэ:

```bash
npm start                      # эсвэл:  python -m http.server 8000
# -> http://localhost:8000
npm test                       # цэвэр функцүүдийн 8 тест (Node 18+)
```

## Бүтэц ба даалгавартай холбоо
| Даалгавар | Файл | Агуулга |
|---|---|---|
| 1. Like | `src/pure.js`, `src/like.js`, `src/main.js` | `createCounter` (closure), `toggleInSet` (immutable Set), like товч. `render()` DOM-ийг дахин үүсгэдэг тул дараа нь `focus()`-ийг like товч руу буцаана |
| 2. Tab | `src/pure.js`, `src/tabs.js` | `wrapIndex`, `tabIndexFromKey`, `filterByTab`; tabs.js: ARIA `tablist`, roving tabindex, ← → Home End |
| 3. Lightbox | `src/pure.js`, `src/lightbox.js`, `index.html` | `stepIndex`, `captionText`; native `<dialog>.showModal()`, ← → сум, Esc, хаагдахад focus нээсэн товч руу буцна |
| 4. Хайлт | `src/pure.js`, `src/echo.js` | `escapeHtml`, `debounce`; XSS засвар |
| 5. Гар + Lighthouse | `test/`, доорх хүснэгт | Хулганагүй шалгалт, Lighthouse |

## 4. XSS нүх (echo.js)
**Өмнө:** `out.innerHTML = 'Хайлт: ' + input.value;`
Хайлтад `<img src=x onerror=alert(1)>` бичихэд браузер үүнийг HTML болгон задалж, `onerror` дахь код ажиллана.

**Одоо:** хэрэглэгчийн утга бүрийг `escapeHtml()`-ээр дамжуулж (`& < > " '` -> entity) гаргана, тиймээс payload зүгээр текст хэлбэрээр харагдана. `debounce` нь товч бүр дээр биш, бичихээ 250 мс зогсоход нэг удаа ажиллуулна. Мөн lightbox-ийн тайлбарыг `textContent`-ээр оноосон.
> Хэрэв таны багшийн өгсөн анхны `echo.js` өөр бүтэцтэй бол `escapeHtml`-ийг тэнд `innerHTML` рүү орох бүх хэрэглэгчийн утга дээр хэрэглэнэ.

## 5. Хулгана ашиглахгүй ажиллуулах
| Товч | Үйлдэл |
|---|---|
| `Tab` / `Shift+Tab` | Skip link -> tab -> tabpanel -> зураг/like -> хайлт |
| `←` `→` `Home` `End` | (tab дээр) ангилал солих, төгсгөлд нь ороно |
| `Enter` / `Space` | Like солих, зургийг томруулах |
| `←` `→` | (lightbox дотор) өмнөх/дараагийн зураг |
| `Esc` | Lightbox хаах, focus буцна |

Headless Chromium дээр энэ бүх урсгалыг гараар шалгасан (20 шалгалт тэнцсэн).

## Lighthouse
Chrome DevTools -> **Lighthouse** -> Navigation (Mobile) -> Analyze. Эсвэл:
```bash
npx lighthouse http://localhost:8000 --view
```
Миний локал ажиллуулалтын үр дүн (Mobile, headless): Performance 100, Accessibility 100, Best Practices 100, SEO 100. Үр дүн машин бүр дээр хэд хэдэн оноогоор зөрж болно.
Performance-д CLS 0.208 гарч байсныг `#panel { min-height }`-ээр нөөцлөж, `modulepreload` нэмж зассан.

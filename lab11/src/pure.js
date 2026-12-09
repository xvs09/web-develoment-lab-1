// Цэвэр функцүүд: DOM-д хандахгүй, ижил оролтод ижил гаралт өгнө. => node --test-ээр шууд шалгана.

/* ---------- 1) Counter, Set ---------- */

/** Closure: n хувьсагч зөвхөн буцаасан методуудаар л өөрчлөгдөнө. */
export function createCounter(start = 0, step = 1) {
  let n = start;
  return {
    inc() { n += step; return n; },
    dec() { n -= step; return n; },
    reset() { n = start; return n; },
    value() { return n; },
  };
}

/** Immutable: оролтын Set-ийг ӨӨРЧЛӨХГҮЙ, шинэ Set буцаана. */
export function toggleInSet(set, id) {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

/* ---------- 2) Tab ---------- */

/** Индексийг [0, len) мужид "ороож" өгнө (-1 -> len-1, len -> 0). */
export function wrapIndex(i, len) {
  if (!Number.isInteger(len) || len <= 0) return 0;
  return ((i % len) + len) % len;
}

/** Товч -> шинэ tab индекс. Хамааралгүй товчинд null (браузерийн default хэвээр). */
export function tabIndexFromKey(key, current, len) {
  if (len <= 0) return null;
  switch (key) {
    case 'ArrowRight': return wrapIndex(current + 1, len);
    case 'ArrowLeft': return wrapIndex(current - 1, len);
    case 'Home': return 0;
    case 'End': return len - 1;
    default: return null;
  }
}

/** 'all' бол бүгдийг, үгүй бол category таарсныг шинэ массиваар буцаана. */
export function filterByTab(items, tab) {
  return tab === 'all' ? [...items] : items.filter((it) => it.category === tab);
}

/* ---------- 3) Lightbox ---------- */

/** Дараагийн/өмнөх зураг (delta = +1 / -1), төгсгөлд нь ороно. */
export function stepIndex(index, delta, len) {
  return wrapIndex(index + delta, len);
}

/** "2 / 6 — Нуур" хэлбэрийн тайлбар. */
export function captionText(item, index, total) {
  return `${index + 1} / ${total} — ${item.title}`;
}

/* ---------- 4) Аюулгүй хайлт ---------- */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Хэрэглэгчийн текстийг HTML-д аюулгүй оруулахын тулд тусгай тэмдэгтийг escape хийнэ. */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => ESC[ch]);
}

/** wait мс дуустал дахин дуудагдвал таймерыг шинээр эхлүүлнэ; сүүлийн дуудлага л ажиллана. */
export function debounce(fn, wait = 250) {
  let timer;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

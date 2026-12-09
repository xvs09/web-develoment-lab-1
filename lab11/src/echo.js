import { escapeHtml, debounce } from './pure.js';

/*
 * ӨМНӨ (XSS нүх):
 *   out.innerHTML = 'Хайлт: ' + input.value;
 *   -> `<img src=x onerror=alert(1)>` гэж бичихэд браузер үүнийг HTML болгон задалж, код ажиллуулна.
 *
 * ОДОО: хэрэглэгчийн утга бүрийг escapeHtml-ээр дамжуулж, input бүрт биш
 * бичихээ түр зогсоход (debounce) нэг удаа шинэчилнэ.
 */
export function initEcho(input, out, items, wait = 250) {
  const run = () => {
    const q = input.value.trim();
    if (!q) { out.innerHTML = ''; return; }
    const needle = q.toLowerCase();
    const hits = items.filter((it) => it.title.toLowerCase().includes(needle));
    out.innerHTML =
      `<p>«${escapeHtml(q)}» гэж хайлаа: ${hits.length} үр дүн</p>` +
      `<ul>${hits.map((h) => `<li>${escapeHtml(h.title)}</li>`).join('')}</ul>`;
  };
  input.addEventListener('input', debounce(run, wait));
}

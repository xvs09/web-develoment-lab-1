import { tabIndexFromKey } from './pure.js';

/**
 * ARIA tabs: roving tabindex (зөвхөн идэвхтэй tab Tab-ээр орно), сум/Home/End-ээр шилжинэ.
 * @param {HTMLElement} list  role="tablist" элемент (data-panel = tabpanel-ийн id)
 * @param {(tab: string, index: number) => void} onChange
 */
export function initTabs(list, onChange) {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const panel = document.getElementById(list.dataset.panel);

  function select(i, { focus = false } = {}) {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tabs[i].id);
    if (focus) tabs[i].focus();
    onChange(tabs[i].dataset.tab, i);
  }

  list.addEventListener('click', (e) => {
    const t = e.target.closest('[role="tab"]');
    if (t) select(tabs.indexOf(t));
  });

  list.addEventListener('keydown', (e) => {
    const cur = tabs.indexOf(e.target.closest('[role="tab"]'));
    if (cur < 0) return;
    const next = tabIndexFromKey(e.key, cur, tabs.length);
    if (next === null) return; // Tab, Enter г.м. -> default
    e.preventDefault();        // Home/End хуудсыг гүйлгэхээс сэргийлнэ
    select(next, { focus: true });
  });

  const start = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
  select(start);
}

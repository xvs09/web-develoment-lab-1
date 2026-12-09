import { ITEMS } from './data.js';
import { filterByTab, escapeHtml } from './pure.js';
import { createLikes } from './like.js';
import { initTabs } from './tabs.js';
import { createLightbox } from './lightbox.js';
import { initEcho } from './echo.js';

const $ = (id) => document.getElementById(id);
const grid = $('grid');
const totalEl = $('like-total');
const likes = createLikes();
const lightbox = createLightbox($('lightbox'));

let tab = 'all';
let visible = ITEMS;

function cardHtml(it) {
  const id = escapeHtml(it.id);
  const title = escapeHtml(it.title);
  const liked = likes.has(it.id);
  return `<li class="card">
  <button type="button" class="thumb" data-open="${id}" aria-label="Томоор харах: ${title}">
    <img src="${escapeHtml(it.src)}" alt="${escapeHtml(it.alt)}" width="400" height="300">
  </button>
  <div class="card-body">
    <span>${title}</span>
    <button type="button" class="like" data-like="${id}" aria-pressed="${liked}" aria-label="Like: ${title}"><span aria-hidden="true">♥</span> Like</button>
  </div>
</li>`;
}

/** innerHTML-ээр DOM-ийг дахин үүсгэдэг тул focus алдагдана -> selector өгвөл буцааж онооно. */
function render(focusSelector) {
  visible = filterByTab(ITEMS, tab);
  grid.innerHTML = visible.map(cardHtml).join('');
  totalEl.textContent = String(likes.total());
  if (focusSelector) grid.querySelector(focusSelector)?.focus();
}

grid.addEventListener('click', (e) => {
  const likeBtn = e.target.closest('[data-like]');
  if (likeBtn) {
    const id = likeBtn.dataset.like;
    likes.toggle(id);
    render(`[data-like="${CSS.escape(id)}"]`); // render-ийн дараа focus буцаана
    return;
  }
  const openBtn = e.target.closest('[data-open]');
  if (openBtn) {
    const i = visible.findIndex((it) => it.id === openBtn.dataset.open);
    lightbox.open(visible, i, openBtn);
  }
});

initTabs($('tabs'), (t) => { tab = t; render(); });
initEcho($('q'), $('out'), ITEMS);

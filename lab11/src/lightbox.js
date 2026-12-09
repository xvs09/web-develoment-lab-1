import { stepIndex, captionText } from './pure.js';

/** Native <dialog> + showModal(): focus trap, Esc, ::backdrop браузероос бэлэн ирнэ. */
export function createLightbox(dialog) {
  const img = dialog.querySelector('#lb-img');
  const cap = dialog.querySelector('#lb-cap');
  let items = [];
  let index = 0;
  let opener = null;

  function show() {
    const it = items[index];
    img.src = it.src;
    img.alt = it.alt;
    cap.textContent = captionText(it, index, items.length); // textContent: HTML биш текст
  }

  function step(delta) {
    index = stepIndex(index, delta, items.length);
    show();
  }

  function open(list, i, trigger) {
    if (!list.length) return;
    items = list;
    index = i;
    opener = trigger;
    show();
    dialog.showModal();
  }

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    // Escape-ийг <dialog> өөрөө хаана -> доорх 'close' event
  });
  dialog.querySelector('#lb-prev').addEventListener('click', () => step(-1));
  dialog.querySelector('#lb-next').addEventListener('click', () => step(1));
  dialog.querySelector('#lb-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // backdrop

  // Ямар замаар хаагдсан ч (Esc, товч, backdrop) focus-ийг нээсэн товч руу буцаана.
  dialog.addEventListener('close', () => {
    if (opener && opener.isConnected) opener.focus();
  });

  return { open };
}

import { createCounter, toggleInSet } from './pure.js';

/** Like-ийн төлөв: liked Set (immutable солигдоно) + нийт тоо (closure counter). */
export function createLikes() {
  let liked = new Set();
  const counter = createCounter();
  return {
    has: (id) => liked.has(id),
    total: () => counter.value(),
    /** @returns {boolean} шинэ төлөв (true = like дарагдсан) */
    toggle(id) {
      const was = liked.has(id);
      liked = toggleInSet(liked, id);
      if (was) counter.dec(); else counter.inc();
      return !was;
    },
  };
}

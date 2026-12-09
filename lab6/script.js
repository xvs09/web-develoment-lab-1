// Лаборатори 6: Theme toggle болон 3D flip card
 document.addEventListener('DOMContentLoaded', () => {
  const themeButton = document.getElementById('themeToggle');
  const flipCard = document.getElementById('flipCard');
  const flipButton = document.getElementById('flipToggle');

  // Өмнө сонгосон theme байвал сэргээнэ.
  const savedTheme = localStorage.getItem('gallery-theme');
  if (savedTheme === 'dark') setTheme('dark');

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    themeButton.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
    themeButton.setAttribute('aria-pressed', String(isDark));
  }

  themeButton.addEventListener('click', () => {
    const nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('gallery-theme', nextTheme);
  });

  function toggleFlip() {
    const flipped = flipCard.classList.toggle('is-flipped');
    flipButton.setAttribute('aria-pressed', String(flipped));
    flipButton.textContent = flipped ? 'Урд тал руу буцаах ↻' : 'Карт эргүүлэх ↻';
  }
  flipButton.addEventListener('click', toggleFlip);
  // Карт дээр дарахад мөн эргэнэ.
  flipCard.addEventListener('click', toggleFlip);
 });

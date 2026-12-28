const button = document.querySelector('#theme-btn');
const root = document.documentElement;

root.dataset.theme = localStorage.getItem('theme') || 'light';

button.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem('theme', next);
});
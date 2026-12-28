const USERNAME = 'baksuekyoung';
const NAV_CHANGE_Y = 60;
const TOP_BUTTON_Y = 300;

/* 1. 다크 모드: 클릭 → 테마 변경 → 화면 변경 */
const root = document.documentElement;
const themeButton = document.querySelector('#theme-btn');

const renderTheme = (theme) => {
  root.dataset.theme = theme;
  themeButton.textContent = theme === 'dark' ? '라이트 모드' : '다크 모드';
};

renderTheme(localStorage.getItem('theme') || 'light');

themeButton.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);
  renderTheme(next);
});

/* 2. 햄버거 메뉴 */
const menuButton = document.querySelector('#menu-btn');
const menu = document.querySelector('#menu');

menuButton.addEventListener('click', () => {
  menu.classList.toggle('active');
});

document.querySelectorAll('#menu a').forEach((link) => {
  link.addEventListener('click', () => menu.classList.remove('active'));
});

/* 3. 스크롤: 메뉴 색 변경, 맨 위로 버튼 */
const header = document.querySelector('#header');
const topButton = document.querySelector('#top-btn');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY >= NAV_CHANGE_Y);
  topButton.classList.toggle('hidden', window.scrollY < TOP_BUTTON_Y);
});

topButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* 4. 스크롤 애니메이션 */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(({ isIntersecting, target }) => {
    if (isIntersecting) {
      target.classList.add('visible');
      observer.unobserve(target);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.reveal').forEach((section) => observer.observe(section));

/* 5. 문의 폼: 입력 → 검사 → 에러 표시 */
const form = document.querySelector('#contact-form');
const success = document.querySelector('#success');
const fields = form.querySelectorAll('input, textarea');

const validate = (field) => {
  const { id, value } = field;
  const text = value.trim();
  let error = '';

  if (!text) {
    error = '필수 입력 항목입니다.';
  } else if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
    error = '이메일 형식이 올바르지 않습니다.';
  }

  document.querySelector(`#${id}-error`).textContent = error;
  return !error;
};

fields.forEach((field) => {
  field.addEventListener('input', () => {
    success.textContent = '';
    validate(field);
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const results = [...fields].map(validate);

  if (results.every(Boolean)) {
    form.reset();
    success.textContent = '입력이 확인되었습니다. (연습용이라 실제로 전송되지는 않아요)';
  }
});

/* 6. GitHub 저장소: 로딩 / 성공 / 에러 / 빈 상태 */
const statusText = document.querySelector('#status');
const retryButton = document.querySelector('#retry-btn');
const projectList = document.querySelector('#project-list');

const escapeHtml = (text) => text
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const createCard = ({ name, description, language, stargazers_count: stars, html_url: url }) => `
  <article class="card">
    <h3>${escapeHtml(name)}</h3>
    <p>${escapeHtml(description || '설명이 없습니다.')}</p>
    <p>${escapeHtml(language || '기타')} · ★ ${stars}</p>
    <a href="${url}" target="_blank" rel="noopener">저장소 보기</a>
  </article>
`;

const renderProjects = ({ status, repos = [] }) => {
  const messages = {
    loading: '로딩 중...',
    error: '프로젝트를 불러올 수 없습니다',
    empty: '표시할 프로젝트가 없습니다',
    success: '',
  };

  statusText.textContent = messages[status];
  retryButton.classList.toggle('hidden', status !== 'error');
  projectList.innerHTML = repos.map(createCard).join('');
};

const loadProjects = async () => {
  renderProjects({ status: 'loading' });

  try {
    const response = await fetch(`https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=6`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const repos = data.filter(({ fork }) => !fork);
    renderProjects({ status: repos.length ? 'success' : 'empty', repos });
  } catch (error) {
    console.error(error);
    renderProjects({ status: 'error' });
  }
};

retryButton.addEventListener('click', loadProjects);
loadProjects();

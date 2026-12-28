const USERNAME = 'baksuekyoung';
const NAV_CHANGE_Y = 60;
const TOP_BUTTON_Y = 300;
// Formspree 주소를 넣으면 실제로 메일이 전송됩니다. (비워두면 검사만 합니다)
const FORM_ENDPOINT = '';

/* 1. 다크 모드: 클릭 → 테마 변경 → 화면 변경 */
const root = document.documentElement;
const themeButton = document.querySelector('#theme-btn');

const renderTheme = (theme) => {
  root.dataset.theme = theme;
  themeButton.textContent = theme === 'dark' ? '라이트 모드' : '다크 모드';
};

// 저장한 설정이 없으면 시스템 설정을 따름
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
renderTheme(localStorage.getItem('theme') || (systemDark.matches ? 'dark' : 'light'));

systemDark.addEventListener('change', ({ matches }) => {
  if (!localStorage.getItem('theme')) renderTheme(matches ? 'dark' : 'light');
});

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

const sendForm = async () => {
  if (!FORM_ENDPOINT) {
    form.reset();
    success.textContent = '입력이 확인되었습니다. (연습용이라 실제로 전송되지는 않아요)';
    return;
  }

  success.textContent = '전송 중...';
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    form.reset();
    success.textContent = '메시지를 보냈습니다. 감사합니다!';
  } catch (error) {
    console.error(error);
    success.textContent = '전송하지 못했습니다. 잠시 후 다시 시도해 주세요.';
  }
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const results = [...fields].map(validate);
  if (results.every(Boolean)) sendForm();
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

const spinner = document.querySelector('#spinner');
const filters = document.querySelector('#filters');

// 상태: 요청 결과와 선택한 언어
const state = { status: 'loading', repos: [], filter: '전체' };

const getLanguage = ({ language }) => language || '기타';

const renderProjects = () => {
  const { status, repos, filter } = state;
  const messages = {
    loading: '로딩 중...',
    error: '프로젝트를 불러올 수 없습니다',
    empty: '표시할 프로젝트가 없습니다',
    success: '',
  };

  statusText.textContent = messages[status];
  spinner.classList.toggle('hidden', status !== 'loading');
  retryButton.classList.toggle('hidden', status !== 'error');

  const languages = status === 'success' ? ['전체', ...new Set(repos.map(getLanguage))] : [];
  filters.innerHTML = languages.map((language) => `
    <button type="button" data-language="${escapeHtml(language)}" class="${language === filter ? 'active' : ''}">${escapeHtml(language)}</button>
  `).join('');

  const visible = repos.filter((repo) => filter === '전체' || getLanguage(repo) === filter);
  projectList.innerHTML = visible.map(createCard).join('');
};

const setState = (changes) => {
  Object.assign(state, changes);
  renderProjects();
};

filters.addEventListener('click', ({ target }) => {
  const { language } = target.dataset;
  if (language) setState({ filter: language });
});

const loadProjects = async () => {
  setState({ status: 'loading', repos: [], filter: '전체' });

  try {
    const response = await fetch(`https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=12`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const repos = data.filter(({ fork }) => !fork);
    setState({ status: repos.length ? 'success' : 'empty', repos });
  } catch (error) {
    console.error(error);
    setState({ status: 'error' });
  }
};

retryButton.addEventListener('click', loadProjects);
loadProjects();

/* 7. 타이핑 효과 */
const title = document.querySelector('#typing');
const fullText = title.textContent;

const type = (length = 0) => {
  title.textContent = fullText.slice(0, length);
  if (length < fullText.length) setTimeout(() => type(length + 1), 100);
};

type();

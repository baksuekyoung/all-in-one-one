# 박수경 포트폴리오

HTML, CSS, JavaScript만으로 만든 반응형 자기소개 웹페이지입니다.

## 배포 주소
https://baksuekyoung.github.io/all-in-one-one/portfolio/

## 사용 기술
HTML5, CSS3 (Flexbox, Grid), JavaScript (ES6+), GitHub API, GitHub Pages

## 주요 기능
- 다크 모드 (localStorage 저장)
- 모바일 햄버거 메뉴, 부드러운 스크롤
- 스크롤 60px 이상: 상단 메뉴 배경색 변경
- 스크롤 300px 이상: 맨 위로 버튼 표시
- 스크롤 애니메이션 (Intersection Observer, threshold 0.2)
- 문의 폼 유효성 검사
- 언어별 프로젝트 필터, 타이핑 효과, 시스템 다크 모드 감지
- GitHub 저장소 목록 (로딩 / 성공 / 에러 / 빈 상태)

## 폴더 구조
- `index.html`: 화면 구조
- `css/style.css`: 디자인, 반응형
- `js/main.js`: 동작
- `images/`: 사진, 스크린샷

## 설계 설명
**시맨틱 태그**: 태그 이름만 봐도 역할을 알 수 있고 검색엔진과 화면 읽기 프로그램에도 도움이 됩니다. 상단 메뉴는 `header`와 `nav`, 본문은 `main`, 주제별 구역은 `section`, 저장소 카드 하나는 `article`, 하단은 `footer`로 나눴습니다.

**Flexbox와 Grid**: Flexbox는 한 방향 배치에 알맞아 상단 메뉴와 기술 목록에 썼습니다. Grid는 행과 열을 함께 다루므로 프로젝트 카드에 썼고, `auto-fit`과 `minmax`로 화면 너비에 따라 열 개수가 바뀝니다.

**DOM과 이벤트**: `querySelector`로 요소를 찾고 `addEventListener`로 이벤트를 연결한 뒤, 함수 안에서 글자나 클래스를 바꿉니다.

**ES6 문법**: 화살표 함수는 함수를 짧게 씁니다. 구조분해 할당은 객체에서 필요한 값만 꺼냅니다. `map`은 저장소 데이터를 카드로 바꾸고, `filter`는 조건에 맞는 것만 남깁니다.

**비동기 처리**: `fetch`로 요청하고 `await`로 응답을 기다립니다. 상태를 `loading`, `success`, `empty`, `error`로 나눠 화면을 바꾸고, 실패는 `try/catch`로 처리합니다.

**상태 흐름** (이벤트 → 상태 변경 → 화면 업데이트)
- 다크 모드: 버튼 클릭 → `data-theme` 변경 → 색상 변경
- 프로젝트: 요청 또는 필터 클릭 → `state` 변경 → 카드 다시 그리기
- 문의 폼: 입력 → 유효성 검사 → 에러 문구 표시

## 스크린샷
### 데스크톱
![데스크톱 화면](portfolio/images/desktop.png)
### 모바일
![모바일 화면](portfolio/images/mobile.png)
### 다크 모드
![다크 모드 화면](portfolio/images/darkmode.png)

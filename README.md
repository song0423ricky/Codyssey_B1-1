# SONG YEONWOO 포트폴리오

외부 라이브러리 없이 HTML, CSS, JavaScript만으로 만든 반응형 포트폴리오입니다. 
화면의 현재 상태를 state 객체 한곳에 모아 두고, 사용자가 무언가를 하면 상태를 바꾼 다음 render 함수가 화면을 다시 그리는 구조로 만들었습니다. 
GitHub API로 제 저장소를 불러와 카드로 보여 주고, 로딩, 성공, 에러, 빈 상태를 따로 표시합니다. GitHub Pages로 배포했습니다

- 배포 URL: https://song0423ricky.github.io/Codyssey_B1-1/

## 스크린샷

### 데스크톱

![데스크톱 화면](images/desktop.png)

### 모바일

![모바일 화면](images/mobile.png)

### 다크 모드

![다크 모드 화면](images/dark.png)

## 사용 기술

| 구분 | 내용 |
|---|---|
| HTML | 시맨틱 태그, label 연결, alt 속성 |
| CSS | CSS 변수, Flexbox, Grid, 미디어 쿼리(모바일 퍼스트) |
| JavaScript | DOM 조작, 이벤트 처리, fetch, async/await, Intersection Observer |
| API | GitHub REST API |
| 도구 | VS Code, Live Server, Git, GitHub Pages |

## 주요 기능

- **반응형 레이아웃**: 모바일, 태블릿, 데스크톱에 맞춰 배치가 바뀝니다.
- **다크 모드**: 버튼으로 테마를 바꾸고, 새로고침해도 유지됩니다.
- **햄버거 메뉴**: 좁은 화면에서 버튼을 눌러 메뉴를 열고 닫습니다.
- **스크롤 효과**: 메뉴를 누르면 부드럽게 이동하고, 내용이 화면에 들어오면 나타납니다.
- **맨 위로 버튼**: 아래로 내려가면 나타나고, 누르면 맨 위로 이동합니다.
- **GitHub 프로젝트 목록**: 저장소를 불러와 카드로 보여 줍니다. 포크한 저장소는 제외합니다.
- **문의 폼 검사**: 빈칸과 이메일 형식을 검사해 입력 칸 아래에 오류를 표시합니다. 입력 검사까지만 하며, 실제 메일은 보내지 않습니다.

## 기준값

| 항목 | 값 |
|---|---|
| 상단 바 배경이 바뀌는 위치 | 스크롤 60px 이상 |
| 맨 위로 버튼이 나타나는 위치 | 스크롤 300px 이상 |
| 스크롤 애니메이션 threshold | 0.2 (요소가 20% 보일 때) |
| 브레이크포인트 | 768px(태블릿), 1024px(데스크톱) |

## 상태 → 렌더링 흐름

화면이 기억해야 하는 값은 `js/main.js`의 `state` 객체 하나에 모았습니다.

| 이벤트 | 상태 변경 | 화면 업데이트 |
|---|---|---|
| 테마 버튼 클릭 | `state.theme` | `renderTheme()`이 전체 색을 바꿈 |
| 햄버거 버튼 클릭 | `state.isMenuOpen` | `renderMenu()`가 메뉴를 열고 닫음 |
| 폼 입력, 제출 | `state.formErrors` | `renderForm()`이 오류 문구를 표시하거나 숨김 |
| 페이지 접속, 다시 시도 클릭 | `state.projectStatus` | `renderProjects()`가 아래 네 화면 중 하나를 그림 |

### GitHub API 상태

| 상태 | 화면 |
|---|---|
| 로딩 | 스피너와 "로딩 중..." |
| 성공 | 프로젝트 카드 목록 |
| 에러 | "프로젝트를 불러올 수 없습니다."와 다시 시도 버튼 |
| 빈 상태 | "표시할 프로젝트가 없습니다." |

인증 없이 호출하므로 시간당 60회 제한이 있습니다. 한도를 넘어 403 응답이 오면 에러 화면이 나옵니다.

## 설계 이유

### addEventListener를 쓴 이유

| 비교 | onclick 속성 | addEventListener |
|---|---|---|
| 코드 위치 | HTML 안에 동작이 섞임 | JavaScript 파일에 모임 |
| 같은 이벤트에 연결할 함수 | 하나만 가능 | 여러 개 가능 |

구조(HTML)와 동작(JavaScript)을 나누고, 한 요소에 여러 동작을 연결할 수 있어서 addEventListener를 썼습니다.

### 모바일 퍼스트로 작성한 이유

좁은 화면에서는 꼭 필요한 내용부터 정리하게 됩니다. 기본 스타일을 모바일용으로 쓰고 넓은 화면에서 달라지는 부분만 `min-width`로 더하면, 덮어쓰는 코드가 줄어듭니다.

| 화면 폭 | 달라지는 점 |
|---|---|
| 767px 이하 | 메뉴를 숨기고 햄버거 버튼을 표시, 사진과 소개 글을 위아래로 배치 |
| 768px 이상 | 메뉴를 가로로 표시, 사진과 소개 글을 나란히 배치 |
| 1024px 이상 | 메뉴 간격, 첫 화면 제목 크기, 구역 여백을 키움 |

### Flexbox와 Grid를 나눠 쓴 이유

메뉴는 한 줄로 정렬하면 되어 Flexbox를, 프로젝트 카드는 행과 열을 함께 맞춰야 해서 Grid를 썼습니다.

### CSS 변수를 쓴 이유

색, 글꼴, 간격을 `:root`에 모아 한 곳만 고치면 전체에 적용됩니다. 다크 모드도 같은 이름의 색 변수만 바꿔 만들었습니다.

### 시맨틱 태그를 고른 기준

| 태그 | 쓴 곳 |
|---|---|
| header, nav | 상단 영역과 이동 메뉴 |
| main, section | 핵심 내용과 제목이 있는 주제별 구역 |
| article | 따로 떼어도 뜻이 통하는 프로젝트 카드 |
| footer | 저작권과 소셜 링크 |

## 폴더 구조

```text
Codyssey_B1-1/
├─ index.html       페이지의 내용과 구조
├─ css/style.css    색, 배치, 반응형
├─ js/main.js       이벤트, 상태, API 호출
├─ images/          프로필 사진과 스크린샷
└─ README.md
```

## 실행 방법

1. 저장소를 내려받아 VS Code로 폴더를 엽니다.
2. `index.html`을 마우스 오른쪽 버튼으로 누르고 **Open with Live Server**를 선택합니다.

## 상태별 화면 확인 방법

배포된 사이트에서 개발자 도구의 Console을 열고(Windows는 `F12`, Mac은 `Cmd + Option + J`) 한 줄씩 입력하면 Projects 영역의 화면이 바뀝니다. 새로고침하면 원래대로 돌아옵니다.

```js
state.projectStatus = 'loading'; renderProjects(); // 로딩 상태로 바꾸고 화면을 다시 그림, 도는 동그라미와 "로딩 중..."이 보임
state.projectStatus = 'error'; renderProjects(); // 에러 상태로 바꿈, "프로젝트를 불러올 수 없습니다."와 다시 시도 버튼이 보임
state.projectStatus = 'empty'; renderProjects(); // 빈 상태로 바꿈, "표시할 프로젝트가 없습니다."가 보임
loadProjects(); // GitHub에서 실제로 다시 불러옴, 원래 카드 화면으로 돌아옴
```

// ===== 4단계 설정값과 상태 =====
const GITHUB_USERNAME = 'song0423ricky'; // 프로젝트를 불러올 GitHub 아이디, 바뀌지 않는 설정값은 대문자와 밑줄로 이름을 짓는 관습이 있음, 아이디가 다르면 여기를 고침
const SCROLL_TOP_POINT = 300; // 맨 위로 버튼이 나타나는 스크롤 위치, 숫자를 코드 곳곳에 직접 쓰지 않고 이름을 붙이면, 무슨 숫자인지 알 수 있고 고치기도 쉬움
const NAV_CHANGE_POINT = 60; // 위쪽 막대의 배경이 바뀌는 위치
const REVEAL_THRESHOLD = 0.2; // 요소가 화면에 얼마나 들어와야 나타날지 정함, 0.2는 20%, 이 세 기준값은 README에도 적어야 함

const state = { // 화면의 현재 상태를 한곳에 모은 객체, 이 페이지의 기억 창고, 앞으로 모든 기능은 이 값을 바꾼 다음 화면을 다시 그림
  isMenuOpen: false, // 휴대폰 메뉴가 열려 있는지 기억함, 처음에는 닫혀 있으므로 false, 객체 안에서는 이름: 값 뒤에 쉼표를 찍음
  scrollY: 0, // 얼마나 아래로 내려왔는지 기억함, Y는 세로 방향
  theme: 'light', // 지금 밝은 화면인지 어두운 화면인지 기억함
  formErrors: { name: '', email: '', message: '' }, // 폼의 세 칸에 각각 어떤 오류가 있는지 기억함, 빈 문자열('')은 오류가 없다는 뜻, 객체 안에 또 객체를 넣을 수 있음
  formNotice: '', // 폼 아래에 보여 줄 결과 문구
  projectStatus: 'loading', // 프로젝트를 불러오는 일이 어디까지 왔는지 기억함, 로딩 중, 성공, 에러, 비어 있음의 네 가지
  projects: [], // GitHub에서 받은 프로젝트 목록, 아직 받지 않아서 빈 배열
};

// ===== 5-1 햄버거 메뉴 =====
const menuButton = document.querySelector('#menu-button'); // id가 menu-button인 요소를 HTML에서 찾아 menuButton이라는 이름을 붙임, 매번 찾지 않고 이 이름으로 부를 수 있음
const navMenu = document.querySelector('#nav-menu'); // 같은 방법으로 메뉴 목록을 찾음

const renderMenu = () => { // 상태를 보고 메뉴를 그리는 함수, render는 "그리다"라는 뜻, 여기서는 만들기만 하고, 실행은 아래에서 renderMenu()라고 불러야 됨
  navMenu.classList.toggle('active', state.isMenuOpen); // toggle의 두 번째 값이 true면 active를 붙이고 false면 뗌, active가 붙으면 3-2에서 만든 CSS 규칙 때문에 메뉴가 보임
  menuButton.textContent = state.isMenuOpen ? '✕' : '☰'; // 조건 ? A : B는 "조건이 참이면 A, 아니면 B"라는 뜻이고 삼항 연산자라고 부름, 열려 있으면 ✕, 닫혀 있으면 ☰을 보여 줌
  menuButton.setAttribute('aria-expanded', state.isMenuOpen); // HTML 속성의 값을 바꿈, 화면 낭독기에 메뉴가 열렸는지 알려 줌
};

menuButton.addEventListener('click', () => { // "이 버튼이 클릭되면 다음 일을 해"라고 예약함, click이 이벤트의 이름이고, 뒤의 화살표 함수가 할 일
  state.isMenuOpen = !state.isMenuOpen; // 느낌표(!)는 반대로 뒤집음, 닫혀 있었으면(false) 열림(true)이 됨, = 기호는 "같다"가 아니라 "오른쪽 값을 왼쪽에 넣는다"는 뜻
  renderMenu(); // 바뀐 상태로 메뉴를 다시 그림, 이벤트 → 상태 → 화면의 흐름이 여기서 완성됨
});

// ===== 5-2 부드러운 스크롤 =====
const anchorLinks = document.querySelectorAll('a[href^="#"]'); // href가 #으로 시작하는(^=) 링크를 모두 찾음, 결과는 여러 개가 담긴 목록

anchorLinks.forEach((link) => { // forEach는 목록을 처음부터 끝까지 하나씩 꺼내 같은 일을 함, 꺼낸 링크 하나를 link라고 부름, 출석을 한 명씩 부르는 것과 같음
  link.addEventListener('click', (event) => { // 링크마다 클릭을 기다림, event에는 방금 일어난 클릭에 대한 정보가 담김
    event.preventDefault(); // prevent는 막다, default는 기본값, 링크를 누르면 순간 이동하는 브라우저의 원래 동작을 막음
    const target = document.querySelector(link.getAttribute('href')); // 링크의 href 값(예: #about)을 읽어서 그 id를 가진 구역을 찾음
    state.isMenuOpen = false; // 휴대폰에서 메뉴를 눌러 이동했으면 메뉴를 닫음, 이어지는 renderMenu()가 화면에 반영함
    renderMenu();
    target.scrollIntoView({ behavior: 'smooth' }); // 그 구역이 보이는 곳까지 스크롤함, smooth는 부드럽게라는 뜻
  });
});

// ===== 5-3, 5-4 맨 위로 버튼과 위쪽 막대 =====
const header = document.querySelector('#header'); // 위쪽 막대를 찾음
const scrollTopButton = document.querySelector('#scroll-top-button'); // 맨 위로 버튼을 찾음

const renderScroll = () => { // 스크롤 위치에 맞게 두 요소를 그리는 함수
  header.classList.toggle('scrolled', state.scrollY >= NAV_CHANGE_POINT); // >=는 "크거나 같다", 60px 이상 내려왔으면 결과가 true라서 scrolled가 붙고 배경색이 바뀜
  scrollTopButton.classList.toggle('visible', state.scrollY >= SCROLL_TOP_POINT); // 300px 이상 내려왔으면 visible이 붙어 버튼이 나타남
};

window.addEventListener('scroll', () => { // window는 브라우저 창 전체, 창이 스크롤될 때마다 실행함
  state.scrollY = window.scrollY; // 브라우저가 알려 주는 현재 위치를 상태에 옮겨 적음
  renderScroll();
});

scrollTopButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' }); // 맨 위(top: 0)로 부드럽게 올라감
});

// ===== 5-5 다크 모드 =====
const themeButton = document.querySelector('#theme-button'); // 다크 모드 버튼을 찾음

const renderTheme = () => { // 테마 상태를 화면에 그리는 함수
  document.documentElement.setAttribute('data-theme', state.theme); // document.documentElement는 html 태그, 여기에 data-theme="dark"가 붙으면 3-1의 다크 모드 변수로 바뀌어 화면 전체의 색이 달라짐
  themeButton.textContent = state.theme === 'dark' ? '라이트 모드' : '다크 모드'; // ===는 양쪽이 같은지 비교함, =(넣기)와 헷갈리지 말 것, 버튼에는 누르면 바뀔 모드의 이름을 보여 줌
};

themeButton.addEventListener('click', () => { // 버튼이 클릭되기를 기다림
  state.theme = state.theme === 'dark' ? 'light' : 'dark'; // 지금 dark면 light로, 아니면 dark로 바꿈, 오른쪽을 먼저 계산한 뒤 왼쪽에 넣음
  localStorage.setItem('theme', state.theme); // 창고에 theme이라는 이름으로 현재 값을 저장함
  renderTheme(); // 바뀐 테마로 화면을 다시 그림
});

state.theme = localStorage.getItem('theme') ?? 'light'; // 페이지를 열 때 저장된 값을 꺼냄, ??는 "왼쪽 값이 없으면 오른쪽 값을 써"라는 뜻, 처음 방문한 사람은 저장된 값이 없으므로 light가 됨
renderTheme(); //-> 저장된 테마로 화면그리거, 이거없으면 다크태마 안생김  

// ===== 5-6 스크롤 애니메이션 =====
const revealObserver = new IntersectionObserver( // new는 새로 하나 만든다는 뜻, 안내원 역할을 할 감시자를 만듦
  (entries) => { // 변화가 생기면 실행할 함수, entries에는 변화가 생긴 요소들의 소식이 목록으로 들어옴
    entries.forEach((entry) => { // 소식을 하나씩 꺼내 확인함
      if (entry.isIntersecting) { // if는 "만약 ~라면", 괄호 안이 true일 때만 중괄호 안을 실행함, isIntersecting은 화면에 들어왔는지를 나타냄
        entry.target.classList.add('visible'); // 들어온 요소에 visible을 붙임, CSS 때문에 스르르 나타남
        revealObserver.unobserve(entry.target); // 한 번 나타난 요소는 더 지켜볼 필요가 없으므로 감시를 끝냄
      }
    });
  },
  { threshold: REVEAL_THRESHOLD } // 요소가 20% 보였을 때 알려 달라는 설정
);

const observeReveals = () => { // 지켜볼 요소를 등록하는 함수, 7단계에서 카드를 만든 뒤에도 다시 씀
  const hiddenElements = document.querySelectorAll('.reveal:not(.visible)'); // :not( )은 "~가 아닌 것", reveal이 있으면서 아직 visible이 없는 요소만 찾음
  hiddenElements.forEach((element) => revealObserver.observe(element)); // 찾은 요소를 하나씩 감시자에게 맡김
};

observeReveals(); // 페이지를 열었을 때 한 번 실행함

// ===== 6단계 문의 폼 =====
const contactForm = document.querySelector('#contact-form'); // 문의 폼을 찾음
const formNotice = document.querySelector('#form-notice'); // 결과 문구가 들어갈 자리를 찾음

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // 이메일 모양의 규칙, ^는 시작, $는 끝, [^\s@]+는 "공백과 @가 아닌 글자 한 개 이상", \.은 점, 합치면 "글자@글자.글자", 외울 필요는 없음
const REQUIRED_MESSAGES = { // 칸이 비었을 때 보여 줄 문구를 칸 이름별로 모아 둔 객체
  name: '이름을 입력해 주세요.',
  email: '이메일을 입력해 주세요.',
  message: '메시지를 입력해 주세요.',
};

const validateField = (fieldName, value) => { // 칸의 이름과 입력값을 재료로 받아 검사하는 함수, 문제가 있으면 오류 문구를, 없으면 빈 문자열을 돌려줌
  const trimmedValue = value.trim(); // trim()은 앞뒤 공백을 잘라 냄, 띄어쓰기만 입력한 경우도 빈칸으로 볼 수 있음
  if (trimmedValue === '') { // 공백을 뺐더니 아무것도 없다면 빈칸, 그 칸의 문구를 돌려주고 함수가 여기서 끝남, REQUIRED_MESSAGES[fieldName]은 객체에서 이름으로 값을 꺼내는 방법
    return REQUIRED_MESSAGES[fieldName];
  }
  if (fieldName === 'email' && !EMAIL_PATTERN.test(trimmedValue)) { // &&는 "그리고", 이메일 칸이고, 규칙에 맞지 않으면(!) 형식 오류를 돌려줌, test()는 규칙에 맞는지 true나 false로 알려 줌
    return '이메일 형식이 올바르지 않습니다. 예: name@example.com';
  }
  return ''; // 여기까지 왔으면 문제가 없는 것
};

const renderForm = () => { // 오류 상태를 보고 화면을 그리는 함수
  Object.entries(state.formErrors).forEach(([fieldName, errorText]) => { // 객체를 [이름, 값] 쌍의 배열로 바꿔 하나씩 꺼냄, 괄호 안의 [fieldName, errorText]는 두 값을 각각 변수로 받는 구조분해 할당
    const input = document.querySelector(`#${fieldName}`); // 템플릿 리터럴로 '#name' 같은 선택자를 만들어 입력 칸을 찾음
    const errorElement = document.querySelector(`#${fieldName}-error`); // 그 칸의 오류 문구 자리를 찾음, 예를 들면 #name-error
    if (errorText !== '') { // !==는 "같지 않다", 오류 문구가 비어 있지 않으면, 즉 오류가 있으면
      input.classList.add('invalid'); // add는 class를 붙임, invalid가 붙으면 CSS 때문에 테두리가 붉어짐
    } else { // else는 "그렇지 않으면", 즉 오류가 없으면
      input.classList.remove('invalid'); // remove는 class를 뗌, 붉은 테두리가 원래대로 돌아옴
    }
    errorElement.textContent = errorText; // 오류 문구를 화면에 넣음, 빈 문자열이면 문구가 사라짐
  });
  formNotice.textContent = state.formNotice; // 결과 문구도 상태에 맞게 바꿈
};

contactForm.addEventListener('input', (event) => { // input 이벤트는 글자를 하나 칠 때마다 생김, 버블링 덕분에 폼에 한 번만 붙이면 세 칸을 모두 지켜볼 수 있음
  const { name, value } = event.target; // event.target은 지금 입력 중인 칸, 거기서 칸의 이름과 입력값만 꺼냄
  state.formErrors[name] = validateField(name, value); // 검사한 결과를 그 칸의 오류 상태에 저장함
  state.formNotice = ''; // 다시 입력을 시작했으므로 이전 결과 문구를 지움
  renderForm(); // 바뀐 오류 상태를 화면에 보여 줌
});

contactForm.addEventListener('submit', (event) => { // 보내기 버튼을 누르거나 Enter를 치면 실행됨
  event.preventDefault(); // 5-2에서 본 것과 같음, 여기서는 페이지가 새로 열리는 동작을 막음
  const formData = new FormData(contactForm); // 폼에 입력한 값을 한꺼번에 담음, HTML에서 붙인 name으로 꺼낼 수 있음

  Object.keys(state.formErrors).forEach((fieldName) => { // 객체에서 이름만 꺼냄, name, email, message를 하나씩 검사함
    state.formErrors[fieldName] = validateField(fieldName, formData.get(fieldName));
  });

  const hasError = Object.values(state.formErrors).some((errorText) => errorText !== ''); // Object.values는 값만 꺼내고, some은 "하나라도 조건에 맞는가?"를 알려 줌, 오류 문구가 하나라도 있으면 true
  if (hasError) { // 오류가 있으면 화면에 보여 주고 return으로 끝냄, 아래의 성공 코드는 실행되지 않음
    state.formNotice = '';
    renderForm();
    return;
  }

  state.formNotice = '문의 내용이 확인되었습니다. 감사합니다!'; // 모든 검사를 통과했을 때의 문구, 이 단계에서는 검사만 하고 실제 이메일은 보내지 않음, 이메일 전송은 9-4에서 붙임
  renderForm();
  contactForm.reset(); // 입력 칸을 모두 비움
});

// ===== 7-1 상태에 따라 화면 그리기 =====
const projectGrid = document.querySelector('#project-grid'); // 카드를 넣을 빈자리를 찾음

const escapeHtml = (text) => { // 글자를 안전하게 바꾸는 함수, 외부에서 온 글자에 HTML 태그가 섞여 있으면 브라우저가 진짜 태그로 읽어 나쁜 코드가 실행될 수 있음, 이런 공격을 XSS라고 함
  const box = document.createElement('div'); // 화면에는 붙이지 않는 임시 div를 하나 만듦
  box.textContent = text; // textContent로 넣으면 태그도 그냥 글자로 취급됨
  return box.innerHTML; // 다시 꺼내면 < 같은 기호가 안전한 표기로 바뀌어 있음
};

const createCard = (project) => { // 프로젝트 정보 하나를 받아 카드 HTML 하나를 만드는 함수, 앞에서 말한 붕어빵 틀이 이것
  const { name, description, html_url, language, stargazers_count } = project; // GitHub이 주는 많은 정보 중에서 필요한 다섯 개만 꺼냄, 이름, 설명, 주소, 언어, 별 개수
  // 백틱으로 감싸면 여러 줄의 HTML을 문자열로 쓸 수 있음, ${ } 자리에 실제 값이 들어감, 이 안은 전부 글자라서 // 주석을 쓰면 화면에 그대로 보임, 그래서 이 줄만 주석을 윗줄에 달아야 함
  return `
    <div class="reveal">
      <article class="card">
        <h3>${escapeHtml(name)}</h3>
        <p>${escapeHtml(description ?? '설명이 아직 없습니다.')}</p>
        <p class="card-info">${escapeHtml(language ?? '언어 정보 없음')} · ★ ${stargazers_count}</p>
        <a href="${html_url}">GitHub에서 보기</a>
      </article>
    </div>
  `;
};

const renderProjects = () => { // 상태를 보고 네 가지 화면 중 하나를 그리는 함수
  if (state.projectStatus === 'loading') { // 불러오는 중이면 빙글빙글 도는 동그라미와 "로딩 중..."을 넣음, 그리고 return으로 끝내서 아래 코드는 실행하지 않음
    projectGrid.innerHTML = `
      <div class="project-status">
        <div class="spinner"></div>
        <p>로딩 중...</p>
      </div>
    `;
    return;
  }

  if (state.projectStatus === 'error') { // 실패했으면 안내 문구와 다시 시도 버튼을 넣음, 사용자가 막막하지 않게 다음 행동을 알려 줌
    projectGrid.innerHTML = `
      <div class="project-status">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <button class="button retry-button" type="button">다시 시도</button>
      </div>
    `;
    return;
  }

  if (state.projectStatus === 'empty') { // 성공했지만 보여 줄 것이 없는 경우, 이 안내가 없으면 고장 난 것처럼 보임
    projectGrid.innerHTML = '<p class="project-status">표시할 프로젝트가 없습니다.</p>';
    return;
  }

  projectGrid.innerHTML = state.projects.map(createCard).join(''); // 여기까지 왔으면 성공, map이 프로젝트마다 createCard를 실행해 카드 배열을 만들고, join('')이 하나의 긴 문자열로 이어 붙임, 그것을 빈자리에 넣으면 화면에 카드가 나타남
  observeReveals(); // 새로 만든 카드도 스크롤 애니메이션이 되도록 감시자에게 맡김
};

// ===== 7-2 데이터 요청하기 =====
const loadProjects = async () => { // 프로젝트를 불러오는 함수, 안에서 await를 쓰려고 async를 붙였음
  state.projectStatus = 'loading'; // 요청을 보내기 전에 먼저 로딩 상태로 바꿈
  renderProjects(); // 로딩 화면을 그림, 응답이 올 때까지 이 화면이 보임

  try { // 실패할 수 있는 일을 이 안에 넣음
    const url = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`; // 요청을 보낼 주소, 물음표 뒤는 추가 조건, sort=updated는 최근에 바뀐 순서로, per_page=100은 한 번에 100개까지 달라는 뜻
    const response = await fetch(url); // 요청을 보내고 응답이 올 때까지 기다림
    if (!response.ok) { // 중요한 부분, fetch는 403이나 404를 받아도 실패라고 여기지 않음, 인터넷이 끊긴 것처럼 응답 자체가 없을 때만 실패함, 그래서 ok가 아닌지 직접 확인함
      throw new Error(`GitHub API 오류: ${response.status}`); // throw는 던진다는 뜻, 일부러 오류를 만들어 아래의 catch로 보냄
    }

    const repos = await response.json(); // 응답 상자(JSON)를 풀어 JavaScript 배열로 바꿈, 이것도 시간이 걸릴 수 있어서 await를 씀
    state.projects = repos.filter((repo) => !repo.fork); // fork는 다른 사람의 저장소를 복사해 온 것, 느낌표로 뒤집어 "포크가 아닌 것"만 남김
    state.projectStatus = state.projects.length === 0 ? 'empty' : 'success'; // length는 배열의 개수, 0개면 빈 상태, 아니면 성공
  } catch (error) { // try 안에서 문제가 생기면 이리로 옴, error에는 무슨 문제인지가 담겨 있음
    console.error(error); // 개발자가 볼 수 있게 Console에 오류를 남김
    state.projectStatus = 'error'; // 에러 상태로 바꿈
  }

  renderProjects(); // 성공이든 실패든 마지막에 결과 상태로 화면을 다시 그림
};

projectGrid.addEventListener('click', (event) => { // 다시 시도 버튼은 에러가 났을 때 새로 생기므로 미리 찾아 둘 수 없음, 그래서 항상 있는 바깥 상자에 클릭을 붙임, 이 방법을 이벤트 위임이라고 함
  if (event.target.matches('.retry-button')) { // 실제로 눌린 것이 다시 시도 버튼인지 확인함, 카드를 눌렀을 때는 아무 일도 하지 않음
    loadProjects(); // 처음부터 다시 불러옴, 맨 아랫줄의 loadProjects()는 페이지를 열었을 때 한 번 실행하는 것
  }
});

loadProjects(); //loadProjects()를 불러 GitHub에 저장소 목록을 요청함, 페이지를 열자마자 실행되므로 이 줄은 맨 아래에 둠
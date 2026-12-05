/*
 * 플랫폼별 다운로드 페이지
 * 주소 뒤에 ?p=<ID> 를 붙이면 그 플랫폼용 파일과 문구가 나옵니다.
 *   예) https://mydataplz.github.io/?p=kmong
 * ID는 recovery-intake 저장소 platforms/<ID>.conf 의 파일 이름과 같아야 합니다.
 * 새 플랫폼을 추가하면 아래 PLATFORMS 에도 한 줄 추가하세요.
 *   contact: true  = 휴대폰 번호로 문자 안내
 *   contact: false = 플랫폼 메시지로 안내 (연락처 입력 없음)
 */
const PLATFORMS = {
  generic:     { name: "",          contact: true,  label: "직접 접수 (플랫폼 없음)" },
  kmong:       { name: "크몽",       contact: false },
  jaeneungnet: { name: "재능넷",     contact: false },
  agit:        { name: "재능아지트", contact: false },
  soomgo:      { name: "숨고",       contact: false },
  daangn:      { name: "당근마켓",   contact: false  },
  bunjang:     { name: "번개장터",   contact: false  },
};

const RELEASE_BASE = "https://github.com/mydataplz/download/releases/latest/download/";


/* 페이지를 다시 불러오지 않고 화면만 바꿈 (깜빡임 방지) */
const TEXT_IDS = ["page-title", "step2-fields", "step4-title", "step4-channel", "step4-method", "footer"];
const ORIGINAL = {};
TEXT_IDS.forEach(id => {
  const el = document.getElementById(id);
  if (el) ORIGINAL[id] = el.textContent;
});
const ORIGINAL_TITLE = document.title;

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function platformFromUrl() {
  const p = (new URLSearchParams(location.search).get("p") || "").toLowerCase();
  return Object.prototype.hasOwnProperty.call(PLATFORMS, p) ? p : null;
}

function render() {
  const id = platformFromUrl();
  document.getElementById("chooser").hidden = !!id;
  document.getElementById("main").hidden = !id;
  if (id) showPlatform(id);
  else document.title = ORIGINAL_TITLE, setText("page-title", ORIGINAL["page-title"]), setText("footer", ORIGINAL["footer"]);
  window.scrollTo(0, 0);
}

function go(url) {
  history.pushState(null, "", url);
  render();
}

function makePlatButton(key, text, sub) {
  const a = document.createElement("a");
  a.className = "plat-btn" + (sub ? " plat-btn-sub" : "");
  a.href = "?p=" + key;
  a.textContent = text;
  a.addEventListener("click", e => { e.preventDefault(); go("?p=" + key); });
  return a;
}

function showPlatform(id) {
  const plat = PLATFORMS[id];

  /* 이전 플랫폼 문구가 남지 않게 원래 문구로 되돌린 뒤 적용 */
  TEXT_IDS.forEach(k => setText(k, ORIGINAL[k]));
  document.title = ORIGINAL_TITLE;

  const zipName = "recovery_" + id + ".zip";
  const exeName = "recovery_" + id + ".exe";
  const dlLink = document.getElementById("download-link");
  if (dlLink) dlLink.href = RELEASE_BASE + zipName;
  setText("dl-text", zipName + " 다운로드");
  document.querySelectorAll(".zip-name").forEach(el => (el.textContent = zipName));
  document.querySelectorAll(".exe-name").forEach(el => (el.textContent = exeName));

  if (plat.name) {
    setText("page-title", plat.name + " 데이터 복구 접수");
    document.title = plat.name + " 데이터 복구 접수";
  }

  if (!plat.contact) {
    setText("step2-fields", "이름·데이터 설명");
    setText("step4-title", "완료 후 " + plat.name + " 메시지 확인");
    setText("step4-channel", plat.name + " 주문 메시지로");
    setText("step4-method", "");
    setText("footer", "개인 원격 데이터 복구 지원 안내 · 문의 및 결과 안내는 " + plat.name + " 메시지로 드립니다.");
  }
}

/* 선택 버튼 만들기 */
const grid = document.getElementById("plat-grid");
Object.keys(PLATFORMS).forEach(key => {
  if (key !== "generic") grid.appendChild(makePlatButton(key, PLATFORMS[key].name));
});
{ const fv = document.createElement("a");
  fv.className = "plat-btn"; fv.href = "en/"; fv.textContent = "Fiverr (English)";
  grid.appendChild(fv); }
grid.appendChild(makePlatButton("generic", PLATFORMS.generic.label, true));

const changeLink = document.getElementById("change-plat");
if (changeLink) changeLink.addEventListener("click", e => { e.preventDefault(); go(location.pathname); });

window.addEventListener("popstate", render);
render();

/* ---- 테마 ---- */
const themeToggleBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (themeToggleBtn) {
    themeToggleBtn.textContent = theme === "dark" ? "☀️ 라이트 모드" : "🌙 다크 모드";
  }
}

let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch (e) {}
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", next); } catch (e) {}
    applyTheme(next);
  });
}

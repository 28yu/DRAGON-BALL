// 一覧ページと詳細ページで共通して使う処理。
// 商品データは data/items.json だけを原本とし、ここでは読み込みと表示用の整形のみ行う。

const DATA_URL = "data/items.json";

// 所持状況の表示名（items.json の ownership.status の値と対応）
const OWNERSHIP_LABELS = {
  unconfirmed: t("未確認", "Unconfirmed"),
  not_owned: t("未所持", "Not owned"),
  ordered: t("購入手続き中", "Ordered"),
  owned: t("所持", "Owned"),
};

// 情報の確度（各情報項目の status の値と対応）
const FACT_STATUS_LABELS = {
  unconfirmed: t("未確認", "Unconfirmed"),
  reference: t("参考情報・要確認", "Reference (to be verified)"),
  confirmed: t("確認済み", "Verified"),
};

async function loadCollection() {
  const [res] = await Promise.all([fetch(DATA_URL, { cache: "no-cache" }), loadTranslations()]);
  if (!res.ok) throw new Error(t(`データの読み込みに失敗しました（HTTP ${res.status}）`, `Failed to load the data (HTTP ${res.status})`));
  return res.json();
}

// HTML に埋め込む文字列は必ずこの関数を通す
function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// "1996-02-01" → "1996年2月1日"、"1991-04" → "1991年4月"、"1991" → "1991年"
// 英語表示では "Feb 1, 1996"、"Apr 1991"、"1991"
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatDate(value) {
  if (!value) return "";
  const [y, m, d] = String(value).split("-");
  if (LANG === "en") {
    if (!m) return String(Number(y));
    const mon = EN_MONTHS[Number(m) - 1] || m;
    return d ? `${mon} ${Number(d)}, ${Number(y)}` : `${mon} ${Number(y)}`;
  }
  let out = `${Number(y)}年`;
  if (m) out += `${Number(m)}月`;
  if (d) out += `${Number(d)}日`;
  return out;
}

function formatYen(value) {
  if (value === null || value === undefined || value === "") return "";
  return LANG === "en" ? `¥${Number(value).toLocaleString("en-US")}` : `${Number(value).toLocaleString("ja-JP")}円`;
}

// 所持している物だけ、写真の左上に赤い三角の「所持」を付ける（メルカリの「SOLD」のような形）。
// 未所持・未確認は何も付けない。「所持」「未所持」の札は 2026-10-15 オーナー指示で表示しない
function ownedCorner(status) {
  return status === "owned" ? `<span class="own-corner" aria-label="${t("所持", "Owned")}"><span>${t("所持", "OWNED")}</span></span>` : "";
}

// 値が無い・未確認の項目。「未確認」の文字はオーナー指示（2026-10-05）で表示せず、横棒にする
function unconfirmedText(text = "—") {
  return `<span class="unconfirmed-text">${escapeHTML(text)}</span>`;
}

// 画像があれば最初の1枚、なければ「画像未登録」のプレースホルダー
// 所持している物は左上に三角の「所持」（ownedCorner）を重ねる
function thumbHTML(item) {
  const img = (item.images || [])[0];
  const corner = ownedCorner(item.ownership?.status);
  if (img && img.path) {
    return `<div class="thumb"><img src="${escapeHTML(img.path)}" alt="${escapeHTML(tx(img.caption) || tx(item.title))}" loading="lazy">${referenceLabel(img)}${corner}</div>`;
  }
  return `<div class="thumb"><span class="thumb-placeholder">${t("画像未登録", "No image yet")}</span>${corner}</div>`;
}

// 未所持品の参考画像（オーナーの撮影ではない画像）に付けるラベル
// 「参考画像」ラベルはオーナー指示（2026-10-05）で表示しない（データの kind: "reference" は残す）
function referenceLabel(img) {
  return "";
}

function itemURL(id) {
  return `item.html?id=${encodeURIComponent(id)}`;
}

function showLoadError(container, err) {
  const isFile = location.protocol === "file:";
  container.innerHTML = `
    <div class="notice notice-warn">
      <strong>${t("商品データを読み込めませんでした。", "Could not load the collection data.")}</strong><br>
      ${escapeHTML(err.message)}<br>
      ${isFile
        ? t("index.html をファイルとして直接開くと、ブラウザの制限でデータを読み込めません。README の「ローカルでの確認方法」に従って簡易サーバーを起動してください。", "Opening index.html directly as a file blocks loading the data. Start a local server as described in the README.")
        : t("data/items.json の書式（カンマや括弧の対応）に誤りがないか確認してください。", "Please check data/items.json for formatting errors.")}
    </div>`;
}

// 明るい／暗い配色の切り替えボタン。選んだ配色はブラウザに保存する（保存できない環境でも切り替えは動く）。
const THEME_ICONS = {
  // 押すと暗い表示になる（月）
  dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  // 押すと明るい表示になる（太陽）
  light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
};

function setupThemeToggle() {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  const root = document.documentElement;
  const render = () => {
    const dark = root.dataset.theme === "dark";
    btn.innerHTML = `${dark ? THEME_ICONS.light : THEME_ICONS.dark}<span class="theme-toggle-text">${dark ? t("明るい表示", "Light") : t("暗い表示", "Dark")}</span>`;
    btn.setAttribute("aria-pressed", String(dark));
  };
  btn.addEventListener("click", () => {
    const dark = root.dataset.theme !== "dark";
    if (dark) root.dataset.theme = "dark";
    else delete root.dataset.theme;
    try { localStorage.setItem("db-theme", dark ? "dark" : "light"); } catch (e) {}
    render();
  });
  render();
}

setupThemeToggle();

// 一覧カードに出す名前。ドラゴンボールカプセルはセクション名で分かるので、先頭のシリーズ名を省いてシリーズ名だけにする
// （正式名称 title は変えず、詳細ページではそのまま表示する）
function cardTitle(item) {
  if (item.category !== "capsule") return tx(item.title);
  if (LANG === "en") {
    const title = tx(item.title);
    const short = title.replace(/^Dragon Ball Capsule\s*[:\-–・]?\s*/i, "").replace(/^Neo\s*[:\-–]\s*/i, "Neo: ").trim();
    return short || title;
  }
  const short = item.title.replace(/^ドラゴンボールカプセル・?/, "").replace(/^ネオ\s*/, "ネオ ").trim();
  return short || item.title;
}

// シリーズのフィギュアのうち、ボーナスパーツ（"bonus": true）を除いたもの。
// 「0 / 7体」「★コンプ」「全7種セット」の数はこちらで数える（2026-10-07 オーナー指示でボーナスパーツのページを追加）
function regularFigures(series) {
  return (series.figures || []).filter((f) => !f.bonus);
}

// ドラゴンボールの絵（星の数 1〜7）。前後移動ボタン（四星球）と、トップページのカテゴリーの目印（2026-10-05 オーナー指示）で使う
const DB_STAR_POSITIONS = {
  1: [[32, 32]],
  2: [[24, 32], [40, 32]],
  3: [[32, 23], [23, 40], [41, 40]],
  4: [[23, 25], [41, 25], [23, 42], [41, 42]],
  5: [[32, 19], [20, 29], [44, 29], [25, 44], [39, 44]],
  6: [[23, 20], [41, 20], [17, 33], [47, 33], [23, 46], [41, 46]],
  7: [[32, 32], [32, 16], [45, 24], [45, 40], [32, 48], [19, 40], [19, 24]],
};
let dbBallCount = 0;
function dragonBallIcon(stars, size = 22, className = "db-icon") {
  const n = Math.min(7, Math.max(1, Number(stars) || 1));
  const scale = n <= 2 ? 0.7 : n <= 4 ? 0.5 : 0.42;
  const gid = `db-grad-${++dbBallCount}`;
  const starShapes = DB_STAR_POSITIONS[n]
    .map(([x, y]) => `<polygon transform="translate(${x} ${y}) scale(${scale})" points="0,-12 3.5,-4 12,-4 5.5,2 8,11 0,6 -8,11 -5.5,2 -12,-4 -3.5,-4"/>`)
    .join("");
  return `<svg class="${className}" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" focusable="false">
    <defs><radialGradient id="${gid}" cx="38%" cy="32%" r="70%">
      <stop offset="0" stop-color="#ffe9a8"/><stop offset=".35" stop-color="#ffb12e"/><stop offset="1" stop-color="#e2620b"/>
    </radialGradient></defs>
    <circle cx="32" cy="32" r="29" fill="url(#${gid})" stroke="#161616" stroke-width="${size < 30 ? 4 : 3}"/>
    <ellipse cx="21" cy="17" rx="9" ry="5" fill="#fff" opacity=".75" transform="rotate(-30 21 17)"/>
    <g fill="#d92d20">${starShapes}</g>
  </svg>`;
}

// ---------- 動き（アニメーション。2026-12-08 オーナー指示で A・B・C2・H・I・K を採用） ----------
// 「視差効果を減らす」（動きを減らす）設定の人には動かさない
const MOTION_OK = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

// 画面に入ったときに一度だけ class を付ける（B のバー、H のグラフなど）。入るまでは anim-wait の見た目で待つ
function revealOnView(els, cls = "anim-in") {
  const list = [...els];
  if (!MOTION_OK || !("IntersectionObserver" in window) || list.length === 0) return;
  list.forEach((el) => el.classList.add("anim-wait"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add(cls);
      io.unobserve(en.target);
    });
  }, { threshold: 0.2 });
  list.forEach((el) => io.observe(el));
}

// 数字を 0 から数え上げる（A の所持率）
function countUp(el, to, ms = 1200) {
  if (!el) return;
  if (!MOTION_OK) { el.textContent = to; return; }
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, Math.max(0, (now - t0) / ms));
    el.textContent = Math.round(to * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(step);
  };
  el.textContent = 0;
  requestAnimationFrame(step);
}

// C2：ボールに触れた・押したときにふわっと光らせる（マウスの「乗せる」は CSS で）
document.addEventListener("pointerdown", (ev) => {
  if (!MOTION_OK) return;
  const host = ev.target.closest?.("a, button");
  const ball = host?.querySelector(".db-icon, .db-ball");
  if (!ball) return;
  ball.classList.remove("db-glow");
  void ball.getBoundingClientRect();
  ball.classList.add("db-glow");
  setTimeout(() => ball.classList.remove("db-glow"), 750);
});

// K：下に読み進めると右下に出る「上へ戻る」の四星球
function setupToTop() {
  if (document.querySelector(".to-top")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "to-top";
  btn.setAttribute("aria-label", t("ページの上へ戻る", "Back to top"));
  btn.innerHTML = dragonBallIcon(4, 52, "db-icon");
  btn.hidden = true;
  document.body.appendChild(btn);
  btn.addEventListener("click", () => {
    try { window.scrollTo({ top: 0, behavior: MOTION_OK ? "smooth" : "auto" }); } catch { window.scrollTo(0, 0); }
  });
  let shown = false;
  const check = () => {
    const show = window.scrollY > Math.max(600, window.innerHeight);
    if (show === shown) return;
    shown = show;
    btn.hidden = !show;
  };
  window.addEventListener("scroll", check, { passive: true });
  check();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupToTop);
else setupToTop();

// ---------- ヘッダーの動き（2026-12-09 オーナー指示で H1・H5 を採用。見本 https://claude.ai/artifact/3DLzpaizQJ9V2H5i7KeobM ） ----------
function setupHeaderMotion() {
  const header = document.querySelector(".site-header");
  const title = header?.querySelector(".site-title");
  if (!header || !title) return;

  // H1：ロゴがドンッと登場。毎回だとうるさいので、ブラウザを開いて最初に見たページだけ
  let seen = false;
  try { seen = sessionStorage.getItem("db-intro") === "1"; sessionStorage.setItem("db-intro", "1"); } catch (e) { seen = true; }
  if (MOTION_OK && !seen) {
    // ロゴの字（Webフォント）の読み込みを待ってから動かす。0.8秒で読み込めなければ動かさない（字の形が途中で変わるため）
    const start = () => {
      const burst = document.createElement("span");
      burst.className = "logo-burst";
      burst.setAttribute("aria-hidden", "true");
      title.prepend(burst);
      header.classList.add("intro");
      setTimeout(() => { header.classList.remove("intro"); burst.remove(); }, 1600);
    };
    const ready = document.fonts?.load ? document.fonts.load('400 1em "Dela Gothic One"') : Promise.resolve();
    Promise.race([ready.then(() => "ok", () => "ng"), new Promise((r) => setTimeout(() => r("late"), 800))]).then((v) => { if (v === "ok") start(); });
  }

  // H5：元のヘッダーが画面から消えたら、細い帯のヘッダーを上に出す（右の四星球でページの上へ戻る）
  if (document.querySelector(".mini-header")) return;
  const link = title.querySelector("a");
  const bar = document.createElement("div");
  bar.className = "mini-header";
  bar.innerHTML = `<div class="container"><a class="mini-logo" href="${escapeHTML(link?.getAttribute("href") || "index.html")}">DRAGON BALL <span>COLLECTION</span></a><button type="button" class="mini-ball" aria-label="${escapeHTML(t("ページの上へ戻る", "Back to top"))}">${dragonBallIcon(4, 38, "db-icon")}</button></div>`;
  document.body.appendChild(bar);
  bar.querySelector(".mini-ball").addEventListener("click", () => {
    try { window.scrollTo({ top: 0, behavior: MOTION_OK ? "smooth" : "auto" }); } catch { window.scrollTo(0, 0); }
  });
  const setOn = (on) => {
    document.documentElement.classList.toggle("mini-on", on);
    bar.inert = !on;
  };
  setOn(false);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => setOn(!en.isIntersecting)).observe(header);
  }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupHeaderMotion);
else setupHeaderMotion();

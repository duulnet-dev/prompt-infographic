import { USES, USE, GROUPS, suited } from './uses.js';
import { LOOKS, LOOK, LOOK_GROUPS } from './looks.js';
import { sketch, thumb } from './sketch.js';
import { build, isAuto, itemsOf, topicOf, sample, DIRS, DENS, TARGETS } from './prompt.js';
import { EN_USE, EN_LOOK } from './en.js';
import { USE_NAME, LOOK_SUB, UI } from './en-names.js';
import * as Store from './store.js';
import * as Sync from './sync.js';

export const VERSION = '1.3.0';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const PATH = { grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', pen: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4', mark: 'M6 3h12v18l-6-5-6 5z', find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5', sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5', moon: 'M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10z', auto: 'M3 5h18v11H3zM8 20h8M12 16v4', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', star: 'M12 3l2.800 5.800 6.200.900-4.500 4.400 1.100 6.300L12 17.400l-5.600 3 1.100-6.300L3 9.700l6.200-.900z', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6' };
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATH[n]}"/></svg>`;

const FRESH = { id: '', use: 'versus', look: 'hand', dir: 'wide', dens: 4, topic: '', items: '', data: '', color: '', to: 'nlm', lang: '', name: '', fav: false };
let d = { ...FRESH, ...(Store.clean({ ...FRESH, id: 'x', ...Store.local.get('pi-draft', {}) }) || {}), id: Store.local.get('pi-draft', {}).id || '' };
const ui = { axis: 'use', group: '전체', lgroup: '전체', q: '', mq: '', fav: false, panel: 'text', more: false, made: !!Store.local.get('pi-draft', null) };
let view = '', ready = false;
const saveDraft = () => Store.local.set('pi-draft', d);

/* ---- 영어 버전에서는 이름과 메뉴를 "한글 | English"로 함께 보인다 ---- */
const both = (ko, en) => esc(ko) + (d.lang && en && en !== ko ? `<bdi class="bar"> | </bdi><bdi class="en" lang="en">${esc(en)}</bdi>` : '');
const bi = (ko) => both(ko, UI[ko]);
const flat2 = (ko, en) => (d.lang && en && en !== ko ? `${ko} | ${en}` : ko);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const lookEn = (id) => cap(EN_LOOK[id].name), useEn = (u) => (u.art ? lookEn(u.look) : USE_NAME[u.id][0]), useSub = (u) => (u.art ? LOOK_SUB[u.look][0] : USE_NAME[u.id][1]);

/* ---- 알림과 복사 ---- */
let tt = 0;
function toast(msg, act, fn) { const t = $('.toast'); t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button type="button">${esc(act)}</button>` : ''}`; if (act) $('button', t).onclick = () => { t.classList.remove('on'); fn(); }; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), act ? 6000 : 2600); }
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* 아래 방법으로 다시 */ }
  const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove(); return ok;
}
async function copyPrompt(p) { toast(await copy(build(p)) ? `복사했습니다. ${TARGETS[p.to].name}에 붙여 넣으세요.` : '복사하지 못했습니다. 글을 직접 선택해 복사해 주세요.'); }

/* ---- 그림은 화면에 들어올 때 그린다 ---- */
const draw = new WeakMap();
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); const f = draw.get(e.target); if (f) e.target.innerHTML = f(); } }), { rootMargin: '500px 0px' });
const lazy = (el, f) => { draw.set(el, f); io.observe(el); };
const big = (p) => sketch({ lay: USE[p.use].lay, look: LOOK[p.look], title: topicOf(p), items: itemsOf(p), dens: +p.dens, dir: p.dir, brand: p.color, lang: p.lang, label: `${topicOf(p)} 배치 미리보기` });

/* ---- 고르기 ---- */
const words = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
const pic = (u, l) => thumb(sample(u, d.lang), l, d.lang);
const hay = (u) => [u.art ? LOOK[u.look].en : `${EN_USE[u.id].name} ${EN_USE[u.id].topic}`, useEn(u), useSub(u), UI[u.g], u.name, u.hint, u.topic, u.g, LOOK[u.look].name, u.items.join(' '), u.ko].join(' ').toLowerCase();
function pickList() {
  const w = words(ui.q), hit = (t) => w.every((x) => t.includes(x));
  if (ui.axis === 'look') { return Object.entries(LOOK_GROUPS).filter(([g]) => ui.lgroup === '전체' || g === ui.lgroup).map(([g, ids]) => [g, ids.map((i) => LOOK[i]).filter((x) => hit(`${g} ${x.name} ${x.ko} ${x.en} ${EN_LOOK[x.id].name} ${LOOK_SUB[x.id]} ${UI[g]}`.toLowerCase())).map((x) => ({ k: x.id, use: demo(x), look: x.id, name: x.name, sub: x.ko.split('. ')[0], en: lookEn(x.id), es: LOOK_SUB[x.id][0] }))]).filter((x) => x[1].length); }
  return GROUPS.filter((g) => ui.group === '전체' || g === ui.group).map((g) => [g, USES.filter((u) => u.g === g && hit(hay(u))).map((u) => ({ k: u.id, use: u, look: u.look, name: u.name, sub: u.hint, en: useEn(u), es: useSub(u) }))]).filter((x) => x[1].length);
}
const demo = (l) => USE['art-' + l.id] || USES.find((u) => u.look === l.id);
function pickHTML() {
  return `<div class="hero"><div class="wrap"><div><h1>${bi('무엇을 한 장에 담을까요?')}</h1><p>용도 ${USES.length}가지와 화풍 ${LOOKS.length}가지를 섞어 인포그래픽 프롬프트를 만듭니다.</p></div><div class="find">${ic('find')}<input type="search" id="q" value="${esc(ui.q)}" placeholder="${d.lang ? '여행, 회의, 칠판 | Search' : '여행, 회의, 칠판처럼 찾아보세요'}" aria-label="용도와 화풍 찾기" autocomplete="off"></div></div></div>
  <div class="wrap pick"><div class="side"></div><div id="res" aria-live="polite"></div></div>`;
}
function pickSide() {
  $('.side').innerHTML = `<div class="seg" role="group" aria-label="고르는 방법">${[['use', '용도로'], ['look', '화풍으로']].map(([k, t]) => `<button type="button" data-axis="${k}" aria-pressed="${ui.axis === k}">${bi(t)}</button>`).join('')}</div>` + `<div class="groups" role="group" aria-label="${ui.axis === 'use' ? '용도' : '화풍'} 묶음">${(ui.axis === 'use' ? [['전체', USES.length], ...GROUPS.map((g) => [g, USES.filter((u) => u.g === g).length])] : [['전체', LOOKS.length], ...Object.entries(LOOK_GROUPS).map(([g, x]) => [g, x.length])]).map(([g, n]) => `<button type="button" data-group="${g}" aria-pressed="${(ui.axis === 'use' ? ui.group : ui.lgroup) === g}"><em>${bi(g)}</em><span>${n}</span></button>`).join('')}</div>`;
}
function pickRes() {
  const r = $('#res'), l = pickList();
  if (!l.length) { r.innerHTML = `<div class="none"><h2>${bi('찾는 것이 없습니다')}</h2><p>다른 낱말로 찾거나 전체에서 골라 보세요.</p><button type="button" class="btn" data-act="clear">${bi('전체 보기')}</button></div>`; return; }
  r.innerHTML = l.map(([g, xs]) => `<section class="sec">${g ? `<h2>${bi(g)}</h2>` : ''}<div class="grid">${xs.map((x) => `<button type="button" class="item" data-use="${ui.axis === 'use' ? x.k : ''}" data-look="${x.look}"><span class="pic"></span><b>${both(x.name, x.en)}</b><i>${both(x.sub, x.es)}</i></button>`).join('')}</div></section>`).join('');
  const flat = l.flatMap((x) => x[1]); $$('.pic', r).forEach((el, i) => lazy(el, () => pic(flat[i].use, LOOK[flat[i].look])));
}

/* ---- 만들기 ---- */
const opts = (k, xs, cls = '') => `<div class="row ${cls}">${xs.map(([v, t, s]) => `<button type="button" class="opt" data-set="${k}" data-v="${v}" aria-pressed="${String(d[k]) === String(v)}">${bi(t)}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
function makeHTML() {
  const u = USE[d.use], q = sample(u, d.lang);
  return `<div class="wrap"><div class="make" data-p="${ui.panel}">
  <div class="left" data-p="${ui.panel}">
    <div class="steps" role="group" aria-label="만들기 단계">${[['text', '내용'], ['look', '화풍'], ['shape', '모양'], ['to', '보낼 곳']].map(([k, t]) => `<button type="button" data-panel="${k}" aria-pressed="${ui.panel === k}">${bi(t)}</button>`).join('')}</div>
    <div class="now"><div><h1>${both(u.name, useEn(u))}</h1><p>${both(u.hint, useSub(u))}</p></div><a class="btn" href="#/pick">${bi('용도 바꾸기')}</a></div>
    <div class="fs text"><label for="f-topic">${bi('주제')} <span>비워 두면 AI가 알아서 정합니다</span></label><input type="text" id="f-topic" data-f="topic" maxlength="300" value="${esc(d.topic)}" placeholder="${d.lang ? 'e.g. ' : '예: '}${esc(q.topic)}">${d.lang ? '<p class="hint">그림 속 글자가 영어로 나옵니다. 한국어로 적어도 AI가 영어로 옮깁니다.</p>' : ''}</div>
    <div class="fs text"><label for="f-items">${bi('칸 이름')} <span>쉼표로 나누기, 최대 6개</span></label><input type="text" id="f-items" data-f="items" maxlength="300" value="${esc(d.items)}" placeholder="${d.lang ? 'e.g. ' : '예: '}${esc(q.items.join(', '))}"></div>
    <div class="fs text"><label for="f-data">${bi('담을 내용')} <span>있을 때만</span></label><textarea id="f-data" data-f="data" maxlength="20000" placeholder="${d.lang ? 'Paste notes or numbers and only those will be used' : '숫자나 메모를 붙여 넣으면 그 내용만 씁니다'}">${esc(d.data)}</textarea></div>
    <fieldset class="fs lk"><legend>${bi('화풍')}</legend><div class="looks"></div><button type="button" class="linkb" data-act="more"></button></fieldset>
    <fieldset class="fs shape"><legend>${bi('방향')}</legend>${opts('dir', Object.entries(DIRS).map(([k, x]) => [k, x[0], x[1]]))}</fieldset>
    <fieldset class="fs shape"><legend>${bi('정보량')}</legend>${opts('dens', Object.entries(DENS).map(([k, x]) => [k, x[0], x[1].split('.')[0]]), 'r3')}</fieldset>
    <fieldset class="fs shape"><legend>${bi('중심 색')}</legend><div class="color"><button type="button" class="opt" data-act="nocolor" aria-pressed="${!d.color}">${bi('화풍 그대로')}</button><button type="button" class="opt" data-act="color" aria-pressed="${!!d.color}">${bi('내 색으로')}</button><input type="color" data-f="color" value="${d.color || LOOK[d.look].c[0]}" aria-label="내 색 고르기"></div></fieldset>
    <fieldset class="fs to"><legend>${bi('보낼 곳')}</legend>${opts('to', Object.entries(TARGETS).map(([k, x]) => [k, x.name]))}</fieldset>
  </div>
  <div class="right"><div class="stage"><div class="sheet"></div><p></p></div>
    <section class="out"><header><h2>${bi('프롬프트')}</h2><a class="btn go" target="_blank" rel="noopener"></a><button type="button" class="btn" data-act="save"></button><button type="button" class="btn main" data-act="copy">${ic('copy')}<span>${bi('복사')}</span></button></header><pre tabindex="0" aria-label="완성된 프롬프트"></pre><footer></footer></section></div>
  <div class="cta"><button type="button" class="btn" data-act="save"></button><button type="button" class="btn main" data-act="copy">${ic('copy')}<span>${bi('프롬프트 복사')}</span></button></div>
  </div></div>`;
}
function makeLooks() {
  const u = USE[d.use], s = suited(u), rest = LOOKS.map((l) => l.id).filter((x) => !s.includes(x)); let ids = [...s, ...rest];
  if (!ui.more) { ids = ids.slice(0, 9); if (!ids.includes(d.look)) ids[8] = d.look; }
  $('.looks').innerHTML = ids.map((id) => `<button type="button" class="look" data-lk="${id}" aria-pressed="${d.look === id}"><span class="pic"></span>${s.slice(0, 3).includes(id) ? `<em>${bi('어울림')}</em>` : ''}<span>${both(LOOK[id].name, lookEn(id))}</span></button>`).join('');
  $$('.looks .pic').forEach((el, i) => lazy(el, () => pic(u, LOOK[ids[i]])));
  $('[data-act=more]').innerHTML = ui.more ? bi('간단히 보기') : both(`화풍 ${LOOKS.length}가지 모두 보기`, `Show all ${LOOKS.length} styles`);
}
function makeOut() {
  const s = $('.sheet'); if (!s) return; s.dataset.d = d.dir; s.innerHTML = big(d);
  $('.stage p').textContent = isAuto(d) && d.to !== 'mj' ? (d.to === 'nlm' ? '제목은 보기입니다. 주제는 올려 둔 자료에서 AI가 고릅니다.' : '제목은 보기입니다. 주제는 AI가 알아서 정합니다.') : '배치와 색을 보는 견본입니다. 실제 그림은 보낸 곳의 AI가 그립니다.'; $('.out pre').textContent = build(d); const t = TARGETS[d.to], go = $('.go'); go.href = t.url; go.innerHTML = both(`${t.name} 열기`, `Open ${UI[t.name] || t.name}`); $('.out footer').textContent = (d.lang && t.tipEn) || t.tip; $('.out pre').lang = d.lang || 'ko';
  $$('[data-act=save]').forEach((b) => { b.innerHTML = `<span>${bi(d.id && Store.get(d.id) ? '고친 것 저장' : '저장')}</span>`; });
}
function change(o) { d = { ...d, ...o }; saveDraft(); makeOut(); }

/* ---- 내 프롬프트 ---- */
const title = (x) => x.name || x.topic.trim() || `${flat2(USE[x.use].name, useEn(USE[x.use]))} (주제는 AI가 정함)`;
function mineHTML() { return `<div class="wrap page"><h1>${bi('내 프롬프트')}</h1><div class="barr"><div class="find">${ic('find')}<input type="search" id="mq" value="${esc(ui.mq)}" placeholder="${flat2('저장한 것에서 찾기', 'Search')}" aria-label="저장한 프롬프트 찾기" autocomplete="off"></div><div class="seg" role="group" aria-label="보기">${[[0, '전체'], [1, '즐겨찾기']].map(([k, t]) => `<button type="button" data-fav="${k}" aria-pressed="${ui.fav === !!k}">${bi(t)}</button>`).join('')}</div></div><div id="res"></div></div>`; }
function mineRes() {
  const all = Store.list(), w = words(ui.mq), l = all.filter((x) => (!ui.fav || x.fav) && w.every((q) => [title(x), useEn(USE[x.use]), lookEn(x.look), x.items, x.data, USE[x.use].name, LOOK[x.look].name].join(' ').toLowerCase().includes(q))), r = $('#res');
  if (!l.length) { r.innerHTML = all.length ? `<div class="none"><h2>${bi(ui.fav && !w.length ? '즐겨찾기가 비어 있습니다' : '찾는 것이 없습니다')}</h2><p>${ui.fav && !w.length ? '자주 쓰는 프롬프트의 별을 누르면 여기에 모입니다.' : '다른 낱말로 찾아보세요.'}</p></div>` : `<div class="none"><h2>${bi('아직 저장한 프롬프트가 없습니다')}</h2><p>만들기에서 저장을 누르면 여기에 모입니다.</p><a class="btn main" href="#/pick">${bi('용도 고르러 가기')}</a></div>`; return; }
  r.innerHTML = `<div class="mine">${l.map((x) => `<article class="saved" data-id="${esc(x.id)}"><a href="#/make/${encodeURIComponent(x.id)}" aria-label="${esc(title(x))} 열기"></a><div><h2>${esc(title(x))}</h2><p>${both([...new Set([USE[x.use].name, LOOK[x.look].name]), TARGETS[x.to].name, ...(x.lang ? ['영어'] : [])].join(', '), [...new Set([useEn(USE[x.use]), lookEn(x.look)]), UI[TARGETS[x.to].name] || TARGETS[x.to].name, ...(x.lang ? ['English'] : [])].join(', '))}</p></div><footer><button type="button" class="btn" data-act="mcopy">${ic('copy')}<span>${bi('복사')}</span></button><button type="button" class="ib" data-act="star" aria-pressed="${x.fav}" aria-label="즐겨찾기" title="즐겨찾기">${ic('star')}</button><button type="button" class="ib" data-act="del" aria-label="지우기" title="지우기">${ic('trash')}</button></footer></article>`).join('')}</div>`;
  $$('.saved > a', r).forEach((el, i) => lazy(el, () => big(l[i])));
}

/* ---- 설정 ---- */
let installer = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installer = e; if (view === 'set') show(); });
const when = (t) => (t ? new Date(t).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const SY = { off: '연결 안 됨', login: '다시 연결 필요', busy: '맞추는 중', ok: '동기화됨', offline: '인터넷 없음', error: '동기화 오류', wait: '곧 올립니다' };
function setHTML() {
  const s = Sync.state(), alone = matchMedia('(display-mode: standalone)').matches;
  return `<div class="wrap page set"><h1>${bi('설정')}</h1>
  <section><h2>${bi('화면 밝기')}</h2><p>시스템을 고르면 기기의 설정을 따라갑니다.</p><div class="barr"><div class="seg" role="group" aria-label="화면 밝기">${[['system', '시스템'], ['light', '라이트'], ['dark', '다크']].map(([k, t]) => `<button type="button" data-theme-set="${k}" aria-pressed="${Theme.get() === k}">${bi(t)}</button>`).join('')}</div></div></section>
  <section id="drive"><h2>${bi('기기끼리 맞추기')}</h2>${driveHTML(s)}</section>
  <section><h2>${bi('백업')}</h2><p>저장한 프롬프트 ${Store.list().length}개를 파일 하나로 내려받거나 다시 불러옵니다.</p><div class="barr"><button type="button" class="btn" data-act="export">${bi('파일로 내려받기')}</button><button type="button" class="btn" data-act="import">${bi('파일 불러오기')}</button><input type="file" id="imp" accept="application/json,.json" hidden></div></section>
  ${alone ? '' : `<section><h2>${bi('앱으로 설치')}</h2><p>설치하면 바탕 화면이나 홈 화면에서 바로 열리고, 인터넷이 없어도 쓸 수 있습니다.</p>${installer ? '<div class="barr"><button type="button" class="btn main" data-act="install">' + bi('설치하기') + '</button></div>' : '<p>아이폰과 아이패드는 사파리의 공유 버튼에서 「홈 화면에 추가」를, 다른 기기는 브라우저 메뉴에서 「앱 설치」를 누르세요.</p>'}</section>`}
  <section><h2>${bi('앱 정보')}</h2><p>프롬프트 인포그래픽 ${VERSION}</p><p>프롬프트는 이 기기에 저장되고, 드라이브를 연결했을 때만 내 구글 드라이브로 올라갑니다. 다른 서버로 보내지 않습니다.</p><p>글꼴은 모두 SIL Open Font License로 배포되는 것입니다. <a href="fonts/LICENSES.txt" target="_blank" rel="noopener">글꼴 목록</a></p></section></div>`;
}
function driveHTML(s) {
  if (!s.on) return `<p>구글 드라이브를 연결하면 PC, 태블릿, 휴대폰의 「내 프롬프트」가 같아집니다. 이 앱이 만든 파일만 읽고 씁니다.</p>${ui.err ? `<p class="err" role="alert">${esc(ui.err)}</p>` : ''}<div class="barr"><button type="button" class="btn main" data-act="connect" ${ui.busy ? 'disabled' : ''}>${bi(ui.busy ? '구글 창에서 로그인해 주세요' : '구글 드라이브 연결')}</button></div>`;
  return `<p class="${s.s === 'error' ? 'err' : s.s === 'ok' ? 'fine' : ''}">${bi(SY[s.s])}${s.s === 'ok' && s.at ? `, ${when(s.at)}` : ''}</p>${s.err ? `<p class="err">${esc(s.err)}</p>` : ''}<p>고치면 바로 올리고, 화면이 켜져 있는 동안 15초마다 다른 기기의 변경을 확인합니다.</p><p>구글 정책에 따라 로그인이 약 한 시간 유지됩니다. 끝나면 화면을 누를 때 다시 이어집니다.</p><div class="barr"><button type="button" class="btn main" data-act="sync">${bi('지금 맞추기')}</button><button type="button" class="btn" data-act="off">${bi('연결 끊기')}</button></div>`;
}
const drive = () => { const e = $('#drive'); if (e) e.innerHTML = `<h2>${bi('기기끼리 맞추기')}</h2>` + driveHTML(Sync.state()); };

/* ---- 틀 ---- */
const NAV = [['pick', '고르기', 'grid'], ['make', '만들기', 'pen'], ['mine', '내 프롬프트', 'mark']];
function frame() {
  const h = (i) => NAV.map(([k, t, n]) => `<a href="#/${k}"${view === k ? ' aria-current="page"' : ''}>${i ? ic(n) : ''}<span>${bi(t)}</span></a>`).join('');
  document.body.classList.toggle('two', !!d.lang); $('.tabs').innerHTML = h(0); $('.dock').innerHTML = h(1); document.body.classList.toggle('making', view === 'make'); $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === d.lang));
  const m = Theme.get(), n = { system: '시스템', light: '라이트', dark: '다크' }[m], b = $('#theme'); b.innerHTML = ic({ system: 'auto', light: 'sun', dark: 'moon' }[m]); b.title = `${flat2('화면 밝기', UI['화면 밝기'])}: ${flat2(n, UI[n])}`; b.setAttribute('aria-label', b.title); const g = $('#gear'); g.innerHTML = ic('gear'); g.title = flat2('설정', UI['설정']); g.setAttribute('aria-label', g.title); pill(Sync.state());
  document.title = ({ make: '만들기 · ', mine: '내 프롬프트 · ', set: '설정 · ' }[view] || '') + '프롬프트 인포그래픽';
}
function pill(s) { const b = $('.sync'); b.hidden = !Sync.state().on; b.dataset.s = s.s; b.innerHTML = `<span>${bi(SY[s.s])}</span>`; b.title = s.err || '구글 드라이브 동기화'; }
const pos = {};
function show(keep) {
  const [, v = 'pick', id] = location.hash.split('/'), next = ['pick', 'make', 'mine', 'set'].includes(v) ? v : 'pick', m = $('#main');
  if (view && view !== next) pos[view] = scrollY;
  const moved = view !== next; view = next;
  if (view === 'make' && id) { const x = Store.get(decodeURIComponent(id)); if (x) { d = { ...FRESH, ...x }; saveDraft(); } history.replaceState(null, '', '#/make'); }
  frame();
  if (view === 'pick') { m.innerHTML = pickHTML(); pickSide(); pickRes(); }
  if (view === 'make') { ui.more = moved ? false : ui.more; m.innerHTML = makeHTML(); makeLooks(); makeOut(); }
  if (view === 'mine') { m.innerHTML = mineHTML(); mineRes(); }
  if (view === 'set') { m.innerHTML = setHTML(); if (!Sync.state().on) Sync.loadGis().catch(() => {}); }
  if (!keep) { scrollTo(0, view === 'pick' || view === 'mine' ? pos[view] || 0 : 0); if (ready && moved) m.focus({ preventScroll: true }); }
}
addEventListener('hashchange', () => show());

/* ---- 동작 ---- */
const act = {
  clear() { ui.q = ''; ui.group = ui.lgroup = '전체'; $('#q').value = ''; pickSide(); pickRes(); },
  copy: () => copyPrompt(d),
  async save() { const had = d.id && Store.get(d.id), x = await Store.put({ ...d, id: had ? d.id : '' }); d = { ...d, id: x.id }; saveDraft(); makeOut(); toast(had ? '고친 것을 저장했습니다.' : '내 프롬프트에 저장했습니다.', '보기', () => { location.hash = '#/mine'; }); },
  more() { ui.more = !ui.more; makeLooks(); },
  nocolor() { change({ color: '' }); colorState(); },
  color() { change({ color: $('[data-f=color]').value }); colorState(); $('[data-f=color]').click(); },
  mcopy: (e, x) => copyPrompt(x),
  star: (e, x) => Store.put({ ...x, fav: !x.fav }),
  async del(e, x) { await Store.remove(x.id); if (d.id === x.id) { d.id = ''; saveDraft(); } toast('지웠습니다.', '되돌리기', () => Store.restore(x.id)); },
  export() { const b = new Blob([JSON.stringify({ app: 'prompt-infographic', v: 1, items: Store.list() }, null, 1)], { type: 'application/json' }), a = document.createElement('a'), t = new Date(); a.href = URL.createObjectURL(b); a.download = `프롬프트인포그래픽-백업-${t.getFullYear()}${String(t.getMonth() + 1).padStart(2, '0')}${String(t.getDate()).padStart(2, '0')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('백업 파일을 내려받았습니다.'); },
  import: () => $('#imp').click(),
  async install() { const p = installer; installer = null; await p.prompt(); show(1); },
  async connect() { ui.err = ''; ui.busy = true; drive(); try { await Sync.connect(); toast('구글 드라이브를 연결했습니다.'); } catch (e) { ui.err = e.message; } ui.busy = false; drive(); },
  sync: () => Sync.syncNow(true).then(() => toast('모두 맞췄습니다.')).catch((e) => toast(e.message)),
  async off() { await Sync.disconnect(); drive(); toast('연결을 끊었습니다. 이 기기의 프롬프트는 그대로 있습니다.'); }
};
const colorState = () => { $('[data-act=nocolor]').setAttribute('aria-pressed', !d.color); $('[data-act=color]').setAttribute('aria-pressed', !!d.color); if (!d.color) $('[data-f=color]').value = LOOK[d.look].c[0]; };
const press = (el, all) => $$(all).forEach((b) => b.setAttribute('aria-pressed', b === el));
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if (b.id === 'theme') { const o = ['system', 'light', 'dark'], n = o[(o.indexOf(Theme.get()) + 1) % 3]; Theme.set(n); frame(); if (view === 'set') show(1); toast(`화면 밝기: ${{ system: '시스템', light: '라이트', dark: '다크' }[n]}`); return; }
  if (b.classList.contains('sync')) { act.sync(); return; }
  if (s.lang !== undefined) { if (s.lang === d.lang) return; d = { ...d, lang: s.lang }; saveDraft(); const y = scrollY; show(1); scrollTo(0, y); toast(d.lang ? '영어 버전으로 바꿨습니다. 그림 속 글자가 영어로 나옵니다.' : '한글 버전으로 바꿨습니다.'); return; }
  if (s.themeSet) { Theme.set(s.themeSet); press(b, '[data-theme-set]'); frame(); return; }
  if (s.axis) { ui.axis = s.axis; pickSide(); pickRes(); return; }
  if (s.group) { ui[ui.axis === 'use' ? 'group' : 'lgroup'] = s.group; const g = $('.groups'), x = g.scrollLeft; press(b, '[data-group]'); g.scrollLeft = x; pickRes(); const top = $('.pick').offsetTop - 60; if (scrollY > top) scrollTo(0, top); return; }
  if (s.use !== undefined) { const u = s.use || (demo(LOOK[s.look])).id; d = { ...FRESH, use: u, look: s.look, dir: d.dir, to: d.to, lang: d.lang }; if (USE[u].items.length > 4 && ['cards', 'time', 'bars', 'cycle', 'route', 'step', 'line'].includes(USE[u].lay)) d.dens = 6; saveDraft(); ui.panel = 'text'; location.hash = '#/make'; return; }
  if (s.panel) { ui.panel = s.panel; press(b, '[data-panel]'); $('.make').dataset.p = $('.left').dataset.p = s.panel; scrollTo(0, 0); return; }
  if (s.set) { change({ [s.set]: s.set === 'dens' ? +s.v : s.v }); press(b, `[data-set=${s.set}]`); return; }
  if (s.lk) { change({ look: s.lk }); press(b, '[data-lk]'); colorState(); return; }
  if (s.fav) { ui.fav = s.fav === '1'; press(b, '[data-fav]'); mineRes(); return; }
  if (s.act && act[s.act]) { const c = b.closest('[data-id]'); act[s.act](e, c && Store.get(c.dataset.id)); }
});
let ot = 0;
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'q') { ui.q = t.value; if ((ui.group !== '전체' || ui.lgroup !== '전체') && ui.q) { ui.group = ui.lgroup = '전체'; pickSide(); } clearTimeout(ot); ot = setTimeout(pickRes, 90); }
  if (t.id === 'mq') { ui.mq = t.value; mineRes(); }
  if (t.dataset.f) { d = { ...d, [t.dataset.f]: t.value }; saveDraft(); clearTimeout(ot); ot = setTimeout(() => { if (view === 'make') { makeOut(); if (t.dataset.f === 'color') colorState(); } }, 60); }
});
document.addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return; const kind = e.target.id; e.target.value = '';
  try {
    const text = await f.text();
    if (kind === 'imp') { const j = JSON.parse(text); if (j.app !== 'prompt-infographic' || !Array.isArray(j.items)) throw new Error('이 앱의 백업 파일이 아닙니다.'); const n = await Store.importAll(j.items); show(1); toast(n ? `${n}개를 불러왔습니다.` : '이미 모두 들어 있습니다.'); }
  } catch (x) { const m = x instanceof SyntaxError ? '파일을 읽을 수 없습니다. 알맞은 파일인지 확인해 주세요.' : String(x.message || x); toast(m); }
});
document.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { const q = $('#q') || $('#mq'); if (q) { e.preventDefault(); q.focus(); } } });

(async () => {
  const art = document.createElement('link'); art.rel = 'stylesheet'; art.href = 'fonts/art.css'; document.head.append(art);
  try { await Store.open(); } catch { $('#main').innerHTML = '<div class="wrap page"><div class="none"><h2>저장 공간을 열지 못했습니다</h2><p>비공개 창이라면 일반 창에서 열어 주세요.</p></div></div>'; return; }
  Store.onChange(() => { if (view === 'mine') { const y = scrollY; mineRes(); scrollTo(0, y); } if (view === 'make') { const x = d.id && Store.get(d.id); if (!x) $$('[data-act=save]').forEach((b) => { b.innerHTML = `<span>${bi('저장')}</span>`; }); } });
  Sync.onStatus((s) => { pill(s); if (view === 'set' && !ui.busy) drive(); if (s.copies) toast(`다른 기기와 다르게 고친 프롬프트 ${s.copies}개는 두 판을 모두 남겼습니다.`); });
  Sync.start(); pill(Sync.state()); show(); ready = true;
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const had = !!navigator.serviceWorker.controller, reg = await navigator.serviceWorker.register('sw.js').catch(() => null);
    if (reg && had) navigator.serviceWorker.addEventListener('controllerchange', () => toast('새 판이 준비되었습니다.', '새로 고침', () => location.reload()));
  }
})();

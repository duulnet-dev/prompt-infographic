/* 실제 화면 시험. 가짜 구글 드라이브로 두 기기의 동기화까지 본다.
   실행: docs 폴더를 http://localhost:8123 으로 띄운 뒤  node test/e2e.mjs  (playwright-core 필요, PW_ROOT 로 위치 지정) */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(process.env.PW_ROOT || import.meta.url)('playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const files = new Map();
let count = 0, ver = 1, requests = 0, broken = false;
const gis = `window.google = { accounts: { oauth2: { hasGrantedAllScopes: () => true, initTokenClient: (o) => ({ requestAccessToken: () => setTimeout(() => o.callback({ access_token: 'T', expires_in: 3600 }), 30) }) } } }`;
const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };

async function drive(route) {
  requests++;
  const q = route.request(), u = new URL(q.url()), id = u.pathname.split('/').pop();
  const json = (o) => route.fulfill({ headers: H, contentType: 'application/json', body: JSON.stringify(o) });
  if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: H });
  if (broken) return route.fulfill({ status: 500, headers: H, body: '{}' });
  if (q.method() === 'GET' && id === 'files') { const name = u.searchParams.get('q').match(/name='([^']+)'/)[1]; return json({ files: [...files.values()].filter((f) => f.name === name).map((f) => ({ id: f.id })) }); }
  if (q.method() === 'POST') { const f = { id: 'f' + (++count), name: q.postDataJSON().name, body: '', version: String(ver++) }; files.set(f.id, f); return json({ id: f.id }); }
  const f = files.get(id);
  if (!f) return route.fulfill({ status: 404, headers: H, body: '{}' });
  if (q.method() === 'PATCH') { f.body = q.postData(); f.version = String(ver++); return json({ version: f.version }); }
  if (u.searchParams.get('alt')) return route.fulfill({ headers: H, body: f.body });
  return json({ id, version: f.version, trashed: false });
}
async function device(name) {
  const c = await browser.newContext({ viewport: { width: 1300, height: 850 }, locale: 'ko-KR', permissions: ['clipboard-read', 'clipboard-write'] });
  await c.route('https://accounts.google.com/**', (r) => r.fulfill({ contentType: 'text/javascript', body: gis }));
  await c.route('https://www.googleapis.com/**', drive);
  const p = await c.newPage();
  p.on('pageerror', (e) => { console.log(name, e.stack); process.exitCode = 1; });
  p.on('console', (m) => { if (m.type() === 'error' && !broken) console.log(name, m.text()); });
  await p.goto('http://localhost:8123/'); await p.waitForSelector('.item');
  return p;
}
const go = (p, h) => p.evaluate((x) => { location.hash = x; }, h);
const nap = (p, t) => p.waitForTimeout(t);
async function add(p, i, t) { await go(p, '#/pick'); await p.click(`.item >> nth=${i}`); await p.fill('#f-topic', t); await p.click('.out [data-act=save]'); await nap(p, 150); }
async function names(p) { await go(p, '#/mine'); await nap(p, 300); return p.$$eval('.saved h2', (x) => x.map((e) => e.textContent).sort()); }
async function connect(p) { await go(p, '#/set'); await p.click('[data-act=connect]'); await p.waitForSelector('.fine'); }
const ok = (t) => console.log('ok', t);

const A = await device('A'), B = await device('B');
await A.click('.item >> nth=2'); await A.click('.out [data-act=copy]');
assert.ok((await A.evaluate(() => navigator.clipboard.readText())).includes('스스로')); ok('복사');
await add(A, 3, '에이 하나'); await add(B, 4, '비 하나'); await connect(A); await connect(B);
assert.deepEqual(await names(B), ['비 하나', '에이 하나']); ok('처음 연결하면 두 기기 것이 합쳐짐');
await go(A, '#/mine'); await A.waitForFunction(() => document.querySelectorAll('.saved').length === 2, null, { timeout: 20000 });
await add(B, 8, '새 글'); const t0 = Date.now(); await go(A, '#/mine');
await A.waitForFunction(() => document.body.innerText.includes('새 글'), null, { timeout: 25000 }); ok(`저장한 것이 다른 기기에 보이기까지 ${((Date.now() - t0) / 1000).toFixed(1)}초`);
for (const [p, t] of [[A, '에이가 고침'], [B, '비가 고침']]) { await go(p, '#/mine'); await nap(p, 300); await p.click('.saved:has-text("새 글") > a'); await p.fill('#f-topic', t); }
await Promise.all([A.click('.out [data-act=save]'), B.click('.out [data-act=save]')]); await nap(A, 33000);
const na = await names(A), nb = await names(B); assert.deepEqual(na, nb); assert.ok(na.some((x) => x.includes('에이가 고침')) && na.some((x) => x.includes('비가 고침')), String(na)); ok('동시에 고치면 두 판을 남김');
await A.click('.saved:has-text("비 하나") [data-act=del]'); await A.waitForSelector('.toast.on button'); await nap(B, 3000); await A.click('.toast button'); await nap(B, 17500); assert.ok((await names(B)).includes('비 하나')); ok('지우기 되돌리기');
await A.click('.saved:has-text("비 하나") [data-act=del]'); await nap(B, 17500); assert.ok(!(await names(B)).includes('비 하나')); ok('지운 것도 맞춰짐');
broken = true; await add(A, 5, '오류 중 저장'); await nap(A, 2500); assert.equal(await A.textContent('.sync'), '동기화 오류 | Sync error');
broken = false; await nap(A, 16500); assert.equal(await A.textContent('.sync'), '동기화됨 | Synced'); await nap(B, 16000); assert.ok((await names(B)).includes('오류 중 저장')); ok('드라이브 오류 뒤 스스로 다시 올림');
await A.reload(); await A.waitForSelector('.sync:visible'); assert.equal(await A.textContent('.sync'), '다시 연결 필요 | Reconnect'); await nap(A, 500); await A.click('.brand'); await A.waitForFunction(() => document.querySelector('.sync').textContent === '동기화됨 | Synced'); ok('로그인이 끝나도 누르면 이어짐');
await go(A, '#/set'); await nap(A, 200); const [dl] = await Promise.all([A.waitForEvent('download'), A.click('[data-act=export]')]);
const C = await device('C'); await go(C, '#/set'); await nap(C, 200); await C.setInputFiles('#imp', await dl.path()); await nap(C, 400); assert.deepEqual(await names(C), await names(A)); ok('백업과 불러오기');
await go(C, '#/pick'); await C.fill('#q', '칠판'); await nap(C, 300); assert.ok((await C.$$('.item')).length > 2); await C.fill('#q', '없는낱말'); await nap(C, 300); assert.ok(await C.isVisible('text=찾는 것이 없습니다'));
await C.click('[data-act=clear]'); await C.click('[data-axis=look]'); await nap(C, 200); const looks = (await C.$$('.item')).length; await C.click(`.item >> nth=${looks - 1}`); await nap(C, 200); assert.equal(await C.textContent('.look[aria-pressed=true] > span:last-child'), '어두운 상황판 | Dark dashboard'); ok('찾기와 화풍으로 고르기');
await C.fill('[data-f=color]', '#0b7a75'); await nap(C, 200); assert.ok((await C.textContent('pre')).includes('#0b7a75')); await C.click('[data-act=nocolor]'); assert.ok(!(await C.textContent('pre')).includes('#0b7a75')); ok('내 색');
await C.click('#theme'); await C.click('#theme'); await C.reload(); assert.equal(await C.evaluate(() => document.documentElement.dataset.theme), 'dark'); ok('다크 모드 기억');
await nap(C, 2500); await C.context().setOffline(true); await C.reload(); await C.waitForSelector('.look'); ok('인터넷 없이 열림');
console.log('모두 통과, 드라이브 요청', requests);
await browser.close();

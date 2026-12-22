/* 구글 드라이브 동기화 (서버 없음)
   - 고친 것은 기기에 먼저 저장하고 1.2초 뒤 드라이브의 「프롬프트 인포그래픽/data.json」에 올린다.
   - 화면이 켜져 있는 동안 15초마다 파일의 판 번호만 확인하고, 바뀌었을 때만 내려받아 합친다.
   - 권한은 drive.file: 이 앱이 만든 파일만 볼 수 있다.
   - 구글 정책상 로그인이 약 1시간 유지된다. 끝나면 화면을 누를 때 다시 잇는다. */
import * as Store from './store.js';
import { merge, differs } from './merge.js';

const CLIENT_ID = '479052168598-ma64d5d88lfq4rcjdci3j5pi0gajigp5.apps.googleusercontent.com';
const SCOPE = 'https://www.googleapis.com/auth/drive.file', API = 'https://www.googleapis.com/drive/v3', UP = 'https://www.googleapis.com/upload/drive/v3';
const FOLDER = '프롬프트 인포그래픽', FILE = 'data.json', DIR = 'application/vnd.google-apps.folder', CHECK = 15000;
let cfg = Store.local.get('pi-sync', { on: false, fileId: '', version: '', at: 0 });
const saveCfg = () => Store.local.set('pi-sync', cfg);
let token = '', exp = 0, client = null, gis = null, dirty = true, busy = false, again = false, timer = 0, tried = 0;
const subs = new Set(), st = { s: cfg.on ? 'login' : 'off', err: '', copies: 0 };
function set(s, err = '') { st.s = s; st.err = err; subs.forEach((f) => f(st)); }
export const onStatus = (f) => subs.add(f);
export const state = () => ({ ...st, on: cfg.on, at: cfg.at });
const live = () => token && Date.now() < exp - 60000;
const take = (r) => { token = r.access_token; exp = Date.now() + (r.expires_in || 3600) * 1000; };
export const canLogin = () => location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);

export function loadGis() {
  if (!canLogin()) return Promise.resolve();
  if (gis) return gis;
  gis = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = () => { gis = null; s.remove(); no(new Error('구글 로그인 도구를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.')); }; document.head.append(s); });
  return gis;
}
async function login(first) {
  await loadGis();
  return new Promise((ok, no) => {
    client = google.accounts.oauth2.initTokenClient({ client_id: CLIENT_ID, scope: SCOPE,
      callback: (r) => { if (r.error) return no(new Error('구글 연결을 취소했거나 실패했습니다.')); if (!google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) return no(new Error('드라이브 권한에 체크해야 동기화할 수 있습니다.')); take(r); ok(); },
      error_callback: (e) => no(new Error(e && e.type === 'popup_closed' ? '로그인 창이 닫혔습니다.' : '로그인 창을 열지 못했습니다. 팝업 차단을 풀어 주세요.')) });
    client.requestAccessToken({ prompt: first ? 'consent' : '' });
  });
}
async function api(url, o = {}) {
  const r = await fetch(url, { ...o, headers: { Authorization: 'Bearer ' + token, ...o.headers } });
  if (r.status === 401) { token = ''; const e = new Error('로그인이 끝났습니다.'); e.login = true; throw e; }
  if (!r.ok) { const e = new Error(r.status === 403 ? '드라이브가 요청을 거절했습니다. 저장 공간과 권한을 확인해 주세요.' : `드라이브 응답 오류 (${r.status})`); e.status = r.status; throw e; }
  return r;
}
const json = async (u, o) => (await api(u, o)).json();
const find = async (q) => (await json(`${API}/files?spaces=drive&orderBy=createdTime&fields=files(id)&q=${encodeURIComponent(q + ' and trashed=false')}`)).files[0];
async function ensure() {
  if (cfg.fileId) { try { const m = await json(`${API}/files/${cfg.fileId}?fields=id,trashed`); if (!m.trashed) return cfg.fileId; } catch (e) { if (e.status !== 404) throw e; } cfg.fileId = ''; }
  const J = { 'Content-Type': 'application/json' };
  const dir = await find(`name='${FOLDER}' and mimeType='${DIR}'`) || await json(`${API}/files?fields=id`, { method: 'POST', headers: J, body: JSON.stringify({ name: FOLDER, mimeType: DIR }) });
  const f = await find(`name='${FILE}' and '${dir.id}' in parents`) || await json(`${API}/files?fields=id`, { method: 'POST', headers: J, body: JSON.stringify({ name: FILE, parents: [dir.id], mimeType: 'application/json', description: '프롬프트 인포그래픽 앱의 동기화 파일입니다. 지우거나 고치지 마세요.' }) });
  cfg.fileId = f.id; cfg.version = ''; saveCfg(); return f.id;
}
const version = async (id) => (await json(`${API}/files/${id}?fields=version`)).version;

export async function syncNow(byUser) {
  if (!cfg.on) return;
  if (busy) { again = true; return; }
  if (!navigator.onLine) return set('offline');
  busy = true;
  try {
    if (!live()) { if (!byUser) { set('login'); return; } await login(false); }
    const id = await ensure();
    if (!byUser && !dirty && cfg.version && (await version(id)) === cfg.version) { if (st.s !== 'ok') set('ok'); return; }
    set('busy'); let ok = false;
    for (let i = 0; i < 4 && !ok; i++) {
      dirty = false;
      const ver = await version(id), text = await (await api(`${API}/files/${id}?alt=media`)).text();
      let remote = []; if (text.trim()) { let d; try { d = JSON.parse(text); } catch { throw new Error('드라이브의 동기화 파일을 읽을 수 없습니다. 이 기기의 프롬프트는 그대로 있습니다.'); } if (d.v > 1) throw new Error('다른 기기의 앱이 더 새 판입니다. 이 앱을 새로 고쳐 주세요.'); remote = (d.items || []).map(Store.clean).filter(Boolean); }
      const before = Store.raw().slice(), base = (await Store.meta.get('base')) || [], m = merge(before, remote, base);
      let v = ver;
      if (differs(m.items, remote)) {
        if ((await version(id)) !== ver) { dirty = true; continue; } // 그 사이 다른 기기가 올렸으면 다시 받아서 합친다
        v = (await json(`${UP}/files/${id}?uploadType=media&fields=version`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app: 'prompt-infographic', v: 1, savedAt: Date.now(), items: m.items }) })).version;
      }
      await Store.applySynced(m.items, before); await Store.meta.set('base', m.items);
      cfg.version = v; cfg.at = Date.now(); saveCfg(); st.copies = m.copies; ok = true;
    }
    if (!ok) { again = true; set('wait'); } else set('ok');
    st.copies = 0;
  } catch (e) {
    dirty = true;
    if (e.login) { set('login'); } else if (!navigator.onLine) set('offline'); else set(live() ? 'error' : 'login', e.message);
    if (byUser) throw e;
  } finally { busy = false; if (again) { again = false; later(1500); } }
}
function later(ms) { clearTimeout(timer); if (cfg.on) timer = setTimeout(() => syncNow(false), ms); }
export async function connect() {
  if (!canLogin()) throw new Error('구글 로그인은 https 주소에서만 됩니다.');
  await login(true);
  cfg = { on: true, fileId: '', version: '', at: 0 }; saveCfg(); await Store.meta.set('base', []); dirty = true;
  await syncNow(true);
}

/* 이 기기에서만 끊는다. 같은 구글 연결을 쓰는 다른 앱이 함께 끊기지 않도록 권한은 거두지 않는다 */
export async function disconnect() { clearTimeout(timer); token = ''; cfg = { on: false, fileId: '', version: '', at: 0 }; saveCfg(); await Store.meta.set('base', []); set('off'); }
export function start() {
  Store.onChange((why) => { if (why === 'edit') { dirty = true; if (cfg.on && live()) { set('wait'); later(1200); } } });
  addEventListener('online', () => later(500)); addEventListener('offline', () => { if (cfg.on) set('offline'); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') later(300); else if (cfg.on && dirty && live()) syncNow(false); });
  setInterval(() => { if (document.visibilityState === 'visible' && live()) syncNow(false); }, CHECK);
  if (!cfg.on) return;
  loadGis().catch(() => {});
  // 웹: 로그인이 끝난 뒤 처음 누를 때 조용히 다시 잇는다
  document.addEventListener('pointerup', () => { if (!cfg.on || live() || busy || !navigator.onLine || !window.google || Date.now() - tried < 60000) return; tried = Date.now(); syncNow(true).catch(() => {}); }, true);
}

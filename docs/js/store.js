/* 기기 저장소. 저장한 프롬프트는 IndexedDB, 작성 중인 글과 화면 설정은 localStorage에 둔다. */
import { USE } from './uses.js';
import { LOOK } from './looks.js';
import { DIRS, DENS, TARGETS } from './prompt.js';

let db = null, items = [];
const subs = new Set(), chan = 'BroadcastChannel' in self ? new BroadcastChannel('pi-items') : null;
const req = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const done = (t) => new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); });
const tell = (why) => subs.forEach((f) => f(why));

/* 다른 기기나 백업에서 온 자료는 모양을 확인하고 받는다 */
export function clean(x) {
  if (!x || typeof x.id !== 'string' || !USE[x.use] || !LOOK[x.look]) return null;
  const s = (k, n) => (typeof x[k] === 'string' ? x[k].slice(0, n) : ''), t = (k) => (Number.isFinite(x[k]) ? x[k] : 0);
  return { id: x.id.slice(0, 80), use: x.use, look: x.look, dir: DIRS[x.dir] ? x.dir : 'wide', dens: DENS[x.dens] ? +x.dens : 4, to: TARGETS[x.to] ? x.to : 'nlm', name: s('name', 200), topic: s('topic', 300), items: s('items', 300), data: s('data', 20000), lang: x.lang === 'en' ? 'en' : '', color: /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : '', fav: !!x.fav, createdAt: t('createdAt'), updatedAt: t('updatedAt'), deletedAt: t('deletedAt') };
}
export async function open() {
  const r = indexedDB.open('prompt-infographic', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('items', { keyPath: 'id' }); r.result.createObjectStore('meta'); };
  db = await req(r); items = await req(db.transaction('items').objectStore('items').getAll());
  if (chan) chan.onmessage = async () => { items = await req(db.transaction('items').objectStore('items').getAll()); tell('tab'); };
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
export const raw = () => items;
export const list = () => items.filter((x) => !x.deletedAt).sort((a, b) => b.updatedAt - a.updatedAt);
export const get = (id) => items.find((x) => x.id === id && !x.deletedAt);
async function write(xs, why, drop = []) {
  const t = db.transaction('items', 'readwrite'), o = t.objectStore('items'); xs.forEach((x) => o.put(x)); drop.forEach((id) => o.delete(id)); await done(t);
  const m = new Map(items.map((x) => [x.id, x])); xs.forEach((x) => m.set(x.id, x)); drop.forEach((id) => m.delete(id)); items = [...m.values()];
  if (chan) chan.postMessage(1); tell(why);
}
export async function put(x) {
  const old = items.find((y) => y.id === x.id), now = Math.max(Date.now(), (old ? old.updatedAt : 0) + 1);
  const n = clean({ ...x, id: x.id || (crypto.randomUUID ? crypto.randomUUID() : now.toString(36) + Math.random().toString(36).slice(2)), createdAt: (old && old.createdAt) || now, updatedAt: now });
  await write([n], 'edit'); return n;
}
export const remove = (id) => { const x = get(id); return x ? put({ ...x, deletedAt: Date.now() }) : null; };
export const restore = (id) => { const x = items.find((y) => y.id === id); return x ? put({ ...x, deletedAt: 0 }) : null; };
/* 동기화 결과 넣기. 그 사이 이 기기에서 고친 것은 건드리지 않는다 */
export async function applySynced(merged, before) {
  const b = new Map(before.map((x) => [x.id, x.updatedAt])), cur = new Map(items.map((x) => [x.id, x])), keep = new Set(merged.map((x) => x.id));
  const xs = merged.filter((x) => { const c = cur.get(x.id); return !c ? !b.has(x.id) : c.updatedAt === b.get(x.id) && c.updatedAt !== x.updatedAt; });
  const drop = before.filter((x) => x.deletedAt && !keep.has(x.id)).map((x) => x.id);
  if (xs.length || drop.length) await write(xs, 'sync', drop);
}
export const meta = { get: (k) => req(db.transaction('meta').objectStore('meta').get(k)), set: (k, v) => { const t = db.transaction('meta', 'readwrite'); t.objectStore('meta').put(v, k); return done(t); } };
export async function importAll(arr) {
  const m = new Map(items.map((x) => [x.id, x])), xs = arr.map(clean).filter((x) => x && !x.deletedAt && (!m.has(x.id) || m.get(x.id).deletedAt || m.get(x.id).updatedAt < x.updatedAt));
  const now = Date.now(); await write(xs.map((x, i) => ({ ...x, updatedAt: Math.max(now + i, ((m.get(x.id) || {}).updatedAt || 0) + 1) })), 'edit'); return xs.length;
}
export const onChange = (f) => subs.add(f);
const J = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const local = { get: J, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 공간이 막힌 경우 */ } } };

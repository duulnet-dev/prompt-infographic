/* 두 기기의 목록을 합친다. 순수 함수라 test/merge.test.js 로 시험한다.
   base = 지난번 동기화가 끝났을 때의 모습 */
export const FIELDS = ['name', 'use', 'look', 'dir', 'dens', 'topic', 'items', 'data', 'color', 'to', 'lang'];
const ALL = [...FIELDS, 'fav', 'deletedAt'];
const v = (o, f) => (o[f] === undefined || o[f] === '' || o[f] === false ? null : o[f]);
export const same = (a, b, fs = ALL) => fs.every((f) => v(a, f) === v(b, f));
const KEEP = 90 * 864e5;

function one(l, r, b, extra) {
  if (!l || !r) return l || r;
  if (same(l, r)) return l.updatedAt >= r.updatedAt ? l : r;
  const newer = l.updatedAt >= r.updatedAt ? l : r, older = newer === l ? r : l;
  if (!b) return newer;
  const lc = !same(l, b), rc = !same(r, b) && r.updatedAt > b.updatedAt; // 드라이브가 옛 모습으로 되돌아간 것은 고친 것으로 치지 않는다
  if (!rc) return l;
  if (!lc) return r;
  if (l.deletedAt || r.deletedAt) return l.deletedAt && r.deletedAt ? newer : l.deletedAt ? r : l; // 한쪽이 고쳤으면 살린다
  const out = { ...newer }; let clash = false;
  for (const f of [...FIELDS, 'fav']) {
    const x = v(l, f) !== v(b, f), y = v(r, f) !== v(b, f);
    if (x && !y) out[f] = l[f]; else if (y && !x) out[f] = r[f];
    else if (x && y && v(l, f) !== v(r, f) && f !== 'fav') clash = true;
  }
  if (clash) { extra.push({ ...older, id: `${older.id}~${older.updatedAt.toString(36)}`, name: `${older.name || older.topic || '프롬프트'} (다른 기기)`, fav: false }); return newer; }
  out.updatedAt = Math.max(l.updatedAt, r.updatedAt) + 1;
  return out;
}
export function merge(local, remote, base, now = Date.now()) {
  const L = new Map(local.map((x) => [x.id, x])), R = new Map(remote.map((x) => [x.id, x])), B = new Map((base || []).map((x) => [x.id, x])), extra = [], out = [];
  for (const id of new Set([...L.keys(), ...R.keys()])) out.push(one(L.get(id), R.get(id), B.get(id), extra));
  const have = new Set(out.map((x) => x.id));
  extra.forEach((x) => { if (!have.has(x.id)) out.push(x); });
  return { items: out.filter((x) => !(x.deletedAt && now - x.deletedAt > KEEP)), copies: extra.length };
}
export function differs(a, b) {
  if (a.length !== b.length) return true;
  const m = new Map(b.map((x) => [x.id, x]));
  return a.some((x) => !m.has(x.id) || !same(x, m.get(x.id)));
}

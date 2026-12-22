/* 고른 것을 AI에게 보낼 글로 바꾼다. */
import { USE } from './uses.js';
import { LOOK } from './looks.js';

export const DIRS = { wide: ['가로', '16:9'], tall: ['세로', '4:5'], story: ['폰 화면', '9:16'], square: ['정사각', '1:1'] };
export const DENS = { 3: ['간단히', '3개. 항목마다 짧은 한 문장'], 4: ['보통', '4개. 항목마다 한두 문장'], 6: ['자세히', '6개. 항목마다 근거까지'] };
export const TARGETS = {
  nlm: { name: '노트북LM', url: 'https://notebooklm.google.com/', tip: '자료를 올린 뒤 인포그래픽 만들기의 설명 칸에 붙여 넣으세요.' },
  gpt: { name: 'ChatGPT', url: 'https://chatgpt.com/', tip: '대화 창에 그대로 붙여 넣으세요. 자료 파일을 함께 올리면 더 정확합니다.' },
  nano: { name: '나노바나나', url: 'https://gemini.google.com/app', tip: '제미나이에서 이미지 만들기를 고르고 붙여 넣으세요.' },
  mj: { name: '미드저니', url: 'https://www.midjourney.com/imagine', tip: '한글을 잘 쓰지 못합니다. 대괄호 안의 주제를 영어로 바꾸고 글자는 나중에 얹는 것이 좋습니다.' }
};
/* 주제가 바뀌어도 칸 이름이 그대로인 용도 */
const FIXED = new Set(['four', 'strong', 'board', 'season', 'funnel2', 'sift', 'tier', 'meeting', 'lesson', 'report', 'verse', 'sermon', 'invest', 'lean', 'goal', 'path', 'monthlypay', 'overview', 'circle', 'market', 'proof', 'churchyear', 'match', 'compare', 'qa', 'art-hand']);
const EN = { compare: 'side-by-side comparison', time: 'single timeline', step: 'numbered steps', cycle: 'circular flow', hub: 'central idea with branches', funnel: 'narrowing funnel', pyramid: 'stacked pyramid', bars: 'simple column chart', donut: 'donut chart with labels', rank: 'ranked horizontal bars', matrix: 'four-quadrant grid', key: 'one large key message with small panels', cards: 'grid of illustrated fact cards', check: 'checklist', calendar: 'weekly calendar grid', line: 'single line chart', table: 'comparison table', tree: 'branching tree diagram', venn: 'overlapping circles', radar: 'radar chart', gauge: 'half-circle gauge', heat: 'heat map grid', treemap: 'treemap of proportional blocks', route: 'winding route with stops', kanban: 'three-column board', gantt: 'schedule with horizontal bars', scatter: 'bubble chart on two axes', stack: 'stacked horizontal bars', panels: 'comic page panels', cover: 'full-page cover with one large picture', front: 'front page with one lead picture and columns', note: 'study note with side column and summary', balance: 'balance scale' };

export const splitItems = (t) => String(t || '').split(/[,\n，、]/).map((x) => x.trim()).filter(Boolean).slice(0, 6);
export const topicOf = (p) => (p.topic || '').trim() || USE[p.use].topic;
/* 화면과 글에 쓸 칸 이름. 주제를 바꿨는데 이름을 안 적었으면 빈 목록 */
export function itemsOf(p) {
  const u = USE[p.use], own = splitItems(p.items);
  if (own.length) return own;
  return topicOf(p) === u.topic || FIXED.has(u.id) ? u.items : [];
}
export function build(p) {
  const u = USE[p.use], L = LOOK[p.look], topic = topicOf(p), items = itemsOf(p), [dn, ar] = DIRS[p.dir], data = (p.data || '').trim();
  if (p.to === 'mj') return `Infographic about [${topic}], ${EN[u.lay]}, ${p.dens} items, ${L.en}${p.color ? `, main color ${p.color}` : ''}, clear reading order, wide margins, uncropped text --ar ${ar}`;
  const first = { nlm: '올려 둔 자료만 바탕으로 한국어 인포그래픽 한 장을 만들어 주세요.', gpt: '아래 내용으로 한국어 인포그래픽 이미지 한 장을 만들어 주세요.', nano: '아래 내용을 한국어 인포그래픽 이미지 한 장으로 그려 주세요.' }[p.to];
  const out = [first, `주제: ${topic}\n크기: ${dn} ${ar}`];
  if (data) out.push(`[담을 내용]\n${data}`);
  out.push(`[배치]\n${u.ko}\n${items.length ? `칸 이름: ${items.join(', ')}` : '칸 이름은 주제에 맞게 짧은 낱말로 정합니다.'}\n정보량: 항목 ${DENS[p.dens][1]}.`);
  out.push(`[화풍]\n${L.ko}${p.color ? `\n가장 많이 쓰는 색은 ${p.color}로 바꿉니다.` : ''}`);
  const src = p.to === 'nlm' ? '자료에 없는 숫자와 사실은 만들지 않습니다.' : data ? '[담을 내용]에 없는 숫자와 사실은 만들지 않습니다.' : '확인되지 않은 숫자는 쓰지 않고, 필요한 자리는 비워 둡니다.';
  out.push(`[꼭 지킬 것]\n${src}\n제목을 가장 크게 쓰고, 설명은 짧고 자연스러운 한국어로 씁니다.\n글자가 겹치거나 잘리지 않게 가장자리를 넉넉히 비웁니다.\n읽는 순서가 한눈에 보이게 합니다.`);
  return out.join('\n\n');
}

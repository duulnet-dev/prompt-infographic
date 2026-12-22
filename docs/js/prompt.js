/* 고른 것을 AI에게 보낼 글로 바꾼다. */
import { USE } from './uses.js';
import { LOOK } from './looks.js';
import { DETAIL } from './detail.js';
import { EN_USE, EN_LOOK, EN_LAY } from './en.js';

export const DIRS = { wide: ['가로', '16:9'], tall: ['세로', '4:5'], story: ['폰 화면', '9:16'], square: ['정사각', '1:1'] };
export const DENS = { 3: ['간단히', '3개. 항목마다 짧은 한 문장'], 4: ['보통', '4개. 항목마다 한두 문장'], 6: ['자세히', '6개. 항목마다 근거까지'] };
export const TARGETS = {
  nlm: { name: '노트북LM', url: 'https://notebooklm.google.com/', tipEn: '자료를 올린 뒤 인포그래픽 만들기의 설명 칸에 붙여 넣고, 언어를 고르는 칸이 있으면 영어로 바꿔 주세요.', tip: '자료를 올린 뒤 인포그래픽 만들기의 설명 칸에 붙여 넣으세요.' },
  gpt: { name: 'ChatGPT', url: 'https://chatgpt.com/', tip: '대화 창에 그대로 붙여 넣으세요. 자료 파일을 함께 올리면 더 정확합니다.' },
  nano: { name: '나노바나나', url: 'https://gemini.google.com/app', tip: '제미나이에서 이미지 만들기를 고르고 붙여 넣으세요.' },
  mj: { name: '미드저니', url: 'https://www.midjourney.com/imagine', tipEn: '미드저니는 번역을 하지 못합니다. 대괄호 안의 주제가 한국어면 영어로 바꿔 주세요.', tip: '한글을 잘 쓰지 못합니다. 대괄호 안의 주제를 영어로 바꾸고 글자는 나중에 얹는 것이 좋습니다.' }
};
/* 주제가 바뀌어도 칸 이름이 그대로인 용도 */
const FIXED = new Set(['four', 'strong', 'board', 'season', 'funnel2', 'sift', 'tier', 'meeting', 'lesson', 'report', 'verse', 'sermon', 'invest', 'lean', 'goal', 'path', 'monthlypay', 'overview', 'circle', 'market', 'proof', 'churchyear', 'match', 'compare', 'qa', 'art-hand']);
const EN = { compare: 'side-by-side comparison', time: 'single timeline', step: 'numbered steps', cycle: 'circular flow', hub: 'central idea with branches', funnel: 'narrowing funnel', pyramid: 'stacked pyramid', bars: 'simple column chart', donut: 'donut chart with labels', rank: 'ranked horizontal bars', matrix: 'four-quadrant grid', key: 'one large key message with small panels', cards: 'grid of illustrated fact cards', check: 'checklist', calendar: 'weekly calendar grid', line: 'single line chart', table: 'comparison table', tree: 'branching tree diagram', venn: 'overlapping circles', radar: 'radar chart', gauge: 'half-circle gauge', heat: 'heat map grid', treemap: 'treemap of proportional blocks', route: 'winding route with stops', kanban: 'three-column board', gantt: 'schedule with horizontal bars', scatter: 'bubble chart on two axes', stack: 'stacked horizontal bars', panels: 'comic page panels', cover: 'full-page cover with one large picture', front: 'front page with one lead picture and columns', note: 'study note with side column and summary', balance: 'balance scale' };

export const splitItems = (t) => String(t || '').split(/[,\n，、]/).map((x) => x.trim()).filter(Boolean).slice(0, 6);
/* 보기 주제와 보기 칸 이름. 영어 버전이면 영어로 */
export const sample = (use, lang) => (lang !== 'en' ? use : { ...use, ...(({ topic, items }) => ({ topic, items }))(use.art ? EN_LOOK[use.look] : EN_USE[use.id]) });
export const topicOf = (p) => (p.topic || '').trim() || sample(USE[p.use], p.lang).topic;
/* 화면과 글에 쓸 칸 이름. 주제를 바꿨는데 이름을 안 적었으면 빈 목록 */
export function itemsOf(p) {
  const u = sample(USE[p.use], p.lang), own = splitItems(p.items);
  if (own.length) return own;
  return topicOf(p) === u.topic || FIXED.has(u.id) ? u.items : [];
}
/* 주제도 내용도 비어 있으면 AI가 스스로 정한다 */
export const isAuto = (p) => !(p.topic || '').trim() && !(p.data || '').trim();
const EN_DIR = { wide: 'landscape', tall: 'portrait', story: 'phone screen', square: 'square' }, EN_DENS = { 3: '3 items, one short sentence each', 4: '4 items, one or two sentences each', 6: '6 items, each with its reason or evidence' };
const cap = (t) => t[0].toUpperCase() + t.slice(1);
function buildEn(p) {
  const u = USE[p.use], L = LOOK[p.look], X = EN_LOOK[p.look], ar = DIRS[p.dir][1], data = (p.data || '').trim(), own = (p.topic || '').trim(), auto = isAuto(p), c = [p.color || L.c[0], L.c[1], L.c[2]];
  const items = splitItems(p.items).length || own || FIXED.has(u.id) ? itemsOf(p) : [];
  const first = { nlm: 'Create one infographic in English, based only on the uploaded sources.', gpt: 'Create one infographic image in English from the brief below.', nano: 'Draw one infographic image in English from the brief below.' }[p.to];
  const kind = u.art ? '' : ` It must work as ${EN_USE[u.id].name}.`;
  const topic = own ? `Topic: ${own}` : p.to === 'nlm' ? `Topic: choose the single most important and interesting topic in the sources yourself.${kind}` : data ? 'Topic: write a short title that best sums up [Content].' : `Topic: choose one yourself and start right away without asking me.${kind}\n${u.art ? 'Pick something many people relate to, such as life wisdom, nature, culture, science or everyday tips, that shows this style at its best.' : 'Pick something many people would relate to and want to save.'} Avoid clichéd titles and write one that sparks curiosity.`;
  const out = [first, `${topic}\nSize: ${EN_DIR[p.dir]} ${ar}`];
  if (data) out.push(`[Content]\n${data}`);
  out.push(`[Layout]\n${u.art ? EN_LAY[u.lay] : EN_USE[u.id].how}\n${items.length ? `Section names: ${items.join(', ')}` : 'Name the sections with short words that suit the topic.'}\nAmount of detail: ${EN_DENS[p.dens]}.`);
  out.push(`[Style]\n${cap(L.en)}.\nDrawing and texture: ${X.draw}.\nLettering: ${X.type}.\nMood: ${X.mood}.`);
  out.push(`[Color]\nBackground ${L.bg}${L.bg2 ? ` blending into ${L.bg2}` : ''}, text ${L.ink}\nMain ${c[0]}, second ${c[1]}, third ${c[2]}\nUse the main color only where it matters most.${p.color ? ' If the style notes mention other colors, follow these.' : ''} Never print color codes in the image.`);
  const src = p.to === 'nlm' ? 'Do not invent numbers or facts that are not in the sources.' : data ? 'Do not invent numbers or facts that are not in [Content].' : auto ? 'Use only well-established information and never make up numbers or sources.' : 'Leave out any number that is not confirmed.';
  out.push(`[Must follow]\nEvery word in the image must be natural, correctly spelled English, with no Korean or other script. If the topic, section names or content are in another language, translate them first.\n${src}\nMake clear size differences between title, subheads and body so the reading order is obvious.\nKeep descriptions short.\nKeep text in strong contrast with the background, never overlapping or cropped, with generous margins.\nEvery picture must help explain the text beside it.\nAvoid: ${X.no}.`);
  return out.join('\n\n');
}
export function build(p) {
  if (p.lang === 'en' && p.to !== 'mj') return buildEn(p);
  const u = USE[p.use], L = LOOK[p.look], X = DETAIL[p.look], [dn, ar] = DIRS[p.dir], data = (p.data || '').trim(), own = (p.topic || '').trim(), auto = isAuto(p), c = [p.color || L.c[0], L.c[1], L.c[2]];
  const items = splitItems(p.items).length ? splitItems(p.items) : own || FIXED.has(u.id) ? itemsOf(p) : [];
  // 미드저니는 스스로 주제를 정하지 못해 보기 주제를 넣는다
  if (p.to === 'mj') return `Infographic about [${topicOf(p)}], ${EN[u.lay]}, ${p.dens} items, ${L.en}, palette ${L.bg} background, ${c.join(', ')} accents, ${L.ink} text${p.color ? `, main color ${p.color}` : ''}, clear reading order, wide margins, uncropped text --ar ${ar}`;
  const first = { nlm: '올려 둔 자료만 바탕으로 한국어 인포그래픽 한 장을 만들어 주세요.', gpt: '아래 내용으로 한국어 인포그래픽 이미지 한 장을 만들어 주세요.', nano: '아래 내용을 한국어 인포그래픽 이미지 한 장으로 그려 주세요.' }[p.to];
  const kind = u.art ? '' : ` 「${u.name}: ${u.hint}」 용도에 맞는 주제여야 합니다.`;
  const topic = own ? `주제: ${own}` : p.to === 'nlm' ? `주제: 올려 둔 자료에서 가장 중요하고 흥미로운 주제 하나를 스스로 고릅니다.${kind}` : data ? '주제: [담을 내용]을 가장 잘 나타내는 짧은 제목을 스스로 붙입니다.' : `주제: 스스로 하나를 정합니다. 되묻지 말고 바로 만들어 주세요.${kind}\n${u.art ? `삶의 지혜, 자연, 문화, 과학, 생활 요령처럼 많은 사람이 공감하는 주제 가운데 이 화풍이 가장 돋보이는 것을 고릅니다.` : '많은 사람이 공감하고 저장해 두고 싶을 주제로 고릅니다.'} 너무 흔한 제목은 피하고, 궁금해지는 한국어 제목을 붙입니다.`;
  const out = [first, `${topic}\n크기: ${dn} ${ar}`];
  if (data) out.push(`[담을 내용]\n${data}`);
  out.push(`[배치]\n${u.ko}\n${items.length ? `칸 이름: ${items.join(', ')}` : '칸 이름은 주제에 맞게 짧은 낱말로 정합니다.'}\n정보량: 항목 ${DENS[p.dens][1]}.`);
  out.push(`[화풍]\n${L.ko}\n그림체와 질감: ${X.draw}.\n글꼴: ${X.type}.\n분위기: ${X.mood}.`);
  out.push(`[색]\n바탕 ${L.bg}${L.bg2 ? `에서 ${L.bg2}로 자연스럽게 이어짐` : ''}, 글자 ${L.ink}\n중심 색 ${c[0]}, 둘째 색 ${c[1]}, 셋째 색 ${c[2]}\n중심 색은 가장 중요한 곳에만 씁니다.${p.color ? ' 위 화풍 설명에 나온 색과 다르면 이 색을 따릅니다.' : ''} 색상 코드는 그림에 글자로 쓰지 않습니다.`);
  const src = p.to === 'nlm' ? '자료에 없는 숫자와 사실은 만들지 않습니다.' : data ? '[담을 내용]에 없는 숫자와 사실은 만들지 않습니다.' : auto ? '널리 알려진 내용만 쓰고, 확인되지 않은 숫자나 출처는 지어내지 않습니다.' : '확인되지 않은 숫자는 쓰지 않습니다.';
  out.push(`[꼭 지킬 것]\n${src}\n제목, 소제목, 설명의 크기 차이를 뚜렷하게 두고 읽는 순서가 한눈에 보이게 합니다.\n설명은 짧고 자연스러운 한국어로 쓰고 맞춤법과 띄어쓰기를 확인합니다.\n글자는 배경과 뚜렷이 구별되게 하고, 겹치거나 잘리지 않게 가장자리를 넉넉히 비웁니다.\n그림마다 옆의 글을 설명하는 뜻이 있어야 합니다.\n피할 것: ${X.no}.`);
  return out.join('\n\n');
}

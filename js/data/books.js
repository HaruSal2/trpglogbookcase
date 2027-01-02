// 책 한 권의 정보(meta) 만들기, 표지, 견본
import { parseLog, isNar, txt, Book } from '../core/parser.js';
import { esc, uid, hash, isGray, safeImg, ls } from '../core/util.js';

const SPEAKER = ['#c2452d', '#1c6ea4', '#a06a00', '#8d2f73', '#00836f', '#5a55b8', '#a8324e', '#5c7d14', '#855a34', '#33617d'];
export const nameOf = c => c.a || c.n;
export const short = n => (n.replace(/\(.*?\)/g, '').trim() || n).split(' ').pop().slice(0, 2); // 성과 이름이 있으면 이름만

export function excerpt(b) {
  let s = '';
  for (const m of b.msgs) { if (!['say', 'nar'].includes(m.k)) continue; s += (s ? ' ' : '') + txt(m.x).replace(/\([^()]*\)/g, '').replace(/\s+/g, ' ').trim(); if (s.length > 260) break; }
  return s.slice(0, 260);
}
export function makeMeta(r, o = {}) {
  const b = r.book, cnt = b.spk.map(() => 0), h = hash(r.title);
  b.msgs.forEach(m => m.s >= 0 && cnt[m.s]++);
  return {
    id: uid(), title: r.title, series: '', no: 0, rule: '', date: r.date, memo: '', tags: [], src: b.src, at: Date.now(),
    count: b.msgs.filter(m => m.k !== 'gap').length, ex: excerpt(b), chans: b.chans, marks: [], cover: '', cv: autoCover(h),
    chars: b.spk.map((n, i) => {
      const c = Object.entries(b.col[i]).sort((x, y) => y[1] - x[1])[0]?.[0];
      return { n, a: '', c: c && !isGray(c) ? c : SPEAKER[i % SPEAKER.length], r: isNar(n) ? 'nar' : 'pc', img: b.ava?.[n] || '', h: 0, cnt: cnt[i] };
    }), ...o,
  };
}
// 예전 백업이나 빠진 칸을 채운다
export function fixMeta(m) {
  const d = { ...makeMeta({ title: m.title || '', date: '', book: new Book('') }), ...m };
  if (!/^[\w-]+$/.test(d.id)) d.id = uid();
  return d;
}
// 밖(백업 파일, 서버, 공유 링크)에서 온 책 정보: 그림 주소도 다시 확인한다
export function cleanMeta(x) { const m = fixMeta(x); m.cover = safeImg(m.cover); for (const c of m.chars) c.img = safeImg(c.img); return m; }

// ── 표지: 짜임 6가지 × 잉크 25가지 × 사진 42장. 직접 그린 그림을 넣으면 그 그림이 표지가 된다.
// 순서가 저장되므로 새 잉크와 사진은 맨 뒤에 더한다
export const INK = [ // [바탕, 글씨, 어두운 바탕인지, 이름]
  ['#2440b8', '#ffffff', 1, '파랑'], ['#f4f4f1', '#c8202f', 0, '흰 종이와 빨강'], ['#d9e7dc', '#154a3b', 0, '민트'], ['#101a3c', '#ffffff', 1, '남색'],
  ['#ffffff', '#1b2559', 0, '흰색'], ['#ffcf3f', '#1b2559', 0, '노랑'], ['#f6cdd6', '#7a1232', 0, '분홍'], ['#8c1c2b', '#fff3ea', 1, '와인'],
  ['#cec2dd', '#2f243b', 0, '연보라'], ['#1f4d3f', '#f2ecd9', 1, '짙은 초록'], ['#5b6b3a', '#f8f4e3', 1, '올리브'], ['#a9bfa3', '#22382a', 0, '세이지'],
  ['#0f4c5c', '#f3eee0', 1, '청록'], ['#c3d0da', '#22384a', 0, '물안개'], ['#b9d3e6', '#8c1c2b', 0, '하늘과 와인'], ['#4a3357', '#efe2ee', 1, '가지'],
  ['#dcb8c6', '#4a2340', 0, '마른 장미'], ['#e8b4a0', '#54231a', 0, '살구'], ['#ad4a26', '#fff4e6', 1, '벽돌'], ['#6d4c3d', '#f5e6d3', 1, '밤색'],
  ['#e9d8bd', '#5a3317', 0, '크라프트'], ['#f3eee2', '#1f4d3f', 0, '크림과 초록'], ['#23211f', '#efe9dc', 1, '먹'], ['#23211f', '#e0b04a', 1, '먹과 금'],
  ['#dedcd7', '#2b3f7a', 0, '회색과 잉크']];
export const PHOTO = [ // img/1.jpg 부터 차례대로. 1~6은 코드로 그린 그림, 나머지는 CC0 사진
  '빗방울 맺힌 창', '해 뜨는 바다', '커튼', '눈 내리는 밤', '초록 빛망울', '스쳐 가는 불빛', '안개 낀 산', '숲길', '눈 속 오두막',
  '눈밭의 나무', '마른 숲', '빛 드는 협곡', '밤바다', '분홍 구름', '은하수', '오로라', '번개', '모닥불',
  '밤의 도시', '불 켜진 창', '안개 낀 도시', '가로등', '낡은 아파트', '해 질 녘 기차역', '지하철 계단', '텅 빈 역', '성당 천장',
  '샹들리에', '촛불', '오래된 도서관', '펼친 책', '편지', '지도', '빈 객석', '터널의 불꽃', '흰 장미',
  '양귀비', '벚꽃', '튤립', '해파리', '고양이', '여우'];
export const LAYOUT = ['사진과 제목', '세로 제목', '본문과 제목', '사진 위 세로 제목', '작은 제목', '큰 제목'];
// 새 책의 표지를 제목으로 정한다. 정한 값은 책에 저장되므로 여기를 바꿔도 이미 꽂힌 책은 그대로다
export const autoCover = h => ({ l: h % 6, p: (h >>> 3) % INK.length, ph: 7 + (h >>> 8) % (PHOTO.length - 6) });
export const photo = m => safeImg(m.cover) || `img/${m.cv?.ph || 1}.jpg`;
const cast = m => m.chars.filter(c => c.r !== 'nar').sort((a, b) => b.cnt - a.cnt).map(nameOf);
export const longestWord = t => Math.max(...t.split(/\s+/).map(w => w.length));
export const castText = (m, n = 3) => { const a = cast(m); return a.slice(0, n).join(', ') + (a.length > n ? ` 외 ${a.length - n}명` : ''); };

export function cover(m) {
  const cv = m.cv || autoCover(hash(m.title)), [k, f, dark] = INK[cv.p] || INK[0], t = esc(m.title), words = m.title.split(/\s+/), long = Math.max(...words.map(w => [...w].length)), len = [...m.title].length;
  const who = esc(castText(m, 3)), up = safeImg(m.cover);
  const wrap = (cls, h) => `<div class="bk ${cls}" style="--k:${k};--f:${f}">${h}</div>`;
  if (up && !(cv.l === 0 || cv.l === 3)) return wrap('up', `<img src="${esc(up)}" alt="">`);
  const pic = `<img class="${cv.o ? '' : dark ? 'sc' : 'mu'}" src="${esc(photo(m))}" alt="">`;
  const vs = Math.min(15.5, 118 / Math.max(long, Math.min(len, 9)), len > 18 ? 10 : 99);
  if (cv.l === 0) { const s = Math.min(13.5, 78 / long); return wrap('l0', `<div class="pic">${pic}</div><b style="font-size:${s}cqw">${t}</b>${len * s > 84 ? '' : `<small>${who}</small>`}`); }
  if (cv.l === 1) return wrap('l1', `<b class="v" style="font-size:${vs}cqw">${t}</b><small>${who}</small>`);
  if (cv.l === 2 && m.ex) return wrap('l2', `<p>${esc(m.ex)}</p><b style="font-size:${Math.min(11.5, 80 / long)}cqw">${t}</b>`);
  if (cv.l === 3) return wrap(cv.o ? 'l3 o' : 'l3', `<div class="pic">${pic}</div><b class="v" style="font-size:${vs}cqw">${t}</b>`);
  if (cv.l === 5) return wrap('l5', `<b style="font-size:${Math.min(24, 84 / long, 104 / words.length)}cqw">${t}</b><small>${who}</small>`);
  return wrap('l4', `<b style="font-size:${Math.min(8.6, 82 / long)}cqw">${t}</b><small>${who}</small>`);
}

// ── 읽던 자리
export const posOf = m => ls.get('pos:' + m.id, null);
export const pct = m => { const p = posOf(m); return p ? Math.min(100, Math.round(p.i / Math.max(1, p.n - 1) * 100)) : 0; };
export const readText = m => { const p = pct(m); return p >= 99 ? '다 읽음' : p ? p + '%' : ''; };

// ── 견본: 책장이 비었을 때 보이는, 직접 지은 짧은 로그
export const sample = (() => {
  const K = 'KP', A = '한서율', B = '백이도', col = { [K]: '#4d7fb8', [A]: '#e2703a', [B]: '#3a9d8f', system: '#888888' };
  const L = [
    ['main', '【 비 그친 뒤, 세탁소 】', ''], ['main', '【 비 그친 뒤, 세탁소 】', 'KPC ─ 백이도\nPC ─ 한서율'],
    ['main', '【 1. 새벽 두 시 】', ''],
    ['main', K, '새벽 두 시. 골목 끝 코인 세탁소에만 불이 켜져 있습니다.'], ['main', K, '건조기 하나가 빈 채로 돌아가고 있네요.'],
    ['main', A, '…저거, 아무도 안 넣었는데 돌아가는 거 맞지? (우산을 접으며 안을 들여다본다.)'],
    ['main', B, '(카운터에 엎드린 채) 어서 오세요. 그거, 사흘째 그래요.'],
    ['other', A, '사흘째인데 왜 안 고쳐ㅋㅋㅋ'],
    ['main', A, '(고장 난 걸 사흘이나 그냥 두다니. 이 가게 괜찮은 건가.)'],
    ['main', '【 ! 】', '【 관찰력 판정 】'], ['main', A, 'CC<=65  관찰력 (1D100<=65) 보너스, 페널티 주사위[0] ＞ 12 ＞ 12 ＞ 극단적 성공'],
    ['main', K, '유리문 안쪽에 하얀 셔츠 한 장이 붙어 있습니다. 소매 끝에 당신의 이름이 수놓여 있습니다.'],
    ['main', A, '…내 거 아닌데.'], ['main', A, '나 이런 셔츠 산 적 없어. 없는데, 글씨가 우리 엄마 글씨야.'],
    ['main', '【 ! 】', '【 이성 판정 】 (0/1D3)'], ['main', A, 'CC<=55  이성 (1D100<=55) 보너스, 페널티 주사위[0] ＞ 71 ＞ 71 ＞ 실패'],
    ['main', A, '1d3 (1D3) ＞ 2'], ['main', 'system', '[ 한서율 ] 이성 : 55 → 53'],
    ['main', B, '손님. (몸을 일으킨다.) 그거 찾으러 오신 거면, 보관증 있어야 해요.'], ['main', K, '.'],
    ['main', '【 2. 보관증 】', ''],
    ['info', K, '보관증 : 9번 건조기. 맡긴 날짜는 내일로 적혀 있다.'], ['main', K, '주머니 속에서 종이 한 장이 만져집니다. 넣은 기억은 없습니다.'],
    ['main', A, '내일 맡긴 걸 오늘 찾으러 온 거야, 나는?'], ['main', B, '네. 그래서 일찍 오셨다고 생각했어요.'],
    ['main', A, '(농담처럼 들리지 않는다.)'], ['main', K, '건조기가 멈춥니다. 문이 저절로 한 뼘 열립니다.']];
  const h = L.map(([t, n, x]) => `<p style="color:${col[n] || '#ffffff'};"><span> [${t}]</span><span>${esc(n)}</span> :<span>${esc(x).replace(/\n/g, '<br>')}</span></p>`).join('');
  const r = parseLog('<html><title>ccfolia - logs</title><body>' + h, '견본.html');
  return { ...makeMeta(r), id: 'sample', rule: 'CoC 7판', cv: { l: 2, p: 8, ph: 3 }, sample: { msgs: r.book.msgs } };
})();

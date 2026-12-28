// 썸네일 카드 아래 옵션 줄: 타이포그래피 켜기 · 제목 위치 · 어두운 배경

import { canTypo, COVER_POS, COVER_SHADES } from './cover-look.js?v=20261228103328';
import { isFillCover, state } from './app-state.js?v=20261228103328';
import { changed } from './app-ui.js?v=20261228103328';

export function initCoverRow(card) {
  const row = card.root.querySelector('.cover-row');
  const options = (list) => list.map((x) => `<option value="${x.id}">${x.label}</option>`).join('');
  row.innerHTML = `
    <div class="typo-line">
      <button type="button" class="ghost icon" data-act="typo" aria-pressed="false" title="제목을 AI가 그린 글자로 바꿔요. 켜고 끄는 건 무료">타이포그래피</button>
      <select class="cover-pos" aria-label="제목 위치">${options(COVER_POS)}</select>
    </div>
    <div class="typo-size cover-shade"><label>어두운 배경 <select aria-label="어두운 배경">${options(COVER_SHADES)}</select></label><input type="range" min="0" max="100" step="2" aria-label="어두운 배경 진하기" title="진하기"><output></output></div>`;
  const q = (s) => row.querySelector(s);
  const ui = { row, typo: q('[data-act="typo"]'), pos: q('.cover-pos'), shadeRow: q('.cover-shade'), shade: q('.cover-shade select'), amount: q('.cover-shade input'), out: q('.cover-shade output') };
  const set = (patch) => { state.cover.look = { ...state.cover.look, ...patch }; changed(); };
  ui.typo.addEventListener('click', () => set({ typo: !state.cover.look.typo }));
  ui.pos.addEventListener('change', () => {
    state.cover.typo = { ...state.cover.typo, dx: 0, dy: 0 }; // 끌어 옮긴 타이포 글자도 고른 자리로
    set({ pos: ui.pos.value });
  });
  ui.shade.addEventListener('change', () => set({ shade: ui.shade.value, amount: COVER_SHADES.find((x) => x.id === ui.shade.value).amount }));
  ui.amount.addEventListener('input', () => set({ amount: Number(ui.amount.value) / 100 }));
  card.cover = ui;
}

export function updateCoverRow(card, slide) {
  const ui = card.cover;
  if (!ui) return;
  ui.row.hidden = !canTypo(slide.layout);
  if (ui.row.hidden) return;
  const { typo, pos, shade, amount } = state.cover.look;
  // 띠와 '꽉 채움'은 제목 자리와 바탕이 정해져 있음
  const free = slide.layout === 'classic' && !isFillCover(slide);
  ui.typo.setAttribute('aria-pressed', String(typo));
  ui.pos.hidden = ui.shadeRow.hidden = !free;
  if (document.activeElement !== ui.pos) ui.pos.value = pos;
  if (document.activeElement !== ui.shade) ui.shade.value = shade;
  ui.amount.hidden = ui.out.hidden = shade === 'none';
  if (document.activeElement !== ui.amount) ui.amount.value = Math.round(amount * 100);
  ui.out.textContent = `${Math.round(amount * 100)}%`;
}

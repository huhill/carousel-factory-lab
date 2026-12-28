// 썸네일 옵션: 제목 위치 · 어두운 배경 · 타이포그래피 켜기 (기본형, 상단 띠는 타이포그래피만)

export const COVER_POS = [
  { id: 'top', label: '제목 위' },
  { id: 'middle', label: '제목 중간' },
  { id: 'bottom', label: '제목 아래' },
];
/** amount = 그 방식을 고를 때의 처음 진하기 */
export const COVER_SHADES = [
  { id: 'text', label: '텍스트 뒤만', amount: 0.78 },
  { id: 'full', label: '전체 채우기', amount: 0.42 },
  { id: 'none', label: '없음', amount: 0 },
];
const has = (list, id) => list.some((x) => x.id === id);

/** 저장된 값 → 올바른 설정. 없으면 예전 기본형과 같은 모양 */
export function normalizeLook(l) {
  const shade = has(COVER_SHADES, l?.shade) ? l.shade : 'text';
  return {
    typo: l?.typo === true,
    pos: has(COVER_POS, l?.pos) ? l.pos : 'bottom',
    shade,
    amount: Number.isFinite(l?.amount) ? Math.min(1, Math.max(0, l.amount)) : COVER_SHADES.find((x) => x.id === shade).amount,
  };
}

/** 타이포그래피를 켤 수 있는 형식 */
export const canTypo = (layout) => layout === 'classic' || layout === 'band';
/** 제목을 AI 가 그린 글자로 넣는 썸네일 ('typo' = 메뉴에서 뺀 예전 형식) */
export const hasTypo = (slide) => slide?.kind === 'cover' && (slide.layout === 'typo' || (canTypo(slide.layout) && slide.look?.typo === true));

/** 그림 지시문에서 쓰는 형식 이름: 제목이 놓일 자리를 비워 두게 */
export function lookPicture(slide) {
  if (slide.kind !== 'cover' || slide.layout !== 'classic') return slide.layout;
  const { typo, pos, shade } = normalizeLook(slide.look);
  if (typo) return { top: 'typo', middle: 'typoMiddle', bottom: 'typoBottom' }[pos];
  return { top: 'classicTop', middle: shade === 'full' ? 'center' : 'classicMiddle', bottom: 'classic' }[pos];
}

/** 예전 형식에서 기본형으로 바꿀 때 비슷한 모양으로 이어 줌 */
export function lookFrom(layout, look, lettered) {
  if (layout === 'center') return { ...look, typo: false, pos: 'middle', shade: 'full', amount: 0.42 };
  if (layout === 'typo' && lettered) return { ...look, typo: true, pos: 'top' };
  return look;
}

// 자동 제작 메뉴: 형식과 타이포그래피를 한 칸에서 고름
export const coverChoice = (layout, look) => (layout === 'typo' ? 'classic+typo' : layout === 'center' ? 'classic' : canTypo(layout) && look?.typo ? `${layout}+typo` : layout);
export const readChoice = (choice) => { const [layout, typo] = String(choice).split('+'); return { layout, typo: typo === 'typo' }; };

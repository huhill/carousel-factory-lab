// 저장 공간 구분: 메인·미리보기·실험실은 주소 앞부분(origin)이 같아 브라우저 저장소를 함께 씀.
// 실험실(…/carousel-factory-lab/)만 이름을 다르게 붙여 실제 보관함·API 키를 읽지도 쓰지도 않게 함.
// 주소로 판단하므로 이 코드를 메인에 합쳐도 메인의 저장 공간은 그대로임

export const isLabPath = (path) => /^\/carousel-factory-lab(\/|$)/i.test(path);

/** 내 컴퓨터에서 실험실 폴더를 띄울 때 쓰는 포트 */
const LOCAL_LAB = location.hostname === 'localhost' && location.port === '8766';
export const LAB = LOCAL_LAB || isLabPath(location.pathname);

/** localStorage 이름 */
export const storeKey = (key, lab = LAB) => (lab ? `lab:${key}` : key);
/** IndexedDB 이름 */
export const dbName = (name, lab = LAB) => (lab ? `${name}-lab` : name);

/** 실험실 표시 + 검색에 나오지 않게 요청 */
export function markLab() {
  if (!LAB) return;
  document.title = `${document.title} 실험실`;
  document.getElementById('labBadge').hidden = false;
  const robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'noindex, nofollow';
  document.head.append(robots);
}

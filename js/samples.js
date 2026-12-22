// 첫 화면 예시: 완성 카드셋(file)이거나, 여기서 표지를 그리는 임시 예시(지어낸 내용. 본문 그림은 비어 있음)

const W = 1080;
const H = 1350;

function canvas(bg, paint) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);
  paint(x);
  return c.toDataURL('image/png');
}
const box = (x, color, ...r) => { x.fillStyle = color; x.fillRect(...r); };
const dot = (x, color, cx, cy, r) => { x.fillStyle = color; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };

const round = (x, color, left, top, w, h, r = 24) => { x.fillStyle = color; x.beginPath(); x.roundRect(left, top, w, h, r); x.fill(); };
const oval = (x, color, cx, cy, rx, ry, turn = 0) => { x.fillStyle = color; x.beginPath(); x.ellipse(cx, cy, rx, ry, turn, 0, Math.PI * 2); x.fill(); };

const slide = (text) => ({ layout: 'basic', text, rows: [], captions: [] });

export const SAMPLES = [
  // 완성 카드셋 (원문 기록은 빼고 그림은 가볍게 줄인 것)
  { label: '사용 설명서', count: 6, file: 'assets/samples/guide.cardset', thumb: 'assets/samples/guide.webp' },
  {
    label: '모집 공고',
    cover: 'split',
    art: () => canvas('#F0A35E', (x) => {
      box(x, '#8A4B22', 0, 930, W, 420);
      // 배추
      [[-0.5, -150], [0.5, 150], [-0.25, -80], [0.25, 80]].forEach(([turn, dx]) => oval(x, dx % 100 ? '#3E7C6B' : '#5E9C7C', 330 + dx, 650, 105, 250, turn));
      oval(x, '#8FBF7F', 330, 670, 150, 245);
      oval(x, '#F6F2EB', 330, 800, 125, 150);
      [-70, 0, 70].forEach((dx) => oval(x, '#DCE8C4', 330 + dx, 735, 24, 150, dx / 500));
      // 김치통
      round(x, '#F6F2EB', 590, 500, 370, 440, 40);
      round(x, '#C8371F', 620, 590, 310, 320, 26);
      [[690, 660, 0.4], [820, 700, -0.5], [720, 780, -0.2], [850, 830, 0.5], [690, 865, 0.2]].forEach(([cx, cy, turn]) => oval(x, '#F7D9A8', cx, cy, 58, 20, turn));
      [[770, 640], [770, 740], [800, 870]].forEach(([cx, cy]) => oval(x, '#3E7C6B', cx, cy, 30, 10, 0.6));
      round(x, '#E0552B', 560, 440, 430, 90, 26);
    }),
    title: '올해 김장,\n한 통만 담가볼까요?',
    alts: ['김장김치\n원데이클래스 모집'],
    slides: [
      slide('엄마 김치는 그리운데\n==배추 스무 포기==는 무섭다면.'),
      slide('절인 배추와 양념은\n준비해 둘게요.\n==버무리는 재미==만 가져가세요.'),
      { layout: 'schedule', text: '', rows: [{ label: '일시', value: '12월 5일(토) 오전 11시' }, { label: '장소', value: '동네부엌 1층' }, { label: '인원', value: '선착순 12명' }, { label: '준비물', value: '앞치마, 김치통' }], captions: ['예시로 만든 가상의 행사입니다'] },
      slide('끝나면 갓 담근 김치에\n수육 한 접시.\n이게 진짜 목적일지도 몰라요.'),
    ],
    cta: '빈 통으로 와서\n==꽉 채워== 가세요',
    caption: '김장김치 원데이클래스에서 만나요.\n예시로 만든 가상의 행사입니다.',
    hashtags: ['#원데이클래스', '#김장'],
  },
  { label: '공감 이야기', count: 7, file: 'assets/samples/story.cardset', thumb: 'assets/samples/story.webp' },
];

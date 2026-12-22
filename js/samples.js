// 첫 화면 예시 (임시): 모두 지어낸 내용. 나중에 완성 카드셋으로 바꿈
// 표지 그림은 파일 없이 여기서 그림. 본문 그림은 비워 둠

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

const slide = (text) => ({ layout: 'basic', text, rows: [], captions: [] });

export const SAMPLES = [
  {
    label: '책 이야기',
    cover: 'classic',
    art: () => canvas('#F0A35E', (x) => {
      dot(x, '#F7D9A8', 760, 330, 210);
      // 책 더미
      [['#1F3A5F', 210, 760], ['#E0552B', 250, 640], ['#F6F2EB', 190, 520], ['#3E7C6B', 280, 400]]
        .forEach(([color, left, top], i) => { box(x, color, left, top, 620 - i * 30, 112); box(x, 'rgba(255,255,255,0.55)', left + 40, top + 46, 150, 20); });
      box(x, '#8A4B22', 0, 872, W, 478);
    }),
    title: '책을 끝까지 못 읽는\n진짜 이유',
    alts: ['끝까지 안 읽어도\n괜찮은 책이 있다'],
    slides: [
      slide('새해마다 책을 사는데,\n책갈피는 늘 30쪽에 있어요.'),
      slide('의지가 약해서가 아니에요.\n==처음부터 끝까지== 읽어야 한다고\n생각하기 때문이에요.'),
      slide('궁금한 장부터 펴 보세요.\n재미없으면 건너뛰어도 돼요.'),
      slide('그렇게 읽다 보면\n앞이 궁금해지는 순간이 와요.'),
    ],
    cta: '오늘은 딱\n==궁금한 한 장==만',
    caption: '책갈피가 어디쯤 꽂혀 있나요?\n이 글은 카드뉴스 공장의 예시입니다.',
    hashtags: ['#책추천', '#독서습관'],
  },
  {
    label: '소식 해설',
    cover: 'band',
    art: () => canvas('#1F3A5F', (x) => {
      dot(x, '#FFE45C', 830, 560, 90);
      // 밤의 도서관
      box(x, '#F6F2EB', 170, 720, 740, 630);
      x.fillStyle = '#E0552B';
      x.beginPath(); x.moveTo(120, 730); x.lineTo(540, 510); x.lineTo(960, 730); x.fill();
      for (let i = 0; i < 4; i++) box(x, '#FFE45C', 235 + i * 165, 820, 110, 170);
      for (let i = 0; i < 4; i++) if (i !== 1 && i !== 2) box(x, '#FFE45C', 235 + i * 165, 1060, 110, 170);
      box(x, '#1F3A5F', 430, 1060, 220, 290);
    }),
    title: '우리 동네 도서관이\n밤 10시까지 연다면',
    alts: ['퇴근하고 가도\n열려 있는 도서관'],
    slides: [
      slide('저녁 7시, 퇴근하고 가면\n도서관은 늘 닫혀 있었어요.'),
      slide('그런데 한 도서관이\n문 닫는 시간을 ==밤 10시==로 늦췄어요.'),
      slide('가장 붐빈 시간은 8시였대요.\n직장인이 책을 싫어한 게 아니라\n시간이 안 맞았던 거예요.'),
      slide('지금은 토요일에도\n늦게까지 불이 켜져 있어요.'),
    ],
    cta: '늦게 열면\n==늦게 오는 사람==이 보여요',
    caption: '퇴근길에 들를 수 있는 곳이 하나 더 있다면 어떨까요?\n지어낸 이야기로 만든 카드뉴스 공장의 예시입니다.',
    hashtags: ['#도서관', '#퇴근후'],
  },
  {
    label: '행사 안내',
    cover: 'split',
    art: () => canvas('#3E7C6B', (x) => {
      [['#FFE45C', 220, 220, 60], ['#F6F2EB', 860, 180, 40], ['#E0552B', 900, 480, 70], ['#F0A35E', 160, 560, 46]].forEach(([c, ...r]) => dot(x, c, ...r));
      // 무대와 의자
      box(x, '#1F3A5F', 300, 250, 480, 330);
      box(x, '#FFE45C', 360, 320, 260, 34);
      box(x, '#F6F2EB', 360, 390, 360, 26);
      box(x, '#F6F2EB', 360, 446, 300, 26);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) box(x, r ? '#E0552B' : '#F0A35E', 130 + i * 145, 690 + r * 120, 100, 76);
    }),
    title: '겨울밤, 책 읽는\n사람들의 모임',
    alts: ['혼자 읽던 책을\n같이 읽는 밤'],
    slides: [
      slide('혼자 읽으면 금방 덮는 책도\n같이 읽으면 ==끝까지== 가요.'),
      { layout: 'schedule', text: '', rows: [{ label: '일시', value: '1월 16일(토) 저녁 7시' }, { label: '장소', value: '동네책방 2층' }, { label: '인원', value: '선착순 20명' }], captions: ['예시로 만든 가상의 행사입니다'] },
      slide('준비물은 읽다 만 책 한 권.\n따뜻한 차는 준비해 둘게요.'),
    ],
    cta: '읽다 만 책을\n==들고 오세요==',
    caption: '예시로 만든 가상의 행사입니다.',
    hashtags: ['#독서모임', '#북토크'],
  },
];

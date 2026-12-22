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

const round = (x, color, left, top, w, h, r = 24) => { x.fillStyle = color; x.beginPath(); x.roundRect(left, top, w, h, r); x.fill(); };
const oval = (x, color, cx, cy, rx, ry, turn = 0) => { x.fillStyle = color; x.beginPath(); x.ellipse(cx, cy, rx, ry, turn, 0, Math.PI * 2); x.fill(); };

const slide = (text) => ({ layout: 'basic', text, rows: [], captions: [] });

export const SAMPLES = [
  {
    label: '사용 설명서',
    cover: 'band',
    art: () => canvas('#1F3A5F', (x) => {
      // 글 한 장 → 카드 여러 장
      round(x, '#F6F2EB', 90, 430, 330, 480, 18);
      for (let i = 0; i < 8; i++) round(x, i ? '#B9B2A4' : '#E0552B', 130, 480 + i * 50, i ? (i % 3 ? 250 : 190) : 150, 18, 9);
      x.strokeStyle = '#FFE45C'; x.lineWidth = 22; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); x.moveTo(465, 670); x.lineTo(575, 670); x.moveTo(535, 625); x.lineTo(580, 670); x.lineTo(535, 715); x.stroke();
      [['#3E7C6B', 720, 0.2], ['#F0A35E', 670, 0.06], ['#E0552B', 620, -0.08]].forEach(([color, left, turn]) => {
        x.save(); x.translate(left + 150, 680); x.rotate(turn);
        round(x, '#F6F2EB', -160, -205, 320, 410, 20);
        round(x, color, -138, -183, 276, 215, 12);
        round(x, '#1D1D1F', -130, 70, 230, 24, 12);
        round(x, '#1D1D1F', -130, 116, 160, 24, 12);
        x.restore();
      });
    }),
    title: '카드뉴스,\n글 하나면 됩니다',
    alts: ['글만 넣으세요\n카드는 저희가'],
    slides: [
      slide('가진 글을 그대로 붙여넣으세요.\n==기사도, 메모도, 공지도== 괜찮아요.'),
      slide('버튼을 누르면 제목부터\n마지막 장까지 글이 나뉘어 들어가요.'),
      slide('마음에 안 드는 문장은\n눌러서 바로 고치세요.\n==지금 이 글자도== 고칠 수 있어요.'),
      slide('다 됐으면 ZIP으로 받기.\n인스타 캡션도 같이 들어 있어요.'),
    ],
    cta: '이제 ==당신의 글==을\n넣어볼 차례',
    caption: '글을 붙여넣고, 고치고, 받으면 끝.\n카드뉴스 공장 사용 설명서입니다.',
    hashtags: ['#카드뉴스', '#카드뉴스만들기'],
  },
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
  {
    label: '공감 이야기',
    cover: 'classic',
    art: () => canvas('#22263A', (x) => {
      // 퇴근길 버스 창가
      x.save();
      x.beginPath(); x.roundRect(90, 170, 900, 700, 60); x.clip();
      const sky = x.createLinearGradient(0, 170, 0, 870);
      sky.addColorStop(0, '#4A4A7A'); sky.addColorStop(0.55, '#E0775B'); sky.addColorStop(1, '#F7C27A');
      x.fillStyle = sky; x.fillRect(90, 170, 900, 700);
      dot(x, '#FFE9B0', 330, 620, 80);
      [[90, 640, 130], [220, 700, 110], [330, 590, 120], [450, 680, 150], [600, 560, 110], [710, 650, 140], [850, 600, 140]].forEach(([left, top, w], i) => {
        box(x, i % 2 ? '#3B3558' : '#2E2B4A', left, top, w, 300);
        for (let r = 0; r < 3; r++) if ((i + r) % 2) box(x, '#FFE45C', left + 28 + (r % 2) * 36, top + 36 + r * 52, 22, 26);
      });
      x.restore();
      // 창가에 앉은 사람 (뒷모습)
      round(x, '#141725', 610, 690, 330, 420, 110);
      dot(x, '#141725', 765, 590, 105);
      // 손잡이
      box(x, '#141725', 0, 96, W, 22);
      x.strokeStyle = '#F6F2EB'; x.lineWidth = 16;
      [210, 470].forEach((cx) => { box(x, '#F6F2EB', cx - 7, 110, 14, 100); x.beginPath(); x.arc(cx, 254, 44, 0, Math.PI * 2); x.stroke(); });
    }),
    title: '어른은 언제\n퇴근하나요',
    alts: ['오늘도 괜찮은 척\n잘하고 왔나요'],
    slides: [
      slide('여섯 시에 회사를 나왔는데\n아직 퇴근을 못 한 기분이에요.'),
      slide('엄마 전화엔 "밥 먹었지",\n친구 연락엔 "별일 없어".'),
      slide('괜찮은 척에는\n==야근 수당==도 없는데 말이에요.'),
      slide('집에 와서 불도 안 켜고\n한참을 앉아 있었어요.'),
      slide('누구에게도 괜찮지 않아도 되는 ==십 분==.\n어른은 그때 퇴근하나 봐요.'),
    ],
    cta: '오늘도 어른 하느라\n==수고했어요==',
    caption: '오늘은 몇 시에 퇴근하셨나요?\n회사 말고, 어른이요.',
    hashtags: ['#퇴근길', '#공감글'],
  },
];

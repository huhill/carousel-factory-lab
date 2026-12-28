// huhil.kr에서 검은 사각형이 커지며 넘어왔을 때만: 검은 화면 위로 내용이 서서히 나타남
if (/^https:\/\/huhil\.kr\//.test(document.referrer) && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const c = document.documentElement.classList;
  c.add('from-hub');
  addEventListener('DOMContentLoaded', () => setTimeout(() => {
    c.add('hub-in');
    setTimeout(() => c.remove('from-hub', 'hub-in'), 900);
  }, 120));
}

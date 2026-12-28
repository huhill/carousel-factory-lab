// 화면이 그려지기 전에 실행: 어두운 첫 화면이 뜰 차례면 준비될 때까지 어두운 덮개를 씌움
// huhil.kr에서 검은 사각형이 커지며 넘어왔을 때는 검은 덮개가 더 천천히 걷힘
(() => {
  const c = document.documentElement.classList;
  const hub = /^https:\/\/huhil\.kr\//.test(document.referrer) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let editing = false;
  try { editing = localStorage.getItem('cardnews.lastScreen') === 'edit'; } catch { /* 저장소를 못 쓰면 첫 화면으로 봄 */ }
  if (!hub && editing) return;
  c.add('covered');
  if (hub) c.add('from-hub');
  let done = false;
  const open = () => {
    if (done) return;
    done = true;
    // 허브가 뒤에서 미리 열어 둔 경우에는 실제로 화면에 나올 때 걷음
    if (document.prerendering) document.addEventListener('prerenderingchange', lift, { once: true });
    else lift();
  };
  const lift = () => {
    requestAnimationFrame(() => c.add('uncover'));
    setTimeout(() => c.remove('covered', 'from-hub', 'uncover'), 1000);
  };
  addEventListener('screen-ready', open, { once: true }); // app-welcome.js가 화면을 정한 뒤 알림
  setTimeout(open, 4000); // 앱이 뜨지 않아도 덮개는 걷음
})();

// 첫 화면: 작업도 키도 없는 사람에게만. 소개 한 줄 · 원문 칸 · 템플릿
// 로고를 누르면 언제든 다시 볼 수 있음

import { $, hasContent, slides, state } from './app-state.js?v=20261228145239';
import { loadImage } from './render.js?v=20261228145239';
import { notify } from './app-ui.js?v=20261228145239';
import { scheduleRender } from './app-cards.js?v=20261228145239';
import { justOpenedSample, justStartedNew, listSets, openSampleFile, startNewSet } from './app-storage.js?v=20261228145239';
import { requireKey } from './app-key.js?v=20261228145239';
import { SAMPLES } from './samples.js?v=20261228145239';

const MIN_LENGTH = 30;

const hasWork = () => slides().some((s) => s.slot.image || (s.kind !== 'cta' && hasContent(s)));

/** 다음에 열 때 어두운 덮개가 필요한지 from-hub.js가 봄 */
function rememberScreen() {
  try { localStorage.setItem('cardnews.lastScreen', $('welcome').hidden ? 'edit' : 'first'); } catch { /* 없어도 됨 */ }
}

function show(on) {
  document.body.classList.toggle('welcoming', on);
  $('welcome').hidden = !on;
  $('welcomeBack').hidden = !hasWork();
  rememberScreen();
  if (!on) scheduleRender(); // 숨어 있던 카드의 글자 상자 위치를 다시 맞춤
}

async function make() {
  const text = $('welcomeSource').value.trim();
  const error = $('welcomeError');
  error.hidden = Boolean(text);
  if (!text) { $('welcomeSource').focus(); return; }
  const short = [...text].length < MIN_LENGTH;
  if (!short && !(await requireKey())) return;
  // 원문 창에서 이어서 진행 (진행 표시와 오류 안내를 그대로 씀). 한두 줄뿐이면 '자료 찾아서 채우기'를 고를 수 있게 창만 엶
  $('composeSource').value = text;
  $('composeSource').dispatchEvent(new Event('input'));
  show(false);
  $('composeOpen').click();
  if (!short) $('composeRun').click();
}

async function openSample(sample) {
  if (hasWork() && !confirm('지금 작업이 템플릿으로 바뀝니다. 남겨둘 작업이면 먼저 보관함에 저장하세요. 템플릿을 열까요?')) return;
  try {
    const res = await fetch(sample.file);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await openSampleFile(await res.blob());
  } catch (e) {
    show(false);
    notify(`템플릿을 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요. (${e?.message || e})`, 'error');
  }
}

function tellOpened() {
  notify('템플릿을 열었어요. 카드의 글자를 누르면 바로 고칠 수 있어요. "원문으로 구성"에 내 글을 넣으면 이 디자인으로 만들어 드려요.');
}

async function renderSamples() {
  const nodes = await Promise.all(SAMPLES.map(async (sample) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sample';
    const canvas = document.createElement('canvas');
    const name = document.createElement('span');
    name.textContent = `${sample.label} · ${sample.count}장`;
    btn.append(canvas, name);
    btn.addEventListener('click', () => openSample(sample));
    canvas.width = 540;
    canvas.height = 675;
    const img = await loadImage(sample.thumb).catch(() => null);
    if (img) canvas.getContext('2d').drawImage(img, 0, 0, 540, 675);
    return btn;
  }));
  $('welcomeSamples').replaceChildren(...nodes);
}

/** 글을 불러온 직후: 처음 온 사람이면 첫 화면부터 (카드가 잠깐 보였다 사라지지 않게) */
export function startWelcome() {
  $('welcomeMake').addEventListener('click', make);
  $('welcomeSource').addEventListener('input', () => { $('welcomeError').hidden = true; });
  $('welcomeBlank').addEventListener('click', async () => {
    if (!hasWork()) { show(false); return; }
    if (confirm('빈 카드로 시작합니다. 지금 작업은 보관함에 저장하지 않았다면 사라집니다. 시작할까요?')) await startNewSet();
  });
  // 검은 상자 아무 데나 눌러도 입력칸으로
  document.querySelector('.welcome-box').addEventListener('click', (e) => { if (!e.target.closest('button')) $('welcomeSource').focus(); });
  $('welcomeBack').addEventListener('click', () => show(false));
  $('homeLogo').addEventListener('click', () => { show(true); window.scrollTo(0, 0); });
  if (!justStartedNew() && !state.apiKey && !hasWork()) show(true);
  dispatchEvent(new Event('screen-ready')); // 덮개를 걷음 (from-hub.js)
}

/** 보관함과 글꼴까지 준비된 뒤: 저장한 세트가 있거나 작업이 있으면 편집 화면으로 */
export async function readyWelcome() {
  if (!$('welcome').hidden && (hasWork() || (await listSets()).length)) show(false);
  rememberScreen();
  if (justOpenedSample()) tellOpened();
  await renderSamples();
}

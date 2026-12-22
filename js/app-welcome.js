// 첫 화면: 작업도 키도 없는 사람에게만. 소개 한 줄 · 원문 칸 · 직접 고쳐 볼 수 있는 예시
// 로고를 누르면 언제든 다시 볼 수 있음

import { $, CENTER, currentFonts, effectiveColors, hasContent, slides, state } from './app-state.js?v=20261222173332';
import { loadImage, renderSlide } from './render.js?v=20261222173332';
import { applyComposition } from './app-compose.js?v=20261222173332';
import { changed, notify } from './app-ui.js?v=20261222173332';
import { scheduleRender } from './app-cards.js?v=20261222173332';
import { updateActions } from './app-generate.js?v=20261222173332';
import { restoreLook } from './app-settings.js?v=20261222173332';
import { endSample, justOpenedSample, listSets, openSampleFile, startSample } from './app-storage.js?v=20261222173332';
import { loadSavedLogo } from './app-logo.js?v=20261222173332';
import { requireKey } from './app-key.js?v=20261222173332';
import { SAMPLES } from './samples.js?v=20261222173332';

const MIN_LENGTH = 30;

const hasWork = () => slides().some((s) => s.slot.image || (s.kind !== 'cta' && hasContent(s)));

function show(on) {
  document.body.classList.toggle('welcoming', on);
  $('welcome').hidden = !on;
  $('welcomeBack').hidden = !hasWork();
  $('welcomeBlank').hidden = hasWork();
  if (!on) scheduleRender(); // 숨어 있던 카드의 글자 상자 위치를 다시 맞춤
}

async function make() {
  const text = $('welcomeSource').value.trim();
  const error = $('welcomeError');
  error.hidden = [...text].length >= MIN_LENGTH;
  if (!error.hidden) { $('welcomeSource').focus(); return; }
  if (!(await requireKey())) return;
  // 원문 창에서 이어서 진행 (진행 표시와 오류 안내를 그대로 씀)
  $('composeSource').value = text;
  $('composeSource').dispatchEvent(new Event('input'));
  show(false);
  $('composeOpen').click();
  $('composeRun').click();
}

async function openSample(sample) {
  if (hasWork() && !confirm('지금 작업이 예시로 바뀝니다. 남겨둘 작업이면 먼저 보관함에 저장하세요. 예시를 열까요?')) return;
  if (sample.file) {
    try {
      const res = await fetch(sample.file);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await openSampleFile(await res.blob());
    } catch (e) {
      show(false);
      notify(`예시를 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요. (${e?.message || e})`, 'error');
    }
    return;
  }
  restoreLook(endSample()?.look);
  startSample();
  await loadSavedLogo();
  const { title, alts, slides: list, cta, caption, hashtags } = sample;
  const image = await loadImage(sample.art());
  applyComposition(
    { title, titleAlternatives: alts, slides: list, cta, ctaAlternatives: [], caption, hashtags, fileKeyword: '예시' },
    [title, ...alts, cta, caption, ...list.flatMap((s) => [s.text, ...s.rows.flatMap((r) => [r.label, r.value]), ...s.captions])].join('\n'),
  );
  state.origin = null;
  Object.assign(state.cover, {
    layout: sample.cover, image, source: 'upload', status: 'done', isBase: false, focus: CENTER(), lettering: null, stickers: [], credit: '', subtitle: '',
  });
  changed();
  updateActions();
  show(false);
  tellOpened();
}

function tellOpened() {
  notify('예시를 열었어요. 카드의 글자를 누르면 바로 고칠 수 있고, ZIP으로 받아 볼 수도 있어요. 키 없이 됩니다.');
}

async function renderSamples() {
  const nodes = await Promise.all(SAMPLES.map(async (sample) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sample';
    const canvas = document.createElement('canvas');
    const name = document.createElement('span');
    name.textContent = `${sample.label} · ${sample.count ?? sample.slides.length + 2}장`;
    btn.append(canvas, name);
    btn.addEventListener('click', () => openSample(sample));
    if (sample.thumb) {
      const img = await loadImage(sample.thumb).catch(() => null);
      canvas.width = 540;
      canvas.height = 675;
      if (img) canvas.getContext('2d').drawImage(img, 0, 0, 540, 675);
      return btn;
    }
    renderSlide(canvas, { kind: 'cover', layout: sample.cover, title: sample.title, subtitle: '', credit: '', image: await loadImage(sample.art()), focus: CENTER() }, {
      width: 1080, height: 1350, fonts: currentFonts(), logo: null, bodyImages: true, exporting: true, align: state.settings.align, colors: effectiveColors(),
    });
    return btn;
  }));
  $('welcomeSamples').replaceChildren(...nodes);
}

/** 글을 불러온 직후: 처음 온 사람이면 첫 화면부터 (카드가 잠깐 보였다 사라지지 않게) */
export function startWelcome() {
  $('welcomeMake').addEventListener('click', make);
  $('welcomeSource').addEventListener('input', () => { $('welcomeError').hidden = true; });
  $('welcomeBlank').addEventListener('click', () => show(false));
  $('welcomeBack').addEventListener('click', () => show(false));
  $('welcomeLibrary').addEventListener('click', () => $('libraryOpen').click());
  $('homeLogo').addEventListener('click', () => { show(true); window.scrollTo(0, 0); });
  if (!state.apiKey && !hasWork()) show(true);
}

/** 보관함과 글꼴까지 준비된 뒤: 저장한 세트가 있거나 작업이 있으면 편집 화면으로 */
export async function readyWelcome() {
  if (!$('welcome').hidden && (hasWork() || (await listSets()).length)) show(false);
  if (justOpenedSample()) tellOpened();
  await renderSamples();
}

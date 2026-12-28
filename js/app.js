import { loadSavedLogo } from './app-logo.js?v=20261228105619';
import { initStorage } from './app-storage.js?v=20261228105619';
import { initLibrary } from './app-library.js?v=20261228105619';
import { initAuto } from './app-auto.js?v=20261228105619';
import { initHistory } from './app-history.js?v=20261228105619';
import { loadDraft } from './app-state.js?v=20261228105619';
import { initAbout, initKeyDialog } from './app-key.js?v=20261228105619';
import { readyWelcome, startWelcome } from './app-welcome.js?v=20261228105619';
import { markLab } from './space.js?v=20261228105619';
import { initEditor } from './app-settings.js?v=20261228105619';
import { initReels } from './app-reels.js?v=20261228105619';
import { initPhotos } from './app-photos.js?v=20261228105619';
import { initRough } from './rough.js?v=20261228105619';
import { prepareFonts, renderNow } from './app-cards.js?v=20261228105619';

/** 연락처: 스팸 수집 봇이 바로 긁지 못하게 주소를 여기서 조립 */
function showContact() {
  const a = document.getElementById('contactMail');
  if (!a) return;
  const mail = `${a.dataset.u}@${a.dataset.d}`;
  a.textContent = mail;
  a.href = `mailto:${mail}`;
}

async function main() {
  markLab();
  showContact();
  loadDraft();
  initKeyDialog();
  initAbout();
  initEditor();
  startWelcome();
  initReels();
  initRough();
  initPhotos();
  await loadSavedLogo();
  await initStorage();
  initLibrary();
  initHistory();
  await prepareFonts();
  renderNow();
  initAuto();
  await readyWelcome();
}

main();

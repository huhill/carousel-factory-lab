// API 키 입력 창: 처음부터 묻지 않고, AI 를 실제로 쓰려는 순간에만 물음. 넣으면 하던 일이 그대로 이어짐

import { $, keepsKey, saveKey, state } from './app-state.js?v=20261228105619';

let settle = null;

/** 키가 있으면 바로 true. 없으면 창을 띄우고, 넣으면 true / 그만두면 false */
export function requireKey() {
  if (state.apiKey) return Promise.resolve(true);
  settle?.(false);
  $('keyInput').value = '';
  $('keyKeep').checked = keepsKey();
  $('keyError').hidden = true;
  $('keyDialog').showModal();
  $('keyInput').focus();
  return new Promise((resolve) => { settle = resolve; });
}

function finish(ok) {
  $('keyInput').value = '';
  settle?.(ok);
  settle = null;
}

/** 이용 안내 창 (하단 · 키 입력 창 · 설정에서 엶) */
export function initAbout() {
  document.querySelectorAll('[data-about]').forEach((b) => b.addEventListener('click', () => $('aboutDialog').showModal()));
  $('aboutClose').addEventListener('click', () => $('aboutDialog').close());
}

export function initKeyDialog() {
  const dialog = $('keyDialog');
  const submit = () => {
    const key = $('keyInput').value.trim();
    if (!/^sk-\S{17,}$/.test(key)) {
      $('keyError').textContent = key ? "키 모양이 맞지 않아요. 'sk-'로 시작하는 긴 글자를 통째로 붙여넣어 주세요." : '키를 붙여넣어 주세요.';
      $('keyError').hidden = false;
      $('keyInput').focus();
      return;
    }
    // 저장과 표시 갱신은 설정의 키 칸이 맡음
    saveKey('', $('keyKeep').checked);
    $('keyKeepSetting').checked = $('keyKeep').checked;
    $('apiKey').value = key;
    $('apiKey').dispatchEvent(new Event('input'));
    finish(true);
    dialog.close();
  };
  $('keySave').addEventListener('click', submit);
  $('keyInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  $('keyInput').addEventListener('input', () => { $('keyError').hidden = true; });
  $('keyLater').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => finish(false)); // Esc 포함. 이미 끝났으면 아무 일도 안 함
}

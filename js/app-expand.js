// 원문 창의 '자료 찾아서 채우기': 짧은 글을 검색으로 늘려 원문 칸에 넣고, 문단마다 출처를 보여 줌

import { addSpend, formatKrw } from './pricing.js?v=20261228142040';
import { EXPAND_ESTIMATE, expandBrief } from './expand.js?v=20261228142040';
import { requireKey } from './app-key.js?v=20261228142040';
import { $, state } from './app-state.js?v=20261228142040';

const SHORT = 200; // 이보다 짧으면 채우기를 권함
const LONG = 600; // 이보다 길면 이미 원문이라 채우지 않음

let found = null; // { brief, parts, missing }
let busy = false;

const count = (t) => [...t.trim()].length;
/** 문단의 앞부분이 원문에 남아 있는지 (조금 고친 문단은 남은 것으로 봄) */
const alive = (p, text) => p.text.split(/(?<=[.?!])\s+/).some((s) => s.length > 8 && text.includes(s));

/** 카드셋에 함께 저장할 기록: 처음 적은 글 + 지금 원문에 남아 있는 문단의 출처 */
export function researchRecord() {
  if (!found) return null;
  const text = $('composeSource').value;
  const parts = found.parts.filter((p) => alive(p, text));
  return parts.length ? { brief: found.brief, parts, missing: found.missing } : null;
}

/** 원문이 바뀔 때마다: 다른 글로 갈아 끼웠으면 출처 목록도 지움 */
export function updateExpand() {
  const text = $('composeSource').value;
  if (found && !found.parts.some((p) => alive(p, text))) { found = null; render(); }
  if (busy) return;
  const n = count(text);
  $('composeExpand').hidden = n > LONG || Boolean(found);
  $('composeExpandHint').hidden = n > LONG || Boolean(found);
  $('composeExpandHint').textContent = n && n < SHORT
    ? '글이 짧아요. 인터넷에서 사실을 찾아 원문을 길게 써 드려요. 읽어 보고 고친 뒤 카드를 만들 수 있어요.'
    : '한두 줄만 적어도 돼요. 소재, 엮고 싶은 책, 하고 싶은 말을 적으면 인터넷에서 사실을 찾아 원문을 길게 써 드려요.';
}

/**
 * @param opts { showError, onChange: 원문이 바뀐 뒤 할 일 }
 */
export function initExpand({ showError, onChange }) {
  const btn = $('composeExpand');
  const source = $('composeSource');
  const label = `자료 찾아서 채우기 (${EXPAND_ESTIMATE})`;
  btn.textContent = label;
  btn.addEventListener('click', async () => {
    if (busy) return;
    $('composeError').hidden = true;
    const brief = source.value.trim();
    if (count(brief) < 2) { showError('소재를 한 줄이라도 적어 주세요.'); source.focus(); return; }
    if (!(await requireKey()) || busy) return;
    busy = true;
    btn.disabled = $('composeRun').disabled = source.readOnly = true;
    btn.textContent = '자료 찾는 중… (20초쯤 걸려요)';
    try {
      const { parts, missing, usd } = await expandBrief({ apiKey: state.apiKey, brief, onSpend: addSpend });
      found = { brief, parts, missing };
      source.value = parts.map((p) => p.text).join('\n\n');
      render(usd);
    } catch (e) {
      showError(e?.message || String(e));
    } finally {
      busy = false;
      btn.disabled = $('composeRun').disabled = source.readOnly = false;
      btn.textContent = label;
      onChange();
    }
  });
  $('composeFoundUndo').addEventListener('click', () => {
    source.value = found?.brief ?? source.value;
    found = null;
    render();
    onChange();
    source.focus();
  });
}

function render(usd = null) {
  $('composeFound').hidden = !found;
  if (!found) return $('composeFoundList').replaceChildren();
  const bare = found.parts.filter((p) => !p.sources.length).length;
  $('composeFoundHead').textContent = `찾은 자료로 원문을 채웠어요${usd != null ? ` (${formatKrw(usd)})` : ''}. 읽어 보고 틀린 곳은 바로 고치세요.${bare ? ` 출처를 못 붙인 문단이 ${bare}개 있어요.` : ''}`;
  $('composeFoundList').replaceChildren(...found.parts.map((p) => {
    const li = document.createElement('li');
    const head = document.createElement('span');
    head.textContent = `${[...p.text].slice(0, 28).join('')}…`;
    li.append(head);
    if (!p.sources.length) {
      const none = document.createElement('em');
      none.textContent = '출처 없음 · 직접 확인하세요';
      li.append(none);
    }
    for (const s of p.sources) {
      const a = document.createElement('a');
      a.href = s.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = s.title;
      li.append(a);
    }
    return li;
  }));
  $('composeFoundMissing').textContent = found.missing ? `확인해 보세요: ${found.missing}` : '';
  $('composeFoundMissing').hidden = !found.missing;
}

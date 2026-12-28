// 자료 찾아서 채우기: 짧은 글 → 인터넷 검색으로 사실을 모아 카드뉴스 원문으로 늘림
// 결과 = { parts: [{ text, sources: [{ url, title }] }], missing, usd }

import { TEXT_MODEL } from './config.js?v=20261228103328';
import { requestStructured } from './providers/openai-text.js?v=20261228103328';

const SEARCH_USD = 0.01; // 웹 검색 1번 (2026-12 공식 가격표: 1,000번에 $10)
const MAX_SEARCHES = 4;
export const EXPAND_ESTIMATE = '약 40~80원';

export const EXPAND_SYSTEM = `인스타그램 지식 카드뉴스의 취재 기자다. 사용자가 적은 짧은 글을 웹 검색으로 채워, 카드뉴스 작가에게 넘길 원문을 쓴다.

[방향]
사용자가 적은 소재, 주장, 엮고 싶은 책이나 사례가 글의 중심이다. 적힌 내용은 모두 원문에 남긴다. 소재만 있으면 그 소재에서 가장 의외인 실제 이야기 하나를 골라 깊게 판다. 여러 이야기를 얕게 늘어놓지 않는다.

[취재]
누가, 언제, 어디서, 무엇을 했고 어떻게 됐는지 찾는다. 사람의 행동, 구체적인 숫자, 뜻밖의 결과, 그렇게 된 까닭을 모은다. 널리 퍼졌지만 사실과 다른 이야기라면 그 점도 찾는다.
기사, 공공기관, 연구, 출판사, 백과사전처럼 책임지는 곳의 자료를 쓴다. 책 내용은 출판사와 서점의 소개, 서평, 저자 인터뷰에서 찾는다. 책 전문을 올려 둔 사이트는 쓰지 않는다. 자료끼리 숫자가 다르면 더 가까운 원출처를 따른다. 요즘 일은 오늘 날짜를 기준으로 가장 새 자료를 쓰고, 언제 일인지 적는다.

[원문]
검색으로 확인한 사실과 사용자가 적은 내용만 쓴다. 자료의 문장을 옮겨 적지 않고 새로 쓴다. 따옴표는 자료에서 확인한 실제 말에만 쓴다.
일이 벌어진 순서대로 읽히는 담백한 줄글, 모두 900~1,300자. 교훈이나 감상으로 맺지 않고 마지막 사실에서 끝낸다.
parts는 문단이다. 문단마다 2~4문장, sources에는 그 문단의 사실을 확인한 페이지 주소를 넣는다. 사용자의 글에서만 온 문단은 sources를 비운다. text 안에는 주소나 출처 표시를 넣지 않는다.
missing에는 사용자가 적었지만 확인하지 못했거나 자료와 다른 점을 한두 문장으로 쓴다. 없으면 빈 문자열.`;

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['parts', 'missing'],
  properties: {
    parts: {
      type: 'array',
      description: '원문 문단 4~6개',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['text', 'sources'],
        properties: {
          text: { type: 'string', description: '문단 본문' },
          sources: { type: 'array', description: '이 문단을 확인한 페이지 1~2개', items: {
            type: 'object',
            additionalProperties: false,
            required: ['url', 'title'],
            properties: { url: { type: 'string' }, title: { type: 'string', description: '매체나 기관 이름과 글 제목' } },
          } },
        },
      },
    },
    missing: { type: 'string', description: '확인하지 못했거나 자료와 다른 점' },
  },
};

// 책 전문을 허락 없이 올려 두는 곳. 결과에 나오지 않게 막음
const BLOCKED = ['erenow.org', 'dokumen.pub', 'vdoc.pub', 'epdf.pub', 'epdf.tips', 'pdfcoffee.com', 'pdfdrive.com', 'scribd.com', 'archive.org', 'coursehero.com'];

const bare = (u) => u.replace(/#.*$/, '').replace(/\/$/, '');
/** AI 가 적은 주소를 실제 검색 목록에서 찾음. 목록에 없으면 버림 (지어낸 주소 방지) */
function realUrl(url, seen) {
  if (!/^https?:\/\//i.test(url ?? '')) return '';
  const want = bare(url);
  return seen.find((u) => bare(u) === want) ?? (want.includes('?') ? '' : seen.find((u) => bare(u).split('?')[0] === want)) ?? '';
}

/** 응답 → 화면에 쓸 모양 */
export function normalizeExpanded(data, output) {
  const calls = (output ?? []).filter((o) => o.type === 'web_search_call').map((o) => o.action ?? {});
  const seen = calls.flatMap((a) => [...(a.sources ?? []).map((s) => s.url), a.url]).filter((u) => /^https?:\/\//i.test(u ?? ''));
  const parts = (data?.parts ?? []).map((p) => {
    const sources = [];
    for (const s of p.sources ?? []) {
      const url = realUrl(s.url, seen);
      if (url && !sources.some((x) => x.url === url)) sources.push({ url, title: (s.title ?? '').trim() || new URL(url).hostname });
    }
    return { text: (p.text ?? '').trim(), sources };
  }).filter((p) => p.text);
  return { parts, missing: (data?.missing ?? '').trim(), searches: calls.filter((a) => a.type === 'search').length };
}

export function buildExpandRequest(brief, now = new Date()) {
  return {
    instructions: EXPAND_SYSTEM,
    input: `[오늘 날짜]\n${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일\n\n[사용자가 적은 글]\n${brief.trim()}`,
    schemaName: 'expanded_source',
    schema: SCHEMA,
    extra: {
      store: false,
      max_output_tokens: 9000,
      tools: [{ type: 'web_search', search_context_size: 'low', user_location: { type: 'approximate', country: 'KR' }, filters: { blocked_domains: BLOCKED } }],
      tool_choice: 'required',
      max_tool_calls: MAX_SEARCHES,
      include: ['web_search_call.action.sources'],
    },
  };
}

/** 짧은 글을 자료로 채움. onSpend 는 실제로 쓴 달러 */
export async function expandBrief({ apiKey, brief, onSpend = () => {} }) {
  const { data, usage, output } = await requestStructured({ apiKey, model: TEXT_MODEL.id, reasoning: 'low', ...buildExpandRequest(brief) });
  const found = normalizeExpanded(data, output);
  const usd = found.searches * SEARCH_USD + ((usage?.input_tokens ?? 0) * TEXT_MODEL.price.input + (usage?.output_tokens ?? 0) * TEXT_MODEL.price.output) / 1e6;
  onSpend(usd);
  if (!found.parts.length) throw new Error('쓸 만한 자료를 찾지 못했어요. 소재를 조금 더 구체적으로 적어 주세요.');
  return { ...found, usd };
}

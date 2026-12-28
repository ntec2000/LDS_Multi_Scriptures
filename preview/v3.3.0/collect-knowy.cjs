#!/usr/bin/env node
/* KnoWhy·Evidence 수집 도구 (Reader 3.3.13, 2026-12-28)
 *
 * Peter가 교회 허가를 받았다고 확인해(2026-12-28) 수집 준비를 실행 단계로
 * 올렸다. 이 도구는 글 한 개씩만 수집한다. 사이트에 부담을 주지 않도록
 * 한 번에 한 글, 간격을 두고 실행한다. 대량 수집은 하지 않는다.
 *
 * 하는 일:
 * - Scripture Central 글 한 개의 원문 문단을 그대로 저장한다(collected).
 *   원문을 고쳐 쓰지 않고, 번역을 지어내지 않는다(kor는 비워 둔다).
 * - 이미 저장된 글이면 원문 변경을 감지해, 안 바뀐 문단의 저장 번역을
 *   그대로 재사용하고(다시 번역하지 않음) 바뀐 문단만 재번역 대상으로
 *   비운다. 상태는 draft로 내린다(재검수 필요).
 * - study/data/index.json 목록을 갱신한다. 앱 하단 스터디 패널이 이
 *   목록을 읽어 수집된 글을 구절과 연결한다.
 * - 번역은 이 도구가 하지 않는다. 번역 규칙(docs/translation-rules.md)에
 *   따라 문단별로 번역해 draft로 저장하고, 사람 검수 후에만 reviewed가
 *   된다. 성구 인용 문단(blockquote)은 quote:true로 표시되며, 공식
 *   한국어 경전 본문을 넣고 officialKorean:true를 붙여야 한다.
 *
 * 사용법:
 *   node preview/v3.3.0/collect-knowy.cjs --kind knowy --number 123 \
 *     --url https://scripturecentral.org/... [--refs 1-ne.1.1,1-ne.1.2]
 *   저장해 둔 HTML로 수집: --html 파일.html (오프라인 확인용)
 *   옵션: --out study/data (기본값) --date YYYY-MM-DD (기본값 오늘)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const pipe = require('../../assets/knowy-pipeline.js');

function decodeEntities(s) {
  return String(s)
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16)));
}
function textOf(html) {
  return decodeEntities(String(html).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ').trim();
}

/* HTML에서 제목과 본문 문단만 뽑는다. 스크립트·스타일·머리말·꼬리말·
   탐색 영역은 버린다. 그림 속 글자는 번역 대상이 아니므로 뽑지 않는다. */
function parseHtml(html) {
  let body = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ');
  const h1 = body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const titleTag = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const sourceTitle = textOf(h1 ? h1[1] : (titleTag ? titleTag[1] : ''));
  const paragraphs = [];
  const blockRe = /<(p|h2|h3|blockquote|li)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m, skip = false, footnotes = false;
  while ((m = blockRe.exec(body)) !== null) {
    const tag = m[1].toLowerCase();
    const text = textOf(m[2]);
    if (!text || text === sourceTitle) continue;
    const head = text.replace(/[:：]$/, '');
    // 뉴스레터 안내와 추가 자료 목록은 글 본문이 아니므로 수집하지 않는다.
    // 각주는 번역 규칙대로 보존하되 footnote 표시를 붙인다.
    if (/^never miss a knowhy$/i.test(head)) { skip = true; continue; }
    if (/^further reading$/i.test(head)) { skip = true; continue; }
    if (/^footnotes$/i.test(head)) { skip = false; footnotes = true; continue; }
    if (/^additional details$/i.test(head)) break;
    if (skip && /^(the know|the why|abstract|conclusion)$/i.test(head)) skip = false;
    if (skip) continue;
    const p = { id: 'p' + (paragraphs.length + 1), eng: text, kor: '' };
    if (tag === 'h2' || tag === 'h3') p.heading = true;
    if (tag === 'blockquote') p.quote = true;
    if (footnotes) p.footnote = true;
    paragraphs.push(p);
  }
  return { sourceTitle, paragraphs };
}

function buildArticle(opts, parsed) {
  return {
    id: opts.kind + '-' + opts.number,
    kind: opts.kind,
    number: Number(opts.number),
    sourceUrl: opts.url,
    sourceTitle: parsed.sourceTitle,
    refs: opts.refs || [],
    collectedAt: opts.date,
    translation: {
      status: 'collected', translatedAt: null, reviewedAt: null, reviewer: null,
      guideline: 'https://claude.ai/artifact/NBXgLGjyFP5vatjJ1ZzHVG#e9124b33-0f52'
    },
    paragraphs: parsed.paragraphs
  };
}

/* 다시 수집했을 때: 안 바뀐 문단(원문 해시 같음)의 저장 번역을 재사용하고,
   바뀐·새 문단은 번역을 비워 재번역 대상으로 둔다. 옛 번역을 새 원문에
   붙이지 않는다. 반환: {article, change} */
function mergeArticle(oldArticle, fresh) {
  if (!oldArticle) return { article: fresh, change: null };
  const change = pipe.detectSourceChange(oldArticle, fresh.paragraphs);
  const oldByHash = {};
  for (const p of oldArticle.paragraphs || []) {
    oldByHash[p.sourceHash || pipe.sourceHash(p.eng)] = p;
  }
  let reused = 0;
  fresh.paragraphs = fresh.paragraphs.map(p => {
    const old = oldByHash[pipe.sourceHash(p.eng)];
    if (old && old.kor) {
      reused++;
      const kept = Object.assign({}, p, { kor: old.kor });
      if (old.officialKorean) kept.officialKorean = true;
      if (old.quote) kept.quote = true;
      return kept;
    }
    return p;
  });
  fresh.collectedAt = oldArticle.collectedAt || fresh.collectedAt;
  const allTranslated = fresh.paragraphs.every(p => p.kor);
  if (change.needsRetranslation.length === 0 && oldArticle.translation) {
    fresh.translation = oldArticle.translation; // 원문 그대로면 상태 유지
  } else if (allTranslated && reused > 0) {
    fresh.translation = Object.assign({}, fresh.translation,
      { status: 'draft', translatedAt: fresh.collectedAt });
  }
  return { article: fresh, change, reused };
}

function buildIndex(articles, date) {
  return {
    generatedAt: date,
    note: 'KnoWhy·Evidence 수집 목록. 번역 상태는 각 글 파일이 기준이며, 검수 전 번역을 검수 완료처럼 표시하지 않습니다.',
    articles: articles.map(a => ({
      id: a.id, kind: a.kind, number: a.number, sourceUrl: a.sourceUrl,
      sourceTitle: a.sourceTitle, refs: a.refs || [],
      status: (a.translation || {}).status || 'collected',
      file: a.id + '.json'
    })).sort((x, y) => x.kind.localeCompare(y.kind) || x.number - y.number)
  };
}

function parseArgs(argv) {
  const opts = { out: 'study/data', refs: [], date: new Date().toISOString().slice(0, 10) };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--kind') opts.kind = argv[++i];
    else if (a === '--number') opts.number = argv[++i];
    else if (a === '--url') opts.url = argv[++i];
    else if (a === '--html') opts.html = argv[++i];
    else if (a === '--out') opts.out = argv[++i];
    else if (a === '--date') opts.date = argv[++i];
    else if (a === '--refs') opts.refs = argv[++i].split(',').map(s => s.trim()).filter(Boolean);
    else throw new Error('알 수 없는 옵션: ' + a);
  }
  if (!['knowy', 'evidence'].includes(opts.kind)) throw new Error('--kind는 knowy 또는 evidence여야 합니다.');
  if (!/^\d+$/.test(String(opts.number || ''))) throw new Error('--number에 글 번호를 적으세요.');
  if (!/^https:\/\/(www\.)?scripturecentral\.org\//.test(opts.url || ''))
    throw new Error('--url은 Scripture Central https 주소여야 합니다.');
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const html = opts.html
    ? fs.readFileSync(opts.html, 'utf8')
    : await (await fetch(opts.url, { headers: { 'user-agent': 'LDS-Multi-Scriptures collector (one article at a time)' } })).text();
  const parsed = parseHtml(html);
  if (!parsed.sourceTitle || !parsed.paragraphs.length)
    throw new Error('제목이나 본문 문단을 찾지 못했습니다. 저장하지 않습니다.');
  fs.mkdirSync(opts.out, { recursive: true });
  const file = path.join(opts.out, opts.kind + '-' + opts.number + '.json');
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  const { article, change, reused } = mergeArticle(old, buildArticle(opts, parsed));
  const check = pipe.validateArticle(article);
  const blocking = check.errors.filter(e => e.code !== 'official-korean-required');
  if (blocking.length) throw new Error('검증 오류: ' + blocking.map(e => e.message).join(' / '));
  fs.writeFileSync(file, JSON.stringify(article, null, 2) + '\n');
  const all = fs.readdirSync(opts.out)
    .filter(f => /^(knowy|evidence)-\d+\.json$/.test(f))
    .map(f => JSON.parse(fs.readFileSync(path.join(opts.out, f), 'utf8')));
  fs.writeFileSync(path.join(opts.out, 'index.json'),
    JSON.stringify(buildIndex(all, opts.date), null, 2) + '\n');
  console.log('저장: ' + file + ' (문단 ' + article.paragraphs.length + '개, 상태 ' +
    article.translation.status + ')');
  if (change) console.log('원문 변경: 바뀐 문단 ' + change.changed.length +
    ', 새 문단 ' + change.added.length + ', 삭제 ' + change.removed.length +
    ', 저장 번역 재사용 ' + reused + '개');
  const quotes = check.errors.filter(e => e.code === 'official-korean-required').length;
  if (quotes) console.log('성구 인용 문단 ' + quotes +
    '개는 공식 한국어 경전 본문을 넣고 officialKorean:true를 붙여야 합니다.');
  console.log('다음 단계: 번역 규칙대로 문단별 번역(draft) → 사람 검수(reviewed).');
}

if (require.main === module) {
  main().catch(e => { console.error('오류: ' + e.message); process.exit(1); });
}
module.exports = { parseHtml, buildArticle, mergeArticle, buildIndex, parseArgs };

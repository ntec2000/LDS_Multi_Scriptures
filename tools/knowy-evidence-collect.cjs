#!/usr/bin/env node
/* KnoWhy·Evidence 수집 도구 (2026-12-29, 표·그림·링크·각주 구조판)
 * 기준: docs/knowy-evidence-rich-content.md
 * 글 한 개씩만 수집한다. 한 번에 전부 긁지 않는다.
 * - 기존 paragraphs(eng/kor 짝)는 그대로 유지한다.
 * - blocks: paragraph/heading/quote/list/table/figure 덩어리를 본문 순서대로.
 *   표는 rows/cells(eng/kor, header, colspan/rowspan, links),
 *   그림은 src(공식 이미지 링크)·alt/caption/credit(eng/kor),
 *   링크는 종류(scriptureRef/internal/external/furtherReading),
 *   각주는 footnotes 항목(id/label/eng/kor/status/links)으로 저장한다.
 *   본문 각주 번호 위치는 segments의 footnoteRef 조각으로 보존한다.
 * - Scripture Central 페이지는 __NEXT_DATA__의 contentData.body가 본문 HTML이다.
 *   그게 없으면 페이지 HTML 자체를 파싱한다(미러 페이지 등).
 * - 이미 저장된 글이면 안 바뀐 문단·표 칸·그림 설명의 번역을 재사용한다.
 * 사용법:
 *   node tools/knowy-evidence-collect.cjs --kind knowy --number 2 \
 *     --url https://scripturecentral.org/knowhy/<글 주소> [--refs 2-ne.33.11,...]
 *   저장해 둔 HTML: --html 파일.html
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const NAMED = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–',
  hellip: '…', middot: '·', copy: '©', reg: '®', trade: '™', deg: '°',
  frac12: '½', frac14: '¼', frac34: '¾', times: '×', divide: '÷', plusmn: '±',
  laquo: '«', raquo: '»', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç',
  ntilde: 'ñ', ouml: 'ö', uuml: 'ü', auml: 'ä', szlig: 'ß', dagger: '†' };
function decodeEntities(s) {
  return String(s)
    .replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, n) => (n.toLowerCase() in NAMED ? NAMED[n.toLowerCase()] : m));
}
function cleanText(s) { return decodeEntities(String(s)).replace(/\s+/g, ' ').trim(); }
function sourceHash(eng) {
  return crypto.createHash('sha256').update(String(eng)).digest('hex').slice(0, 16);
}

const VOID = new Set(['img', 'br', 'hr', 'input', 'meta', 'link', 'source', 'wbr']);
function parseDom(html) {
  const root = { tag: '#root', attrs: {}, children: [] };
  const stack = [root];
  const src = String(html).replace(/<!--[\s\S]*?-->/g, ' ');
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^<>]*?)?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    if (m[5] !== undefined) {
      stack[stack.length - 1].children.push({ tag: '#text', text: m[5] });
      continue;
    }
    const tag = m[2].toLowerCase();
    if (m[1] === '/') {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === tag) { stack.length = i; break; }
      }
      continue;
    }
    const attrs = {};
    const attrRe = /([a-zA-Z-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    let a;
    while ((a = attrRe.exec(m[3] || '')) !== null) {
      attrs[a[1].toLowerCase()] = decodeEntities(a[2] ?? a[3] ?? a[4] ?? '');
    }
    const node = { tag, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!VOID.has(tag) && m[4] !== '/') stack.push(node);
  }
  return root;
}
function textOf(node) {
  if (!node) return '';
  if (node.tag === '#text') return node.text;
  if (node.tag === 'br') return ' ';
  const inner = node.children.map(textOf).join('');
  return ['p','div','li','tr','h2','h3','h4','blockquote','figcaption'].includes(node.tag)
    ? inner + ' ' : inner;
}
function findAll(node, pred, out) {
  out = out || [];
  for (const c of node.children || []) {
    if (pred(c)) out.push(c);
    findAll(c, pred, out);
  }
  return out;
}

function scriptureRefOf(href) {
  const m = String(href).match(/churchofjesuschrist\.org\/study\/scriptures\/[^/]+\/([a-z0-9-]+)\/(\d+)(?:\.(\d+))?/i);
  if (!m) return null;
  return m[3] ? m[1].toLowerCase() + '.' + m[2] + '.' + m[3] : m[1].toLowerCase() + '.' + m[2];
}
function classifyLink(href, inFurtherReading) {
  const url = String(href || '');
  if (inFurtherReading) return 'furtherReading';
  if (scriptureRefOf(url)) return 'scriptureRef';
  if (/scripturecentral\.org\/(knowhy|evidence)\//i.test(url) ||
      /(knowhy\.)?bookofmormoncentral\.org\/(knowhy|content)\//i.test(url) ||
      /doctrineandcovenantscentral\.org\/knowhy\//i.test(url)) return 'internal';
  return 'external';
}
function linkOf(node, inFurtherReading) {
  const href = node.attrs.href || '';
  const link = { text: cleanText(textOf(node)), url: href, kind: classifyLink(href, inFurtherReading) };
  const ref = scriptureRefOf(href);
  if (ref) link.ref = ref;
  return link;
}
function isFootnoteRef(node) {
  if (node.tag !== 'a') return false;
  const href = node.attrs.href || '';
  return (/see-footnote/.test(node.attrs.class || '') || /^#footnote\d/.test(href));
}
function footnoteLabelOf(node) {
  const t = cleanText(textOf(node)).replace(/\.$/, '');
  if (/^\d+$/.test(t)) return t;
  const m = (node.attrs.href || '').match(/footnote(\d+)/);
  return m ? m[1] : t;
}

function segmentsOf(node, inFurtherReading) {
  const segs = [];
  function push(seg) {
    if (seg.type === 'text') {
      seg.text = seg.text.replace(/\s+/g, ' ');
      if (!seg.text.trim()) {
        if (segs.length && segs[segs.length - 1].type === 'text' &&
            !segs[segs.length - 1].text.endsWith(' ')) segs[segs.length - 1].text += ' ';
        return;
      }
      const last = segs[segs.length - 1];
      if (last && last.type === 'text') { last.text += seg.text; return; }
    }
    segs.push(seg);
  }
  (function walk(n, emphasis) {
    if (n.tag === '#text') { push({ type: emphasis ? 'emphasis' : 'text', text: decodeEntities(n.text) }); return; }
    if (n.tag === 'br') { push({ type: 'text', text: ' ' }); return; }
    if (n.tag === 'img') return;
    if (isFootnoteRef(n)) {
      push({ type: 'footnoteRef', label: footnoteLabelOf(n), footnoteId: 'fn' + footnoteLabelOf(n) });
      return;
    }
    if (n.tag === 'a' && n.attrs.href && !/^#/.test(n.attrs.href)) {
      const link = linkOf(n, inFurtherReading);
      const seg = { type: link.kind === 'scriptureRef' ? 'scriptureRef' : 'link',
        text: link.text, url: link.url, kind: link.kind };
      if (link.ref) seg.ref = link.ref;
      push(seg);
      return;
    }
    const em = emphasis || n.tag === 'em' || n.tag === 'i' || n.tag === 'strong' || n.tag === 'b';
    for (const c of n.children || []) walk(c, em);
  })(node, false);
  for (const s of segs) if (s.text) s.text = s.text.replace(/\s+/g, ' ');
  if (segs.length && segs[0].text) segs[0].text = segs[0].text.replace(/^\s+/, '');
  const last = segs[segs.length - 1];
  if (last && last.text) last.text = last.text.replace(/\s+$/, '');
  return segs.filter(s => s.type === 'footnoteRef' || (s.text && s.text.trim()));
}
function linksOf(node, inFurtherReading) {
  return findAll(node, n => n.tag === 'a' && n.attrs.href && !/^#/.test(n.attrs.href) && !isFootnoteRef(n))
    .map(n => linkOf(n, inFurtherReading));
}
function footnoteRefsOf(node) {
  return findAll(node, isFootnoteRef).map(n => footnoteLabelOf(n));
}

function figureBlock(img, captionNode) {
  const captionEng = captionNode ? cleanText(textOf(captionNode)) : '';
  let creditEng = '';
  const cm = captionEng.match(/(?:^|\.\s*)(Image via .+?)\.?$/i);
  if (cm) creditEng = cm[1];
  const block = { type: 'figure', src: img.attrs.src || '',
    alt: { eng: cleanText(img.attrs.alt || ''), kor: '' },
    caption: { eng: captionEng, kor: '' },
    credit: { eng: creditEng, kor: '' } };
  if (img.attrs.width) block.width = Number(img.attrs.width) || img.attrs.width;
  if (img.attrs.height) block.height = Number(img.attrs.height) || img.attrs.height;
  return block;
}
function tableBlock(node) {
  const captionNode = (node.children || []).find(c => c.tag === 'caption');
  const rows = [];
  let headerRows = 0;
  const trs = findAll(node, n => n.tag === 'tr');
  trs.forEach((tr, ri) => {
    const cells = (tr.children || []).filter(c => c.tag === 'td' || c.tag === 'th').map(cell => {
      const eng = cleanText(textOf(cell));
      const c = { eng, kor: '', hash: sourceHash(eng) };
      if (cell.tag === 'th') c.header = true;
      const cs = Number(cell.attrs.colspan), rs = Number(cell.attrs.rowspan);
      if (cs > 1) c.colspan = cs;
      if (rs > 1) c.rowspan = rs;
      const links = linksOf(cell, false);
      if (links.length) c.links = links;
      const fr = footnoteRefsOf(cell);
      if (fr.length) c.footnoteRefs = fr;
      return c;
    });
    if (cells.length && cells.every(c => c.header)) headerRows = ri + 1;
    if (cells.length) rows.push(cells);
  });
  return { type: 'table',
    caption: { eng: captionNode ? cleanText(textOf(captionNode)) : '', kor: '' },
    headerRows, rows };
}
function isStrongOnlyHeading(p) {
  const text = cleanText(textOf(p));
  if (!text || text.length > 90) return false;
  const strongs = findAll(p, n => n.tag === 'strong' || n.tag === 'b');
  return strongs.length > 0 && strongs.map(s => cleanText(textOf(s))).join(' ') === text;
}

function extractBody(html) {
  const m = String(html).match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (m) {
    try {
      const data = JSON.parse(m[1]);
      const cd = data && data.props && data.props.pageProps && data.props.pageProps.contentData;
      if (cd && cd.attributes && cd.attributes.body) {
        const at = cd.attributes;
        return { bodyHtml: at.body, meta: {
          sourceTitle: at.longTitle || at.title || '',
          number: at.number, subTitle: at.subTitle || '',
          mainReference: at.mainReference || '', scriptureQuote: at.scriptureQuote || '',
          summary: at.summary || '' } };
      }
    } catch (e) { /* 페이지 HTML로 폴백 */ }
  }
  const cleaned = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ');
  const h1 = cleaned.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const titleTag = cleaned.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const dom = parseDom(cleaned);
  const main = findAll(dom, n => n.tag === 'article' || n.tag === 'main')[0];
  return { bodyHtml: null, dom: main || dom, meta: {
    sourceTitle: cleanText(textOf(parseDom(h1 ? h1[1] : (titleTag ? titleTag[1] : ''))))
      .replace(/\s*\|\s*ScriptureCentral\s*$/i, '') } };
}

function parseHtml(html) {
  const extracted = extractBody(html);
  const meta = extracted.meta;
  const dom = extracted.dom || parseDom(extracted.bodyHtml);
  const blocks = [], footnotes = [], furtherReading = [];
  let mode = 'body';
  let seenBody = false;

  function addTextBlock(type, node) {
    const eng = cleanText(textOf(node));
    if (!eng || eng === meta.sourceTitle) return;
    const block = { type, eng, kor: '', hash: sourceHash(eng) };
    const segs = segmentsOf(node, mode === 'further');
    if (segs.length) block.segments = segs;
    const links = linksOf(node, mode === 'further');
    if (links.length) block.links = links;
    const fr = footnoteRefsOf(node);
    if (fr.length) block.footnoteRefs = fr;
    if (mode === 'further') { furtherReading.push(block); return; }
    blocks.push(block);
  }
  function addFootnote(li) {
    const labelNode = findAll(li, n => n.tag === 'a' &&
      (/footnote-label/.test(n.attrs.class || '') || /^#footnoteref/.test(n.attrs.href || '')))[0];
    let label = labelNode ? cleanText(textOf(labelNode)).replace(/\.$/, '') : '';
    if (!/^\d+$/.test(label)) {
      const mm = (li.attrs.id || '').match(/footnote(\d+)/);
      label = mm ? mm[1] : String(footnotes.length + 1);
    }
    const eng = cleanText(textOf(li)).replace(new RegExp('^' + label + '\\.\\s*'), '');
    footnotes.push({ id: 'fn' + label, label, eng, kor: '', status: 'collected',
      links: linksOf(li, false) });
  }
  function walk(node) {
    for (const child of node.children || []) {
      if (child.tag === '#text') continue;
      const tag = child.tag;
      if (['script', 'style', 'noscript', 'iframe', 'form', 'button'].includes(tag)) continue;
      if (tag === 'h1') continue;
      if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
        const head = cleanText(textOf(child)).replace(/[:：]$/, '');
        if (/^never miss a knowhy$/i.test(head)) { mode = 'skip'; continue; }
        if (/^further reading$/i.test(head)) { mode = 'further'; continue; }
        if (/^(footnotes|endnotes)$/i.test(head)) { mode = 'footnotes'; continue; }
        if (/^additional details$/i.test(head)) { mode = 'skip'; continue; }
        if (mode === 'skip' && /^(the know|the why|abstract|conclusion)$/i.test(head)) mode = 'body';
        if (mode === 'skip') continue;
        if (mode === 'further' || mode === 'footnotes') mode = 'body';
        seenBody = true;
        addTextBlock('heading', child);
        continue;
      }
      if (mode === 'skip') {
        if (tag === 'div' || tag === 'section') walk(child);
        continue;
      }
      const isFootnoteLi = tag === 'li' && (/footnote/.test(child.attrs.class || '') ||
        /^footnote\d/.test(child.attrs.id || ''));
      if (isFootnoteLi || (mode === 'footnotes' && tag === 'li')) { addFootnote(child); continue; }
      if (tag === 'figure') {
        const img = findAll(child, n => n.tag === 'img')[0];
        const cap = findAll(child, n => n.tag === 'figcaption')[0];
        if (img && img.attrs.src && mode === 'body') blocks.push(figureBlock(img, cap));
        continue;
      }
      if (tag === 'table') { if (mode === 'body') blocks.push(tableBlock(child)); continue; }
      if (tag === 'blockquote') { addTextBlock('quote', child); continue; }
      if (tag === 'ul' || tag === 'ol') {
        const items = (child.children || []).filter(c => c.tag === 'li');
        if (items.length && items.every(li => /footnote/.test(li.attrs.class || '') ||
            /^footnote\d/.test(li.attrs.id || ''))) { items.forEach(addFootnote); continue; }
        if (mode === 'footnotes') { items.forEach(addFootnote); continue; }
        const listItems = items.map(li => {
          const eng = cleanText(textOf(li));
          const item = { eng, kor: '', hash: sourceHash(eng) };
          const links = linksOf(li, mode === 'further');
          if (links.length) item.links = links;
          const fr = footnoteRefsOf(li);
          if (fr.length) item.footnoteRefs = fr;
          return item;
        }).filter(i => i.eng);
        if (listItems.length && mode === 'body')
          blocks.push({ type: 'list', ordered: tag === 'ol', items: listItems });
        else if (listItems.length) listItems.forEach(i => furtherReading.push(
          { type: 'paragraph', eng: i.eng, kor: '', links: i.links || [] }));
        continue;
      }
      if (tag === 'p') {
        const imgs = findAll(child, n => n.tag === 'img' && n.attrs.src);
        const text = cleanText(textOf(child));
        if (imgs.length && !text) {
          if (mode === 'body') imgs.forEach(img => blocks.push(figureBlock(img, null)));
          continue;
        }
        if (!text) continue;
        if (mode === 'footnotes') continue;
        addTextBlock(isStrongOnlyHeading(child) ? 'heading' : 'paragraph', child);
        continue;
      }
      if (tag === 'img') {
        if (child.attrs.src && mode === 'body' && seenBody) blocks.push(figureBlock(child, null));
        continue;
      }
      if ((tag === 'div' || tag === 'section') &&
          (child.children || []).every(c => c.tag === '#text')) {
        if (cleanText(textOf(child)) && mode === 'body') addTextBlock('paragraph', child);
        continue;
      }
      walk(child);
    }
  }
  walk(dom);
  blocks.forEach((b, i) => { b.id = 'b' + (i + 1); });
  footnotes.sort((a, b) => Number(a.label) - Number(b.label));

  const paragraphs = [];
  for (const b of blocks) {
    if (b.type === 'heading' || b.type === 'paragraph' || b.type === 'quote') {
      const p = { id: 'p' + (paragraphs.length + 1), eng: b.eng, kor: b.kor || '' };
      if (b.type === 'heading') p.heading = true;
      if (b.type === 'quote') p.quote = true;
      if (b.links) p.links = b.links;
      if (b.footnoteRefs) p.footnoteRefs = b.footnoteRefs;
      p.blockId = b.id;
      paragraphs.push(p);
    } else if (b.type === 'list') {
      for (const item of b.items) {
        const p = { id: 'p' + (paragraphs.length + 1), eng: item.eng, kor: item.kor || '', listItem: true, blockId: b.id };
        if (item.links) p.links = item.links;
        if (item.footnoteRefs) p.footnoteRefs = item.footnoteRefs;
        paragraphs.push(p);
      }
    }
  }
  return { sourceTitle: meta.sourceTitle, meta, blocks, paragraphs, footnotes, furtherReading };
}

function buildArticle(opts, parsed) {
  return {
    id: opts.kind + '-' + opts.number,
    kind: opts.kind,
    number: Number(opts.number),
    sourceUrl: opts.url,
    sourceTitle: parsed.sourceTitle,
    titleKo: '',
    titleKoStatus: 'draft',
    refs: opts.refs || [],
    collectedAt: opts.date,
    translation: {
      status: 'collected', translatedAt: null, reviewedAt: null, reviewer: null,
      guideline: 'https://claude.ai/artifact/NBXgLGjyFP5vatjJ1ZzHVG#e9124b33-0f52',
      note: '원문만 수집했습니다. 번역 규칙대로 문단별로 번역해 draft로 올리고, 사람 검수 후에만 reviewed가 됩니다.'
    },
    paragraphs: parsed.paragraphs,
    blocks: parsed.blocks,
    footnotes: parsed.footnotes,
    furtherReading: parsed.furtherReading
  };
}

function mergeArticle(oldArticle, fresh) {
  if (!oldArticle) return { article: fresh, reused: 0 };
  const oldKorByHash = {};
  for (const p of oldArticle.paragraphs || []) if (p.kor) oldKorByHash[sourceHash(p.eng)] = p;
  for (const b of oldArticle.blocks || []) {
    if (b.eng && b.kor) oldKorByHash[sourceHash(b.eng)] = b;
    if (b.type === 'table') for (const row of b.rows || []) for (const c of row)
      if (c.kor) oldKorByHash[sourceHash(c.eng)] = c;
    if (b.type === 'figure') {
      if (b.caption && b.caption.kor) oldKorByHash[sourceHash(b.caption.eng)] = { kor: b.caption.kor };
      if (b.alt && b.alt.kor) oldKorByHash[sourceHash(b.alt.eng)] = { kor: b.alt.kor };
    }
    if (b.type === 'list') for (const i of b.items || []) if (i.kor) oldKorByHash[sourceHash(i.eng)] = i;
  }
  let reused = 0;
  function reuse(obj) {
    const old = oldKorByHash[sourceHash(obj.eng)];
    if (old && old.kor && !obj.kor) {
      obj.kor = old.kor; reused++;
      if (old.officialKorean) obj.officialKorean = true;
      if (old.quoteNote) obj.quoteNote = old.quoteNote;
    }
  }
  fresh.paragraphs.forEach(reuse);
  for (const b of fresh.blocks || []) {
    if (b.eng !== undefined) reuse(b);
    if (b.type === 'table') {
      if (b.caption && b.caption.eng) { const o = oldKorByHash[sourceHash(b.caption.eng)]; if (o) b.caption.kor = o.kor; }
      for (const row of b.rows) for (const c of row) reuse(c);
    }
    if (b.type === 'figure') {
      for (const part of ['caption', 'alt', 'credit']) {
        if (b[part] && b[part].eng) {
          const o = oldKorByHash[sourceHash(b[part].eng)];
          if (o && o.kor) b[part].kor = o.kor;
        }
      }
    }
    if (b.type === 'list') b.items.forEach(reuse);
  }
  const korByBlock = {};
  for (const b of fresh.blocks || []) if (b.eng) korByBlock[b.id] = b;
  for (const p of fresh.paragraphs) {
    const b = korByBlock[p.blockId];
    if (b && b.eng === p.eng) { if (!p.kor && b.kor) p.kor = b.kor; if (!b.kor && p.kor) b.kor = p.kor; }
  }
  const oldFn = {};
  for (const f of oldArticle.footnotes || []) {
    if (typeof f === 'string') {
      const mm = f.match(/^(\d+)\.\s*([\s\S]*)$/);
      if (mm) oldFn[mm[1]] = { eng: mm[2], kor: '' };
    } else if (f.label) oldFn[f.label] = f;
  }
  for (const fn of fresh.footnotes || []) {
    const o = oldFn[fn.label];
    if (o && o.kor && sourceHash(o.eng) === sourceHash(fn.eng)) {
      fn.kor = o.kor; fn.status = o.status || 'draft';
    }
  }
  fresh.titleKo = oldArticle.titleKo || fresh.titleKo;
  if (oldArticle.sourceTitle && fresh.sourceTitle &&
      oldArticle.sourceTitle.length > fresh.sourceTitle.length &&
      oldArticle.sourceTitle.includes(fresh.sourceTitle)) {
    fresh.sourceTitle = oldArticle.sourceTitle;
  }
  fresh.collectedAt = oldArticle.collectedAt || fresh.collectedAt;
  if ((!fresh.refs || !fresh.refs.length) && oldArticle.refs) fresh.refs = oldArticle.refs;
  const allTranslated = fresh.paragraphs.length > 0 && fresh.paragraphs.every(p => p.kor);
  if (allTranslated && oldArticle.translation && oldArticle.translation.status === 'draft') {
    fresh.translation = oldArticle.translation;
  } else if (allTranslated && reused > 0) {
    fresh.translation = Object.assign({}, fresh.translation,
      { status: 'draft', translatedAt: fresh.collectedAt });
  }
  return { article: fresh, reused };
}

function buildIndex(articles, targets, date) {
  return {
    generatedAt: date,
    note: 'KnoWhy·Evidence 수집 목록. articles는 본문이 저장된 글, targets는 수집 대기 글입니다. 번역 상태는 각 글 파일이 기준이며, 검수 전 번역을 검수 완료처럼 표시하지 않습니다. 최종본 앱 화면에는 아직 넣지 않습니다.',
    articles: articles.map(a => ({
      id: a.id, kind: a.kind, number: a.number, sourceUrl: a.sourceUrl,
      sourceTitle: a.sourceTitle, titleKo: a.titleKo || '', refs: a.refs || [],
      status: (a.translation || {}).status || 'collected', file: a.id + '.json'
    })).sort((x, y) => x.kind.localeCompare(y.kind) || x.number - y.number),
    targets: targets || []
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
  if (!/^https:\/\/(www\.)?(scripturecentral|doctrineandcovenantscentral)\.org\//.test(opts.url || ''))
    throw new Error('--url은 Scripture Central https 주소여야 합니다.');
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const html = opts.html
    ? fs.readFileSync(opts.html, 'utf8')
    : await (await fetch(opts.url, {
        headers: { 'user-agent': 'LDS-Multi-Scriptures collector (one article at a time)' }
      })).text();
  const parsed = parseHtml(html);
  if (!parsed.sourceTitle || !parsed.paragraphs.length)
    throw new Error('제목이나 본문 문단을 찾지 못했습니다. 저장하지 않습니다.');
  if (parsed.meta && parsed.meta.number && Number(parsed.meta.number) !== Number(opts.number))
    throw new Error('글 번호가 다릅니다: 페이지 #' + parsed.meta.number + ' vs 요청 #' + opts.number + '. 저장하지 않습니다.');
  fs.mkdirSync(opts.out, { recursive: true });
  const file = path.join(opts.out, opts.kind + '-' + opts.number + '.json');
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  const { article, reused } = mergeArticle(old, buildArticle(opts, parsed));
  if (old && old.footnotesNote) article.footnotesNote = old.footnotesNote;
  fs.writeFileSync(file, JSON.stringify(article, null, 2) + '\n');
  const indexFile = path.join(opts.out, 'index.json');
  const oldIndex = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, 'utf8')) : {};
  const all = fs.readdirSync(opts.out)
    .filter(f => /^(knowy|evidence)-\d+\.json$/.test(f))
    .map(f => JSON.parse(fs.readFileSync(path.join(opts.out, f), 'utf8')));
  const targets = (oldIndex.targets || []).filter(t => t.id !== article.id);
  fs.writeFileSync(indexFile, JSON.stringify(buildIndex(all, targets, opts.date), null, 2) + '\n');
  const figs = article.blocks.filter(b => b.type === 'figure').length;
  const tables = article.blocks.filter(b => b.type === 'table').length;
  console.log('저장: ' + file + ' (문단 ' + article.paragraphs.length + '개, 덩어리 ' +
    article.blocks.length + '개, 표 ' + tables + ', 그림 ' + figs + ', 각주 ' +
    article.footnotes.length + '개, 상태 ' + article.translation.status +
    ', 저장 번역 재사용 ' + reused + '개)');
}

if (require.main === module) {
  main().catch(e => { console.error(e.message); process.exit(1); });
}
module.exports = { parseHtml, buildArticle, mergeArticle, buildIndex, sourceHash, classifyLink, scriptureRefOf };

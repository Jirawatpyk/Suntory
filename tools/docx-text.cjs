#!/usr/bin/env node
/* Markdown text of a Word document with tracked changes accepted: deletions and moved-away text dropped, insertions kept.
   Usage: unzip -p ../E-learning_storyboard_v5.2_DxT.docx word/document.xml | node tools/docx-text.cjs
   Also used by tools/content-docs.cjs. Headings become #, tables become Markdown tables (a cell's paragraphs joined with <br>).
   Comments are not included (they live in word/comments.xml). */
'use strict';

const ENT = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&amp;': '&' };
const decode = s => s.replace(/&(lt|gt|quot|apos|amp);/g, m => ENT[m]);

function accept(xml) {
  return xml
    .replace(/<w:del\b[^>]*\/>/g, '')
    .replace(/<w:del\b[\s\S]*?<\/w:del>/g, '')
    .replace(/<w:moveFrom\b[\s\S]*?<\/w:moveFrom>/g, '');
}

function runs(p) {
  return decode(p.replace(/<w:tab\/>/g, '\t').replace(/<w:br\/>/g, '\n').replace(/<w:pPr>[\s\S]*?<\/w:pPr>/g, '').replace(/<[^>]+>/g, '')).trim();
}

function paragraph(p) {
  const text = runs(p);
  if (!text) return '';
  const h = /<w:pStyle w:val="(?:Heading|heading|Titre|Title)(\d?)"/.exec(p);
  if (h) return '#'.repeat(Math.min(Number(h[1]) || 1, 4)) + ' ' + text;
  if (/<w:numPr>/.test(p)) return '- ' + text;
  return text;
}

function table(t) {
  const rows = (t.match(/<w:tr\b[\s\S]*?<\/w:tr>/g) || []).map(r =>
    (r.match(/<w:tc\b[\s\S]*?<\/w:tc>/g) || []).map(c =>
      (c.match(/<w:p\b[\s\S]*?<\/w:p>/g) || []).map(runs).filter(Boolean).join('<br>').replace(/\|/g, '\\|').replace(/\n/g, '<br>')));
  const width = Math.max(0, ...rows.map(r => r.length));
  if (!width) return '';
  const line = r => '| ' + Array.from({ length: width }, (_, i) => r[i] || '').join(' | ') + ' |';
  return [line(rows[0]), '|' + ' --- |'.repeat(width), ...rows.slice(1).map(line)].join('\n');
}

function toMarkdown(xml) {
  const body = accept(xml);
  const out = [];
  const re = /<w:tbl>[\s\S]*?<\/w:tbl>|<w:p\b[\s\S]*?<\/w:p>/g;   // top-level tables and paragraphs, in order
  let m;
  while ((m = re.exec(body))) {
    const block = m[0].startsWith('<w:tbl>') ? table(m[0]) : paragraph(m[0]);
    if (block) out.push(block);
  }
  return out.join('\n\n') + '\n';
}

module.exports = { toMarkdown };

if (require.main === module) {
  let xml = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', d => { xml += d; });
  process.stdin.on('end', () => process.stdout.write(toMarkdown(xml)));
}

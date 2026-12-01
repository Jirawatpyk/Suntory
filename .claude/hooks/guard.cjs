#!/usr/bin/env node
/* Claude Code hook for this repository. Usage (from .claude/settings.json): node guard.cjs pre|post, tool call JSON on stdin.
   pre  (PreToolUse, Edit|Write|MultiEdit): blocks edits to files that are copies of a source owned elsewhere (Style guide CSS,
        content fixtures, the generated pages in docs/content/, the Style guide pages in docs/style-guide/).
   post (PostToolUse, Edit|Write|MultiEdit): warns when new code in src/ writes a raw hex colour instead of an sf-* token.
   Exit 0 = fine, exit 2 = message on stderr goes to Claude (pre: the edit is blocked; post: the edit stands, Claude is told). */
'use strict';
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const PROTECTED = {
  'src/css/tokens.css': 'a copy of the Style guide: change the Style guide, then run /sync-style-guide.',
  'src/css/components.css': 'a copy of the Style guide: change the Style guide, then run /sync-style-guide.',
  'test/fixtures/vo-script-v1.2.json': 'extracted from the VO script .docx: regenerate it from the script, never edit lines by hand.',
  'test/fixtures/assessment-suntory.json': "Suntory's own assessment wording: regenerate it from their file, never edit by hand."
};
const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;

function rel(file) {
  if (!file) return '';
  const r = path.relative(ROOT, path.resolve(ROOT, file)).split(path.sep).join('/');
  return process.platform === 'win32' ? r.toLowerCase() : r;   // Windows paths are case-insensitive
}

function newText(input) {
  if (typeof input.content === 'string') return input.content;                 // Write
  if (typeof input.new_string === 'string') return input.new_string;           // Edit
  if (Array.isArray(input.edits)) return input.edits.map(e => e.new_string || '').join('\n');   // MultiEdit
  return '';
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', d => { raw += d; });
process.stdin.on('end', () => {
  let call;
  try { call = JSON.parse(raw); } catch (e) { process.exit(0); }   // not a tool call we understand: never block on our own error
  const input = call.tool_input || {};
  const file = rel(input.file_path);
  const mode = process.argv[2];

  if (mode === 'pre' && PROTECTED[file]) {
    process.stderr.write(file + ' is ' + PROTECTED[file] + '\n');
    process.exit(2);
  }
  if (mode === 'pre' && file.startsWith('docs/content/')) {
    process.stderr.write(file + ' is generated from the storyboard, VO script and assessment: change the source, then run node tools/content-docs.cjs.\n');
    process.exit(2);
  }
  if (mode === 'pre' && file.startsWith('docs/style-guide/')) {
    process.stderr.write(file + ' is a copy of the Style guide: change the Style guide, then run /sync-style-guide.\n');
    process.exit(2);
  }

  if (mode === 'post' && /^src\/.*\.(css|js)$/.test(file) && !PROTECTED[file]) {
    const found = [...new Set(newText(input).match(HEX) || [])];
    if (found.length) {
      process.stderr.write('Raw colour ' + found.join(', ') + ' in ' + file + ': use the sf-* tokens from src/css/tokens.css instead (Style guide rule).\n');
      process.exit(2);
    }
  }
  process.exit(0);
});

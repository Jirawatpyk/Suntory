#!/usr/bin/env node
/* Builds both SCORM packages from src/ into dist/. Usage: node build.cjs
   Needs only Node (no zip program, no packages), so it runs the same on Windows, macOS and Linux. */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = __dirname, SRC = path.join(ROOT, 'src'), DIST = path.join(ROOT, 'dist');
const NAME = 'Suntory-Fraud-Prevention';
const BUILD_ID = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);   // cache-buster: fresh files after every re-upload

function walk(dir, base = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const rel = base ? base + '/' + e.name : e.name;
    if (e.isDirectory()) return walk(path.join(dir, e.name), rel);
    return e.name === '.gitkeep' ? [] : [rel];
  }).sort();
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(files) {   // files: [{ name, data: Buffer }]
  const parts = [], central = []; let offset = 0;
  for (const f of files) {
    const name = Buffer.from(f.name, 'utf8'), raw = f.data, def = zlib.deflateRawSync(raw, { level: 9 });
    const store = def.length >= raw.length, body = store ? raw : def, crc = crc32(raw);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); head.writeUInt16LE(store ? 0 : 8, 8);
    head.writeUInt16LE(0, 10); head.writeUInt16LE(0x21, 12);   // fixed date (1 Jan 1980) keeps builds reproducible
    head.writeUInt32LE(crc, 14); head.writeUInt32LE(body.length, 18); head.writeUInt32LE(raw.length, 22); head.writeUInt16LE(name.length, 26);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(store ? 0 : 8, 10);
    cen.writeUInt16LE(0, 12); cen.writeUInt16LE(0x21, 14); cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(body.length, 20); cen.writeUInt32LE(raw.length, 24);
    cen.writeUInt16LE(name.length, 28); cen.writeUInt32LE(offset, 42);
    parts.push(head, name, body); central.push(cen, name); offset += 30 + name.length + body.length;
  }
  const cd = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, cd, end]);
}

const srcFiles = walk(SRC);
const audio = srcFiles.filter(f => /^media\/audio\/.+\.mp3$/.test(f)).map(f => path.basename(f, '.mp3'));
fs.mkdirSync(DIST, { recursive: true });
for (const v of ['12', '2004']) {
  const files = srcFiles.map(name => {
    let data = fs.readFileSync(path.join(SRC, name));
    if (name === 'index.html') data = Buffer.from(data.toString('utf8').replace(/(href|src)="([^"]+\.(?:css|js))"/g, `$1="$2?v=${BUILD_ID}"`));   // every css/js reference gets ?v=<build>
    if (name === 'config.js') data = Buffer.from(`window.COURSE_CFG = { version: '${v === '12' ? '1.2' : '2004'}', passMark: 0.8 };\nwindow.COURSE_BUILD = '${BUILD_ID}';\nwindow.COURSE_AUDIO = ${JSON.stringify(audio)};\n`);
    return { name, data };
  });
  const list = files.map(f => `      <file href="${f.name}"/>`).join('\n');
  const manifest = fs.readFileSync(path.join(ROOT, `manifest${v}.xml`), 'utf8').replace(/(<resource [^>]*>)[\s\S]*?(\s*<\/resource>)/, `$1\n${list}$2`);
  files.unshift({ name: 'imsmanifest.xml', data: Buffer.from(manifest) });
  const out = path.join(DIST, `${NAME}_SCORM${v}.zip`);
  fs.writeFileSync(out, zip(files));
  console.log(`${path.relative(ROOT, out)}  ${files.length} files  ${(fs.statSync(out).size / 1024).toFixed(0)} KB  build ${BUILD_ID}`);
}

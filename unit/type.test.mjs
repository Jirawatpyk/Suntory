// One type scale (Style guide 2.30.0): every font size the course's CSS sets is a step of the Style guide, never a size between steps.
// Read from src/css/course.css, components.css and tokens.css; needs no screen. Spec LY-24.
import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CSS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'css');
const course = readFileSync(path.join(CSS, 'course.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const components = readFileSync(path.join(CSS, 'components.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const tokens = readFileSync(path.join(CSS, 'tokens.css'), 'utf8');
const steps = new Set([...tokens.matchAll(/--(sf-font-size-(\d+)):\s*\2px\s*;/g)].map(m => m[1]));   // a step is what its name says

/* each font-size and each font shorthand in a stylesheet, with the selector it sits under */
function sizes(css) {
  const out = [];
  for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const sel = m[1].trim().replace(/\s+/g, ' ');
    for (const d of m[2].matchAll(/(?:^|;)\s*(font-size|font)\s*:\s*([^;]+)/g)) out.push({ sel, prop: d[1], value: d[2].trim() });
  }
  return out;
}

test('[LY-24] the Style guide gives a step for every size of the scale', () => {
  for (const n of [12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 24, 26, 28, 32, 36, 44, 52, 64, 80, 96, 112]) expect(steps.has('sf-font-size-' + n), 'sf-font-size-' + n).toBe(true);
});

test('[LY-24] every font size in course.css is a Style guide step: no literal size, and every step it names exists', () => {
  const all = sizes(course), set = all.filter(d => d.prop === 'font-size' || /\d(px|rem|em)\b|--sf-font-size-/.test(d.value));
  expect(set.length).toBeGreaterThan(250);   // the course sets well over 250 sizes: a parse that found none cannot pass
  const literal = set.filter(d => /(?<![\w-])\d+(\.\d+)?(px|rem|em|pt)\b/.test(d.value.replace(/\/[\d.]+(px)?/, '')));   // a font shorthand's line height (after /) is not a size
  expect(literal.map(d => d.sel + ' { ' + d.prop + ': ' + d.value + ' }'), 'sizes between steps: use var(--sf-font-size-N)').toEqual([]);
  const unknown = set.flatMap(d => [...d.value.matchAll(/--(sf-font-size-\d+)/g)].map(m => m[1]).filter(n => !steps.has(n)).map(n => d.sel + ': ' + n));
  expect(unknown, 'no such step in tokens.css').toEqual([]);
});

/* components.css is the Style guide's own file: it may write a step as its value (14px) or by name, but never a size between steps. */
test('[LY-24] every font size in components.css (the Style guide\'s copy) is a step of the scale, by value or by name', () => {
  const set = sizes(components).filter(d => d.prop === 'font-size' || /\d(px|rem|em)\b|--sf-font-size-/.test(d.value));
  expect(set.length).toBeGreaterThan(120);   // it sets about 145: a parse that found none cannot pass
  const onStep = v => { const m = v.replace(/\/[\d.]+(px)?/, '').match(/(?:^|\s)(?:([\d.]+)px|var\(--(sf-font-size-\d+)\))(?=\s|$)/); return !!m && steps.has(m[2] || 'sf-font-size-' + m[1]); };
  expect(set.filter(d => !onStep(d.value)).map(d => d.sel + ' { ' + d.prop + ': ' + d.value + ' }'), 'sizes between steps: change the Style guide, then /sync-style-guide').toEqual([]);
});

// Shared helpers for the @playwright/test suite: open the course from its file, get past the start gate, jump to a screen.
// How the course is driven from a script: docs/testing.md.
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');

const INDEX = path.resolve(__dirname, '..', 'src', 'index.html');

// The window sizes the screens are designed at (the others are tested, not designed).
const SIZES = {
  desktop: { width: 1280, height: 720 },
  tablet: { width: 768, height: 1024 },
  phone: { width: 390, height: 664 }
};

function courseUrl(query = 'fast=1') {
  return pathToFileURL(INDEX).href + (query ? '?' + query : '');
}

// Opens the course and fails the test on any page error or console error.
async function openCourse(page, query) {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(courseUrl(query));
  return errors;
}

// Jumps to a screen by its id (unlocking the screens up to it), as test/sweep.cjs does.
async function goTo(page, id) {
  const i = await page.evaluate(sid => COURSE.screens.findIndex(s => s.id === sid), id);
  if (i < 0) throw new Error('no screen with id ' + id);
  await page.evaluate(n => { __course.state.data.m = Math.max(__course.state.data.m, n); __course.engine.go(n); }, i);
}

module.exports = { SIZES, courseUrl, openCourse, goTo };

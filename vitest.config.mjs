// Unit tests (Vitest): the course's logic, run without a browser. Usage: npm run test:unit  ·  npx vitest (watch mode)
// The course scripts are plain browser files that set window.SF; unit/course.mjs loads them into a jsdom window.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['unit/**/*.test.mjs'],
    environment: 'node'
  }
});

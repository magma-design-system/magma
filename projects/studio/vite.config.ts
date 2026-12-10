import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { magmaVendor } from './build/vendor.ts';
import { magmaApi } from './build/magma-api.ts';
import { studioFavicons } from './build/favicons.ts';

// the generator sources of design-tokens are .mts files imported with .mjs
// specifiers (node/tsc convention); vite needs help mapping the extension
function resolveMts(): Plugin {
  return {
    name: 'resolve-mts',
    resolveId(source, importer) {
      if (!importer || !source.startsWith('.') || !source.endsWith('.mjs')) return null;
      const candidate = path.resolve(path.dirname(importer), source.replace(/\.mjs$/, '.mts'));
      return existsSync(candidate) ? candidate : null;
    },
  };
}

// chalk is only used by the generator for console coloring; in the browser
// bundle it is replaced by a pass-through stub
const chalkStub = fileURLToPath(new URL('./src/engine/chalk-stub.ts', import.meta.url));

const root = fileURLToPath(new URL('.', import.meta.url));

// The tests that need no document: the engine, the state and its actions, the table of the pages
// and the router, and the checks of the build and of the site. Every other `*.test.mts` runs in
// jsdom, so a new test is never left out of a run.
const NODE_TESTS = [
  'src/{engine,state}/**/*.test.mts',
  'src/shared/routes/routes.test.mts',
  'src/app/router.test.mts',
  'test/{bundle,share,site,tailwind,vendor}.test.mts',
];

export default defineConfig({
  root,
  // tailwindcss: the classes of the pages, on the Tailwind layer of Magma (src/tailwind.css)
  plugins: [resolveMts(), tailwindcss(), magmaVendor(root), magmaApi(), studioFavicons()],
  oxc: {
    jsx: { runtime: 'automatic', importSource: 'preact' },
  },
  resolve: {
    alias: {
      chalk: chalkStub,
    },
  },
  // relative asset paths: the built studio works wherever it is mounted (a
  // path of the Pages site, a command serving it inside a project), never only
  // at the root of its own origin
  base: './',
  build: {
    outDir: fileURLToPath(new URL('./dist', import.meta.url)),
    emptyOutDir: true,
    // the studio, and the pages it shows in an iframe: the scene and the groups of the Theme
    // section, the states of a colour beside a contrast scale, the page of a product the hero of
    // the Start page paints
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        scene: fileURLToPath(new URL('./scene.html', import.meta.url)),
        groups: fileURLToPath(new URL('./groups.html', import.meta.url)),
        states: fileURLToPath(new URL('./states.html', import.meta.url)),
        // a transparent role on its grounds, beside the page Band and track (#1472)
        roles: fileURLToPath(new URL('./roles.html', import.meta.url)),
        hero: fileURLToPath(new URL('./hero.html', import.meta.url)),
      },
    },
  },
  server: {
    port: 5177,
    // pin the port: if 5177 is busy it is this same studio, so fail fast
    // instead of silently moving to 5178 (which spawns confusing extra instances)
    strictPort: true,
  },
  // Three environments (#1398). `node`: the code that needs no document, and the checks of the
  // build; `jsdom`: the pages, rendered by Preact in a document whose mds-* tags never upgrade;
  // `browser`: the code that has to meet the real components (`*.e2e.mts`), in the Playwright
  // Chromium, which loads the installed magma as every page of the studio does (vendor.ts).
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'node', environment: 'node', include: NODE_TESTS },
      },
      {
        extends: true,
        test: {
          name: 'jsdom',
          environment: 'jsdom',
          include: ['{src,test}/**/*.test.mts'],
          exclude: NODE_TESTS,
          // the effects of Preact after a paint, scheduled with no global of jsdom (test/setup.mts)
          setupFiles: ['test/setup.mts'],
        },
      },
      {
        extends: true,
        // prebundled before the run: a dependency found mid-run reloads the page of the test,
        // which then holds two copies of Preact (hooks of one, components of the other), or fails
        // to import the file of the test. Preact for every test; the rest for the shell
        // (test/shell.e2e.mts): the state of the studio and the engine of design-tokens it runs,
        // the list Vite printed as "dependencies optimized" on the first run of that file.
        optimizeDeps: {
          include: [
            'preact',
            'preact/hooks',
            'preact/jsx-dev-runtime',
            'preact/jsx-runtime',
            '@preact/signals',
            'ajv',
            'apca-w3',
            'chroma-js',
            'color-namer',
            'colorjs.io',
            'fflate',
            'handlebars',
            'hex-rgb',
            'hsluv',
          ],
        },
        test: {
          name: 'browser',
          include: ['{src,test}/**/*.e2e.mts'],
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            screenshotFailures: false,
            instances: [{ browser: 'chromium' }],
            // the next free port when another run (a worktree beside this one) holds the default
            api: { port: 63315, strictPort: false },
          },
        },
      },
    ],
  },
});

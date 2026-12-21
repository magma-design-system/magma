/**
 * The density of the component sheets (#691): multiplies every space of a sheet by the
 * multiplier of the group of its component (density-lib.ts says which spaces, and how).
 * Idempotent: a sheet already rewritten is left as it is, so it runs again on any branch,
 * the one of Magma 3 included.
 *
 *   nx run stencil:density            rewrite the sheets
 *   nx run stencil:check.density      fail on a sheet the rewrite would change, a component
 *                                     without a group, a manual note that reads none, or a
 *                                     control of a row that computes the height of its size
 *                                     instead of reading it (CONTROL_HEIGHT)
 *   ... -- --report                   one line per space of the sheets: what it does and why
 *
 * Reads the sources only: the group of each component from the `@density` of its class
 * (agent-docs-lib, readTaxonomy), its sheets from its folder, the tests left out.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import postcss from 'postcss';
import { densityOf, readTaxonomy, taxonomyErrors } from './agent-docs-lib';
import { CONTROL_HEIGHT, controlHeightErrors, densify, verdictOf } from './density-lib';
import { COMPONENTS_DIR, PROJECT_DIR } from './meta';

const check = process.argv.includes('--check');
const report = process.argv.includes('--report');

const sheetsOf = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const at = join(dir, entry);
    if (statSync(at).isDirectory()) return entry === 'test' ? [] : sheetsOf(at);
    return entry.endsWith('.css') ? [at] : [];
  });

const tags = readdirSync(COMPONENTS_DIR).filter((tag) =>
  statSync(join(COMPONENTS_DIR, tag)).isDirectory(),
);
const taxonomy = tags.map((tag) =>
  readTaxonomy(tag, readFileSync(join(COMPONENTS_DIR, tag, `${tag}.tsx`), 'utf8')),
);
const byTag = new Map(taxonomy.map((entry) => [entry.tag, entry]));
const problems = taxonomyErrors(taxonomy).filter((line) => line.includes('@density'));

let moved = 0;
const stale: string[] = [];
for (const tag of tags) {
  const group = densityOf(tag, byTag);
  if (group === undefined) {
    if (!problems.some((line) => line.startsWith(`${tag}:`))) {
      problems.push(`${tag}: no group of the density, its own or of a parent`);
    }
    continue;
  }
  if (tag in CONTROL_HEIGHT) {
    const sheets = sheetsOf(join(COMPONENTS_DIR, tag)).map((file) => ({
      name: relative(PROJECT_DIR, file),
      css: readFileSync(file, 'utf8'),
    }));
    problems.push(...controlHeightErrors(tag, sheets));
  }
  for (const file of sheetsOf(join(COMPONENTS_DIR, tag))) {
    const name = relative(PROJECT_DIR, file);
    const css = readFileSync(file, 'utf8');
    if (report) {
      postcss.parse(css, { from: name }).walkDecls((decl) => {
        const raw = decl.raws.value?.raw ?? decl.value;
        if (!/--spacing\(|--magma-rhythm-/.test(raw)) return;
        const verdict = verdictOf(decl, group);
        const why =
          verdict.kind === 'scale'
            ? verdict.group
            : verdict.kind === 'stay'
              ? verdict.reason
              : 'manual';
        const rule = decl.parent?.type === 'rule' ? decl.parent.selector.replace(/\s+/g, ' ') : '';
        console.log(
          [tag, group, verdict.kind, why, decl.prop, rule, raw.replace(/\s+/g, ' ')].join('\t'),
        );
      });
    }
    const out = densify(css, group, name);
    problems.push(...out.errors);
    if (out.moved === 0) continue;
    moved += out.moved;
    stale.push(`${name} (${out.moved})`);
    if (!check && !report) writeFileSync(file, out.css);
  }
}

if (report) process.exit(0);
if (problems.length) {
  console.error(`density: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
if (check) {
  if (stale.length) {
    console.error(
      `density: ${moved} space(s) in ${stale.length} sheet(s) do not follow the group of their component.\n` +
        `Run nx run stencil:density, or note an exception on the line (/* density: none */,\n` +
        `a group, or manual): projects/stencil/SPEC.md, "Density".\n  ${stale.join('\n  ')}`,
    );
    process.exit(1);
  }
  console.log(`density: ${tags.length} components, every space follows its group`);
} else {
  console.log(`density: ${moved} space(s) multiplied in ${stale.length} sheet(s)`);
}

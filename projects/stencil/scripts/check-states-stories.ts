/**
 * Fails on a component with a stories file of its own and no States story (#1440). What a States
 * story is, and which components owe one: states-stories-lib.ts and SPEC.md "Tests".
 *
 * Reads the sources only, no build. Run from the stencil package dir:  npm run check.states-stories
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PROJECT_DIR } from './meta';
import { checkStatesStories } from './states-stories-lib';

const COMPONENTS = join(PROJECT_DIR, 'src/components');

const stories: Record<string, string> = {};
for (const tag of readdirSync(COMPONENTS)) {
  const file = join(COMPONENTS, tag, 'test', `${tag}.stories.tsx`);
  if (existsSync(file)) stories[tag] = readFileSync(file, 'utf8');
}
const { done, missing } = checkStatesStories(stories);

console.log(
  `States stories: ${done.length} of ${Object.keys(stories).length} components with a stories file of their own`,
);
missing.forEach((tag) =>
  console.error(
    `${tag}: no States story (export const States in test/${tag}.stories.tsx, SPEC.md "Tests")`,
  ),
);
if (missing.length > 0) process.exit(1);

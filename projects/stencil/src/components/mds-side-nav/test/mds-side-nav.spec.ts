import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { sideNavDrawerQuery } from '../meta/dictionary';

// The column becomes a drawer under the width of a tablet (#1718), the breakpoint `tablet` of the
// tokens. A media query reads no custom property, so meta/dictionary.ts writes the width: this
// test holds it equal to the token as design-tokens builds it, the bridge the Tailwind variant
// `tablet:` of the sheets reads too
const require = createRequire(import.meta.url);
const theme = readFileSync(
  require.resolve('@maggioli-design-system/design-tokens/dist/css/tailwind-theme-typography.css'),
  'utf8',
);

describe('mds-side-nav, the width of the drawer', () => {
  it('is the breakpoint tablet of the tokens', () => {
    const tablet = /--breakpoint-tablet:\s*([^;]+);/.exec(theme)?.[1].trim();

    expect(tablet).toBeDefined();
    expect(sideNavDrawerQuery).toBe(`(width < ${tablet})`);
  });
});

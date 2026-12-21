import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { densify, densityVar, RADIUS_ROLES, RHYTHM_GROUPS, scaleValue } from './density-lib';

const control = densityVar('control');

describe('scaleValue', () => {
  it('multiplies a space of one step or more by the multiplier of the group', () => {
    expect(scaleValue('0 --spacing(400)', 'control').value).toBe(
      `0 calc(--spacing(400) * ${control})`,
    );
    expect(scaleValue('--spacing(150)', 'marker').value).toBe(
      `calc(--spacing(150) * ${densityVar('marker')})`,
    );
    expect(scaleValue('--spacing(-200)', 'control').value).toBe(
      `calc(--spacing(-200) * ${control})`,
    );
  });

  it('leaves a hairline as it is: under one step it is a border or a nudge', () => {
    expect(scaleValue('--spacing(50) --spacing(75) --spacing(-25)', 'control')).toEqual({
      value: '--spacing(50) --spacing(75) --spacing(-25)',
      moved: 0,
    });
  });

  it('multiplies a relation of the rhythm by the group of what it separates', () => {
    expect(scaleValue('var(--magma-rhythm-inset)', 'control').value).toBe(
      `calc(var(--magma-rhythm-inset) * ${densityVar('container')})`,
    );
    expect(scaleValue('var(--magma-rhythm-between-fields)', 'container').value).toBe(
      `calc(var(--magma-rhythm-between-fields) * ${control})`,
    );
  });

  it('changes nothing the second time: the rewrite runs again on any branch', () => {
    const once = scaleValue(
      'calc(var(--magma-rhythm-inset) - --spacing(200)) --spacing(400)',
      'container',
    ).value;
    expect(scaleValue(once, 'container')).toEqual({ value: once, moved: 0 });
  });

  it('moves a space multiplied by another group to its own: the component changed group', () => {
    expect(
      scaleValue(`calc(--spacing(400) * ${densityVar('container')}) --spacing(200)`, 'control'),
    ).toEqual({
      value: `calc(--spacing(400) * ${control}) calc(--spacing(200) * ${control})`,
      moved: 2,
    });
    expect(scaleValue(`calc(var(--magma-rhythm-inset) * ${control})`, 'control')).toEqual({
      value: `calc(var(--magma-rhythm-inset) * ${densityVar('container')})`,
      moved: 1,
    });
  });

  it('takes the multiplier away from a space that stays: no group, or a hairline', () => {
    expect(
      scaleValue(
        `calc(--spacing(400) * ${control}) calc(var(--magma-rhythm-inset) * ${control})`,
        undefined,
      ),
    ).toEqual({
      value: '--spacing(400) var(--magma-rhythm-inset)',
      moved: 2,
    });
    expect(scaleValue(`calc(--spacing(50) * ${control})`, 'control')).toEqual({
      value: '--spacing(50)',
      moved: 1,
    });
  });

  it('reads the multiplier bare: the build writes its fallback, as for every --magma-* token', () => {
    expect(control).toBe('var(--magma-density-control)');
    expect(scaleValue('calc(--spacing(400) * var(--magma-density-control, 1))', 'control')).toEqual(
      {
        value: `calc(--spacing(400) * ${control})`,
        moved: 1,
      },
    );
  });

  it('leaves a space that a formula of its own already multiplies', () => {
    const formula = `calc(--spacing(400) * ${control} + 1px)`;
    expect(scaleValue(formula, 'container')).toEqual({ value: formula, moved: 0 });
  });
});

describe('densify', () => {
  const sheet = `:host {
  --mds-x-border-width: --spacing(100);
  --mds-x-radius: --spacing(200);
  --mds-x-gap: --spacing(200);
  box-shadow: 0 --spacing(100) --spacing(200) black;
  font-size: --spacing(400);
  max-width: --spacing(9000);
  padding: --spacing(300) /* a comment of its own */ --spacing(400);
}

.icon {
  width: --spacing(400);
}

@property --mds-x-gap {
  syntax: '<length>';
  inherits: false;
  initial-value: --spacing(200);
}
`;

  it('scales the spaces and keeps the strokes, the shadows, the radii, the type, the icons and the @property', () => {
    const out = densify(sheet, 'control');
    expect(out.css).toContain(`--mds-x-gap: calc(--spacing(200) * ${control});`);
    expect(out.css).toContain(
      `padding: calc(--spacing(300) * ${control}) /* a comment of its own */ calc(--spacing(400) * ${control});`,
    );
    expect(out.css).toContain('--mds-x-border-width: --spacing(100);');
    expect(out.css).toContain('--mds-x-radius: --spacing(200);');
    expect(out.css).toContain('box-shadow: 0 --spacing(100) --spacing(200) black;');
    expect(out.css).toContain('font-size: --spacing(400);');
    expect(out.css).toContain('  width: --spacing(400);');
    expect(out.css).toContain('  initial-value: --spacing(200);');
    expect(out.css).toContain(`max-width: calc(--spacing(9000) * ${control});`);
    expect(out.moved).toBe(4);
  });

  it('keeps the widths of a layout in a container, and everything in a component of group none', () => {
    expect(densify(sheet, 'container').css).toContain('max-width: --spacing(9000);');
    expect(densify(sheet, 'none')).toEqual({ css: sheet, moved: 0, errors: [] });
  });

  it('follows the note written after a declaration: an exception of a part', () => {
    const noted = `.label {
  height: --spacing(700); /* density: control */
  gap: --spacing(200); /* density: none */
  min-height: calc(var(--x) + (--spacing(900) - var(--x)) * ${control}); /* density: manual */
}
`;
    const out = densify(noted, 'container');
    expect(out.css).toContain(`height: calc(--spacing(700) * ${control}); /* density: control */`);
    expect(out.css).toContain('gap: --spacing(200); /* density: none */');
    expect(out.css).toContain(`(--spacing(900) - var(--x)) * ${control}); /* density: manual */`);
    expect(out.errors).toEqual([]);
  });

  it('names a manual declaration that reads no multiplier', () => {
    expect(
      densify('.a {\n  gap: --spacing(200); /* density: manual */\n}\n', 'control').errors,
    ).toEqual(['sheet.css:2: gap is noted density: manual and reads no --magma-density-*']);
  });

  it('takes the multiplier away from a declaration that stays, noted none or of a component of group none', () => {
    const multiplied = `.a {\n  gap: calc(--spacing(200) * ${control}); /* density: none */\n  border-width: calc(--spacing(100) * ${control});\n}\n`;
    expect(densify(multiplied, 'control').css).toBe(
      '.a {\n  gap: --spacing(200); /* density: none */\n  border-width: --spacing(100);\n}\n',
    );
    expect(densify(`.a {\n  gap: calc(--spacing(200) * ${control});\n}\n`, 'none').css).toBe(
      '.a {\n  gap: --spacing(200);\n}\n',
    );
  });

  it('leaves a rewritten sheet as it is', () => {
    const once = densify(sheet, 'control').css;
    expect(densify(once, 'control')).toEqual({ css: once, moved: 0, errors: [] });
  });
});

describe('RHYTHM_GROUPS', () => {
  it('is the group design-tokens gives each relation of the rhythm, and no other', () => {
    const role = JSON.parse(
      readFileSync(join(__dirname, '../../design-tokens/tokens/sizing/role.json'), 'utf8'),
    ) as { role: { rhythm: Record<string, { density: string }> } };
    expect(RHYTHM_GROUPS).toEqual(
      Object.fromEntries(
        Object.entries(role.role.rhythm).map(([relation, token]) => [relation, token.density]),
      ),
    );
  });
});

describe('RADIUS_ROLES', () => {
  it('names the radius of each group that scales, and nothing else', () => {
    expect([...RADIUS_ROLES].sort()).toEqual([
      '--magma-radius-container',
      '--magma-radius-control',
      '--magma-radius-marker',
    ]);
  });

  /* the checks accept these names without a declaration: if globals.css, where the
   * defaults of the token layer are, declared one, a theme would no longer be its source */
  it('holds names globals.css does not declare', () => {
    const globals = readFileSync(join(__dirname, '../../styles/css/globals.css'), 'utf8');
    for (const role of RADIUS_ROLES) expect(globals).not.toMatch(new RegExp(`${role}\\s*:`));
  });
});

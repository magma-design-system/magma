import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { formatErrors, listPatterns, parsePatternFile } from '../../lint/src/core/patterns';
import {
  BLOCK_TEMPLATE,
  DESIGN_LANGUAGE_TEMPLATE,
  TEMPLATE,
  fromTemplate,
  readPatterns,
  renderList,
  titleOf,
} from './patterns-lib';

describe('the template of a new pattern', () => {
  const text = fromTemplate(readFileSync(TEMPLATE, 'utf8'), {
    id: 'bulk-actions',
    title: titleOf('bulk-actions'),
    group: 'data',
    need: 'The person acts on several items of a list at once.',
    date: '2026-10-28',
  });

  it('fills every placeholder', () => {
    expect(titleOf('bulk-actions')).toBe('Bulk actions');
    expect(text).not.toMatch(/\{\{/);
    expect(text).toContain(
      '| 2026-10-28 | Draft | The person acts on several items of a list at once. |',
    );
  });

  it('is a draft the check reads, and says what is still missing', () => {
    const file = parsePatternFile(text, 'bulk-actions.md');
    expect(file.data).toMatchObject({ id: 'bulk-actions', status: 'draft', group: 'data' });
    // only the answers are missing, never a field the template got wrong
    expect(formatErrors(file)).toEqual([
      'principle is required, as text',
      'variables is required: what decides the case',
    ]);
  });
});

describe('the template of a new domain of the design language', () => {
  const text = fromTemplate(readFileSync(DESIGN_LANGUAGE_TEMPLATE, 'utf8'), {
    id: 'motion',
    title: titleOf('motion'),
    group: '',
    need: 'Move what changes, so the person follows it.',
    date: '2026-10-31',
  });

  it('is a draft with no group, and the check says only what is still missing', () => {
    expect(text).not.toMatch(/\{\{/);
    const file = parsePatternFile(text, 'motion.md');
    expect(file.data).toMatchObject({ id: 'motion', kind: 'design-language', status: 'draft' });
    expect(file.data).not.toHaveProperty('group');
    expect(formatErrors(file)).toEqual([
      'principle is required, as text',
      'variables is required: what decides the case',
    ]);
  });
});

describe('the template of a new building block', () => {
  const text = fromTemplate(readFileSync(BLOCK_TEMPLATE, 'utf8'), {
    id: 'filter-bar',
    title: titleOf('filter-bar'),
    group: 'data',
    need: 'The person narrows a list by the properties of its items.',
    date: '2026-10-31',
  });

  it('is a draft block, and the check says only what is still missing', () => {
    expect(text).not.toMatch(/\{\{/);
    const file = parsePatternFile(text, 'filter-bar.md');
    expect(file.data).toMatchObject({ id: 'filter-bar', kind: 'block', status: 'draft' });
    expect(file.data).not.toHaveProperty('cases');
    expect(formatErrors(file)).toEqual([
      'principle is required, as text',
      'used-by names the patterns the block comes back in, 2 at least: a section becomes a block when it comes back',
      'variables is required: what decides the case',
    ]);
  });
});

describe('renderList', () => {
  const entries = listPatterns(readPatterns().map((one) => one.data));

  it('lists the domains of the design language first, the building blocks, then the patterns by group, with their status', () => {
    const text = renderList(entries);
    // the six domains of #1189, by id as every group
    expect(text).toMatch(
      /^Design language\n {2}actions +decided +Actions\n {2}density +decided +Density\n {2}rhythm +decided +Rhythm\n {2}surfaces +decided +Surfaces\n {2}titles +decided +Titles\n {2}widths +decided +Widths and alignment\n/,
    );
    // the four blocks of the round of the building blocks (2026-11-03): by group, then by id
    expect(text).toMatch(
      /\nBuilding blocks\n {2}app-shell +decided +Application shell\n {2}page-header +decided +Page header\n {2}item-list +decided +Item list\n {2}labels-and-values +decided +Labels and values\n/,
    );
    expect(text.indexOf('Design language\n')).toBeLessThan(text.indexOf('Building blocks\n'));
    expect(text.indexOf('Building blocks\n')).toBeLessThan(text.indexOf('Data\n'));
    expect(text).toMatch(
      /Messages and states\n(.*\n)* {2}message-placement +decided +Where a message goes\n/,
    );
    expect(text).toMatch(
      /\d+ pattern\(s\), \d+ building block\(s\), \d+ layout\(s\) and \d+ domain\(s\) of the design language, \d+ decided\.\n$/,
    );
  });

  it('filters by kind, group, status and validation', () => {
    expect(renderList(entries, { kind: 'design-language' })).toMatch(/^Design language\n/);
    expect(renderList(entries, { kind: 'block' })).toMatch(/^Building blocks\n {2}app-shell /);
    expect(renderList(entries, { kind: 'pattern' })).not.toContain('rhythm');
    expect(renderList(entries, { kind: 'pattern' })).not.toContain('page-header');
    expect(renderList(entries, { status: 'decided' })).not.toContain('candidate');
    expect(renderList(entries, { kind: 'layout' })).toMatch(/^Layouts\n {2}list-and-detail /);
    expect(renderList(entries, { kind: 'pattern', group: 'input' })).toMatch(/^Input\n/);
    expect(renderList(entries, { group: 'ai' })).toBe('No pattern matches.\n');
    expect(renderList(entries, { notValidated: true })).toContain('message-placement');
  });
});

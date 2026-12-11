import { describe, expect, it } from 'vitest';
import { checkStatesStories, hasStatesStory } from './states-stories-lib';

describe('hasStatesStory', () => {
  it('finds the States export', () => {
    expect(hasStatesStory('export const Default = {};\n\nexport const States = {\n')).toBe(true);
  });

  it('does not take another story whose name starts with States', () => {
    expect(hasStatesStory('export const StatesDark = {};')).toBe(false);
    expect(hasStatesStory('// export const States = {};')).toBe(false);
  });
});

describe('checkStatesStories', () => {
  it('passes when every component has its States story', () => {
    expect(
      checkStatesStories({
        'mds-input': 'export const States = {};',
        'mds-button': 'export const Default = {};\nexport const States = {};',
      }),
    ).toEqual({ done: ['mds-button', 'mds-input'], missing: [] });
  });

  it('names each component without a States story', () => {
    expect(
      checkStatesStories({
        'mds-input': 'export const States = {};',
        'mds-chip': 'export const Default = {};',
        'mds-button': 'export const StatesDark = {};',
      }).missing,
    ).toEqual(['mds-button', 'mds-chip']);
  });
});

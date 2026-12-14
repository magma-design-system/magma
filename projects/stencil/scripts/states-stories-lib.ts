/**
 * The States story of a component (#1440, SPEC.md "Tests"): every state of the component visible
 * once the story has opened, so a person, the a11y run and an audit see them all. Which
 * components owe one: those with a stories file of their own, `test/<tag>.stories.tsx` in their
 * folder (the file that carries the component's Docs page, SPEC.md "Storybook"); a part of a
 * compound has none and shows its states in the stories of its compound.
 *
 * Every one of them owes it: the epic #1443 gave a States story to each component that lacked
 * one, so the list of the components still to do went with it, and the check fails on any
 * component with a stories file of its own and no States story.
 */

/** A States story: `export const States` in the stories file, as Storybook names a story by its export. */
export const hasStatesStory = (source: string): boolean => /^export const States\b/m.test(source);

export interface StatesReport {
  /** the components with their States story */
  done: string[];
  /** with a stories file of their own and no States story */
  missing: string[];
}

/** `stories`: each component with a stories file of its own, by tag, with the file's source. */
export const checkStatesStories = (stories: Record<string, string>): StatesReport => {
  const tags = Object.keys(stories).sort();
  const done = tags.filter((tag) => hasStatesStory(stories[tag]!));
  const missing = tags.filter((tag) => !done.includes(tag));
  return { done, missing };
};

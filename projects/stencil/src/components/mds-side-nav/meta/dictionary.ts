const sideNavMemoryDictionary = ['local', 'none'] as const;

/**
 * Under this width the column is a drawer: the width of a tablet, the breakpoint `tablet` of the
 * tokens (`screen.tablet.min`, 768px), where app-shell puts the column beside the page (#1718).
 * A media query cannot read a custom property, so the value is written here, and
 * `mds-side-nav.spec.ts` fails when it no longer matches the token.
 */
const sideNavDrawerQuery = '(width < 768px)';

/** The key of the browser storage that remembers the narrow column, with `memory="local"`. */
const sideNavMemoryKey = 'mdsSideNavNarrow';

export { sideNavDrawerQuery, sideNavMemoryDictionary, sideNavMemoryKey };

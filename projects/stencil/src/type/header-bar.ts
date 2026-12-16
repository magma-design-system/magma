export const headerBarMenuDictionary = ['all', 'desktop', 'mobile', 'none'] as const;
export type HeaderBarMenuType = (typeof headerBarMenuDictionary)[number];

export const headerBarNavDictionary = ['all', 'desktop', 'mobile', 'none'] as const;
export type HeaderBarNavType = (typeof headerBarNavDictionary)[number];

// the room above and under the row of the bar (#1484): sm is the compact application bar
export const headerBarSizeDictionary = ['sm', 'md'] as const;
export type HeaderBarSizeType = (typeof headerBarSizeDictionary)[number];

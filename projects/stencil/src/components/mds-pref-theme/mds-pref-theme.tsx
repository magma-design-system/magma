import {
  Build,
  Component,
  Element,
  Event,
  EventEmitter,
  forceUpdate,
  Host,
  h,
  Listen,
  Prop,
  State,
  Watch,
} from '@stencil/core';
import { MdsPrefThemeEventDetail } from '@event/theme';
import { MdsPrefChangeEventDetail } from '@event/preference';
import {
  PreferenceCornerShapeChoiceType,
  PreferenceThemeSchemeType,
  preferenceCornerShapeChoiceType,
} from '@type/preference';
import { Locale } from '@common/locale';
import {
  COLOR_MODES_PROPERTY,
  MODE_VALUES,
  lockedSchemeOf,
  preferenceStore,
} from '@common/preference';
import { labelFromName } from '@common/string';
import localeEl from './meta/locale.el.json';
import localeEn from './meta/locale.en.json';
import localeEs from './meta/locale.es.json';
import localeIt from './meta/locale.it.json';
import miBaselineKeyboardArrowDown from '@icon/mi/baseline/keyboard-arrow-down.svg';
import miBaselineKeyboardArrowUp from '@icon/mi/baseline/keyboard-arrow-up.svg';
import { TabSizeType } from '@type/button';

/**
 * `default` is the old name of `business`, the base theme (the `themes` map of
 * semantic.config.ts, #692): the same theme, so an item of either name stands for it. The
 * component keeps `default` as the default of `name` until the next major makes it `business`.
 */
const sameTheme = (a?: string | null, b?: string | null): boolean => {
  const base = (name?: string | null) => (name === 'default' ? 'business' : name);
  return base(a) === base(b);
};

/**
 * @slot - Add `mds-pref-theme-item` element/s.
 * @category preferences
 * @density control
 */

@Component({
  tag: 'mds-pref-theme',
  styleUrl: 'mds-pref-theme.css',
  shadow: true,
})
export class MdsPrefTheme {
  @State() showDropdown: boolean = false;
  @Element() element: HTMLMdsPrefThemeElement;
  private readonly localStorageAliasThemeName: string = 'mdsPrefTheme';
  private readonly localStorageAliasThemeScheme: string = 'mdsPrefThemeScheme';
  private readonly localStorageAliasCornerShape: string = 'mdsPrefCornerShape';
  private currentSelectedItem: HTMLMdsPrefThemeItemElement;
  private itemsObserver?: MutationObserver;
  // the theme (`name/scheme`, the scheme it is applied with) and the corner shape this instance
  // applied last
  private appliedTheme?: string;
  private appliedCornerShape?: PreferenceCornerShapeChoiceType;
  private themeItems: NodeListOf<HTMLMdsPrefThemeItemElement>;
  private userThemeName: string | null;
  private userThemeScheme: PreferenceThemeSchemeType | null;
  private userCornerShape: PreferenceCornerShapeChoiceType | null;
  private readonly t: Locale = new Locale({
    el: localeEl,
    en: localeEn,
    es: localeEs,
    it: localeIt,
  });
  private readonly clasNameThemeNamePrefix: string = 'pref-theme-';
  private previousName: string | null = null;
  private readonly customPropertyAliasThemeScheme: string = '--magma-pref-theme-scheme';
  private readonly customPropertyAliasThemeName: string = '--magma-pref-theme';
  private readonly schemeSet = {
    light: 'pref-theme-scheme-light',
    dark: 'pref-theme-scheme-dark',
    all: 'pref-theme-scheme-all',
  };

  /**
   * Sets the size of the component items nested inside it
   */
  @Prop({ reflect: true }) readonly size?: TabSizeType;

  /**
   * Specifies the theme name attribute
   * A string representing the theme name, in lowercase kebab-case.
   * @example 'maggioli-editore'
   */
  @Prop({ mutable: true, reflect: true }) name: string = 'default';

  /**
   * Specifies the theme scheme which can be 'light', 'dark' or 'all'
   * Default is 'all' which means this theme supporto both light and dark.
   * If you set 'light' means this theme support only light mode and will be forced and shown light colors mode only.
   * A theme whose stylesheet declares one mode (`--magma-color-modes`, from `color.modes` of its
   * file) is applied in that mode whatever this says: the theme's own lock wins.
   */
  @Prop({ mutable: true, reflect: true }) scheme: PreferenceThemeSchemeType = 'all';

  /**
   * Specifies the corner geometry of the whole page: one of the `corner-shape`
   * keywords, or `default`.
   *
   * Corner geometry is theme appearance rather than an accessibility preference,
   * which is why it lives here next to the theme name and scheme instead of in
   * `mds-pref-mode`. Setting it writes `data-corner-shape` on `<html>`, where
   * the generated axis picks both the shape and the radius scale tuned for it.
   *
   * Leaving it unset touches nothing. Setting it to `default` REMOVES the
   * attribute rather than writing today's default into the page, so a project
   * that never chose keeps following the design system when the default changes.
   */
  @Prop({ mutable: true, reflect: true }) cornerShape?: PreferenceCornerShapeChoiceType;

  /**
   * Emits when the component changes the language selected from the click event of the dropdown list item.
   * Its `scheme` is the one the theme is applied with: the mode the theme declares, when it
   * declares one, or else the scheme of the item.
   */
  @Event({ eventName: 'mdsPrefThemeChange' })
  themeChangeEvent: EventEmitter<MdsPrefThemeEventDetail>;

  /**
   * Emits when the component is triggered
   */
  @Event({ eventName: 'mdsPrefChange' }) prefChangeEvent: EventEmitter<MdsPrefChangeEventDetail>;

  /*
   * A `name`, `scheme` or `cornerShape` set from a script is stored, as a pick is. Every render
   * reads the storage back before the props, so that an instance follows a pick made in another
   * one, and it undid the value as soon as it was set. The render applies it from the storage.
   * The values the component sets itself are the ones it stores right after; a value it would
   * refuse to apply is not stored.
   */
  @Watch('name')
  handleNameChange(name?: string | null): void {
    if (name == null || !/^[a-z]+(-[a-z]+)*$/.test(name)) return;
    // the names the render refuses too: the mode values and the ones of the scheme classes
    if (MODE_VALUES.includes(name) || name === 'scheme' || name.startsWith('scheme-')) return;
    localStorage.setItem(this.localStorageAliasThemeName, name);
  }

  @Watch('scheme')
  handleSchemeChange(scheme?: string | null): void {
    if (scheme == null || !{}.hasOwnProperty.call(this.schemeSet, scheme)) return;
    localStorage.setItem(this.localStorageAliasThemeScheme, scheme);
  }

  @Watch('cornerShape')
  handleCornerShapeChange(shape?: string | null): void {
    if (shape == null || !(preferenceCornerShapeChoiceType as readonly string[]).includes(shape)) {
      return;
    }
    localStorage.setItem(this.localStorageAliasCornerShape, shape);
  }

  connectedCallback(): void {
    if (!Build.isBrowser) return;
    // the trigger shows the label of an item: render again when one is renamed, relabelled
    // (a page that switches language) or added, as the items reflect both attributes. Set up
    // on every connection, since a move disconnects the host without loading it again
    this.itemsObserver = new MutationObserver(() => forceUpdate(this.element));
    this.itemsObserver.observe(this.element, {
      attributeFilter: ['label', 'name'],
      childList: true,
      subtree: true,
    });
  }

  componentDidLoad(): void {
    this.checkThemeSelect();
  }

  disconnectedCallback(): void {
    this.itemsObserver?.disconnect();
    this.itemsObserver = undefined;
  }

  componentWillRender(): void {
    this.userThemeName = this.storedChoice(this.localStorageAliasThemeName, this.isThemeName);
    this.userThemeScheme = this.storedChoice(this.localStorageAliasThemeScheme, this.isScheme);
    this.setTheme(this.userThemeName ?? this.name, this.userThemeScheme ?? this.scheme);
    this.userCornerShape = this.storedChoice(this.localStorageAliasCornerShape, this.isCornerShape);
    this.setCornerShape(this.userCornerShape ?? this.cornerShape);
  }

  /**
   * The stored choice, or null when there is none or it is one the component cannot apply: an
   * earlier version stored an unchecked scheme, which then broke every following load (#825).
   */
  private readonly storedChoice = <T extends string>(
    key: string,
    isValid: (value: string) => value is T,
  ): T | null => {
    const value = localStorage.getItem(key);
    if (value === null || isValid(value)) return value as T | null;
    localStorage.removeItem(key);
    return null;
  };

  // a mode value would be taken for a v1 mode by the storage migration, and a `scheme` name
  // would write a `pref-theme-scheme-*` class of the scheme axis
  private readonly isThemeName = (name?: string | null): name is string =>
    name != null &&
    /^[a-z]+(-[a-z]+)*$/.test(name) &&
    !MODE_VALUES.includes(name) &&
    name !== 'scheme' &&
    !name.startsWith('scheme-');

  private readonly isScheme = (scheme?: string | null): scheme is PreferenceThemeSchemeType =>
    scheme != null && {}.hasOwnProperty.call(this.schemeSet, scheme);

  private readonly isCornerShape = (shape: string): shape is PreferenceCornerShapeChoiceType =>
    (preferenceCornerShapeChoiceType as readonly string[]).includes(shape);

  /**
   * The text of the trigger: the label of the item for the active theme, as the open list
   * shows it, or, when no item matches, the label an item derives from the name.
   */
  private readonly triggerLabel = (): string => {
    const item = Array.from(this.element.querySelectorAll('mds-pref-theme-item')).find((element) =>
      sameTheme(element.name ?? element.getAttribute('name') ?? 'default', this.name),
    );
    return item?.label || item?.getAttribute('label') || labelFromName(this.name);
  };

  private readonly toggleDropdown = (): void => {
    this.showDropdown = !this.showDropdown;
  };

  private readonly hideThemeDropdownSelect = (): void => {
    this.showDropdown = false;
  };

  private readonly changeThemeItem = (): void => {
    this.themeItems.forEach((element) => {
      element.selected = false;
    });
  };

  // A pick reaches the component from any item, one added after load too: the listener sits on
  // the host, where the event of the item bubbles, instead of on each item found on load (#826)
  @Listen('mdsPrefThemeItemSelect')
  handleItemSelect(e: CustomEvent): void {
    this.changeThemeItem();
    this.currentSelectedItem = e.target as HTMLMdsPrefThemeItemElement;
    this.currentSelectedItem.selected = true;
    const name: string = e.detail.name.toLowerCase();
    const scheme: PreferenceThemeSchemeType = e.detail.scheme.toLowerCase();
    const applied =
      this.isThemeName(name) && this.isScheme(scheme) ? this.appliedSchemeOf(name, scheme) : scheme;
    this.themeChangeEvent.emit({ name, scheme: applied });
    this.showDropdown = false;
    this.setTheme(name, scheme);
  }

  // the items, read again when they change, mark the theme in place
  private readonly checkThemeSelect = (): void => {
    this.themeItems = this.element.querySelectorAll('mds-pref-theme-item');
    this.themeItems.forEach((element) => {
      element.selected = sameTheme(element.name, this.name);
    });
  };

  /**
   * The scheme a theme is applied with: the one mode its stylesheet declares on `<html>`
   * (`--magma-color-modes`, printed from `color.modes` of the theme file, #1274), or else the
   * scheme of the item or the prop. The theme's lock wins over the item's: its colours are made
   * for that mode, and a product that keeps the theme in a file does not repeat it on every
   * item. The declaration lives under `:root[data-theme-name]`, so the name is written first;
   * the stylesheet of the theme has to be on the page when the theme is applied.
   */
  private readonly appliedSchemeOf = (
    name: string,
    scheme: PreferenceThemeSchemeType,
  ): PreferenceThemeSchemeType => {
    if (!Build.isBrowser || typeof getComputedStyle !== 'function') return scheme;
    const html = document.documentElement;
    if (html.getAttribute('data-theme-name') !== name) html.setAttribute('data-theme-name', name);
    return lockedSchemeOf(getComputedStyle(html).getPropertyValue(COLOR_MODES_PROPERTY)) ?? scheme;
  };

  private readonly setTheme = (name: string, scheme: PreferenceThemeSchemeType): void => {
    // a theme the component cannot write is ignored, neither applied nor stored: it used to throw,
    // and an unknown scheme was written as a class named `undefined` and stored (#825)
    if (!this.isThemeName(name)) {
      console.warn(
        `mds-pref-theme: ignoring the invalid theme name "${name}", a kebab-case name that is no mode or scheme name`,
      );
      return;
    }
    if (!this.isScheme(scheme)) {
      console.warn(
        `mds-pref-theme: ignoring the invalid scheme "${scheme}", use one of: ${Object.keys(this.schemeSet).join(', ')}`,
      );
      return;
    }
    this.name = name;
    this.scheme = scheme;
    // the scheme it is applied with; the storage keeps the pick, so a theme that stops declaring
    // a mode is not held to it by an old visit
    const applied = this.appliedSchemeOf(name, scheme);
    // every render comes here (the storage is read again, so a pick made in another instance is
    // followed): only a change is applied and announced, and the first application, the one of
    // load, is no change. It used to emit mdsPrefChange on every render
    const theme = `${name}/${applied}`;
    if (theme === this.appliedTheme) return;
    const isFirstApplication = this.appliedTheme === undefined;
    this.appliedTheme = theme;
    localStorage.setItem(this.localStorageAliasThemeName, this.name);
    localStorage.setItem(this.localStorageAliasThemeScheme, this.scheme);

    if (typeof document !== 'undefined') {
      const element = document.querySelector('html');
      // cleanup previeous selection
      for (const key in this.schemeSet) {
        if ({}.hasOwnProperty.call(this.schemeSet, key)) {
          element?.classList.remove(this.schemeSet[key]);
        }
      }
      if (this.previousName !== null && this.previousName !== '') {
        element?.classList.remove(this.clasNameThemeNamePrefix + this.previousName);
      }
      // set new selection
      element?.setAttribute('data-theme-name', this.name);
      element?.classList.add(this.schemeSet[applied]);
      element?.classList.add(this.clasNameThemeNamePrefix + this.name);
      element?.style.setProperty(this.customPropertyAliasThemeName, this.name);
      element?.style.setProperty(this.customPropertyAliasThemeScheme, applied);
      this.previousName = this.name;
    }
    preferenceStore.state['theme-scheme'] = applied;
    if (!isFirstApplication) {
      this.prefChangeEvent.emit({ preference: 'theme' });
    }
  };

  /**
   * Apply a corner choice, or do nothing at all when there is none: an unset prop
   * with nothing in storage must leave the page exactly as the stylesheet ships
   * it.
   *
   * Note the one place this deliberately does NOT follow `setTheme`:
   * `data-theme-name` is always written, `default` included, which is harmless
   * only because no CSS block defines a theme called `default`. Here the default
   * IS a live block, so writing it would freeze today's default into the
   * consumer's page - `default` removes the attribute instead.
   */
  private readonly setCornerShape = (shape?: PreferenceCornerShapeChoiceType | null): void => {
    if (shape === undefined || shape === null) {
      return;
    }
    if (!this.isCornerShape(shape)) {
      console.warn(
        `mds-pref-theme: ignoring the invalid corner shape "${shape}", use one of: ${preferenceCornerShapeChoiceType.join(', ')}`,
      );
      return;
    }
    this.cornerShape = shape;
    // as for the theme: applied and announced on a change only
    if (shape === this.appliedCornerShape) return;
    const isFirstApplication = this.appliedCornerShape === undefined;
    this.appliedCornerShape = shape;
    localStorage.setItem(this.localStorageAliasCornerShape, shape);

    if (typeof document !== 'undefined') {
      const element = document.querySelector('html');
      if (shape === 'default') {
        element?.removeAttribute('data-corner-shape');
      } else {
        element?.setAttribute('data-corner-shape', shape);
      }
    }
    preferenceStore.state['corner-shape'] = shape === 'default' ? undefined : shape;
    if (!isFirstApplication) {
      this.prefChangeEvent.emit({ preference: 'corner-shape' });
    }
  };

  render() {
    return (
      <Host>
        <div class="menu">
          <mds-text class="info" typography="caption">
            <b>{this.t.get('label')}</b>
          </mds-text>
          <mds-tab fill size={this.size}>
            <mds-tab-item
              selected
              onClick={this.toggleDropdown}
              expanded={this.showDropdown}
              id="mds-pref-theme-nav"
              class="item item--theme"
              icon-position="right"
              icon={this.showDropdown ? miBaselineKeyboardArrowUp : miBaselineKeyboardArrowDown}
              label={this.triggerLabel()}
            ></mds-tab-item>
          </mds-tab>
        </div>
        <mds-dropdown
          class="mds-pref-theme-dropdown"
          target="#mds-pref-theme-nav"
          interaction="none"
          visible={this.showDropdown}
          onMdsDropdownHide={this.hideThemeDropdownSelect}
        >
          <slot onSlotchange={this.checkThemeSelect}></slot>
        </mds-dropdown>
      </Host>
    );
  }
}

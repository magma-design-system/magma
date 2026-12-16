import miRoundMenu from '@icon/mi/round/menu.svg';
import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Method,
  Prop,
  State,
  h,
} from '@stencil/core';
import { hasChildWithSlot } from '@common/slot';
import clsx from 'clsx';
import { preferenceStore } from '@common/preference';
import { HeaderBarMenuType, HeaderBarNavType, HeaderBarSizeType } from '@type/header-bar';
import { Locale } from '@common/locale';
import localeEl from './meta/locale.el.json';
import localeEn from './meta/locale.en.json';
import localeEs from './meta/locale.es.json';
import localeIt from './meta/locale.it.json';

/**
 * @part actions - Selects the element which wraps `nav` and `hamburger` parts
 * @part content - The row that holds the default slot, on the left, and the `actions`
 * @part hamburger - Selects the `hamburger` menu action element
 * @part nav - Selects the `nav` element that contains the horizontal menu
 * @slot - Put contents, like logo and a small description shown on the left of the component. Add `text string`, `HTML elements` or `components` to this slot.
 * @slot nav - Put the actions shown when the component is on desktop mode. Add `HTML elements` or `components`, it is **recommended** to use `mds-button` element.
 * @parent mds-header
 */

@Component({
  tag: 'mds-header-bar',
  styleUrl: 'mds-header-bar.css',
  shadow: true,
})
export class MdsHeaderBar {
  private t: Locale = new Locale({
    el: localeEl,
    en: localeEn,
    es: localeEs,
    it: localeIt,
  });

  @State() hasNav: boolean;
  @Element() host: HTMLMdsHeaderBarElement;
  @State() isOpened: boolean;

  /**
   * Sets the visibility type of the hamburger menu
   */
  @Prop({ reflect: true }) menu: HeaderBarMenuType = 'mobile';

  /**
   * Sets the visibility type of the navigation menu
   */
  @Prop({ reflect: true }) nav: HeaderBarNavType = 'desktop';

  /**
   * Sets the room above and under the row of the bar: `md` (16px) by default, `sm` (12px) for a
   * compact application bar, 60px high with controls of size `md` in it, the hamburger included.
   * The bar does not change the size of the controls it holds: give them `size="md"`.
   */
  @Prop({ reflect: true }) size: HeaderBarSizeType = 'md';

  private onNavSlotChange = (): void => {
    this.hasNav = hasChildWithSlot(this.host, 'nav');
  };

  componentWillLoad(): void {
    this.hasNav = hasChildWithSlot(this.host, 'nav');
  }

  /**
   * Emits when the component is opened
   */
  @Event({ bubbles: true, eventName: 'mdsHeaderBarOpen' }) openedEvent: EventEmitter<void>;

  private open = () => {
    this.openedEvent.emit();
    this.setOpened(true);
  };

  /**
   * Opens or closes the menu of the surrounding `mds-header`, as the hamburger does.
   * @param isOpened whether the menu should be opened
   */
  @Method()
  async setOpened(isOpened: boolean = true): Promise<void> {
    // it only recorded the state, which nothing rendered, so it opened nothing
    this.isOpened = isOpened;
    await this.host.closest('mds-header')?.setOpened(isOpened);
  }

  render() {
    return (
      <Host
        pref-animation={preferenceStore.state.animation}
        pref-contrast={preferenceStore.state.contrast}
        pref-mode={preferenceStore.state.mode}
        pref-theme-scheme={preferenceStore.state['theme-scheme']}
      >
        <div class="content" part="content">
          <div class="logo">
            <slot />
          </div>
          <div class="actions" part="actions">
            <nav class={clsx('nav', !this.hasNav && 'nav--hidden')} part="nav">
              <slot name="nav" onSlotchange={this.onNavSlotChange} />
            </nav>
            {this.menu !== 'none' && (
              <mds-button
                aria-label={this.t.get('openMenu')}
                class="menu"
                variant="dark"
                tone="text"
                icon={miRoundMenu}
                onClick={this.open}
                part="hamburger"
              ></mds-button>
            )}
          </div>
        </div>
      </Host>
    );
  }
}

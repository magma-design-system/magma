import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  State,
  h,
  Prop,
  Watch,
  Method,
} from '@stencil/core';
import { queryChildBySlot } from '@common/slot';
import { MdsHeaderEventDetail, MdsHeaderVisibilityEventDetail } from './meta/event-detail';
import { HeaderBarMenuType, HeaderBarNavType } from '@type/header-bar';
import { AppearanceType } from './meta/types';
import { preferenceStore } from '@common/preference';
// import clsx from 'clsx'

/**
 * @part menu - The container element of the modal
 * @slot - Add `mds-header-bar` element/s.
 * @slot menu - Put actions and other contents that will be shown as mobile menu. Add `text string`, `HTML elements` or `components` to this slot.
 * @category structure
 * @density container
 */

@Component({
  tag: 'mds-header',
  styleUrl: 'mds-header.css',
  shadow: true,
})
export class MdsHeader {
  @Element() host: HTMLMdsHeaderElement;
  @State() hasMenu: boolean;
  @State() isOpened: boolean;
  private relativeTresholdDown = 0;
  private relativePosition = 0;
  private relativeThresholdUp = 0;
  private sanitizedAppearance: AppearanceType = ['stripe'];
  private appearanceThreshold = 300;
  private headerBar: HTMLMdsHeaderBarElement;

  /**
   * Sets the appearance of the header bar element when loaded,
   * it can be changed depending on how `appearance-set` attribute is set
   */
  @Prop({ reflect: true, mutable: true }) appearance: string = 'stripe';

  /**
   * Sets the appearance of the header bar element depending on the scroll position: three values,
   * the initial appearance, the appearance once scrolled and the `window.scrollY` threshold.
   * `stripe, inline 200` starts with the stripe appearance and changes to inline once the page is
   * scrolled more than 199 pixels
   * @example 'stripe, inline 200'
   */
  @Prop({ reflect: true }) readonly appearanceSet?: string;

  /**
   * When the page is scrolled down, the component mds-header-bar is hidden starting
   * from the `autoHide` attribute's value, then if the page is scrolled up it is shown again
   */
  @Prop({ reflect: true }) readonly autoHide?: number;

  /**
   * Hides the backdrop shown when the mds-header-bar attribute appearace is set to `inline`
   */
  @Prop({ reflect: true }) readonly hideBackdrop?: boolean = false;

  /**
   * Sets the visibility type of the hamburger menu of mds-header-bar
   */
  @Prop({ reflect: true }) readonly menu: HeaderBarMenuType = 'mobile';

  /**
   * Sets the visibility type of the navigation menu of mds-header-bar
   */
  @Prop({ reflect: true }) readonly nav: HeaderBarNavType = 'desktop';

  /**
   * Sets the threshold margin to trigger hide or show status of the `mds-header-bar` when the page is scrolled
   */
  @Prop({ reflect: true }) readonly threshold: number = 1;

  /**
   * Sets the visibility type of the navigation menu of mds-header-bar
   */
  @Prop({ reflect: true, mutable: true }) visibility?: 'hidden' | 'visible' = 'visible';

  /**
   * Emits when the component is closed
   */
  @Event({ bubbles: true, composed: true, eventName: 'mdsHeaderClose' })
  closedEvent: EventEmitter<MdsHeaderEventDetail>;

  /**
   * Emits when the component mds-header-bar is shown or hidden
   */
  @Event({ eventName: 'mdsHeaderVisibilityChange' })
  visibleEvent: EventEmitter<MdsHeaderVisibilityEventDetail>;

  /**
   * Opens or closes the header.
   * @param isOpened whether the header should be opened
   */
  @Method()
  async setOpened(isOpened: boolean = true): Promise<void> {
    this.isOpened = isOpened;
  }

  private mobileMenu = (): HTMLElement => {
    return queryChildBySlot(this.host, 'menu') as HTMLElement;
  };

  private close = () => {
    this.isOpened = false;
    this.closedEvent.emit({ bar: this.headerBar });
    this.headerBar.setOpened(false);
  };

  // a removed attribute leaves null, which turns the auto hide off like 0
  private getAutoHide = (): number => {
    const autoHide = this.autoHide ?? 0;
    return Number.isNaN(autoHide) ? 0 : autoHide;
  };

  private handleVisibility = (): void => {
    const autoHide = this.getAutoHide();
    if (autoHide === 0) {
      return;
    }
    // reset var if the page is scrolled to top
    if (window.scrollY < autoHide) {
      this.visibility = 'visible';
      this.relativeThresholdUp = 0;
      this.relativeTresholdDown = 0;
      this.relativePosition = 0;
      return;
    }

    if (this.relativeTresholdDown - window.scrollY <= 0) {
      this.visibility = 'hidden';
      this.relativePosition = this.relativeTresholdDown;
    }

    if (this.relativeThresholdUp - window.scrollY >= this.threshold) {
      this.visibility = 'visible';
      this.relativeThresholdUp = window.scrollY;
      this.relativePosition = this.relativeThresholdUp;
    }

    // set hidden for the first scroll from top
    if (this.relativePosition < autoHide && autoHide - window.scrollY <= 0) {
      this.visibility = 'hidden';
      this.relativePosition = autoHide;
    }

    // update respective threshold if page is scrolled up or down
    if (window.scrollY > this.relativeThresholdUp) {
      this.relativeThresholdUp = window.scrollY;
    } else {
      this.relativeTresholdDown = window.scrollY + this.threshold;
    }
  };

  private sanitizeAppearance = (): AppearanceType => {
    const appearanceSet = this.appearanceSet ?? '';
    if (appearanceSet === '') {
      return [this.appearance];
    }
    const regex = /\b(\w+)\b/g;
    const matches = appearanceSet.match(regex);
    if (matches) {
      return matches as AppearanceType;
    }
    return [this.appearance];
  };

  private handleAppearance = (): void => {
    if (window.scrollY >= this.appearanceThreshold) {
      this.appearance = this.sanitizedAppearance[1] ?? this.appearance;
      return;
    }
    this.appearance = this.sanitizedAppearance[0] ?? this.appearance;
  };

  private handleScroll = (): void => {
    if (typeof window === 'undefined') return;
    if (this.getAutoHide() !== 0) {
      this.handleVisibility();
    }
    if (this.sanitizedAppearance.length > 1) {
      this.handleAppearance();
    }
  };

  private setAppearanceSetData = (): void => {
    this.sanitizedAppearance = this.sanitizeAppearance();
    if (
      this.sanitizedAppearance[2] !== undefined &&
      this.sanitizedAppearance[2] !== 0 &&
      !Number.isNaN(this.sanitizedAppearance[2])
    ) {
      this.appearanceThreshold = this.sanitizedAppearance[2];
    }
    this.relativeTresholdDown = this.threshold;
  };

  private initScrollListener = (): void => {
    if (typeof window === 'undefined') {
      return;
    }
    this.setAppearanceSetData();
    window.addEventListener('scroll', this.handleScroll);
  };

  disconnectedCallback(): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.removeEventListener('scroll', this.handleScroll);
  }

  componentWillLoad(): void {
    this.hasMenu = this.mobileMenu() !== null;
  }

  // without a `menu` slot the hamburger of the bar would open nothing, so the bar gets `none`:
  // it was set before the bar was found, and then overwritten by `menu` on load
  private barMenu = (menu: HeaderBarMenuType): HeaderBarMenuType => (this.hasMenu ? menu : 'none');

  private defineHeaderBar = (): void => {
    this.headerBar = this.host.querySelector('mds-header-bar') as HTMLMdsHeaderBarElement;
  };

  componentDidLoad(): void {
    this.defineHeaderBar();
    this.onMenuChangedHandler(this.menu);
    this.onNavChangedHandler(this.nav);
    this.initScrollListener();
  }

  @Watch('menu')
  onMenuChangedHandler(newValue: HeaderBarMenuType, oldValue?: HeaderBarMenuType): void {
    if (newValue === oldValue) {
      return;
    }
    if (this.headerBar != null) {
      this.headerBar.menu = this.barMenu(newValue);
    }
  }

  @Watch('nav')
  onNavChangedHandler(newValue: HeaderBarNavType, oldValue?: HeaderBarMenuType): void {
    if (newValue === oldValue) {
      return;
    }
    if (this.headerBar != null) {
      this.headerBar.nav = newValue;
    }
  }

  @Watch('appearanceSet')
  onAppearanceSetChangedHandler(): void {
    this.setAppearanceSetData();
  }

  @Watch('visibility')
  handleVisibilityChange(newValue: 'hidden' | 'visible', oldValue: 'hidden' | 'visible'): void {
    if (newValue !== oldValue) {
      this.visibleEvent.emit({ visibility: newValue });
    }
  }

  render() {
    return (
      <Host
        pref-consumption={preferenceStore.state.consumption}
        pref-mode={preferenceStore.state.mode}
        pref-theme-scheme={preferenceStore.state['theme-scheme']}
      >
        {!this.hideBackdrop && (
          <div class="backdrop">
            <div class="backdrop-blur-item"></div>
            <div class="backdrop-blur-item"></div>
            <div class="backdrop-blur-item"></div>
            <div class="backdrop-blur-item"></div>
            <div class="backdrop-blur-item"></div>
            <div class="backdrop-blur-item"></div>
            <div class="backdrop-blur-item"></div>
            <div class="backdrop-blur-item"></div>
            <div class="backdrop-blur-item"></div>
            <div class="backdrop-blur-item"></div>
          </div>
        )}
        <slot />
        {this.hasMenu && (
          <div class="menu" part="menu">
            <mds-modal
              class="modal"
              opened={this.isOpened}
              onMdsModalClose={this.close}
              position="right"
            >
              <slot name="menu" />
            </mds-modal>
          </div>
        )}
      </Host>
    );
  }
}

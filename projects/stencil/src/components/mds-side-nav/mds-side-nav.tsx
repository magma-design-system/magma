import mggHideSidebarLeft from '@icon/mgg/action-hide-sidebar-left.svg';
import mggShowSidebarLeft from '@icon/mgg/action-show-sidebar-left.svg';
import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Prop,
  State,
  Watch,
  h,
} from '@stencil/core';
import { Locale } from '@common/locale';
import { preferenceStore } from '@common/preference';
import { sideNavDrawerQuery, sideNavMemoryKey } from './meta/dictionary';
import { MdsSideNavNarrowChangeEventDetail } from './meta/event-detail';
import { SideNavMemoryType } from './meta/types';
import localeEl from './meta/locale.el.json';
import localeEn from './meta/locale.en.json';
import localeEs from './meta/locale.es.json';
import localeIt from './meta/locale.it.json';

/**
 * The sections of an application in a column beside the page, at the start edge of the window:
 * groups of links, the one of the page marked as current, that narrows to its icons when the
 * product lets it and becomes a drawer under the width of a tablet, closed when a link is chosen.
 *
 * @category navigation
 * @density control
 * @slot - The groups of the sections, each an `mds-side-nav-group`; they scroll when they do not fit
 * @slot head - The name of the application, as tall as the bar of the page beside it; hidden
 * while the column is narrow
 * @slot platform - The link that leads out of the application to its platform, an
 * `mds-side-nav-item`, under the head; a line follows it
 * @slot foot - The links that stay at the foot of the column while the sections scroll, an
 * `mds-side-nav-group` without a label
 * @part column - The column: the head, the sections and the foot
 * @part head - The row of the name of the application and of the button that narrows the column
 * @part sections - The navigation: the platform link, the groups and the foot
 */
@Component({
  tag: 'mds-side-nav',
  styleUrl: 'mds-side-nav.css',
  shadow: true,
})
export class MdsSideNav {
  @Element() host: HTMLMdsSideNavElement;
  private media?: MediaQueryList;
  private t: Locale = new Locale({
    el: localeEl,
    en: localeEn,
    es: localeEs,
    it: localeIt,
  });

  /** Whether the window is under the width of a tablet, where the column is a drawer */
  @State() drawer = false;

  /** Whether something stands in the slot `platform`: the line after it is drawn only then */
  @State() hasPlatform = false;

  /** Whether something stands in the slot `foot`: its line is drawn only then */
  @State() hasFoot = false;

  /**
   * The name of the navigation, read by the assistive technology; without it, "Sections" in the
   * language of the page
   */
  @Prop() readonly label?: string;

  /**
   * Whether the drawer is open, under the width of a tablet: the button of the bar of the page
   * sets it, and the column sets it back when the drawer closes (Esc, the backdrop, a link
   * chosen). From the width of a tablet the column stands beside the page and the drawer is closed
   */
  @Prop({ mutable: true, reflect: true }) opened?: boolean = false;

  /**
   * Whether the column can narrow to its icons: a button at its head narrows it and widens it
   * again. The drawer is always wide
   */
  @Prop({ reflect: true }) readonly collapsible?: boolean = false;

  /**
   * Whether the column is narrowed to its icons, the name of each link in its tooltip; only with
   * `collapsible`. The button at the head sets it, and with `memory="local"` the choice of the
   * person is restored on the next visit
   */
  @Prop({ mutable: true, reflect: true }) narrow?: boolean = false;

  /**
   * Where the choice of the narrow column is remembered: `local`, in the storage of the browser,
   * restored over `narrow` on the next visit; `none`, nowhere: the product keeps it, sets
   * `narrow` and listens to `mdsSideNavNarrowChange`
   */
  @Prop({ reflect: true }) readonly memory?: SideNavMemoryType = 'local';

  /**
   * Emitted when the drawer opens
   */
  @Event({ eventName: 'mdsSideNavOpen' }) openEvent: EventEmitter<void>;

  /**
   * Emitted when the drawer closes: Esc, the backdrop, a link chosen, `opened` set back, or the
   * window grown to the width of a tablet
   */
  @Event({ eventName: 'mdsSideNavClose' }) closeEvent: EventEmitter<void>;

  /**
   * Emitted when the person narrows or widens the column with the button at its head
   */
  @Event({ eventName: 'mdsSideNavNarrowChange' })
  narrowChangeEvent: EventEmitter<MdsSideNavNarrowChangeEventDetail>;

  connectedCallback(): void {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    this.media = window.matchMedia(sideNavDrawerQuery);
    this.drawer = this.media.matches;
    this.media.addEventListener('change', this.handleMedia);
  }

  disconnectedCallback(): void {
    this.media?.removeEventListener('change', this.handleMedia);
  }

  componentWillLoad(): void {
    this.recall();
    this.readSlots();
  }

  componentDidLoad(): void {
    this.spread();
  }

  @Watch('drawer')
  drawerChanged(drawer: boolean): void {
    // grown past the width of a tablet, the column stands beside the page: no drawer to keep open
    if (!drawer && this.opened) this.opened = false;
    this.spread();
  }

  @Watch('opened')
  openedChanged(opened: boolean): void {
    if (opened) {
      this.openEvent.emit();
      return;
    }
    this.closeEvent.emit();
  }

  @Watch('narrow')
  @Watch('collapsible')
  narrowChanged(): void {
    this.spread();
  }

  @Watch('memory')
  memoryChanged(): void {
    this.recall();
  }

  /**
   * A link chosen in the drawer closes it, with the pointer or the keyboard: the link of an
   * `mds-side-nav-item` is an `mds-button` with `role="link"`, any other one an `<a href>`. The
   * button that opens the pages beneath a section is no link, and the drawer stays open
   */
  private handleClick = (event: MouseEvent): void => {
    if (!this.drawer || !this.opened) return;
    const link = event
      .composedPath()
      .some(
        (node) =>
          node instanceof HTMLElement &&
          (node.getAttribute('role') === 'link' ||
            (node.tagName === 'A' && node.hasAttribute('href'))),
      );
    if (link) this.opened = false;
  };

  private handleMedia = (event: MediaQueryListEvent): void => {
    this.drawer = event.matches;
  };

  private isNarrow = (): boolean => !!this.collapsible && !!this.narrow && !this.drawer;

  /**
   * The narrow column reaches the groups and the links of the column, not the pages beneath a
   * section: those open in a menu beside its icon, as wide as ever. A group of the sections after
   * another one draws a line above it while the column is narrow, in place of its label
   */
  private spread = (): void => {
    const narrow = this.isNarrow();
    let sectionsBefore = false;
    Array.from(this.host.children).forEach((child) => {
      if (child.tagName === 'MDS-SIDE-NAV-GROUP') {
        const group = child as HTMLMdsSideNavGroupElement;
        const inSections = !child.hasAttribute('slot');
        group.narrow = narrow;
        group.separated = inSections && sectionsBefore;
        sectionsBefore ||= inSections;
        return;
      }
      if (child.tagName === 'MDS-SIDE-NAV-ITEM') (child as HTMLMdsSideNavItemElement).narrow = narrow;
    });
  };

  private readSlots = (): void => {
    this.hasPlatform = this.host.querySelector(':scope > [slot="platform"]') !== null;
    this.hasFoot = this.host.querySelector(':scope > [slot="foot"]') !== null;
  };

  private handleSlotChange = (): void => {
    this.readSlots();
    this.spread();
  };

  private recall = (): void => {
    if (this.memory !== 'local' || !this.collapsible) return;
    try {
      const stored = localStorage.getItem(sideNavMemoryKey);
      if (stored !== null) this.narrow = stored === 'true';
    } catch {
      // a browser that keeps no storage: the column starts as the product wrote it
    }
  };

  private remember = (): void => {
    if (this.memory !== 'local') return;
    try {
      localStorage.setItem(sideNavMemoryKey, String(!!this.narrow));
    } catch {
      // a browser that keeps no storage: the choice lasts as long as the page
    }
  };

  private toggleNarrow = (): void => {
    this.narrow = !this.narrow;
    this.remember();
    this.narrowChangeEvent.emit({ narrow: this.narrow });
  };

  private closeDrawer = (): void => {
    this.opened = false;
  };

  private renderColumn = () => {
    const narrow = this.isNarrow();
    const toggle = this.collapsible && !this.drawer;
    return (
      <div class={{ column: true, narrow, drawer: this.drawer }} id="column" part="column">
        <div class="head" part="head">
          <div class="name">
            <slot name="head" />
          </div>
          {toggle && (
            <mds-button
              aria-controls="column"
              aria-expanded={narrow ? 'false' : 'true'}
              class="toggle"
              icon={narrow ? mggShowSidebarLeft : mggHideSidebarLeft}
              id="toggle"
              onClick={this.toggleNarrow}
              tone="text"
              type="button"
              variant="dark"
            />
          )}
        </div>
        {toggle && (
          // out of the head: a box of the narrow head would break its words
          <mds-tooltip disable-auto-placement placement="right" relation="label" target="#toggle">
            {this.t.get(narrow ? 'widen' : 'narrow')}
          </mds-tooltip>
        )}
        <nav class="sections" aria-label={this.label || this.t.get('sections')} part="sections">
          <div class="scroll">
            <div class={{ platform: true, filled: this.hasPlatform }}>
              <div class="platform-list" role="list">
                <slot name="platform" onSlotchange={this.handleSlotChange} />
              </div>
              <mds-separator />
            </div>
            <div class="groups">
              <slot onSlotchange={this.handleSlotChange} />
            </div>
          </div>
          <div class={{ foot: true, filled: this.hasFoot }}>
            <slot name="foot" onSlotchange={this.handleSlotChange} />
          </div>
        </nav>
      </div>
    );
  };

  render() {
    // the animation preference of <html>, reflected on the host for the pref-animation sheet
    return (
      <Host
        // under the width of a tablet: the sheet takes the host out of the grid of the page
        drawer={this.drawer}
        onClick={this.handleClick}
        pref-animation={preferenceStore.state.animation}
      >
        {this.drawer ? (
          <mds-modal
            class="drawer"
            onMdsModalClose={this.closeDrawer}
            opened={this.opened}
            position="left"
          >
            {this.renderColumn()}
          </mds-modal>
        ) : (
          this.renderColumn()
        )}
      </Host>
    );
  }
}

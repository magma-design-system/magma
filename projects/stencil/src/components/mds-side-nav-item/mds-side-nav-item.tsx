import miBaselineExpandLess from '@icon/mi/baseline/expand-less.svg';
import miBaselineExpandMore from '@icon/mi/baseline/expand-more.svg';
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
import { currentOf } from '@common/aria';
import { ButtonCurrentType } from '@type/button';
import { MdsSideNavItemEventDetail } from './meta/event-detail';

/**
 * A link of `mds-side-nav`, with its icon, marked as current when it leads to the page on screen;
 * one that holds other `mds-side-nav-item` is a section with pages beneath, a button that opens
 * them under it, or in a menu beside its icon while the column is narrow.
 *
 * @parent mds-side-nav-group mds-side-nav-item mds-side-nav
 * @slot - The pages beneath the section, each an `mds-side-nav-item` without an icon
 * @part link - The `mds-button` of the row: the link, or the button that opens the pages beneath
 * @part pages - The list of the pages beneath the section
 */
@Component({
  tag: 'mds-side-nav-item',
  styleUrl: 'mds-side-nav-item.css',
  shadow: true,
})
export class MdsSideNavItem {
  @Element() host: HTMLMdsSideNavItemElement;

  /** Whether other `mds-side-nav-item` stand beneath it: it opens them instead of leading away */
  @State() hasPages = false;

  /**
   * The name of the link
   */
  @Prop({ reflect: true }) readonly label!: string;

  /**
   * The address the link leads to; a section with pages beneath follows none, it opens them
   */
  @Prop({ reflect: true }) readonly href?: string;

  /**
   * The icon of the link, outline (`mi/outline/...`): a row of the sections has one, a page
   * beneath a section none
   */
  @Prop() readonly icon?: string;

  /**
   * The icon of the link when it is current, filled (`mi/baseline/...`); without it, `icon`
   */
  @Prop() readonly iconCurrent?: string;

  /**
   * Whether the link leads to the page on screen (`current` or `"page"`), in the accent, or to
   * the section that holds it (`"section"`), in the tone of the others, as `mds-button`
   */
  @Prop({ reflect: true }) readonly current?: ButtonCurrentType;

  /**
   * The number of things waiting in the section, as the badge shows it (`12`, `99+`): a dot
   * while the column is narrow, and part of the name of the link
   */
  @Prop({ reflect: true }) readonly count?: string;

  /**
   * What the number counts, read after it in the name of the link: `count="12"` and
   * `count-label="da lavorare"` name it "Pratiche, 12 da lavorare"
   */
  @Prop() readonly countLabel?: string;

  /**
   * Whether the pages beneath the section are open; they open by themselves when one of them is
   * current
   */
  @Prop({ mutable: true, reflect: true }) expanded?: boolean = false;

  /**
   * @internal
   * Whether the column is narrow, set by `mds-side-nav`: the row shows its icon alone, its name
   * in a tooltip, its count as a dot, its pages in a menu beside it
   */
  @Prop({ reflect: true }) narrow?: boolean = false;

  /**
   * Emitted when the pages beneath the section open
   */
  @Event({ eventName: 'mdsSideNavItemExpand' }) expandEvent: EventEmitter<MdsSideNavItemEventDetail>;

  /**
   * Emitted when the pages beneath the section close
   */
  @Event({ eventName: 'mdsSideNavItemCollapse' })
  collapseEvent: EventEmitter<MdsSideNavItemEventDetail>;

  componentWillLoad(): void {
    this.readPages();
    if (!this.expanded && this.holdsCurrent()) this.expanded = true;
  }

  @Watch('expanded')
  expandedChanged(expanded: boolean): void {
    if (expanded) {
      this.expandEvent.emit({ element: this.host });
      return;
    }
    this.collapseEvent.emit({ element: this.host });
  }

  private pages = (): HTMLMdsSideNavItemElement[] =>
    Array.from(this.host.querySelectorAll<HTMLMdsSideNavItemElement>(':scope > mds-side-nav-item'));

  // a page not yet hydrated has its attribute only, a page set from a framework its property only
  private holdsCurrent = (): boolean =>
    this.pages().some((page) => currentOf(page.current ?? page.getAttribute('current')) !== undefined);

  private readPages = (): void => {
    this.hasPages = this.pages().length > 0;
  };

  private handleSlotChange = (): void => {
    this.readPages();
  };

  private toggle = (): void => {
    // narrow, the menu beside the icon opens the pages: mds-dropdown answers the click
    if (!this.hasPages || this.narrow) return;
    this.expanded = !this.expanded;
  };

  /** The name of the link with what its count says: "Pratiche, 12 da lavorare" */
  private fullName = (): string => {
    const count = this.count ?? '';
    if (count === '') return this.label;
    return `${this.label}, ${[count, this.countLabel ?? ''].join(' ').trim()}`;
  };

  private renderPages = () => {
    // a slot that waits for pages written later, to notice them
    if (!this.hasPages)
      return (
        <div hidden>
          <slot onSlotchange={this.handleSlotChange} />
        </div>
      );
    if (this.narrow) {
      return (
        <mds-dropdown
          aria-labelledby="pages-name"
          class="menu"
          placement="right-start"
          role="group"
          strategy="fixed"
          target="#link"
        >
          <div class="menu-content">
            <mds-text class="menu-name" id="pages-name" tag="p" typography="part">
              {this.label}
            </mds-text>
            <div class="menu-pages" role="list">
              <slot onSlotchange={this.handleSlotChange} />
            </div>
          </div>
        </mds-dropdown>
      );
    }
    return (
      <div class="pages" hidden={!this.expanded} id="pages" part="pages" role="list">
        <slot onSlotchange={this.handleSlotChange} />
      </div>
    );
  };

  render() {
    const current = currentOf(this.current);
    const name = this.fullName();
    const disclosure = this.hasPages && !this.narrow;
    const counted = (this.count ?? '') !== '';
    return (
      <Host
        role="listitem"
      >
        <div class="row">
          <mds-button
            aria-controls={disclosure ? 'pages' : undefined}
            aria-expanded={disclosure ? String(!!this.expanded) : undefined}
            aria-label={!this.narrow && name !== this.label ? name : undefined}
            class="link"
            current={this.current}
            href={this.hasPages ? undefined : this.href}
            icon={this.icon}
            icon-current={this.iconCurrent}
            id="link"
            label={this.narrow ? undefined : this.label}
            onClick={this.toggle}
            part="link"
            tone="text"
            type="button"
            variant={current === 'page' ? 'primary' : 'dark'}
          />
          {counted && !this.narrow && (
            <mds-badge aria-hidden="true" class="count" label={this.count} tone="weak" variant="dark" />
          )}
          {counted && this.narrow && <span aria-hidden="true" class="dot" />}
          {disclosure && (
            <mds-icon
              aria-hidden="true"
              class="arrow"
              name={this.expanded ? miBaselineExpandLess : miBaselineExpandMore}
            />
          )}
        </div>
        {this.narrow && (
          <mds-tooltip disable-auto-placement placement="right" relation="label" target="#link">
            {name}
          </mds-tooltip>
        )}
        {this.renderPages()}
      </Host>
    );
  }
}

import { Component, Element, Host, Prop, Watch, h } from '@stencil/core';
import { TypographyHeadingTagType } from '@type/text';

/**
 * A group of the sections of `mds-side-nav`, its links under a label; while the column is narrow
 * the label is read and not shown, and a line parts the group from the one before it.
 *
 * @parent mds-side-nav
 * @slot - The links of the group, each an `mds-side-nav-item`
 * @part label - The label of the group, a heading
 * @part list - The list of the links
 */
@Component({
  tag: 'mds-side-nav-group',
  styleUrl: 'mds-side-nav-group.css',
  shadow: true,
})
export class MdsSideNavGroup {
  @Element() host: HTMLMdsSideNavGroupElement;

  /**
   * The label of the group, a heading that names its list; a group without one is a plain list,
   * as the links of the foot
   */
  @Prop({ reflect: true }) readonly label?: string;

  /**
   * The level of the heading of `label` in the outline of the page
   */
  @Prop() readonly tag?: TypographyHeadingTagType = 'h2';

  /**
   * @internal
   * Whether the column is narrow, set by `mds-side-nav`: the label is read and not shown, and the
   * links show their icons alone
   */
  @Prop({ reflect: true }) narrow?: boolean = false;

  /**
   * @internal
   * Whether a group of the sections stands before this one, set by `mds-side-nav`: a line parts
   * them while the column is narrow
   */
  @Prop({ reflect: true }) separated?: boolean = false;

  componentDidLoad(): void {
    this.spread();
  }

  @Watch('narrow')
  narrowChanged(): void {
    this.spread();
  }

  // the links of the group follow the column, not the pages beneath one of them
  private spread = (): void => {
    this.host
      .querySelectorAll<HTMLMdsSideNavItemElement>(':scope > mds-side-nav-item')
      .forEach((item) => (item.narrow = !!this.narrow));
  };

  render() {
    const labelled = (this.label ?? '') !== '';
    return (
      <Host
      >
        {this.separated && <mds-separator class="separator" />}
        {labelled && (
          <mds-text class="label" id="label" part="label" tag={this.tag} typography="part">
            {this.label}
          </mds-text>
        )}
        <div
          aria-labelledby={labelled ? 'label' : undefined}
          class="list"
          part="list"
          role="list"
        >
          <slot onSlotchange={this.spread} />
        </div>
      </Host>
    );
  }
}

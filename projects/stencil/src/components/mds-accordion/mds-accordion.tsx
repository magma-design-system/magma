import { MdsAccordionItemEventDetail } from '@component/mds-accordion-item/meta/event-detail';
import { Component, Element, Event, EventEmitter, Host, Listen, Prop, h } from '@stencil/core';
import { MdsAccordionEventDetail } from './meta/event-detail';
import { preferenceStore } from '@common/preference';

/**
 * @slot - Add `mds-accordion-item` element/s.
 * @category structure
 * @density container
 */

@Component({
  tag: 'mds-accordion',
  styleUrl: 'mds-accordion.css',
  shadow: true,
})
export class MdsAccordion {
  @Element() private element: HTMLMdsAccordionElement;

  /**
   * Choose if multiple siblings can be selected simultaneously
   */
  @Prop() readonly multiple?: boolean = false;

  /**
   * Prevents the user from closing the currently open item, forcing at least one panel to stay expanded
   */
  @Prop() readonly disableClose?: boolean = false;

  /**
   * Emits when the component attribute selected is changed
   */
  @Event({ eventName: 'mdsAccordionChange' }) changedEvent: EventEmitter<MdsAccordionEventDetail>;

  private queryItems = (): NodeListOf<HTMLMdsAccordionItemElement> =>
    this.element.querySelectorAll<HTMLMdsAccordionItemElement>('mds-accordion-item');

  // An item keeps the id its author gave it, one without gets `item-<index>`, what the events of
  // the items reported before; the accordion tells the items apart by element, not by id. It used
  // to overwrite every id (#827)
  componentWillLoad(): void {
    const items = this.queryItems();
    items.forEach((item, key) => {
      if (item.id === '') item.id = `item-${key}`;
    });
    // what is open from the markup is the starting point, not a change
    this.announcedSelection = Array.from(items)
      .map((item, key) => (item.selected ? key : -1))
      .filter((key) => key !== -1)
      .toString();
  }

  // the open items as the last mdsAccordionChange announced them
  private announcedSelection?: string;

  /**
   * Announces the open items, once per change: closing the open item of a single accordion
   * announced nothing, and a click that disable-close turned down announced a change that did
   * not happen. `selected` is the index of the open item, or of the open items joined by
   * commas, and empty when none is open.
   */
  private announceSelection = (): void => {
    const items = this.queryItems();
    const selected = Array.from(items)
      .map((item, key) => (item.selected ? key : -1))
      .filter((key) => key !== -1)
      .toString();
    if (selected === this.announcedSelection) return;
    this.announcedSelection = selected;
    this.changedEvent.emit({ children: items, selected });
  };

  private changedChildrenHandler = (event: CustomEvent<MdsAccordionItemEventDetail>): void => {
    const items = this.queryItems();

    if (this.multiple) {
      if (this.disableClose && !event.detail.selected) {
        const isLastOpenItem = !Array.from(items).some(
          (item) => item !== event.target && item.selected,
        );
        if (isLastOpenItem) {
          const target = Array.from(items).find((item) => item === event.target);
          if (target) {
            target.selected = true;
          }
        }
      }
      this.announceSelection();
      return;
    }

    items.forEach((item) => {
      item.selected = item === event.target && (event.detail.selected || this.disableClose);
    });
    this.announceSelection();
  };

  @Listen('mdsAccordionItemSelect')
  selectedEventHandler(event: CustomEvent<MdsAccordionItemEventDetail>): void {
    this.changedChildrenHandler(event);
  }

  @Listen('mdsAccordionItemUnselect')
  unselectedEventHandler(event: CustomEvent<MdsAccordionItemEventDetail>): void {
    this.changedChildrenHandler(event);
  }

  render() {
    return (
      <Host
        pref-contrast={preferenceStore.state.contrast}
        pref-mode={preferenceStore.state.mode}
        pref-theme-scheme={preferenceStore.state['theme-scheme']}
      >
        <slot />
      </Host>
    );
  }
}

import { Component, Element, Event, EventEmitter, Host, h, Prop } from '@stencil/core';
import { preferenceStore } from '@common/preference';
import { MdsPaginatorEventDetail } from './meta/event-detail';
import miBaselineArrowBack from '@icon/mi/baseline/arrow-back.svg';
import miBaselineArrowForward from '@icon/mi/baseline/arrow-forward.svg';
import { Locale } from '@common/locale';
import localeEl from './meta/locale.el.json';
import localeEn from './meta/locale.en.json';
import localeEs from './meta/locale.es.json';
import localeIt from './meta/locale.it.json';

/**
 * @category navigation
 * @density control
 */
@Component({
  tag: 'mds-paginator',
  styleUrl: 'mds-paginator.css',
  shadow: true,
})
export class MdsPaginator {
  @Element() private element: HTMLMdsPaginatorElement;
  private t: Locale = new Locale({
    el: localeEl,
    en: localeEn,
    es: localeEs,
    it: localeIt,
  });

  /**
   * Specifies the number of total pages to be handled
   */
  @Prop() readonly pages: number = 0;

  /**
   * Specifies the current page selected in the paginator
   */
  @Prop({ mutable: true, reflect: true }) currentPage = 1;

  componentDidLoad(): void {
    setTimeout(() => {
      this.goToPage(this.currentPage);
    }, 10);
  }

  /**
   * Emits when a page is changed
   */
  @Event({ eventName: 'mdsPaginatorChange' })
  pageChangedEvent: EventEmitter<MdsPaginatorEventDetail>;

  private scrollPage = (index: number): void => {
    const elementIndex = index;
    const pagesElement = this.element.shadowRoot?.querySelector<HTMLDivElement>('.pages');
    const pagesItems =
      pagesElement?.querySelectorAll<HTMLMdsPaginatorItemElement>('mds-paginator-item');

    if (!pagesElement || !pagesItems) return;

    if (elementIndex < 0) {
      pagesElement.scrollLeft = 0;
      return;
    }

    if (elementIndex > pagesItems.length - 1) {
      const pageItem = pagesItems[pagesItems.length - 1];
      pagesElement.scrollLeft = pageItem.offsetLeft - pagesElement.offsetLeft;
      return;
    }

    const pageItem = pagesItems[elementIndex];
    pagesElement.scrollLeft =
      pageItem.offsetLeft -
      pagesElement.offsetLeft -
      pagesElement.offsetWidth / 2 +
      pageItem.offsetWidth / 2;
  };

  /**
   * The strip follows the focused item only when the focus comes from the keyboard.
   * On a pointer interaction the item receives focus on mousedown: scrolling the strip
   * at that moment moves the item away from under the pointer, the mouseup lands on
   * another element and the browser dispatches the click on their common ancestor
   * (the strip itself) instead of the item, so the page would never be selected.
   */
  private readonly isKeyboardFocus = (item: HTMLElement): boolean => {
    try {
      return item.matches(':focus-visible');
    } catch {
      return true;
    }
  };

  private readonly handleItemFocus = (ev: FocusEvent): void => {
    const item = ev.target as HTMLMdsPaginatorItemElement | null;
    if (!item || !this.isKeyboardFocus(item)) return;

    const pagesElement = this.element.shadowRoot?.querySelector<HTMLDivElement>('.pages');
    const pagesItems =
      pagesElement?.querySelectorAll<HTMLMdsPaginatorItemElement>('mds-paginator-item');
    if (!pagesItems) return;

    this.scrollPage(Array.from(pagesItems).indexOf(item));
  };

  private goToPage = (selectedPage: number, caller?: HTMLMdsPaginatorItemElement): void => {
    if (selectedPage < 1 || selectedPage > this.pages) {
      return;
    }
    this.currentPage = selectedPage;
    if (this.pages > 2) {
      this.scrollPage(this.currentPage - 2);
    }
    this.pageChangedEvent.emit({ page: this.currentPage, caller });
  };

  private readonly handlePrevClick = (event: MouseEvent): void => {
    this.goToPage(this.currentPage - 1, event.target as HTMLMdsPaginatorItemElement);
  };

  private readonly handleFirstClick = (event: MouseEvent): void => {
    this.goToPage(1, event.target as HTMLMdsPaginatorItemElement);
  };

  private readonly handlePageClick =
    (page: number) =>
    (event: MouseEvent): void => {
      this.goToPage(page, event.target as HTMLMdsPaginatorItemElement);
    };

  private readonly handleLastClick = (event: MouseEvent): void => {
    this.goToPage(this.pages, event.target as HTMLMdsPaginatorItemElement);
  };

  private readonly handleNextClick = (event: MouseEvent): void => {
    this.goToPage(this.currentPage + 1, event.target as HTMLMdsPaginatorItemElement);
  };

  render() {
    return (
      <Host
        pref-animation={preferenceStore.state.animation}
        pref-contrast={preferenceStore.state.contrast}
        pref-mode={preferenceStore.state.mode}
        pref-theme-scheme={preferenceStore.state['theme-scheme']}
      >
        {/* the arrows are icon-only buttons: named in the page language */}
        <mds-paginator-item
          aria-label={this.t.get('previousPage')}
          class="item-icon"
          icon={miBaselineArrowBack}
          disabled={this.currentPage === 1}
          onClick={this.handlePrevClick}
        />
        {this.pages > 0 && (
          <mds-paginator-item
            class="item-first"
            selected={this.currentPage === 1}
            onClick={this.handleFirstClick}
          >
            1
          </mds-paginator-item>
        )}
        {this.pages > 2 && (
          <div class="pages">
            {Array.from(Array(this.pages - 2).keys()).map((i) => (
              <mds-paginator-item
                key={i}
                class="item"
                selected={this.currentPage === i + 2}
                onClick={this.handlePageClick(i + 2)}
                onFocus={this.handleItemFocus}
              >
                {i + 2}
              </mds-paginator-item>
            ))}
          </div>
        )}
        {this.pages > 1 && (
          <mds-paginator-item
            class="item-last"
            selected={this.currentPage === this.pages}
            onClick={this.handleLastClick}
          >
            {this.pages}
          </mds-paginator-item>
        )}
        <mds-paginator-item
          aria-label={this.t.get('nextPage')}
          class="item-icon"
          icon={miBaselineArrowForward}
          disabled={this.currentPage === this.pages}
          onClick={this.handleNextClick}
        />
      </Host>
    );
  }
}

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
import { hasChildWithSlot } from '@common/slot';
import clsx from 'clsx';
import miBaselineKeyboardArrowRight from '@icon/mi/baseline/keyboard-arrow-right.svg';
import { KeyboardManager } from '@common/keyboard-manager';
import { preferenceStore } from '@common/preference';

/**
 * @slot - Add `text string`, `HTML elements` or `components` to this slot.
 * @slot action - Add `HTML elements` or `components`, it is **recommended** to use `mds-button` element.
 * @slot icon - Insert an icon image, it can be `HTML elements` or `components`, it is **recommended** to add `mds-icon` element.
 * @slot title - Add a `text string`, `HTML elements` or `components`, it is **recommended** to use `mds-text` element.
 * @part header - The header of the component
 * @part title - The title of the component
 * @part content - The content wrapper of the default and `action` slots
 * @category structure
 * @density container
 */

@Component({
  tag: 'mds-details',
  styleUrl: 'mds-details.css',
  shadow: true,
})
export class MdsDetails {
  @Element() private host: HTMLMdsDetailsElement;
  @State() isOpened: boolean;
  @State() hasIcon: boolean = true;
  private km = new KeyboardManager();
  /**
   * Specifies if the component is opened
   */
  @Prop({ mutable: true, reflect: true }) opened = false;

  /**
   * Emits when the component is opened
   */
  @Event({ eventName: 'mdsDetailsChange' }) changedEvent: EventEmitter<boolean>;

  @Watch('opened')
  validateOpened(newValue: boolean): void {
    this.isOpened = newValue;
  }

  // the user's toggle writes `opened` too, so property and attribute say what the eye sees and a
  // later assignment of the other value opens or closes it
  private setOpened = (opened: boolean): void => {
    this.opened = opened;
    this.isOpened = opened;
  };

  componentWillLoad(): void {
    this.isOpened = this.opened;
    this.checkIcon();
  }

  componentDidLoad(): void {
    const header = this.host.shadowRoot?.querySelector('.header') as HTMLElement;
    this.km.addElement(header);
    this.km.attachClickBehavior('element', { space: true });
  }

  // a details moved in the page is disconnected and connected again, without loading again
  connectedCallback(): void {
    this.km.attachClickBehavior('element', { space: true });
  }

  disconnectedCallback(): void {
    this.km.detachClickBehavior();
  }

  private toggle = () => {
    this.setOpened(!this.isOpened);
    this.changedEvent.emit(this.isOpened);
  };

  private checkIcon = (): void => {
    this.hasIcon = hasChildWithSlot(this.host, 'icon');
  };

  private onSlotChangeHandler = (): void => {
    this.checkIcon();
  };

  render() {
    return (
      <Host
        pref-animation={preferenceStore.state.animation}
        pref-contrast={preferenceStore.state.contrast}
      >
        <div class={clsx('icon', this.hasIcon ? '' : 'icon--hidden')} onClick={this.toggle}>
          <slot name="icon" onSlotchange={this.onSlotChangeHandler} />
        </div>
        <div class="content">
          <div
            class="header"
            part="header"
            role="button"
            aria-expanded={this.isOpened ? 'true' : 'false'}
            tabindex="0"
            onClick={this.toggle}
          >
            <div class="title" part="title">
              <slot name="title" />
            </div>
            <i
              class={clsx('helper-icon', this.isOpened && 'opened')}
              innerHTML={miBaselineKeyboardArrowRight}
            />
          </div>
          <div class={clsx('details', this.isOpened && 'opened')}>
            <div class="content-expander" part="content">
              <slot />
              <div class="actions">
                <slot name="action" />
              </div>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}

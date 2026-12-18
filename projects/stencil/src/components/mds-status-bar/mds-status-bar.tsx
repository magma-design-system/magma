import { Component, Host, h, Prop, Element, Watch, Method } from '@stencil/core';
import { ModalOverflowType } from 'src/components';
import { StatusBarPositionType } from './meta/types';
import { preferenceStore } from '@common/preference';

/**
 * @slot - Add `HTML elements` or `components`, it is **recommended** to use `mds-button` element.
 * @part actions - Selects the `actions` container element wrapped in shadowDOM.
 * @part status-bar - Selects the `status-bar` window component wrapped in shadowDOM.
 * @part status-bar-area - Selects the `status-bar-area` which wraps `status-bar` element with darker area in shadowDOM.
 * @category actions
 * @density container
 */

@Component({
  tag: 'mds-status-bar',
  styleUrl: 'mds-status-bar.css',
  shadow: true,
})
export class MdsStatusBar {
  @Element() host: HTMLMdsStatusBarElement;

  /**
   * Specifies the description near the slotted actions
   */
  @Prop({ reflect: true }) readonly description?: string;

  /**
   * Specifies if the component prevents the body from scrolling when modal window is opened
   */
  @Prop({ reflect: true }) readonly overflow: ModalOverflowType = 'manual';

  /**
   * Specifies the position of the status bar
   */
  @Prop({ reflect: true }) readonly position: StatusBarPositionType = 'bottom-right';

  /**
   * Specifies if the component is visible
   */
  @Prop({ reflect: true, mutable: true }) visible?: boolean;

  @Watch('visible')
  handleVisbilityProp(newValue?: boolean): void {
    if (newValue === false) {
      this.visible = undefined;
    }
  }

  /**
   * Hides the status bar.
   */
  @Method()
  async hide(): Promise<void> {
    this.visible = undefined;
  }

  // the modal closes itself too (a swipe): the bar follows it
  private handleModalClose = (): void => {
    this.visible = undefined;
  };

  render() {
    return (
      <Host
        pref-consumption={preferenceStore.state.consumption}
        pref-contrast={preferenceStore.state.contrast}
        pref-mode={preferenceStore.state.mode}
        pref-theme-scheme={preferenceStore.state['theme-scheme']}
      >
        {/* the bar leaves the page usable: the modal must be born without a backdrop, or a
         * bar visible at load opens a modal dialog that makes the page inert */}
        <mds-modal
          class="modal"
          hideBackdrop={true}
          onMdsModalClose={this.handleModalClose}
          opened={this.visible}
          position={this.position}
          animation="custom"
          overflow={this.overflow}
        >
          <div class="status-bar-area" part="status-bar-area" slot="window">
            <div class="status-bar" part="status-bar">
              {this.description && (
                <mds-text typography="caption" class="description">
                  {this.description}
                </mds-text>
              )}
              <div class="actions" part="actions">
                <slot></slot>
              </div>
            </div>
          </div>
        </mds-modal>
      </Host>
    );
  }
}

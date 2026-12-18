import { Component, Host, h, Prop, Watch } from '@stencil/core';
import { preferenceStore } from '@common/preference';
import awaitIcon from './assets/await-rounded.svg';

/**
 * @category feedback
 * @density marker
 */
@Component({
  tag: 'mds-spinner',
  styleUrl: 'mds-spinner.css',
  shadow: true,
})
export class MdsSpinner {
  /**
   * Specifies if the animation is running or not, it's required for performance reasons
   */
  @Prop({ reflect: true, mutable: true }) running?: boolean = false;

  @Watch('running')
  handleRunning(newValue?: boolean): void {
    if (newValue === false) {
      this.running = undefined;
    }
  }

  render() {
    return (
      <Host
        pref-animation={preferenceStore.state.animation}
        pref-contrast={preferenceStore.state.contrast}
      >
        <i class="await-icon" innerHTML={awaitIcon} />
      </Host>
    );
  }
}

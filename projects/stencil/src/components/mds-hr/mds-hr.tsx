import { Component, Host, h } from '@stencil/core';
import { preferenceStore } from '@common/preference';

/**
 * @category structure
 * @density none
 */
@Component({
  tag: 'mds-hr',
  styleUrl: 'mds-hr.css',
  shadow: true,
})
export class MdsHr {
  render() {
    return (
      <Host
        pref-mode={preferenceStore.state.mode}
        pref-theme-scheme={preferenceStore.state['theme-scheme']}
      />
    );
  }
}

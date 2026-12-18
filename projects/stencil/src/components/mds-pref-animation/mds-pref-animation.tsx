import { Component, Host, Event, EventEmitter, h, Prop, Watch } from '@stencil/core';
import miOutlineCircle from '@icon/mi/outline/circle.svg';
import miBaselineAnimation from '@icon/mi/baseline/animation.svg';
import miBaselineSettings from '@icon/mi/baseline/settings.svg';
import { MdsPrefChangeEventDetail } from '@event/preference';
import { Locale } from '@common/locale';
import { preferenceStore } from '@common/preference';
import localeEl from './meta/locale.el.json';
import localeEn from './meta/locale.en.json';
import localeEs from './meta/locale.es.json';
import localeIt from './meta/locale.it.json';
import { AnimationModeType } from './meta/types';
import { TabSizeType } from '@type/button';

/**
 * @category preferences
 * @density control
 */
@Component({
  tag: 'mds-pref-animation',
  styleUrl: 'mds-pref-animation.css',
  shadow: true,
})
export class MdsPrefAnimation {
  private readonly localStorageAlias: string = 'mdsPrefAnimation';
  private readonly customPropertyAlias: string = '--magma-pref-animation';
  private readonly defaultMode: AnimationModeType = 'system';
  private syncingFromStore: boolean = false;
  // the animation this instance applied last, or followed from another one
  private appliedMode?: AnimationModeType;
  private unsubscribeStore?: () => void;

  private readonly t: Locale = new Locale({
    el: localeEl,
    en: localeEn,
    es: localeEs,
    it: localeIt,
  });

  /**
   * Sets the size of the component items nested inside it
   */
  @Prop({ reflect: true }) readonly size?: TabSizeType;

  /**
   * Specifies the preference mode
   */
  @Prop({ mutable: true, reflect: true }) mode?: AnimationModeType;

  /**
   * Emits when the component is triggered
   */
  @Event({ eventName: 'mdsPrefChange' }) prefChangeEvent: EventEmitter<MdsPrefChangeEventDetail>;

  private readonly animation = {
    reduce: {
      selector: 'pref-animation-reduce',
      label: 'animationDisabled',
    },
    system: {
      selector: 'pref-animation-system',
      label: 'systemSettings',
    },
    'no-preference': {
      selector: 'pref-animation-no-preference',
      label: 'animationEnabled',
    },
  };

  private readonly isMode = (mode?: string | null): mode is AnimationModeType =>
    mode != null && {}.hasOwnProperty.call(this.animation, mode);

  private readonly warnInvalidMode = (mode: string): void => {
    console.warn(
      `mds-pref-animation: ignoring the invalid mode "${mode}", use one of: ${Object.keys(this.animation).join(', ')}`,
    );
  };

  // Applied once, on load, then mirrored from the shared store (see mds-pref-mode). A mode
  // outside the union is ignored, and one an earlier page left in the storage is dropped: it was
  // applied, threw, and broke every following load too (#825)
  componentWillLoad(): void {
    if (this.mode != null && !this.isMode(this.mode)) this.warnInvalidMode(this.mode);
    const stored = localStorage.getItem(this.localStorageAlias);
    if (stored !== null && !this.isMode(stored)) localStorage.removeItem(this.localStorageAlias);
    this.setAnimation([this.mode, stored].find(this.isMode) ?? this.defaultMode);
  }

  connectedCallback(): void {
    this.unsubscribeStore = preferenceStore.onChange('animation', this.syncAnimation);
  }

  disconnectedCallback(): void {
    this.unsubscribeStore?.();
  }

  /**
   * Follows an animation applied elsewhere (another instance, or a writer of the
   * `<html>` classes) without applying it again: no event, no storage write.
   */
  private readonly syncAnimation = (mode?: string): void => {
    if (mode === undefined || mode === this.mode) {
      return;
    }
    this.syncingFromStore = true;
    this.mode = mode as AnimationModeType;
    this.appliedMode = mode as AnimationModeType;
    this.syncingFromStore = false;
  };

  /**
   * Applies a animation once per change, and announces it once applied: the `mode` watcher
   * calls this again for the value it has just been given, which used to emit a second
   * mdsPrefChange, and the first application, the one of load, is no change to announce.
   */
  private readonly setAnimation = (mode: AnimationModeType): void => {
    if (mode === this.appliedMode) {
      this.mode = mode;
      return;
    }
    const isFirstApplication = this.appliedMode === undefined;
    this.appliedMode = mode;
    this.mode = mode;
    localStorage.setItem(this.localStorageAlias, this.mode);
    if (typeof document !== 'undefined') {
      const element = document.querySelector('html');

      for (const key in this.animation) {
        if ({}.hasOwnProperty.call(this.animation, key)) {
          element?.classList.remove(this.animation[key].selector);
        }
      }
      element?.classList.add(this.animation[this.mode].selector);
      element?.style.setProperty(this.customPropertyAlias, this.mode);
    }
    preferenceStore.state.animation = mode;
    if (!isFirstApplication) {
      this.prefChangeEvent.emit({ preference: 'animation' });
    }
  };

  @Watch('mode')
  modeChanged(newValue: AnimationModeType): void {
    if (this.syncingFromStore) {
      return;
    }
    // a mode outside the union, or the attribute removed, is not applied: the instance goes back
    // to the animation of the page
    if (!this.isMode(newValue)) {
      if (newValue != null) this.warnInvalidMode(newValue);
      this.syncAnimation(preferenceStore.state.animation);
      return;
    }
    this.setAnimation(newValue);
  }

  private readonly handleModeClick = (mode: AnimationModeType) => (): void => {
    this.setAnimation(mode);
  };

  render() {
    return (
      <Host pref-contrast={preferenceStore.state.contrast}>
        <mds-text class="info" typography="caption">
          <b>{this.t.get('label')}</b>{' '}
          {this.t.get(this.animation[this.mode ?? this.defaultMode].label)}
        </mds-text>
        <mds-tab fill size={this.size}>
          <mds-tab-item
            selected={this.mode === 'reduce'}
            onClick={this.handleModeClick('reduce')}
            class="item item--reduce"
            icon={miOutlineCircle}
            title={this.t.get(this.animation.reduce.label)}
          ></mds-tab-item>
          <mds-tab-item
            selected={this.mode === 'system'}
            onClick={this.handleModeClick('system')}
            class="item item--system"
            icon={miBaselineSettings}
            title={this.t.get(this.animation.system.label)}
          ></mds-tab-item>
          <mds-tab-item
            selected={this.mode === 'no-preference'}
            onClick={this.handleModeClick('no-preference')}
            class="item item--no-preference"
            icon={miBaselineAnimation}
            title={this.t.get(this.animation['no-preference'].label)}
          ></mds-tab-item>
        </mds-tab>
      </Host>
    );
  }
}

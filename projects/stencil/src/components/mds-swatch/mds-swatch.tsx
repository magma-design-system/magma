import { Component, Host, Prop, h } from '@stencil/core';
import { Locale } from '@common/locale';
import { preferenceStore } from '@common/preference';
import { SwatchShapeType, SwatchSizeType } from './meta/types';
import localeEl from './meta/locale.el.json';
import localeEn from './meta/locale.en.json';
import localeEs from './meta/locale.es.json';
import localeIt from './meta/locale.it.json';

/**
 * A small marker of one colour, the colour of a value of the product (a family, a category, a
 * step of a palette): named for assistive technology by its label and its value, with an inset
 * edge that keeps it visible on any surface, whatever its colour.
 *
 * @category tags
 * @density marker
 */
@Component({
  tag: 'mds-swatch',
  styleUrl: 'mds-swatch.css',
  shadow: true,
})
export class MdsSwatch {
  private t: Locale = new Locale({
    el: localeEl,
    en: localeEn,
    es: localeEs,
    it: localeIt,
  });

  /**
   * The colour the swatch draws, any CSS colour (`#2f6fd0`, `rgb(47 111 208)`,
   * `oklch(55% 0.2 260)`): a value of the product, drawn as it is given in every mode and theme.
   * It is the second half of the accessible name. Without one, or with a value that is not a
   * colour, the swatch draws its edge alone and its name says it has no colour.
   * @example '#2f6fd0'
   */
  @Prop() readonly color?: string;

  /**
   * The name of the colour (`fondo`, `kaolin`), the first half of the accessible name: the swatch
   * is announced as an image named by the label and the value, `fondo #ffffff`. Without a label
   * the value alone names it.
   * @example 'fondo'
   */
  @Prop() readonly label?: string;

  /**
   * The shape of the swatch: `circle`, or `square`, the square with the rounded corners of the
   * markers.
   */
  @Prop({ reflect: true }) readonly shape?: SwatchShapeType = 'circle';

  /**
   * The size of the swatch, from the markers: `sm`, `md` (the size of the glyph of an icon in
   * running text), `lg`.
   */
  @Prop({ reflect: true }) readonly size?: SwatchSizeType = 'md';

  /**
   * Shows the accessible name in a tooltip while the pointer is over the swatch or the keyboard
   * focuses it: the swatch enters the order of the keyboard, so the tooltip is reached by both,
   * and its target grows to 24px around the drawing, with the room to keep it apart from the next.
   */
  @Prop({ reflect: true }) readonly tooltip?: boolean = false;

  /**
   * The colour as given, or nothing for a value no browser reads as a colour: what the swatch
   * draws is what its name says. The hydrate build of the server has no `CSS`: it keeps the value.
   */
  private colorValue = (): string => {
    const color = this.color?.trim() ?? '';
    if (color === '') return '';
    if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return color;
    return CSS.supports('color', color) ? color : '';
  };

  /**
   * The accessible name: the label, then the value (`fondo #ffffff`, as the swatches of the studio
   * say it, #1628), or the words that say it has no colour. A value read from a custom property
   * (`var(--brand)`) is no value a person reads: the label stands alone when there is one.
   */
  private accessibleName = (color: string): string => {
    const label = this.label?.trim() ?? '';
    if (color === '') return [label, this.t.get('noColor')].filter(Boolean).join(' ');
    if (label !== '' && /\bvar\(/i.test(color)) return label;
    return [label, color].filter(Boolean).join(' ');
  };

  render() {
    const color = this.colorValue();
    const name = this.accessibleName(color);
    return (
      // the colour is the background of the host, under its inset edge: one element is enough,
      // since an inset shadow is painted above the background of its own element (#1627). The
      // value goes through a custom property, which takes any text, so a value that stops being a
      // colour leaves the background empty instead of keeping the last colour drawn. Only the
      // animation preference is reflected: the edge follows the mode and the contrast from :root,
      // and the colour is drawn as given
      <Host
        pref-animation={preferenceStore.state.animation}
        style={color !== '' ? { '--private-swatch-color': color } : {}}
      >
        {/* the name, and the focus with the tooltip, on a layer as large as the host, with no
            paint of its own: it covers neither the colour nor the edge */}
        <span
          aria-label={name}
          class="name"
          role="img"
          tabindex={this.tooltip ? '0' : undefined}
        ></span>
        {this.tooltip && (
          <mds-tooltip relation="label" target=".name">
            {name}
          </mds-tooltip>
        )}
      </Host>
    );
  }
}

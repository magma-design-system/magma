import { render } from '@stencil/vitest';
import { userEvent } from 'vitest/browser';
import { hostOpacityBeforeHydration, settledStyle } from '@test/fouc';
import { useLanguage } from '@test/language';

// How to write the tests of a component (Vitest, @stencil/vitest): projects/stencil/HOWTO.md.
// mds-swatch (#1628): a marker of one colour, named by its label and its value, with the inset
// edge of #1627.

const component = async (html: string): Promise<HTMLMdsSwatchElement> => {
  const { root } = await render<HTMLMdsSwatchElement>(html);
  await vi.waitFor(() => expect(root).toHaveAttribute('hydrated'));
  return root;
};

/** The element that carries the name, the role and, with the tooltip, the focus. */
const nameOf = (host: HTMLElement): HTMLElement =>
  host.shadowRoot!.querySelector<HTMLElement>('.name')!;

const tooltipOf = (host: HTMLElement): HTMLMdsTooltipElement | null =>
  host.shadowRoot!.querySelector('mds-tooltip');

describe('mds-swatch', () => {
  describe('the name', () => {
    it('is an image named by the label and the value', async () => {
      const swatch = await component('<mds-swatch color="#ffffff" label="fondo"></mds-swatch>');

      expect(nameOf(swatch)).toEqualAttribute('role', 'img');
      expect(nameOf(swatch)).toEqualAttribute('aria-label', 'fondo #ffffff');
    });

    it('is the value alone without a label', async () => {
      const swatch = await component('<mds-swatch color="oklch(70% 0.19 50)"></mds-swatch>');

      expect(nameOf(swatch)).toEqualAttribute('aria-label', 'oklch(70% 0.19 50)');
    });

    it('is the label alone for a colour read from a custom property', async () => {
      const named = await component(
        '<mds-swatch color="var(--brand)" label="brand" style="--brand: #2f6fd0"></mds-swatch>',
      );
      const unnamed = await component(
        '<mds-swatch color="var(--brand)" style="--brand: #2f6fd0"></mds-swatch>',
      );

      expect(nameOf(named)).toEqualAttribute('aria-label', 'brand');
      // without a label the value is all there is to say
      expect(nameOf(unnamed)).toEqualAttribute('aria-label', 'var(--brand)');
    });

    it('says the swatch has no colour, without one or with a value that is not one', async () => {
      const empty = await component('<mds-swatch label="fondo"></mds-swatch>');
      const wrong = await component('<mds-swatch label="fondo" color="not-a-colour"></mds-swatch>');
      const none = await component('<mds-swatch></mds-swatch>');

      expect(nameOf(empty)).toEqualAttribute('aria-label', 'fondo no colour');
      expect(nameOf(wrong)).toEqualAttribute('aria-label', 'fondo no colour');
      expect(nameOf(none)).toEqualAttribute('aria-label', 'no colour');
    });

    it('follows a new label and a new colour', async () => {
      const swatch = await component('<mds-swatch color="#ffffff" label="fondo"></mds-swatch>');

      swatch.label = 'testo';
      swatch.color = '#050505';
      await vi.waitFor(() =>
        expect(nameOf(swatch)).toEqualAttribute('aria-label', 'testo #050505'),
      );
    });

    describe('in the language of the page', () => {
      useLanguage('it');

      it('says it has no colour in Italian', async () => {
        const swatch = await component('<mds-swatch label="fondo"></mds-swatch>');

        expect(nameOf(swatch)).toEqualAttribute('aria-label', 'fondo nessun colore');
      });
    });
  });

  describe('the colour and the edge', () => {
    it('draws the colour as the background of the host', async () => {
      const swatch = await component('<mds-swatch color="#2f6fd0"></mds-swatch>');

      expect((await settledStyle(swatch)).backgroundColor).toBe('rgb(47, 111, 208)');
    });

    it('draws a colour read from a custom property of the page', async () => {
      const swatch = await component(
        '<mds-swatch color="var(--brand)" style="--brand: rgb(1, 2, 3)"></mds-swatch>',
      );

      expect((await settledStyle(swatch)).backgroundColor).toBe('rgb(1, 2, 3)');
    });

    // the edge is the inset shadow of the host, over its own colour (#1627)
    it('draws its edge inside the box, over the colour', async () => {
      const swatch = await component('<mds-swatch color="#ffffff"></mds-swatch>');

      const { boxShadow } = await settledStyle(swatch);
      expect(boxShadow).toContain('inset');
      expect(boxShadow).not.toBe('none');
      // the layer of the name paints nothing over them
      const name = getComputedStyle(nameOf(swatch));
      expect(name.backgroundColor).toBe('rgba(0, 0, 0, 0)');
      expect(name.boxShadow).toBe('none');
    });

    it('draws the edge alone without a colour, or with a value that is not one', async () => {
      for (const markup of [
        '<mds-swatch></mds-swatch>',
        '<mds-swatch color="nope"></mds-swatch>',
      ]) {
        const swatch = await component(markup);
        const style = await settledStyle(swatch);

        expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
        expect(style.boxShadow).toContain('inset');
      }
    });

    // a value set as a style is dropped when it is not a colour, and the last colour stays
    it('empties the background when the colour stops being one', async () => {
      const swatch = await component('<mds-swatch color="#ff0000"></mds-swatch>');
      expect((await settledStyle(swatch)).backgroundColor).toBe('rgb(255, 0, 0)');

      swatch.color = '#00ff00';
      await vi.waitFor(async () =>
        expect((await settledStyle(swatch)).backgroundColor).toBe('rgb(0, 255, 0)'),
      );

      swatch.color = 'not-a-colour';
      await vi.waitFor(async () =>
        expect((await settledStyle(swatch)).backgroundColor).toBe('rgba(0, 0, 0, 0)'),
      );

      swatch.color = undefined;
      await vi.waitFor(async () =>
        expect((await settledStyle(swatch)).backgroundColor).toBe('rgba(0, 0, 0, 0)'),
      );
    });
  });

  describe('the size and the shape', () => {
    it.each([
      { size: 'sm', side: 12 },
      { size: 'md', side: 16 },
      { size: 'lg', side: 24 },
    ])('is $side px wide and tall at $size', async ({ size, side }) => {
      const swatch = await component(`<mds-swatch color="#2f6fd0" size="${size}"></mds-swatch>`);

      const { width, height } = swatch.getBoundingClientRect();
      expect(width).toBe(side);
      expect(height).toBe(side);
    });

    it('is md by default', async () => {
      const swatch = await component('<mds-swatch color="#2f6fd0"></mds-swatch>');

      expect(swatch.size).toBe('md');
      expect(swatch.getBoundingClientRect().width).toBe(16);
    });

    // one at a time: a new render takes the previous element out of the page, and an element out
    // of the page has no computed style
    it('is a circle by default, a square with rounded corners as square', async () => {
      const circle = await component('<mds-swatch color="#2f6fd0" size="lg"></mds-swatch>');
      expect(circle.shape).toBe('circle');
      // a radius at least half the side draws a circle
      const circleRadius = parseFloat((await settledStyle(circle)).borderTopLeftRadius);
      expect(circleRadius).toBeGreaterThanOrEqual(12);

      const square = await component(
        '<mds-swatch color="#2f6fd0" size="lg" shape="square"></mds-swatch>',
      );
      const squareRadius = parseFloat((await settledStyle(square)).borderTopLeftRadius);
      expect(squareRadius).toBeGreaterThan(0);
      expect(squareRadius).toBeLessThan(12);
    });

    it('does not shrink in a row too narrow for it', async () => {
      const { root } = await render(
        '<div style="display: flex; width: 4px"><mds-swatch color="#2f6fd0"></mds-swatch><mds-swatch color="#a89586"></mds-swatch></div>',
      );
      const swatches = [...root.querySelectorAll('mds-swatch')];
      await vi.waitFor(() =>
        swatches.forEach((swatch) => expect(swatch).toHaveAttribute('hydrated')),
      );

      swatches.forEach((swatch) => expect(swatch.getBoundingClientRect().width).toBe(16));
    });
  });

  describe('the tooltip', () => {
    it('is not there by default, and the swatch is out of the order of the keyboard', async () => {
      const swatch = await component('<mds-swatch color="#ffffff" label="fondo"></mds-swatch>');

      expect(tooltipOf(swatch)).toBeNull();
      expect(nameOf(swatch).tabIndex).toBe(-1);
      expect(nameOf(swatch)).not.toHaveAttribute('tabindex');
    });

    it('shows the name, and puts the swatch in the order of the keyboard', async () => {
      const swatch = await component(
        '<mds-swatch color="#ffffff" label="fondo" tooltip></mds-swatch>',
      );

      expect(tooltipOf(swatch)).not.toBeNull();
      expect(tooltipOf(swatch)!.textContent).toBe('fondo #ffffff');
      expect(nameOf(swatch)).toEqualAttribute('tabindex', '0');
      // the tooltip holds the name the swatch already has: it labels it, it does not repeat it
      expect(tooltipOf(swatch)).toEqualAttribute('relation', 'label');
    });

    it('opens when the keyboard reaches the swatch', async () => {
      const { root } = await render(
        '<div><button>before</button><mds-swatch color="#ffffff" label="fondo" tooltip></mds-swatch></div>',
      );
      const swatch = root.querySelector<HTMLMdsSwatchElement>('mds-swatch')!;
      await vi.waitFor(() => expect(tooltipOf(swatch)).toHaveAttribute('hydrated'));

      root.querySelector('button')!.focus();
      await userEvent.keyboard('{Tab}');

      expect(swatch.shadowRoot!.activeElement).toBe(nameOf(swatch));
      await vi.waitFor(() => expect(tooltipOf(swatch)!.visible).toBe(true));
    });

    it('opens when the pointer is over the swatch', async () => {
      const swatch = await component(
        '<mds-swatch color="#ffffff" label="fondo" tooltip size="lg"></mds-swatch>',
      );
      await vi.waitFor(() => expect(tooltipOf(swatch)).toHaveAttribute('hydrated'));

      await userEvent.hover(nameOf(swatch));

      await vi.waitFor(() => expect(tooltipOf(swatch)!.visible).toBe(true));
    });

    // a target of at least 24px (WCAG 2.5.8), the drawing as large as before, the targets of a
    // row apart from each other (the audit of 2026-12-01)
    it('makes a target of 24px around the drawing, apart from the next one', async () => {
      const { root } = await render(
        '<div style="display: flex; gap: 4px"><mds-swatch color="#ffffff" label="a" size="sm" tooltip></mds-swatch><mds-swatch color="#000000" label="b" size="sm" tooltip></mds-swatch><mds-swatch color="#2f6fd0" label="c" size="md"></mds-swatch></div>',
      );
      const [first, second, plain] = [...root.querySelectorAll<HTMLMdsSwatchElement>('mds-swatch')];
      await vi.waitFor(() =>
        [first, second, plain].forEach((swatch) => expect(swatch).toHaveAttribute('hydrated')),
      );

      const drawing = first.getBoundingClientRect();
      const target = nameOf(first).getBoundingClientRect();
      expect(drawing.width).toBe(12);
      expect(target.width).toBe(24);
      expect(target.height).toBe(24);
      // centred on the drawing
      expect(target.left + target.width / 2).toBe(drawing.left + drawing.width / 2);
      expect(target.top + target.height / 2).toBe(drawing.top + drawing.height / 2);
      // the next target starts after this one ends
      expect(nameOf(second).getBoundingClientRect().left).toBeGreaterThanOrEqual(target.right);
      // without a tooltip the target is the drawing
      expect(nameOf(plain).getBoundingClientRect().width).toBe(16);
      expect(getComputedStyle(plain).marginLeft).toBe('0px');
    });

    it('goes away when tooltip is turned off', async () => {
      const swatch = await component(
        '<mds-swatch color="#ffffff" label="fondo" tooltip></mds-swatch>',
      );

      swatch.tooltip = false;
      await vi.waitFor(() => expect(tooltipOf(swatch)).toBeNull());
      expect(nameOf(swatch)).not.toHaveAttribute('tabindex');
    });
  });

  // the design decisions are custom properties on :host (SPEC.md, "The design decisions on
  // :host"): a value set on the element reaches the rules that read it
  it('takes its design decisions from the knobs on :host', async () => {
    const swatch = await component('<mds-swatch color="#2f6fd0"></mds-swatch>');

    swatch.style.setProperty('--mds-swatch-radius', '7px');
    swatch.style.setProperty('--mds-swatch-shadow', 'none');

    const style = await settledStyle(swatch);
    expect(style.borderTopLeftRadius).toBe('7px');
    expect(style.boxShadow).toBe('none');
  });

  it('stays hidden until it hydrates', async () => {
    const swatch = await component('<mds-swatch color="#2f6fd0"></mds-swatch>');

    expect(await hostOpacityBeforeHydration(swatch)).toBe('0');
  });
});

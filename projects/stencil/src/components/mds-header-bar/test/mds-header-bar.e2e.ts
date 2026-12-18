import { render, vi } from '@stencil/vitest';
import { useLanguage } from '@test/language';
import { describeConditionalSlot } from '@test/slot';
import { page } from 'vitest/browser';

describe('mds-header-bar', () => {
  it('renders', async () => {
    const { root } = await render('<mds-header-bar><span>Logo</span></mds-header-bar>');

    expect(root).toHaveAttribute('hydrated');
  });

  describeConditionalSlot({
    html: '<mds-header-bar><span>Logo</span></mds-header-bar>',
    slot: 'nav',
    region: '.nav',
  });

  it('opens and closes the menu of its mds-header with setOpened', async () => {
    const { root, waitForChanges } = await render(
      '<mds-header><mds-header-bar><span>Logo</span></mds-header-bar><div slot="menu">Menu</div></mds-header>',
    );
    const bar = root.querySelector('mds-header-bar')!;
    const modal = root.shadowRoot!.querySelector('mds-modal')!;

    await bar.setOpened(true);
    await waitForChanges();
    expect(modal.opened).toBe(true);

    await bar.setOpened(false);
    await waitForChanges();
    expect(modal.opened).toBeFalsy();
  });
});

// #1189 widths/page: the content of the bar starts where the content of a page-frame does, and a
// theme that moves the page moves the bar with it
describe('mds-header-bar on the frame of the page', () => {
  const content = async (): Promise<DOMRect> => {
    const { root } = await render('<mds-header-bar><span>Logo</span></mds-header-bar>');
    return root.shadowRoot!.querySelector('.content')!.getBoundingClientRect();
  };

  afterEach(async () => {
    document.documentElement.style.removeProperty('--magma-width-page');
    // the size of the browser project in vitest.config.mts
    await page.viewport(1280, 800);
  });

  it.each([
    [1440, 80, 1280],
    [375, 24, 327],
  ])('on a window of %ipx starts its content at %ipx, %ipx wide', async (width, left, size) => {
    await page.viewport(width, 800);
    const box = await content();

    expect([box.left, box.width]).toEqual([left, size]);
  });

  it('follows a theme that moves the page', async () => {
    await page.viewport(1440, 800);
    document.documentElement.style.setProperty('--magma-width-page', '1024px');
    const box = await content();

    expect([box.left, box.width]).toEqual([208, 1024]);
  });
});

// #937: the menu toggle is an icon-only button
describe('mds-header-bar menu toggle', () => {
  useLanguage('it');

  it('is a button named in the current language', async () => {
    const { root } = await render('<mds-header-bar><span>Logo</span></mds-header-bar>');

    expect(root.shadowRoot!.querySelector('.menu')).toEqualAttributes({
      role: 'button',
      'aria-label': 'Apri il menu',
    });
  });
});

// #1484: the bar is its room above and under one row, so a row of controls md (900) makes it 68px
// high, and 60px in the compact bar; under 768px the navigation folds into the hamburger, which
// stands in the row alone, as tall as a button md
describe('mds-header-bar size', () => {
  afterEach(async () => {
    // the size of the browser project in vitest.config.mts
    await page.viewport(1280, 800);
  });

  it('is md by default', async () => {
    const { root } = await render<HTMLMdsHeaderBarElement>(
      '<mds-header-bar><span>Logo</span></mds-header-bar>',
    );

    expect(root.size).toBe('md');
    expect(root.getAttribute('size')).toBe('md');
  });

  it.each([
    [1280, 'md', 68],
    [1280, 'sm', 60],
    [375, 'md', 68],
    [375, 'sm', 60],
  ])('on a window of %ipx, a bar %s with controls md is %ipx high', async (width, size, height) => {
    await page.viewport(width, 800);
    const { root } = await render(
      `<mds-header-bar size="${size}"><span>Logo</span><mds-button slot="nav">Pratiche</mds-button></mds-header-bar>`,
    );

    // the button and the hamburger take their height once they are hydrated
    await vi.waitFor(() => expect(root.getBoundingClientRect().height).toBeCloseTo(height, 0));
  });
});

// #1696: the controls of the nav keep their own height and stand in the middle of the row, as the
// content of the bar does, whatever the heights beside them: the host of mds-button goes to the
// start of a flex row of its own (align-self), and a field stretches to the row
describe('mds-header-bar nav alignment', () => {
  // the reproduction of #1696; the 18rem of w-2xs written inline, since the page of the tests loads
  // no utility, and a field takes no width of its own in a flex row (#1697)
  const field = (size: string): string =>
    `<mds-input slot="nav" size="${size}" type="search" class="w-2xs" style="width: 18rem" placeholder="Cerca una pratica" aria-label="Cerca una pratica"></mds-input>`;

  // in a header with a menu to open, which gives the bar its hamburger
  const renderBar = async (nav: string): Promise<HTMLMdsHeaderBarElement> => {
    const { root } = await render(
      `<mds-header><mds-header-bar><mds-text typography="h6" tag="p">Servizi demografici</mds-text>${nav}</mds-header-bar><div slot="menu">Menu</div></mds-header>`,
    );
    const bar = root.querySelector('mds-header-bar')!;
    // the controls take their height once they are hydrated, and the bar renders its hamburger
    await vi.waitFor(() =>
      [
        bar,
        bar.shadowRoot!.querySelector('.menu'),
        ...bar.querySelectorAll('[slot="nav"]'),
      ].forEach((element) => expect(element).toHaveAttribute('hydrated')),
    );
    return bar;
  };

  const box = (element: Element): { height: number; middle: number } => {
    const { height, top } = element.getBoundingClientRect();
    return { height, middle: top + height / 2 };
  };

  afterEach(async () => {
    // the size of the browser project in vitest.config.mts
    await page.viewport(1280, 800);
  });

  it('centres a button md beside a field lg', async () => {
    await page.viewport(1440, 800);
    const bar = await renderBar(`${field('lg')}<mds-button slot="nav">Pratiche</mds-button>`);
    const input = box(bar.querySelector('mds-input')!);
    const button = box(bar.querySelector('mds-button')!);

    expect([input.height, button.height]).toEqual([48, 36]);
    expect(Math.abs(button.middle - input.middle)).toBeLessThanOrEqual(0.5);
  });

  // between 768 and 1023px the hamburger, always md (36px), stands in the row beside the nav
  it('keeps a field sm 28px high beside the hamburger, centred with the buttons sm', async () => {
    await page.viewport(1023, 800);
    const bar = await renderBar(
      `${field('sm')}<mds-button slot="nav" size="sm">Pratiche</mds-button>`,
    );
    const input = box(bar.querySelector('mds-input')!);
    const button = box(bar.querySelector('mds-button')!);
    const hamburger = box(bar.shadowRoot!.querySelector('.menu')!);

    expect([hamburger.height, input.height, button.height]).toEqual([36, 28, 28]);
    expect(Math.abs(input.middle - hamburger.middle)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(button.middle - hamburger.middle)).toBeLessThanOrEqual(0.5);
  });

  it('centres the hamburger beside a field lg', async () => {
    await page.viewport(1023, 800);
    const bar = await renderBar(field('lg'));
    const input = box(bar.querySelector('mds-input')!);
    const hamburger = box(bar.shadowRoot!.querySelector('.menu')!);

    expect([input.height, hamburger.height]).toEqual([48, 36]);
    expect(Math.abs(hamburger.middle - input.middle)).toBeLessThanOrEqual(0.5);
  });
});

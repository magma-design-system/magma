import { render, vi } from '@stencil/vitest';
import { page } from 'vitest/browser';

// How to write the tests of a component (Vitest, @stencil/vitest): projects/stencil/HOWTO.md.

const SECTIONS = `
  <mds-text slot="head" typography="h6" tag="p">Servizi demografici</mds-text>
  <mds-side-nav-item slot="platform" href="#space" icon="mi/baseline/arrow-back" label="Torna a Maggioli Space"></mds-side-nav-item>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="#pratiche" icon="mi/outline/assignment" label="Pratiche" count="12" count-label="da lavorare"></mds-side-nav-item>
    <mds-side-nav-item href="#certificati" icon="mi/outline/verified-user" label="Certificati" current></mds-side-nav-item>
  </mds-side-nav-group>
  <mds-side-nav-group label="Registri">
    <mds-side-nav-item icon="mi/outline/badge" label="Anagrafe">
      <mds-side-nav-item href="#residenti" label="Residenti"></mds-side-nav-item>
    </mds-side-nav-item>
  </mds-side-nav-group>
  <mds-side-nav-group slot="foot">
    <mds-side-nav-item href="#impostazioni" icon="mi/outline/settings" label="Impostazioni"></mds-side-nav-item>
  </mds-side-nav-group>`;

const component = async (attributes = ''): Promise<HTMLMdsSideNavElement> => {
  const { root } = await render<HTMLMdsSideNavElement>(
    `<mds-side-nav ${attributes}>${SECTIONS}</mds-side-nav>`,
  );
  await vi.waitFor(() => expect(root).toHaveAttribute('hydrated'));
  await vi.waitFor(() =>
    root.querySelectorAll('mds-side-nav-item').forEach((item) => expect(item).toHaveAttribute('hydrated')),
  );
  return root;
};

const shadow = (element: Element): ShadowRoot => element.shadowRoot!;
const item = (root: HTMLElement, label: string) =>
  root.querySelector<HTMLMdsSideNavItemElement>(`mds-side-nav-item[label="${label}"]`)!;
const collect = <T>(root: HTMLElement, name: string): T[] => {
  const details: T[] = [];
  root.addEventListener(name, (event) => details.push((event as CustomEvent<T>).detail));
  return details;
};

describe('mds-side-nav', () => {
  beforeEach(() => localStorage.clear());

  afterEach(async () => {
    await page.viewport(1280, 800);
    localStorage.clear();
  });

  describe('beside the page', () => {
    it('names its navigation "Sections", or its label', async () => {
      const root = await component();
      const nav = shadow(root).querySelector('nav')!;

      expect(nav).toHaveAttribute('aria-label', 'Sections');

      const named = await component('label="Sezioni dell\'anagrafe"');

      expect(shadow(named).querySelector('nav')).toHaveAttribute(
        'aria-label',
        "Sezioni dell'anagrafe",
      );
    });

    it('stands in the flow as wide as the role of the side column', async () => {
      const root = await component();

      expect(root).not.toHaveAttribute('drawer');
      expect(shadow(root).querySelector('mds-modal')).toBeNull();
      expect(shadow(root).querySelector<HTMLElement>('.column')!.getBoundingClientRect().width).toBe(240);

      root.style.setProperty('--magma-width-side-column', '300px');

      // the width changes with a transition
      await vi.waitFor(() =>
        expect(shadow(root).querySelector<HTMLElement>('.column')!.getBoundingClientRect().width).toBe(300),
      );
    });

    it('draws a line after the platform link and over the foot only when they hold something', async () => {
      const root = await component();

      expect(shadow(root).querySelector('.platform')).toHaveClass('filled');
      expect(shadow(root).querySelector('.foot')).toHaveClass('filled');

      const { root: bare } = await render<HTMLMdsSideNavElement>(
        '<mds-side-nav><mds-side-nav-group label="Sportello"></mds-side-nav-group></mds-side-nav>',
      );
      await vi.waitFor(() => expect(bare).toHaveAttribute('hydrated'));

      expect(shadow(bare).querySelector('.platform')).not.toHaveClass('filled');
      expect(shadow(bare).querySelector('.foot')).not.toHaveClass('filled');
    });

    it('has no button to narrow it unless collapsible', async () => {
      const root = await component();

      expect(shadow(root).querySelector('.toggle')).toBeNull();
    });
  });

  describe('narrow', () => {
    it('narrows and widens from the button at its head, and says so', async () => {
      const root = await component('collapsible');
      const changes = collect<{ narrow: boolean }>(root, 'mdsSideNavNarrowChange');
      const toggle = shadow(root).querySelector<HTMLMdsButtonElement>('.toggle')!;

      expect(toggle).toHaveAttribute('aria-expanded', 'true');

      toggle.click();
      await vi.waitFor(() => expect(root).toHaveAttribute('narrow'));

      expect(changes).toEqual([{ narrow: true }]);
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      // the bar of the page is 68px tall at the density of Magma: the narrow column as wide
      await vi.waitFor(() =>
        expect(shadow(root).querySelector<HTMLElement>('.column')!.getBoundingClientRect().width).toBe(68),
      );

      toggle.click();
      await vi.waitFor(() => expect(root).not.toHaveAttribute('narrow'));

      expect(changes).toEqual([{ narrow: true }, { narrow: false }]);
    });

    it('passes the narrow column to its groups and links, not to the pages beneath a section', async () => {
      const root = await component('collapsible narrow');

      await vi.waitFor(() => expect(item(root, 'Pratiche')).toHaveAttribute('narrow'));
      root.querySelectorAll('mds-side-nav-group').forEach((group) => expect(group).toHaveAttribute('narrow'));
      expect(item(root, 'Torna a Maggioli Space')).toHaveAttribute('narrow');
      expect(item(root, 'Impostazioni')).toHaveAttribute('narrow');
      expect(item(root, 'Residenti')).not.toHaveAttribute('narrow');

      root.narrow = false;
      await vi.waitFor(() => expect(item(root, 'Pratiche')).not.toHaveAttribute('narrow'));
    });

    it('parts the groups of the sections with a line, from the second one', async () => {
      const root = await component('collapsible narrow');
      const [first, second, foot] = Array.from(
        root.querySelectorAll<HTMLMdsSideNavGroupElement>('mds-side-nav-group'),
      );

      await vi.waitFor(() => expect(second).toHaveAttribute('separated'));
      expect(first).not.toHaveAttribute('separated');
      expect(foot).not.toHaveAttribute('separated');
    });

    it('stays wide without collapsible', async () => {
      const root = await component('narrow');

      expect(item(root, 'Pratiche')).not.toHaveAttribute('narrow');
      expect(shadow(root).querySelector('.column')).not.toHaveClass('narrow');
    });

    it('remembers the choice of the person in the browser, over the attribute', async () => {
      const root = await component('collapsible');

      shadow(root).querySelector<HTMLMdsButtonElement>('.toggle')!.click();
      await vi.waitFor(() => expect(root).toHaveAttribute('narrow'));

      expect(localStorage.getItem('mdsSideNavNarrow')).toBe('true');

      const again = await component('collapsible');

      expect(again).toHaveAttribute('narrow');

      localStorage.setItem('mdsSideNavNarrow', 'false');
      const widened = await component('collapsible narrow');

      expect(widened).not.toHaveAttribute('narrow');
    });

    it('with memory="none" keeps nothing: the product decides', async () => {
      localStorage.setItem('mdsSideNavNarrow', 'true');
      const root = await component('collapsible memory="none"');

      expect(root).not.toHaveAttribute('narrow');

      shadow(root).querySelector<HTMLMdsButtonElement>('.toggle')!.click();
      await vi.waitFor(() => expect(root).toHaveAttribute('narrow'));

      expect(localStorage.getItem('mdsSideNavNarrow')).toBe('true');
      localStorage.clear();

      shadow(root).querySelector<HTMLMdsButtonElement>('.toggle')!.click();
      await vi.waitFor(() => expect(root).not.toHaveAttribute('narrow'));

      expect(localStorage.getItem('mdsSideNavNarrow')).toBeNull();
    });
  });

  describe('the drawer, under the width of a tablet', () => {
    beforeEach(async () => {
      await page.viewport(375, 812);
    });

    it('becomes a drawer out of the grid of the page, always wide', async () => {
      const root = await component('collapsible narrow');

      expect(root).toHaveAttribute('drawer');
      expect(getComputedStyle(root).display).toBe('contents');
      expect(shadow(root).querySelector('mds-modal .column')).not.toBeNull();
      expect(shadow(root).querySelector('.toggle')).toBeNull();
      expect(item(root, 'Pratiche')).not.toHaveAttribute('narrow');
    });

    it('opens and closes from opened, and says so', async () => {
      const root = await component();
      let opened = 0;
      let closed = 0;
      root.addEventListener('mdsSideNavOpen', () => (opened += 1));
      root.addEventListener('mdsSideNavClose', () => (closed += 1));
      const modal = shadow(root).querySelector<HTMLMdsModalElement>('mds-modal')!;

      root.opened = true;
      await vi.waitFor(() => expect(modal).toHaveAttribute('opened'));

      expect(opened).toBe(1);

      root.opened = false;
      await vi.waitFor(() => expect(modal).not.toHaveAttribute('opened'));

      expect(closed).toBe(1);
    });

    it('closes when a link is chosen, with the pointer or the keyboard', async () => {
      const root = await component('opened');

      // the pointer clicks the anchor over the button
      shadow(shadow(item(root, 'Pratiche')).querySelector('mds-button')!)
        .querySelector<HTMLElement>('a')!
        .click();
      await vi.waitFor(() => expect(root).not.toHaveAttribute('opened'));

      root.opened = true;
      await vi.waitFor(() => expect(root).toHaveAttribute('opened'));
      // the keyboard activates the host of the button, a role="link"
      shadow(item(root, 'Impostazioni')).querySelector<HTMLElement>('mds-button')!.click();
      await vi.waitFor(() => expect(root).not.toHaveAttribute('opened'));
    });

    it('stays open when a section opens its pages beneath', async () => {
      const root = await component('opened');
      const anagrafe = item(root, 'Anagrafe');

      shadow(anagrafe).querySelector<HTMLElement>('mds-button')!.click();
      await vi.waitFor(() => expect(anagrafe).toHaveAttribute('expanded'));

      expect(root).toHaveAttribute('opened');
    });

    it('closes when the window grows to the width of a tablet', async () => {
      const root = await component('opened');
      let closed = 0;
      root.addEventListener('mdsSideNavClose', () => (closed += 1));

      await page.viewport(1024, 800);
      await vi.waitFor(() => expect(root).not.toHaveAttribute('drawer'));

      expect(root).not.toHaveAttribute('opened');
      expect(closed).toBe(1);
      expect(shadow(root).querySelector('mds-modal')).toBeNull();
    });
  });
});

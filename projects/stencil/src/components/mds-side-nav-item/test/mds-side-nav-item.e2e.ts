import { render, vi } from '@stencil/vitest';

// How to write the tests of a component (Vitest, @stencil/vitest): projects/stencil/HOWTO.md.

const component = async (html: string): Promise<HTMLMdsSideNavItemElement> => {
  const { root } = await render<HTMLMdsSideNavItemElement>(html);
  await vi.waitFor(() => expect(root).toHaveAttribute('hydrated'));
  return root;
};

const button = (item: HTMLElement) => item.shadowRoot!.querySelector<HTMLMdsButtonElement>('mds-button')!;

describe('mds-side-nav-item', () => {
  it('is a list item with an mds-button link of its name, its address and its icons', async () => {
    const item = await component(
      '<mds-side-nav-item href="#anagrafe" icon="mi/outline/badge" icon-current="mi/baseline/badge" label="Anagrafe"></mds-side-nav-item>',
    );
    const link = button(item);

    expect(item).toHaveAttribute('role', 'listitem');
    expect(link).toHaveAttribute('href', '#anagrafe');
    expect(link).toHaveAttribute('label', 'Anagrafe');
    expect(link).toHaveAttribute('icon', 'mi/outline/badge');
    expect(link.iconCurrent).toBe('mi/baseline/badge');
    expect(link).toHaveAttribute('tone', 'text');
    expect(link).toHaveAttribute('variant', 'dark');
  });

  it('marks the page on screen in the accent, its section in the tone of the others', async () => {
    const page = await component('<mds-side-nav-item href="#a" label="Certificati" current></mds-side-nav-item>');

    expect(button(page)).toHaveAttribute('variant', 'primary');
    expect(button(page)).toHaveAttribute('current');

    const section = await component(
      '<mds-side-nav-item href="#a" label="Anagrafe" current="section"></mds-side-nav-item>',
    );

    expect(button(section)).toHaveAttribute('variant', 'dark');
    expect(button(section)).toHaveAttribute('current', 'section');
  });

  describe('the count', () => {
    it('shows the number in a badge and says it in the name of the link', async () => {
      const item = await component(
        '<mds-side-nav-item href="#a" label="Pratiche" count="12" count-label="da lavorare"></mds-side-nav-item>',
      );

      expect(item.shadowRoot!.querySelector('mds-badge')).toHaveAttribute('label', '12');
      expect(item.shadowRoot!.querySelector('mds-badge')).toHaveAttribute('aria-hidden', 'true');
      expect(button(item)).toHaveAttribute('aria-label', 'Pratiche, 12 da lavorare');
    });

    it('without count-label says the number alone', async () => {
      const item = await component('<mds-side-nav-item href="#a" label="Pratiche" count="12"></mds-side-nav-item>');

      expect(button(item)).toHaveAttribute('aria-label', 'Pratiche, 12');
    });

    it('without a count keeps the name of the button', async () => {
      const item = await component('<mds-side-nav-item href="#a" label="Pratiche"></mds-side-nav-item>');

      expect(item.shadowRoot!.querySelector('mds-badge')).toBeNull();
      expect(button(item)).not.toHaveAttribute('aria-label');
    });
  });

  describe('the pages beneath a section', () => {
    const SECTION = `
      <mds-side-nav-item href="#anagrafe" icon="mi/outline/badge" label="Anagrafe">
        <mds-side-nav-item href="#residenti" label="Residenti"></mds-side-nav-item>
        <mds-side-nav-item href="#famiglie" label="Famiglie"></mds-side-nav-item>
      </mds-side-nav-item>`;

    it('makes the section a button that opens them, and says so', async () => {
      const item = await component(SECTION);
      const toggle = button(item);
      const expanded: string[] = [];
      item.addEventListener('mdsSideNavItemExpand', () => expanded.push('expand'));
      item.addEventListener('mdsSideNavItemCollapse', () => expanded.push('collapse'));
      const pages = item.shadowRoot!.querySelector<HTMLElement>('.pages')!;

      expect(toggle).not.toHaveAttribute('href');
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(toggle).toHaveAttribute('aria-controls', 'pages');
      expect(pages).not.toBeVisible();

      toggle.click();
      await vi.waitFor(() => expect(item).toHaveAttribute('expanded'));

      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(pages).toBeVisible();
      expect(pages).toHaveAttribute('role', 'list');

      toggle.click();
      await vi.waitFor(() => expect(item).not.toHaveAttribute('expanded'));

      expect(expanded).toEqual(['expand', 'collapse']);
    });

    it('opens them by itself when one of them is the page on screen', async () => {
      const item = await component(`
        <mds-side-nav-item icon="mi/outline/badge" label="Anagrafe" current="section">
          <mds-side-nav-item href="#residenti" label="Residenti"></mds-side-nav-item>
          <mds-side-nav-item href="#certificati" label="Certificati" current></mds-side-nav-item>
        </mds-side-nav-item>`);

      expect(item).toHaveAttribute('expanded');
    });

    it('notices pages written after it', async () => {
      const item = await component('<mds-side-nav-item href="#a" label="Anagrafe"></mds-side-nav-item>');

      expect(button(item)).toHaveAttribute('href', '#a');

      const page = document.createElement('mds-side-nav-item');
      page.setAttribute('label', 'Residenti');
      item.appendChild(page);

      await vi.waitFor(() => expect(button(item)).not.toHaveAttribute('href'));
      expect(button(item)).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('narrow', () => {
    it('shows its icon alone, its name with the count in a tooltip, the count as a dot', async () => {
      const item = await component(
        '<mds-side-nav-item href="#a" icon="mi/outline/assignment" label="Pratiche" count="12" count-label="da lavorare" narrow></mds-side-nav-item>',
      );
      const tooltip = item.shadowRoot!.querySelector('mds-tooltip')!;

      expect(button(item)).not.toHaveAttribute('label');
      expect(tooltip).toHaveTextContent('Pratiche, 12 da lavorare');
      expect(tooltip).toHaveAttribute('relation', 'label');
      expect(item.shadowRoot!.querySelector('mds-badge')).toBeNull();
      expect(item.shadowRoot!.querySelector('.dot')).not.toBeNull();

      // the icon alone stands in the middle of its button, as the button at the head of the column
      const box = button(item).getBoundingClientRect();
      const icon = button(item).shadowRoot!.querySelector('mds-icon')!.getBoundingClientRect();
      expect(Math.abs(icon.x + icon.width / 2 - (box.x + box.width / 2))).toBeLessThan(1);
    });

    it('opens the pages beneath in a menu beside its icon, under its name', async () => {
      const item = await component(`
        <mds-side-nav-item icon="mi/outline/badge" label="Anagrafe" narrow>
          <mds-side-nav-item href="#residenti" label="Residenti"></mds-side-nav-item>
        </mds-side-nav-item>`);
      const menu = item.shadowRoot!.querySelector<HTMLMdsDropdownElement>('mds-dropdown')!;

      expect(menu).toHaveAttribute('role', 'group');
      expect(menu.placement).toBe('right-start');
      expect(item.shadowRoot!.querySelector('#pages-name')).toHaveTextContent('Anagrafe');
      expect(item.shadowRoot!.querySelector('.pages')).toBeNull();
      // the menu says itself whether it is open, on the button that opens it
      expect(button(item)).toHaveAttribute('aria-expanded', 'false');
      expect(button(item)).not.toHaveAttribute('aria-controls', 'pages');
    });
  });
});

import { render, vi } from '@stencil/vitest';

// How to write the tests of a component (Vitest, @stencil/vitest): projects/stencil/HOWTO.md.

const component = async (html: string): Promise<HTMLMdsSideNavGroupElement> => {
  const { root } = await render<HTMLMdsSideNavGroupElement>(html);
  await vi.waitFor(() => expect(root).toHaveAttribute('hydrated'));
  return root;
};

const GROUP = `
  <mds-side-nav-item href="#pratiche" icon="mi/outline/assignment" label="Pratiche"></mds-side-nav-item>
  <mds-side-nav-item icon="mi/outline/badge" label="Anagrafe">
    <mds-side-nav-item href="#residenti" label="Residenti"></mds-side-nav-item>
  </mds-side-nav-item>`;

describe('mds-side-nav-group', () => {
  it('heads its list with its label, a heading that names it', async () => {
    const group = await component(`<mds-side-nav-group label="Sportello">${GROUP}</mds-side-nav-group>`);
    const heading = group.shadowRoot!.querySelector('mds-text')!;
    const list = group.shadowRoot!.querySelector('.list')!;

    expect(heading).toHaveTextContent('Sportello');
    expect(heading).toHaveAttribute('tag', 'h2');
    expect(list).toHaveAttribute('role', 'list');
    expect(list).toHaveAttribute('aria-labelledby', heading.id);
  });

  it('takes the level of its heading from tag', async () => {
    const group = await component(`<mds-side-nav-group label="Sportello" tag="h3">${GROUP}</mds-side-nav-group>`);

    expect(group.shadowRoot!.querySelector('mds-text')).toHaveAttribute('tag', 'h3');
  });

  it('without a label is a plain list', async () => {
    const group = await component(`<mds-side-nav-group>${GROUP}</mds-side-nav-group>`);

    expect(group.shadowRoot!.querySelector('mds-text')).toBeNull();
    expect(group.shadowRoot!.querySelector('.list')).not.toHaveAttribute('aria-labelledby');
  });

  it('passes the narrow column to its links, not to the pages beneath them', async () => {
    const group = await component(`<mds-side-nav-group label="Sportello">${GROUP}</mds-side-nav-group>`);
    const [pratiche, anagrafe, residenti] = Array.from(
      group.querySelectorAll<HTMLMdsSideNavItemElement>('mds-side-nav-item'),
    );

    group.narrow = true;
    await vi.waitFor(() => expect(pratiche).toHaveAttribute('narrow'));

    expect(anagrafe).toHaveAttribute('narrow');
    expect(residenti).not.toHaveAttribute('narrow');
  });

  it('draws the line before it only while the column is narrow', async () => {
    const group = await component(`<mds-side-nav-group label="Registri" separated>${GROUP}</mds-side-nav-group>`);
    const separator = group.shadowRoot!.querySelector<HTMLElement>('.separator')!;

    expect(getComputedStyle(separator).display).toBe('none');

    group.narrow = true;
    await vi.waitFor(() => expect(getComputedStyle(separator).display).toBe('block'));
  });
});

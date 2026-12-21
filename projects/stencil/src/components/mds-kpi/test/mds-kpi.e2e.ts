import { render } from '@stencil/vitest';

describe('mds-kpi', () => {
  it('renders', async () => {
    const { root } = await render('<mds-kpi></mds-kpi>');

    expect(root).toHaveAttribute('hydrated');
  });

  // #691: the minimum of a column is a width of the layout, which stays at every density;
  // multiplied by the density of the containers, two columns fitted in 360px at 0.5
  describe('the density', () => {
    const columns = async (style: string): Promise<number> => {
      const { root } = await render(
        `<div style="${style}"><mds-kpi style="width: 360px"><mds-kpi-item label="451" description="Progetti"></mds-kpi-item><mds-kpi-item label="12" description="Uffici"></mds-kpi-item></mds-kpi></div>`,
      );
      const kpi = root.querySelector('mds-kpi')!;
      return getComputedStyle(kpi).gridTemplateColumns.split(' ').length;
    };

    it('keeps the minimum of a column, 180px, at every density', async () => {
      expect(await columns('')).toBe(1);
      expect(await columns('--magma-density-container: 0.5')).toBe(1);
    });
  });
});

import { render } from '@stencil/vitest';

/**
 * The height of a size (#691): the controls that stand in one row read it from
 * src/tailwind/control-height.css, so that a field and a button of one size stand level at
 * every density: the greater of the whole height times the density of the controls and the
 * line of a field, 24px, plus the rest of the height times the density. What this measures on
 * each member of the family, at the three named levels.
 * check.density holds the sheets (density-lib, CONTROL_HEIGHT); this holds what renders.
 */
const HEIGHT: Record<string, number> = { sm: 28, md: 36, lg: 48, xl: 52 };
const expected = (size: string, density: number): number =>
  Math.max(HEIGHT[size] * density, 24 + (HEIGHT[size] - 24) * density);

/** Each member at a size, and how to reach the box whose height is the size. */
const MEMBERS: { name: string; sizes: string[]; html: (size: string) => string; box?: string }[] = [
  {
    name: 'mds-button',
    sizes: ['sm', 'md', 'lg', 'xl'],
    html: (s) => `<mds-button size="${s}" label="Salva"></mds-button>`,
  },
  {
    name: 'mds-button, icon only',
    sizes: ['sm', 'md', 'lg', 'xl'],
    html: (s) => `<mds-button size="${s}" icon="mi/baseline/add"></mds-button>`,
  },
  {
    name: 'mds-button-dropdown',
    sizes: ['sm', 'md', 'lg', 'xl'],
    html: (s) => `<mds-button-dropdown size="${s}" label="Azioni"></mds-button-dropdown>`,
  },
  {
    name: 'mds-radial-menu',
    sizes: ['sm', 'md', 'lg', 'xl'],
    html: (s) => `<mds-radial-menu size="${s}"></mds-radial-menu>`,
  },
  {
    name: 'mds-tab-item',
    sizes: ['sm', 'md'],
    html: (s) =>
      `<mds-tab size="${s}"><mds-tab-item label="Uno" selected></mds-tab-item></mds-tab>`,
    box: 'mds-tab-item',
  },
  {
    name: 'mds-input',
    sizes: ['sm', 'md', 'lg'],
    html: (s) => `<mds-input size="${s}"></mds-input>`,
  },
  {
    name: 'mds-input-select',
    sizes: ['sm', 'md', 'lg'],
    html: (s) => `<mds-input-select size="${s}"><option>Uno</option></mds-input-select>`,
  },
  {
    name: 'mds-input-date',
    sizes: ['sm', 'md', 'lg'],
    html: (s) => `<mds-input-date size="${s}"></mds-input-date>`,
  },
  {
    name: 'mds-input-date-range',
    sizes: ['sm', 'md', 'lg'],
    html: (s) => `<mds-input-date-range size="${s}"></mds-input-date-range>`,
  },
  {
    name: 'mds-paginator-item',
    sizes: ['md'],
    html: () => '<mds-paginator-item value="2"></mds-paginator-item>',
  },
  { name: 'mds-input-otp', sizes: ['lg'], html: () => '<mds-input-otp></mds-input-otp>' },
];

const heightOf = (wrapper: Element, box?: string): DOMRect =>
  (box ? wrapper.querySelector(box)! : wrapper.firstElementChild!).getBoundingClientRect();

describe('the height of a size', () => {
  for (const density of [0.75, 1, 1.25]) {
    describe(`at the density ${density}`, () => {
      for (const member of MEMBERS) {
        it(`gives ${member.name} the height of each of its sizes`, async () => {
          const { root } = await render(
            `<div style="--magma-density-control: ${density}">${member.sizes
              .map((s) => `<div data-size="${s}" style="width: 20rem">${member.html(s)}</div>`)
              .join('')}</div>`,
          );
          for (const wrapper of Array.from(root.querySelectorAll('[data-size]'))) {
            const size = (wrapper as HTMLElement).dataset.size!;
            expect(heightOf(wrapper, member.box).height, `${member.name} ${size}`).toBeCloseTo(
              expected(size, density),
              0,
            );
          }
        });
      }

      // the cells of the code are lg fields, as wide as they are high
      it('keeps the cells of mds-input-otp square', async () => {
        const { root } = await render(
          `<div style="--magma-density-control: ${density}"><mds-input-otp></mds-input-otp></div>`,
        );
        const cell = root.querySelector('mds-input-otp')!.shadowRoot!.querySelector('.input')!;
        const box = cell.getBoundingClientRect();

        expect(box.width).toBeCloseTo(expected('lg', density), 0);
        expect(box.height).toBeCloseTo(expected('lg', density), 0);
      });
    });
  }
});

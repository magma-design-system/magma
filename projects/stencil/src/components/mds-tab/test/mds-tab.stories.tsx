import { h } from '@stencil/core';
import { horizontalActionsAnimationDictionary } from '@type/animation';
import { directionDictionary, narrowDictionary } from '../meta/dictionary';
import { tabSizeDictionary } from '@type/button';
import clsx from 'clsx';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { expect, waitFor } from 'storybook/test';
import { NavigationService } from '@common/navigation';
import { StateCell, StatesGrid, stateCell } from '@fixture/states';

export default {
  title: 'UI / Navigation / Tab',
  id: 'ui-tab',
  argTypes: {
    animation: {
      type: { name: 'string' },
      description:
        'Sets the animation type of the selection transition between `mds-tab-item` elements',
      options: horizontalActionsAnimationDictionary,
      control: { type: 'select' },
    },
    direction: {
      type: { name: 'string' },
      description: 'Sets if the component distributes item vertically or horzontally',
      options: directionDictionary,
      control: { type: 'select' },
    },
    narrow: {
      type: { name: 'string' },
      description:
        'What the strip does when its container is narrower than 768px: `scroll` keeps the row of tabs, `select` shows them as the options of a select in its place',
      options: narrowDictionary,
      control: { type: 'select' },
    },
    size: {
      type: { name: 'string' },
      description: 'Sets the size of the tab item',
      options: tabSizeDictionary,
      control: { type: 'select' },
    },
    fill: {
      description: 'Sets if the tab area should fill the entire width',
      type: { name: 'boolean' },
    },
    overflow: {
      description:
        "Sets if the tab area should show an inset shadow when the tabs overflows it's container",
      type: { name: 'boolean' },
    },
    scrollbar: {
      description: 'Specifies if the scrollbar is visible or not',
      type: { name: 'boolean' },
    },
  },
};

const TemplateEmpty = (args) => {
  const [currentElement, setCurrentElement] = useState(0);

  useEffect(() => {
    const manualTabsEl = document.querySelector('#manual-tabs');
    if (!manualTabsEl) return;

    manualTabsEl.addEventListener('mdsTabChange', (event: CustomEvent) => {
      setCurrentElement(event.detail.id);
    });
  }, []);

  return (
    <div class="grid gap-600">
      <mds-tab id="manual-tabs" {...args}>
        <mds-tab-item label="First Blood" selected></mds-tab-item>
        <mds-tab-item label="Double Impact" icon="mdi/alien" id="button"></mds-tab-item>
        <mds-tab-item label="The Third Man"></mds-tab-item>
      </mds-tab>
      {currentElement === 0 && (
        <div class="min-h-[400px] flex items-center justify-center p-600 bg-label-amaranth-09 rounded-2xl">
          <mds-text>This is the first tab contents</mds-text>
        </div>
      )}
      {currentElement === 1 && (
        <div class="min-h-[400px] flex items-center justify-center p-600 bg-label-blue-09 rounded-2xl">
          <mds-text>This is the second tab contents</mds-text>
        </div>
      )}
      {currentElement === 2 && (
        <div class="min-h-[400px] flex items-center justify-center p-600 bg-label-green-09 rounded-2xl">
          <mds-text>This is the third tab contents</mds-text>
        </div>
      )}
    </div>
  );
};

const SectionComponent = ({ id, className, title, slot = 'none' }) => {
  return (
    <div
      id={id}
      slot={slot !== 'none' ? slot : undefined}
      class={clsx('grid gap-100 p-600 auto-rows-min scroll-mt-2000 rounded-2xl', className)}
    >
      <mds-text typography="h3">{title}</mds-text>
      <mds-text>This content is outside the mds-tab component.</mds-text>
    </div>
  );
};

const TemplateScroll = () => (
  <div class="grid gap-600 pt-[60px]">
    <div class="fixed top-0 left-0 right-0 p-400 px-600 shadow-sm flex bg-surface-raised">
      <mds-tab>
        <mds-tab-item href="#section-1" selected label="Section 1"></mds-tab-item>
        <mds-tab-item href="#section-2" label="Section 2"></mds-tab-item>
        <mds-tab-item href="#section-3" label="Section 3"></mds-tab-item>
      </mds-tab>
    </div>
    <div class="grid gap-600">
      <SectionComponent
        id="section-1"
        className="bg-label-amaranth-09 min-h-screen"
        title="Section 1"
      />
      <SectionComponent
        id="section-2"
        className="bg-label-blue-09 min-h-screen"
        title="Section 2"
      />
      <SectionComponent
        id="section-3"
        className="bg-label-orange-09 min-h-screen"
        title="Section 3"
      />
    </div>
  </div>
);

const TemplateAsyncContent = () => {
  const [tabContentLoaded, loadTabContent] = useState(false);
  useEffect(() => {
    const interval = setTimeout(() => {
      loadTabContent(true); // Correct way to update state
    }, 1000);
    return () => clearTimeout(interval); // Cleanup function
  }, []);

  return (
    <div class="grid gap-600 pt-[60px]">
      <mds-tab>
        <mds-tab-item href="#section-1" label="Section 1" selected></mds-tab-item>
        <mds-tab-item href="#section-2" label="Section 2" await={!tabContentLoaded}></mds-tab-item>
        <mds-tab-item href="#section-3" label="Section 3"></mds-tab-item>
        <SectionComponent
          id="section-1"
          slot="content"
          className="bg-label-amaranth-09 mt-400"
          title="Section 1"
        />
        {tabContentLoaded && (
          <SectionComponent
            id="section-2"
            slot="content"
            className="bg-label-blue-09 mt-400"
            title="Section 2"
          />
        )}
        <SectionComponent
          id="section-3"
          slot="content"
          className="bg-label-orange-09 mt-400"
          title="Section 3"
        />
      </mds-tab>
    </div>
  );
};

const TemplateOverflow = (args) => (
  <div class="grid gap-600 max-w-[480px]">
    <mds-tab {...args}>
      <mds-tab-item label="First Blood"></mds-tab-item>
      <mds-tab-item label="Double Impact"></mds-tab-item>
      <mds-tab-item label="The Third Man" selected></mds-tab-item>
      <mds-tab-item label="The Fantastic Four"></mds-tab-item>
      <mds-tab-item label="The Fifth Element"></mds-tab-item>
      <mds-tab-item label="6 Underground"></mds-tab-item>
      <mds-tab-item label="Seven Samurai"></mds-tab-item>
      <mds-tab-item label="The Hateful Eight"></mds-tab-item>
      <mds-tab-item label="Nine Perfect Strangers"></mds-tab-item>
      <mds-tab-item label="10 Things I Hate About You"></mds-tab-item>
    </mds-tab>
  </div>
);

const Template = (args) => (
  <div class="grid gap-600">
    <mds-tab {...args}>
      <mds-tab-item label="First Blood"></mds-tab-item>
      <mds-tab-item icon="mdi/alien" id="button" selected label="Double Impact"></mds-tab-item>
      <mds-tab-item label="The Third Man"></mds-tab-item>
      <div slot="content" class="gap-600 grid px-200 py-600 tablet:grid-cols-[1fr_2fr]">
        <mds-img class="rounded-lg" src="./movie-first-blood.jpg" />
        <div class="grid gap-100 auto-rows-min">
          <mds-text typography="h4">First Blood</mds-text>
          <mds-text>
            Vietnam veteran and drifter John J. Rambo (Sylvester Stallone) wanders into a small
            Washington town in search of an old friend, but is met with intolerance and brutality by
            the local sheriff, Will Teasle (Brian Dennehy). When Teasle and his deputies restrain
            and shave Rambo, he flashes back to his time as a prisoner of war and unleashes his fury
            on the officers. He narrowly escapes the manhunt, but it will take his former commander
            (Richard Crenna) to save the hunters from the hunted.
          </mds-text>
        </div>
      </div>
      <div slot="content" class="py-600 px-200 grid tablet:grid-cols-[1fr_2fr] gap-600">
        <div class="auto-rows-min grid gap-200">
          <mds-img class="rounded-lg" src="./movie-double-impact.jpg" />
          <mds-img class="rounded-lg" src="./movie-double-impact-shot-01.jpg" />
          <mds-img class="rounded-lg" src="./movie-double-impact-shot-02.jpg" />
        </div>
        <div class="grid gap-100 auto-rows-min">
          <mds-text typography="h4">Double Impact</mds-text>
          <mds-text>
            Nearly 25 years after seeing his father killed by Hong Kong crime boss Raymond Zhang
            (Philip Chan Yan Kin), Chad Wagner (Jean-Claude Van Damme) is living in Los Angeles as a
            flourishing yet peaceful martial arts trainer. But Chad has a twin brother, Alex (also
            Van Damme), who suddenly reunites with his less-aggressive sibling and wants to avenge
            their father's death. As the pair plan their payback against Zhang, they also struggle
            to overcome their personal differences.
          </mds-text>
        </div>
      </div>
      <div slot="content" class="py-600 px-200 grid tablet:grid-cols-[1fr_2fr] gap-600">
        <div class="auto-rows-min grid gap-200">
          <mds-img class="rounded-lg" src="./movie-the-third-man.jpg" />
          <mds-img class="rounded-lg" src="./movie-the-third-man-shot.jpg" />
        </div>
        <div class="grid gap-100 auto-rows-min">
          <mds-text typography="h4">The Third Man</mds-text>
          <mds-text>
            Set in postwar Vienna, Austria, "The Third Man" stars Joseph Cotten as Holly Martins, a
            writer of pulp Westerns, who arrives penniless as a guest of his childhood chum Harry
            Lime (Orson Welles), only to find him dead. Martins develops a conspiracy theory after
            learning of a "third man" present at the time of Harry's death, running into
            interference from British officer Maj. Calloway (Trevor Howard) and falling
            head-over-heels for Harry's grief-stricken lover, Anna (Alida Valli).
          </mds-text>
        </div>
      </div>
    </mds-tab>
    <mds-hr />
    <div class="grid gap-100">
      <mds-text typography="h3">Bottom content</mds-text>
      <mds-text>This content is outside the mds-tab component.</mds-text>
    </div>
  </div>
);

const TemplateDirection = (args) => (
  <div class="grid gap-600">
    <mds-tab {...args}>
      <mds-tab-item label="First Blood"></mds-tab-item>
      <mds-tab-item selected label="Double Impact"></mds-tab-item>
      <mds-tab-item label="The Third Man"></mds-tab-item>
      <div slot="content" class="grid tablet:grid-cols-[1fr_2fr] gap-600">
        <mds-img class="rounded-lg" src="./movie-first-blood.jpg" />
        <div class="grid gap-100 auto-rows-min">
          <mds-text typography="h4">First Blood</mds-text>
          <mds-text>
            Vietnam veteran and drifter John J. Rambo (Sylvester Stallone) wanders into a small
            Washington town in search of an old friend, but is met with intolerance and brutality by
            the local sheriff, Will Teasle (Brian Dennehy). When Teasle and his deputies restrain
            and shave Rambo, he flashes back to his time as a prisoner of war and unleashes his fury
            on the officers. He narrowly escapes the manhunt, but it will take his former commander
            (Richard Crenna) to save the hunters from the hunted.
          </mds-text>
        </div>
      </div>
      <div slot="content" class="grid tablet:grid-cols-[1fr_2fr] gap-600">
        <div class="auto-rows-min grid gap-200">
          <mds-img class="rounded-lg" src="./movie-double-impact.jpg" />
          <mds-img class="rounded-lg" src="./movie-double-impact-shot-01.jpg" />
          <mds-img class="rounded-lg" src="./movie-double-impact-shot-02.jpg" />
        </div>
        <div class="grid gap-100 auto-rows-min">
          <mds-text typography="h4">Double Impact</mds-text>
          <mds-text>
            Nearly 25 years after seeing his father killed by Hong Kong crime boss Raymond Zhang
            (Philip Chan Yan Kin), Chad Wagner (Jean-Claude Van Damme) is living in Los Angeles as a
            flourishing yet peaceful martial arts trainer. But Chad has a twin brother, Alex (also
            Van Damme), who suddenly reunites with his less-aggressive sibling and wants to avenge
            their father's death. As the pair plan their payback against Zhang, they also struggle
            to overcome their personal differences.
          </mds-text>
        </div>
      </div>
      <div slot="content" class="grid tablet:grid-cols-[1fr_2fr] gap-600">
        <div class="auto-rows-min grid gap-200">
          <mds-img class="rounded-lg" src="./movie-the-third-man.jpg" />
          <mds-img class="rounded-lg" src="./movie-the-third-man-shot.jpg" />
        </div>
        <div class="grid gap-100 auto-rows-min">
          <mds-text typography="h4">The Third Man</mds-text>
          <mds-text>
            Set in postwar Vienna, Austria, "The Third Man" stars Joseph Cotten as Holly Martins, a
            writer of pulp Westerns, who arrives penniless as a guest of his childhood chum Harry
            Lime (Orson Welles), only to find him dead. Martins develops a conspiracy theory after
            learning of a "third man" present at the time of Harry's death, running into
            interference from British officer Maj. Calloway (Trevor Howard) and falling
            head-over-heels for Harry's grief-stricken lover, Anna (Alida Valli).
          </mds-text>
        </div>
      </div>
    </mds-tab>
    <mds-hr />
    <div class="grid gap-100">
      <mds-text typography="h3">Bottom content</mds-text>
      <mds-text>This content is outside the mds-tab component.</mds-text>
    </div>
  </div>
);

const TemplateNoSelected = (args) => (
  <div class="grid gap-600">
    <mds-tab {...args}>
      <mds-tab-item label="First Blood"></mds-tab-item>
      <mds-tab-item icon="mdi/alien" id="button" label="Double Impact"></mds-tab-item>
      <mds-tab-item label="The Third Man"></mds-tab-item>
      <div slot="content" class="py-600 px-200 grid tablet:grid-cols-[1fr_2fr] gap-600">
        <mds-img class="rounded-lg" src="./movie-first-blood.jpg" />
        <div class="grid gap-100 auto-rows-min">
          <mds-text typography="h4">First Blood</mds-text>
          <mds-text>
            Vietnam veteran and drifter John J. Rambo (Sylvester Stallone) wanders into a small
            Washington town in search of an old friend, but is met with intolerance and brutality by
            the local sheriff, Will Teasle (Brian Dennehy). When Teasle and his deputies restrain
            and shave Rambo, he flashes back to his time as a prisoner of war and unleashes his fury
            on the officers. He narrowly escapes the manhunt, but it will take his former commander
            (Richard Crenna) to save the hunters from the hunted.
          </mds-text>
        </div>
      </div>
      <div slot="content" class="py-600 px-200 grid tablet:grid-cols-[1fr_2fr] gap-600">
        <div class="auto-rows-min grid gap-200">
          <mds-img class="rounded-lg" src="./movie-double-impact.jpg" />
          <mds-img class="rounded-lg" src="./movie-double-impact-shot-01.jpg" />
          <mds-img class="rounded-lg" src="./movie-double-impact-shot-02.jpg" />
        </div>
        <div class="grid gap-100 auto-rows-min">
          <mds-text typography="h4">Double Impact</mds-text>
          <mds-text>
            Nearly 25 years after seeing his father killed by Hong Kong crime boss Raymond Zhang
            (Philip Chan Yan Kin), Chad Wagner (Jean-Claude Van Damme) is living in Los Angeles as a
            flourishing yet peaceful martial arts trainer. But Chad has a twin brother, Alex (also
            Van Damme), who suddenly reunites with his less-aggressive sibling and wants to avenge
            their father's death. As the pair plan their payback against Zhang, they also struggle
            to overcome their personal differences.
          </mds-text>
        </div>
      </div>
      <div slot="content" class="py-600 px-200 grid tablet:grid-cols-[1fr_2fr] gap-600">
        <div class="auto-rows-min grid gap-200">
          <mds-img class="rounded-lg" src="./movie-the-third-man.jpg" />
          <mds-img class="rounded-lg" src="./movie-the-third-man-shot.jpg" />
        </div>
        <div class="grid gap-100 auto-rows-min">
          <mds-text typography="h4">The Third Man</mds-text>
          <mds-text>
            Set in postwar Vienna, Austria, "The Third Man" stars Joseph Cotten as Holly Martins, a
            writer of pulp Westerns, who arrives penniless as a guest of his childhood chum Harry
            Lime (Orson Welles), only to find him dead. Martins develops a conspiracy theory after
            learning of a "third man" present at the time of Harry's death, running into
            interference from British officer Maj. Calloway (Trevor Howard) and falling
            head-over-heels for Harry's grief-stricken lover, Anna (Alida Valli).
          </mds-text>
        </div>
      </div>
    </mds-tab>
    <mds-hr />
    <div class="grid gap-100">
      <mds-text typography="h3">Bottom content</mds-text>
      <mds-text>This content is outside the mds-tab component.</mds-text>
    </div>
  </div>
);

const TemplateAdd = (args) => {
  const [tabs, setTabs] = useState(
    Array(12)
      .fill(0)
      .map((_v, i) => {
        return { id: i, v: (i + 1).toString() };
      }),
  );
  const [currentTab, setCurrentTab] = useState<number | null>(1);

  const addTab = () => {
    const id = Number(tabs[tabs.length - 1].v);
    setTabs([...tabs, { id, v: (id + 1).toString() }]);
  };

  const removeTab = () => {
    const t = tabs.slice(1);
    if (tabs[0].id === currentTab) setCurrentTab(null);
    setTabs([...t]);
  };

  return (
    <div class="grid gap-400">
      <div class="flex gap-400">
        <mds-button onClick={() => addTab()}>Add Tab</mds-button>
        <mds-button onClick={() => removeTab()}>Remove Tab</mds-button>
      </div>
      <mds-tab {...args} class="grow">
        {tabs.map((t, i) => {
          return (
            <mds-tab-item
              key={i}
              onClick={() => setCurrentTab(t.id)}
              selected={currentTab === t.id}
              label={`Tab ${t.v}`}
            ></mds-tab-item>
          );
        })}
      </mds-tab>
    </div>
  );
};

const TemplateStretchHeight = (args) => {
  return (
    <div class="grid gap-600 max-w-[480px]">
      <mds-tab {...args} class="h-[1000px]">
        <mds-tab-item selected label="First Blood"></mds-tab-item>
        <mds-tab-item label="Double Impact"></mds-tab-item>
        <div slot="content">
          <mds-text>
            Vietnam veteran and drifter John J. Rambo (Sylvester Stallone) wanders into a small
            Washington town in search of an old friend, but is met with intolerance and brutality by
            the local sheriff, Will Teasle (Brian Dennehy). When Teasle and his deputies restrain
            and shave Rambo, he flashes back to his time as a prisoner of war and unleashes his fury
            on the officers. He narrowly escapes the manhunt, but it will take his former commander
            (Richard Crenna) to save the hunters from the hunted.
          </mds-text>
        </div>
        <div slot="content">
          <mds-text>
            Nearly 25 years after seeing his father killed by Hong Kong crime boss Raymond Zhang
            (Philip Chan Yan Kin), Chad Wagner (Jean-Claude Van Damme) is living in Los Angeles as a
            flourishing yet peaceful martial arts trainer. But Chad has a twin brother, Alex (also
            Van Damme), who suddenly reunites with his less-aggressive sibling and wants to avenge
            their father's death. As the pair plan their payback against Zhang, they also struggle
            to overcome their personal differences.
          </mds-text>
        </div>
      </mds-tab>
    </div>
  );
};

// the tab items are the links of a client-side router, which renders the route itself: the
// strip has no content panels. The hrefs are fragments so that the preview stays on the page
// should a click get through (#806)
const TemplateClientSideRouter = () => {
  const [route, setRoute] = useState('#home');

  // what a router does with a link: the modifier clicks are left to the browser (new tab), the
  // plain ones are cancelled and the route is rendered on the client
  const navigate = (event: MouseEvent, href: string) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    setRoute(href);
  };

  return (
    <div class="grid gap-600">
      <mds-tab>
        <mds-tab-item
          href="#home"
          label="Home"
          selected
          onClick={(event) => navigate(event, '#home')}
        ></mds-tab-item>
        <mds-tab-item
          href="#other"
          label="Other"
          onClick={(event) => navigate(event, '#other')}
        ></mds-tab-item>
      </mds-tab>
      <mds-text>Route: {route}</mds-text>
    </div>
  );
};

// A stand-in for the router of an app: one route the pages read, changed by navigate(). It is
// a module-level store, as a real router is, because Storybook renders a story in more than one
// React root and the handler registered last has to update the one on screen (#806)
const router = (() => {
  let route = '#home';
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());
  return {
    navigate: (href: string) => {
      route = href;
      notify();
    },
    reset: () => {
      route = '#home';
      notify();
    },
    getRoute: () => route,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
})();

// The router registers once through NavigationService and the items keep only their href: no
// click listener, the strip routes on the client (#806)
const TemplateNavigationService = () => {
  const route = useSyncExternalStore(router.subscribe, router.getRoute);

  // setHandler returns the function that removes the handler: the cleanup of the effect
  useEffect(() => NavigationService.setHandler(router.navigate), []);

  return (
    <div class="grid gap-600">
      <mds-tab>
        <mds-tab-item href="#home" label="Home" selected></mds-tab-item>
        <mds-tab-item href="#other" label="Other"></mds-tab-item>
      </mds-tab>
      <mds-text>Route: {route}</mds-text>
    </div>
  );
};

const settingsSections = [
  'My details',
  'Profile',
  'Password',
  'Team',
  'Plan',
  'Billing',
  'Email',
  'Notifications',
  'Integrations',
  'API',
];

const SettingsTabs = (args) => (
  <mds-tab aria-label="Settings sections" {...args}>
    {settingsSections.map((section) => (
      <mds-tab-item key={section} label={section} selected={section === 'Team'}></mds-tab-item>
    ))}
    {settingsSections.map((section) => (
      <div key={section} slot="content" class="grid gap-100 auto-rows-min py-600">
        <mds-text typography="h4">{section}</mds-text>
        <mds-text>The settings of the section {section}.</mds-text>
      </div>
    ))}
  </mds-tab>
);

// #1593: the same long strip on a phone, where it is a select, and on a wide container, where it
// stays a strip; the threshold is 768px of the width of the container, not of the viewport
const TemplateNarrowSelect = (args) => (
  <div class="grid gap-1200">
    <div class="grid gap-400 max-w-[375px]" data-frame="phone">
      <mds-text typography="detail">A container of 375px, a phone</mds-text>
      <SettingsTabs {...args} />
    </div>
    <div class="grid gap-400" data-frame="wide">
      <mds-text typography="detail">The whole width of the page</mds-text>
      <SettingsTabs {...args} />
    </div>
  </div>
);

export const Default = {
  render: Template,
};

export const Animation = {
  render: Template,

  args: {
    animation: 'slide',
  },
};

export const Fill = {
  render: Template,

  args: {
    fill: true,
  },
};

export const Direction = {
  render: TemplateDirection,

  args: {
    direction: 'vertical',
  },
};

export const NarrowSelect = {
  render: TemplateNarrowSelect,

  args: {
    narrow: 'select',
  },

  play: async ({ canvasElement, userEvent }) => {
    const tab = canvasElement.querySelector('[data-frame="phone"] mds-tab') as HTMLMdsTabElement;
    const items = Array.from<HTMLMdsTabItemElement>(tab.querySelectorAll('mds-tab-item'));
    await Promise.all(items.map((item) => item.componentOnReady()));
    const select = tab.shadowRoot!.querySelector('mds-input-select') as HTMLMdsInputSelectElement;
    await select.componentOnReady();
    const native = select.shadowRoot!.querySelector('select')!;
    await waitFor(() => expect(native.options).toHaveLength(settingsSections.length));
    expect(native.value).toBe(items[3].id);

    // an option does what a click on its tab does: the tab is selected, its panel shown
    await userEvent.selectOptions(native, items[5].id);
    await waitFor(() => expect(items[5]).toHaveAttribute('selected'));
    const panels = Array.from(tab.querySelectorAll('[slot="content"]'));
    expect(panels[5]).not.toHaveAttribute('mds-tab-content-hidden');
    expect(panels[3]).toHaveAttribute('mds-tab-content-hidden');
  },
};

export const ManualTabContents = {
  render: TemplateEmpty,
};

export const Overflow = {
  render: TemplateOverflow,

  args: {
    overflow: true,
  },
};

export const Scrollbar = {
  render: TemplateOverflow,

  args: {
    scrollbar: true,
  },
};

export const NoSelectedItem = {
  render: TemplateNoSelected,
};

export const Scroll = {
  render: TemplateScroll,
};

export const Size = {
  render: TemplateOverflow,

  args: {
    size: 'sm',
  },
};

export const AsyncContent = {
  render: TemplateAsyncContent,
};

export const AddTab = {
  render: TemplateAdd,
};

export const StretchHeight = {
  render: TemplateStretchHeight,
};

export const UseCaseNavigationService = {
  render: TemplateNavigationService,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const items = Array.from<HTMLMdsTabItemElement>(canvasElement.querySelectorAll('mds-tab-item'));
    await Promise.all(items.map((item) => item.componentOnReady()));
    const [home, other] = items.map((item) =>
      item.shadowRoot!.querySelector('mds-button')!.shadowRoot!.querySelector('a')!,
    );
    const hash = window.location.hash;
    try {
      await userEvent.click(other);
      // the registered router rendered the route, the document stayed where it was
      await canvas.findByText('Route: #other');
      expect(window.location.hash).toBe(hash);
      await waitFor(() => expect(items[1]).toHaveAttribute('selected'));

      // a modifier click never reaches the router: the browser opens the link elsewhere (the
      // document stands in for it here), the strip keeps its selection
      document.addEventListener('click', (event) => event.preventDefault(), { once: true });
      await userEvent.keyboard('{Control>}');
      await userEvent.click(home);
      await userEvent.keyboard('{/Control}');
      expect(canvas.getByText('Route: #other')).toBeInTheDocument();
      expect(window.location.hash).toBe(hash);
      expect(items[1]).toHaveAttribute('selected');
    } finally {
      router.reset();
      const { pathname, search } = window.location;
      window.history.replaceState(null, '', `${pathname}${search}${hash}`);
    }
  },
};

export const UseCaseClientSideRouter = {
  render: TemplateClientSideRouter,
  // #806: the item used to load the page on click whatever the router decided, and a modifier
  // click landed in the same tab instead of a new one
  play: async ({ canvas, canvasElement, userEvent }) => {
    const items = Array.from<HTMLMdsTabItemElement>(canvasElement.querySelectorAll('mds-tab-item'));
    await Promise.all(items.map((item) => item.componentOnReady()));
    // the pointer lands on the anchor the inner button renders for its href
    const [home, other] = items.map((item) =>
      item.shadowRoot!.querySelector('mds-button')!.shadowRoot!.querySelector('a')!,
    );
    const hash = window.location.hash;
    try {
      await userEvent.click(other);
      // the router rendered the route and cancelled the click: the document stays where it was
      await canvas.findByText('Route: #other');
      expect(window.location.hash).toBe(hash);
      // the strip moved its selection too (reflected at the next render)
      await waitFor(() => expect(items[1]).toHaveAttribute('selected'));

      // a modifier click belongs to the browser, which opens the link in a new tab: the document
      // stands in for it here, a new tab being nothing the test runner can have. The router
      // leaves the click alone, the strip keeps its selection
      document.addEventListener('click', (event) => event.preventDefault(), { once: true });
      await userEvent.keyboard('{Control>}');
      await userEvent.click(home);
      await userEvent.keyboard('{/Control}');
      expect(canvas.getByText('Route: #other')).toBeInTheDocument();
      expect(window.location.hash).toBe(hash);
      expect(items[1]).toHaveAttribute('selected');
    } finally {
      // leave the preview URL as it was found
      const { pathname, search } = window.location;
      window.history.replaceState(null, '', `${pathname}${search}${hash}`);
    }
  },
};

/**
 * Every state of the strip once the story has opened (#1440, @fixture/states): which tab is
 * selected (the first, a middle one, none), the selection animation (`slide`, the default, and
 * `fade`), the small size, the strip that fills its room, the panels of the `content` slot with the
 * one of the selected tab shown, the vertical strip with and without panels, more tabs than the
 * strip holds (with the overflow shadows, or the scrollbar), the strip of links, where every
 * item has `href`, and the strip shown as a select (`narrow="select"`, #1593): a cell is narrower
 * than the 768px of container under which the select takes the place of the strip, so those cells
 * show the select, with its panels, with no tab selected (the field empty), with a disabled tab (a
 * disabled option), small, vertical, and a tab chosen from its options. The states a tab has of its own (disabled, its icon, waiting, link, the long
 * label) are in the story of mds-tab-item. A state only an interaction reaches (`play: true`) is
 * brought there by the play function, which checks `selected` on the items and the panel shown,
 * not their look.
 */
interface TabItem {
  label: string;
  value: string;
  selected?: boolean;
  href?: string;
  disabled?: boolean;
}

interface TabState {
  state: string;
  play?: boolean;
  tab?: Record<string, string | boolean>;
  items: TabItem[];
  panels?: boolean;
}

/** The items, the one of `value` selected; the others without the attribute, as in markup. */
const selecting = (items: TabItem[], value?: string): TabItem[] =>
  items.map((item) => (item.value === value ? { ...item, selected: true } : item));

const caseTabs: TabItem[] = [
  { label: 'Dati generali', value: 'dati' },
  { label: 'Allegati', value: 'allegati' },
  { label: 'Storico', value: 'storico' },
];

const manyTabs: TabItem[] = [
  { label: 'Dati generali', value: 'dati' },
  { label: 'Richiedente', value: 'richiedente' },
  { label: 'Immobile', value: 'immobile' },
  { label: 'Tecnico incaricato', value: 'tecnico' },
  { label: 'Allegati', value: 'allegati' },
  { label: 'Pagamenti', value: 'pagamenti' },
  { label: 'Comunicazioni', value: 'comunicazioni' },
  { label: 'Storico', value: 'storico' },
];

// fragments, so that the preview stays on the page should a click get through
const linkTabs: TabItem[] = [
  { label: 'Panoramica', value: 'panoramica', href: '#panoramica' },
  { label: 'Documenti', value: 'documenti', href: '#documenti' },
  { label: 'Scadenze', value: 'scadenze', href: '#scadenze' },
];

// a strip that becomes a select under 768px of its container, named as a product names it: the
// name reaches both the tablist and the select
const narrowTab = { narrow: 'select', 'aria-label': 'Sezioni della pratica' };
const narrowChosen = 'narrow select, another tab chosen from its options';

const panelTexts: Record<string, string> = {
  dati: 'Pratica 128/2026, permesso di costruire presentato il 12 marzo 2026.',
  allegati: 'Tre documenti allegati: relazione tecnica, planimetria, ricevuta di pagamento.',
  storico: 'Protocollata il 12 marzo 2026, assegnata al servizio edilizia privata.',
};

const tabStates: TabState[] = [
  { state: 'first tab selected', items: selecting(caseTabs, 'dati') },
  { state: 'middle tab selected', items: selecting(caseTabs, 'allegati') },
  { state: 'no tab selected', items: caseTabs },
  { state: 'fade animation', tab: { animation: 'fade' }, items: selecting(caseTabs, 'allegati') },
  { state: 'small size', tab: { size: 'sm' }, items: selecting(caseTabs, 'allegati') },
  { state: 'fill', tab: { fill: true }, items: selecting(caseTabs, 'allegati') },
  { state: 'panels, the selected one shown', items: selecting(caseTabs, 'allegati'), panels: true },
  {
    state: 'vertical, with panels',
    tab: { direction: 'vertical' },
    items: selecting(caseTabs, 'allegati'),
    panels: true,
  },
  {
    state: 'vertical, without panels',
    tab: { direction: 'vertical' },
    items: selecting(caseTabs, 'allegati'),
  },
  {
    state: 'more tabs than its room, overflow shadows',
    tab: { overflow: true },
    items: selecting(manyTabs, 'allegati'),
  },
  {
    state: 'more tabs than its room, scrollbar',
    tab: { scrollbar: true },
    items: selecting(manyTabs, 'allegati'),
  },
  { state: 'links, the current one selected', items: selecting(linkTabs, 'documenti') },
  {
    state: 'narrow select, with panels',
    tab: narrowTab,
    items: selecting(caseTabs, 'allegati'),
    panels: true,
  },
  { state: 'narrow select, no tab selected', tab: narrowTab, items: caseTabs },
  {
    state: 'narrow select, a disabled tab',
    tab: narrowTab,
    items: selecting(
      caseTabs.map((item) => (item.value === 'storico' ? { ...item, disabled: true } : item)),
      'dati',
    ),
  },
  {
    state: 'narrow select, small size',
    tab: { ...narrowTab, size: 'sm' },
    items: selecting(caseTabs, 'allegati'),
  },
  {
    state: 'narrow select, vertical, with panels',
    tab: { ...narrowTab, direction: 'vertical' },
    items: selecting(caseTabs, 'allegati'),
    panels: true,
  },
  {
    state: narrowChosen,
    play: true,
    tab: narrowTab,
    items: selecting(caseTabs, 'dati'),
    panels: true,
  },
  {
    state: 'another tab chosen by a click',
    play: true,
    items: selecting(caseTabs, 'dati'),
    panels: true,
  },
  {
    state: 'another tab chosen with Enter',
    play: true,
    items: selecting(caseTabs, 'dati'),
    panels: true,
  },
];

const TemplateStates = () => (
  <StatesGrid>
    {tabStates.map(({ state, play, tab, items, panels }) => (
      <StateCell key={state} state={state} play={play}>
        <mds-tab {...tab}>
          {items.map((item) => (
            <mds-tab-item key={item.value} type="button" {...item}></mds-tab-item>
          ))}
          {panels &&
            items.map(({ value }) => (
              <div key={value} slot="content" class="p-400">
                <mds-text>{panelTexts[value]}</mds-text>
              </div>
            ))}
        </mds-tab>
      </StateCell>
    ))}
  </StatesGrid>
);

/** The items and the panels of a cell, once every Magma element of the cell has loaded. */
const loadedTab = async (canvasElement: HTMLElement, state: string) => {
  const cell = stateCell(canvasElement, state);
  const elements = Array.from(cell.querySelectorAll('*')).filter((element) =>
    element.tagName.startsWith('MDS-'),
  );
  await waitFor(() => elements.forEach((element) => expect(element).toHaveAttribute('hydrated')));
  const item = (value: string) =>
    cell.querySelector(`mds-tab-item[value="${value}"]`) as HTMLMdsTabItemElement;
  const panels = Array.from(cell.querySelectorAll('[slot="content"]')) as HTMLElement[];
  return { item, panels };
};

/** The inner button of an item: the item listens on it, not on its host. */
const tabButton = (item: HTMLMdsTabItemElement) =>
  item.shadowRoot!.querySelector('mds-button') as HTMLMdsButtonElement;

/**
 * The native select of a strip shown as a select, once its mds-input-select, in the shadow root of
 * the strip, has loaded and holds an option per tab.
 */
const nativeSelect = async (canvasElement: HTMLElement, state: string, options: number) => {
  const tab = stateCell(canvasElement, state).querySelector('mds-tab') as HTMLMdsTabElement;
  const select = tab.shadowRoot!.querySelector('mds-input-select') as HTMLMdsInputSelectElement;
  await waitFor(() => expect(select).toHaveAttribute('hydrated'));
  const native = select.shadowRoot!.querySelector('select') as HTMLSelectElement;
  await waitFor(() => expect(native.options).toHaveLength(options));
  return native;
};

const playStates = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  // an option chosen does what a click on its tab does: mds-input-select reads the input event
  const narrow = await loadedTab(canvasElement, narrowChosen);
  const native = await nativeSelect(canvasElement, narrowChosen, caseTabs.length);
  native.value = narrow.item('storico').id;
  native.dispatchEvent(new Event('input', { bubbles: true }));

  const clicked = await loadedTab(canvasElement, 'another tab chosen by a click');
  tabButton(clicked.item('allegati')).click();
  const enter = await loadedTab(canvasElement, 'another tab chosen with Enter');
  tabButton(enter.item('storico')).dispatchEvent(
    new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true, cancelable: true }),
  );

  // the properties, not the attributes: Stencil reflects them on the next frame, and a hidden
  // page draws no frame. The panels are shown and hidden by an attribute the strip sets at once
  await waitFor(() => expect(clicked.item('allegati')).toHaveProperty('selected', true));
  await waitFor(() => expect(clicked.item('dati')).not.toHaveProperty('selected', true));
  await waitFor(() => expect(clicked.panels[1]).not.toHaveAttribute('mds-tab-content-hidden'));
  await waitFor(() => expect(clicked.panels[0]).toHaveAttribute('mds-tab-content-hidden'));
  await waitFor(() => expect(enter.item('storico')).toHaveProperty('selected', true));
  await waitFor(() => expect(enter.item('dati')).not.toHaveProperty('selected', true));
  await waitFor(() => expect(enter.panels[2]).not.toHaveAttribute('mds-tab-content-hidden'));
  await waitFor(() => expect(narrow.item('storico')).toHaveProperty('selected', true));
  await waitFor(() => expect(narrow.item('dati')).not.toHaveProperty('selected', true));
  await waitFor(() => expect(narrow.panels[2]).not.toHaveAttribute('mds-tab-content-hidden'));
};

export const States = {
  render: TemplateStates,

  play: playStates,
};

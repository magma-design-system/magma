/*
  The Italian of the stage Colours (colours.tsx and the pieces beside it, #1403), by the English
  text it translates: the page hands it to the translator, which looks here before the catalogue of
  the studio (shared/i18n/i18n-it.ts, and its Palette part for the fields of a family that Groups
  writes too). A key lives in one part only (test/i18n.test.mts).
*/
export const IT_COLOURS: Record<string, string> = {
  // the layout of 2026-11-30: the whole palette, the regions of a narrow window, the sections of
  // the fields, the ramps and the panel of a step, the scene
  'The whole palette': 'Tutta la palette',
  'The whole palette of the preset: every family by group, its ramp step by step. Choose a family to adjust it.':
    'Tutta la palette del preset: ogni famiglia per gruppo, la sua rampa gradino per gradino. Scegli una famiglia per regolarla.',
  Family: 'Famiglia',
  'The ramps of the families, light': 'Le rampe delle famiglie, in chiaro',
  'The ramps of the families, dark': 'Le rampe delle famiglie, in scuro',
  '{family} {step}, {value}, contrast {ratio}:1': '{family} {step}, {value}, contrasto {ratio}:1',
  'The columns are the steps by number: a step has no fixed role. The weights place the surfaces and the borders by lightness between the steps, and each text takes the step that meets its target, family by family.':
    'Le colonne sono i gradini per numero: un gradino non ha un ruolo fisso. I pesi mettono le superfici e i bordi tra i gradini per luminosità, e ogni testo prende il gradino che raggiunge il suo obiettivo, famiglia per famiglia.',
  Edit: 'Modifica',
  Scene: 'Scena',
  'Ramp and contrast': 'Rampa e contrasto',
  Output: 'Uscita',
  'The {mode} ramp': 'La rampa in {mode}',
  'Step {step}, {value}, contrast {ratio}:1': 'Gradino {step}, {value}, contrasto {ratio}:1',
  'Under each step its contrast on white in light, on black in dark; a click opens the pairs that take it.':
    'Sotto ogni gradino il suo contrasto sul bianco in chiaro, sul nero in scuro; un clic apre le coppie che lo usano.',
  'Step {step} of the {mode} ramp': 'Gradino {step} della rampa in {mode}',
  '{value}, {ratio}:1 on white': '{value}, {ratio}:1 sul bianco',
  '{value}, {ratio}:1 on black': '{value}, {ratio}:1 sul nero',
  '{count} pair of the contrast check takes this step':
    '{count} coppia della verifica usa questo gradino',
  '{count} pairs of the contrast check take this step':
    '{count} coppie della verifica usano questo gradino',
  'No pair of the contrast check takes this step.':
    'Nessuna coppia della verifica usa questo gradino.',
  'The surfaces and the borders sit between the steps: a pair made of them alone takes no step, the head of the family counts it.':
    'Le superfici e i bordi stanno tra i gradini: una coppia fatta solo di loro non usa nessun gradino, la conta la testa della famiglia.',
  Component: 'Componente',
  Button: 'Pulsante',
  Badge: 'Badge',
  Chip: 'Chip',
  Banner: 'Banner',
  Text: 'Testo',
  'A message painted with this step.': 'Un messaggio dipinto con questo gradino.',
  'A line of text painted with this step.': 'Una riga di testo dipinta con questo gradino.',
  'Phone width': 'Larghezza telefono',
  '{name} paints nothing in the theme {theme}: the page shows the theme as it is.':
    "{name} non dipinge nulla nel tema {theme}: la pagina mostra il tema così com'è.",
  'New group': 'Nuovo gruppo',
  'The group {group}, in Groups': 'Il gruppo {group}, in Gruppi',
  'The families of the preset': 'Le famiglie del preset',
  // where a value the family does not set comes from (object model, "Valore ereditato", option A)
  'Inherits from the group {group}': 'Eredita dal gruppo {group}',
  'Inherits from the {preset}': 'Eredita dal {preset}',
  preset: 'preset',
  // the contrast scale of the family, with its badge
  'The roles of Magma name {steps} steps by number: on {count} steps they do not hold. A family that paints Magma takes a scale of {steps} steps.':
    'I ruoli di Magma nominano {steps} gradini per numero: su {count} gradini non reggono. Una famiglia che dipinge Magma prende una scala di {steps} gradini.',
  '{name} ({count} steps, for the cases outside Magma)':
    '{name} ({count} gradini, per i casi fuori da Magma)',
  // what the family paints, and the themes that use it
  'Tint of the theme {theme}': 'Tinta del tema {theme}',
  'Accent of the theme {theme}': 'Accento del tema {theme}',
  'AI accent of the theme {theme}': 'Accento AI del tema {theme}',
  'It paints the variant {variants}': 'Dipinge la variante {variants}',
  'It paints the variants {variants}': 'Dipinge le varianti {variants}',
  'It paints nothing of Magma: a case outside Magma, which goes out as tokens alone.':
    'Non dipinge nulla di Magma: è un caso fuori da Magma, che esce solo nei token.',
  // a group born with its first family
  'Name of the group': 'Nome del gruppo',
};

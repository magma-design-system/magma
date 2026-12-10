/*
  The Italian of the introduction (introduction.tsx, starts.tsx, demo.ts; the Start page until
  #1402), by the
  English text it translates: the page hands it to the translator, which looks here before the
  catalogue of the studio (shared/i18n/i18n-it.ts); the names of the stages are there, with the
  strip of the stages. A key lives in one part only (test/i18n.test.mts).
*/
export const IT_INTRODUCTION: Record<string, string> = {
  'Themes in light and dark, or in one mode of your choice':
    'Temi in chiaro e scuro, o in una sola modalità a tua scelta',
  'Contrast checked by itself at every edit': 'Contrasto verificato da solo a ogni modifica',
  'Colour ramps you shape step by step': 'Rampe di colore che modelli gradino per gradino',
  'Exports for Figma, the design system, CSS and GIMP':
    'Esportazioni per Figma, il design system, CSS e GIMP',
  Icons: 'Icone',
  Actions: 'Azioni',
  'Meets {target}': 'Raggiunge {target}',
  'Below {target}': 'Sotto {target}',
  'The theme of your product, readable by everyone': 'Il tema del tuo prodotto, leggibile da tutti',
  'Magma Studio is where a product shapes its theme on Magma. You state how much contrast the text needs, and the studio picks the colours that meet it, in every theme and both modes.':
    'Magma Studio è dove un prodotto dà forma al suo tema su Magma. Tu dici quanto contrasto serve al testo, e lo studio sceglie i colori che lo raggiungono, in ogni tema e in entrambe le modalità.',
  'The text, the icon and the main action of this banner are under their contrast targets.':
    "Il testo, l'icona e l'azione principale di questo banner sono sotto i loro obiettivi di contrasto.",
  'A banner of a product, painted with the configuration of the animation':
    "Un banner di un prodotto, dipinto con la configurazione dell'animazione",
  'The contrast issues are fixed: the gate of Magma passes.':
    'I problemi di contrasto sono risolti: la verifica di Magma passa.',
  Replay: 'Rivedi',
  'A banner painted with the configuration Magma builds with, drawn pale: its text pinned to pale steps of its ramp, under the floors of the contrast gate, and the ramp of its accent faded, so its text, its icon and its main action read poorly. Then the studio brings both back step by step, solving the colours again at each one, until every pair the gate judges meets its floor.':
    "Un banner dipinto con la configurazione con cui si compila Magma, resa pallida: il suo testo fissato su gradini chiari della sua rampa, sotto le soglie della verifica del contrasto, e la rampa del suo accento sbiadita, così il testo, l'icona e l'azione principale si leggono male. Poi lo studio li riporta indietro gradino per gradino, risolvendo di nuovo i colori a ogni passo, finché ogni coppia giudicata dalla verifica raggiunge la sua soglia.",
  'How the work goes': 'Come si lavora',
  // the main action of the hero (starts.tsx, #1649), and the stages in order (introduction.tsx)
  'Resume the draft': 'Riprendi la bozza',
  "Open Magma's preset": 'Apri il preset di Magma',
  '{count} change, you were on {place}': '{count} modifica, eri su {place}',
  '{count} changes, you were on {place}': '{count} modifiche, eri su {place}',
  'No changes since the last exit, you were on {place}':
    "Nessuna modifica dall'ultima uscita, eri su {place}",
  // the section of the starts under the hero (starts.tsx, #1649; the view Opening until then)
  'Choose where to start': 'Scegli da dove partire',
  'Each start begins another work: the toast that follows brings your draft back.':
    'Ogni partenza comincia un altro lavoro: il toast che segue ti riporta la bozza.',
  'Each start begins the theme of your product, which you then build stage by stage. Your changes stay in this browser as a draft until you save or download it.':
    'Ogni partenza comincia il tema del tuo prodotto, che poi costruisci passo per passo. Le modifiche restano in questo browser come bozza, finché non lo salvi o lo scarichi.',
  'A brand colour': 'Un colore di brand',
  'Start your theme from the colour of your brand: it becomes its accent, on the grounds of {theme}.':
    'Comincia il tuo tema dal colore del tuo brand: diventa il suo accento, sugli sfondi di {theme}.',
  'Brand colour': 'Colore di brand',
  'Start from this colour': 'Parti da questo colore',
  'Start your theme from a ready theme with warmer grounds, {modes}: you work on a copy of it.':
    'Comincia il tuo tema da un tema pronto dagli sfondi più caldi, {modes}: lavori su una sua copia.',
  'Start your theme from a ready theme with cooler grounds, {modes}: you work on a copy of it.':
    'Comincia il tuo tema da un tema pronto dagli sfondi più freddi, {modes}: lavori su una sua copia.',
  'Start your theme from a ready theme of Magma, {modes}: you work on a copy of it.':
    'Comincia il tuo tema da un tema pronto di Magma, {modes}: lavori su una sua copia.',
  'in light and dark': 'in chiaro e scuro',
  'in light only': 'solo in chiaro',
  'in dark only': 'solo in scuro',
  'Backgrounds and text': 'Sfondi e testo',
  Accents: 'Accenti',
  'Start from {theme}': 'Parti da {theme}',
  "Magma's preset": 'Il preset di Magma',
  'Start from the preset Magma builds with: its families, its weights and its themes. Or import the preset of a project of yours, from its JSON file.':
    'Comincia dal preset con cui si compila Magma: le sue famiglie, i suoi pesi e i suoi temi. Oppure importa il preset di un tuo progetto, dal suo file JSON.',
  'Import a preset': 'Importa un preset',
  'One stage at a time, in order: each stage works on the one before, and the bar of the stages says where you are.':
    'Un passo alla volta, in ordine: ogni passo lavora su quello prima, e la barra dei passi ti dice dove sei.',
  'Stage {number}': 'Passo {number}',
  'After the stages': 'Dopo i passi',
  'Open {view}': 'Apri {view}',
  'Shape a colour and see what it paints, with its scales and its groups.':
    'Regola un colore e vedi cosa dipinge, con le sue scale e i suoi gruppi.',
  'Balance surfaces, borders, text and transparent roles, one mode at a time.':
    'Bilancia superfici, bordi, testi e ruoli trasparenti, una modalità alla volta.',
  'Choose the tint, the accents and the modes of each theme, judged on the scene.':
    'Scegli tinta, accenti e modalità di ogni tema, giudicati sulla scena.',
  'Decide how a function shared by several components paints, in every state and on every ground.':
    'Decidi come dipinge una funzione condivisa da più componenti, in ogni stato e su ogni fondo.',
  'Judge every theme in every mode, then save or download the preset.':
    'Giudica ogni tema in ogni modalità, poi salva o scarica il preset.',
  // the line of what stands outside the stages, its places links (#1649)
  'Outside the stages, in the bar: {groups}, with the settings of the preset and of its groups; {theme}, where you judge the theme on a page of a product; the {rules} of Magma, read only.':
    'Fuori dai passi, nella barra: {groups}, con le impostazioni del preset e dei suoi gruppi; {theme}, dove giudichi il tema su una pagina di prodotto; le {rules} di Magma, in sola lettura.',
  'the Theme section': 'la sezione Tema',
  rules: 'regole',
};

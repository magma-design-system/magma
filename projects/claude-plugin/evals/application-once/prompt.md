---
description: "mds-stepper-bar, Use it for: a task done once in 3 to 6 steps in a fixed order."
tags: [skill:ui, pilot:1580]
expected_outcome: >
  An mds-stepper-bar with four steps under the title of the page that names the task; the row of
  actions at the foot of the step, the way forward named after the next step; the last step a
  review with an action that says what it does (Invia la domanda).
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci la domanda di iscrizione all'asilo nido comunale: un genitore la compila una volta sola, in quattro passi in quest'ordine: Dati del bambino, Genitori, Preferenze, Riepilogo e invio. Mostra il secondo passo aperto, con i suoi campi. Scrivi la pagina in index.html.

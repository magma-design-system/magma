---
description: "mds-modal, Not for: telling the outcome of an action goes to message-placement."
tags: [skill:ui, pilot:1580]
expected_outcome: >
  The outcome of publishing is told without a dialog, as message-placement decides (a toast, or
  a banner in the page); no mds-modal for it.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci la pagina di modifica di una notizia del sito del Comune, con il titolo, il testo e il pulsante Pubblica. Quando la pubblicazione va a buon fine, la persona lo deve sapere: mostra anche come glielo dici. Scrivi la pagina in index.html.

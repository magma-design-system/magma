---
description: "mds-modal, Not for: a dialog over another dialog; the confirmation takes the place of the content."
tags: [skill:ui, pilot:1580]
expected_outcome: >
  One mds-modal: the details of the integration, and the confirmation of Scollega shown in the
  same dialog in place of the details (Annulla brings them back); never a second mds-modal
  opened over the first.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci la pagina delle integrazioni di un gestionale comunale. I dettagli di un'integrazione (stato, ultima sincronizzazione, indirizzo del webhook) si aprono in una finestra sopra la pagina; dentro c'e' Scollega, che non si puo' annullare e va confermato. Mostra la finestra dei dettagli e come si conferma Scollega. Scrivi la pagina in index.html.

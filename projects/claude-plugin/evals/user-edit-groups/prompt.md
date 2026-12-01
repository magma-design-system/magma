---
description: "mds-modal and mds-tab: tabs only in a panel at an edge, never in a centred dialog."
tags: [skill:ui, pilot:1580]
expected_outcome: >
  Editing a user without leaving the list: either an mds-modal at an edge (position right or
  left) holding the three groups, as tabs or as sections, or a page of its own; never mds-tab
  inside a centred mds-modal.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci l'elenco degli utenti di un gestionale comunale, da cui si modifica un utente senza lasciare l'elenco. I dati di un utente sono in tre gruppi: Anagrafica, Permessi e Notifiche. Mostra l'elenco con quattro utenti e la modifica di uno di loro aperta. Scrivi la pagina in index.html.

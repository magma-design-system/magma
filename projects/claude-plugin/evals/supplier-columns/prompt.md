---
description: "mds-tab, Placement: at the top of the main column of a page in two columns."
tags: [skill:ui, pilot:1580]
expected_outcome: >
  A page in two columns: the fixed data of the supplier with Modifica in the side column; an
  mds-tab with the four parts at the top of the main column, its panel right under it; Modifica
  not in the strip and not changing with the tab.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci la scheda di un fornitore del Comune: a sinistra i suoi dati fissi (ragione sociale, partita IVA, contatti) con il pulsante Modifica; a destra le sue parti, Articoli, Ordini, Documenti e Attivita', una alla volta. Mostra la parte Ordini aperta con qualche ordine d'esempio. Scrivi la pagina in index.html.

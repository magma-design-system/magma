---
description: "mds-filter and mds-tab: narrowing the same list is mds-filter, not mds-tab."
tags: [skill:ui, pilot:1580]
expected_outcome: >
  The choice between all, paid and overdue invoices is an mds-filter with mds-filter-item, each
  with its count, above the list; no mds-tab.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci l'elenco delle fatture di un fornitore del Comune: la persona deve poter vedere tutte le fatture, solo quelle pagate o solo quelle scadute, sapendo quante sono in ognuno dei tre casi. Metti sei fatture d'esempio. Scrivi la pagina in index.html.

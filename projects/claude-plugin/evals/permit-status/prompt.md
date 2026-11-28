---
description: "mds-chip, Not for: the status of a record is mds-badge."
tags: [skill:ui, pilot:1580]
expected_outcome: >
  Each permit shows its status as an mds-badge and its categories as mds-chip; no status written
  as an mds-chip.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci l'elenco delle pratiche edilizie di un ufficio tecnico: per ogni pratica il numero, l'oggetto, il suo stato (In istruttoria, Approvata, Respinta) e le sue categorie (per esempio Ristrutturazione, Nuova costruzione, Vincolo paesaggistico). Metti cinque pratiche d'esempio. Scrivi la pagina in index.html.

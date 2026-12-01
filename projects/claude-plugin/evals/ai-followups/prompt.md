---
description: "mds-chip, Not for: an action or the follow-up of an AI answer is mds-button."
tags: [skill:ui, pilot:1580]
expected_outcome: >
  The three follow-up questions are mds-button (a long label not cut); no mds-chip.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci la pagina dell'assistente AI dei servizi comunali con una risposta gia' data alla domanda "Come richiedo la carta d'identita' elettronica?". Sotto la risposta mostra tre domande di approfondimento che la persona puo' fare con un clic. Scrivi la pagina in index.html.

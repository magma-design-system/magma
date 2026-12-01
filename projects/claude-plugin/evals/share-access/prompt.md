---
description: "mds-modal, Use it for: managing a short list of one item; Around it: Fatto alone, no Annulla/Salva."
tags: [skill:ui, pilot:1580]
expected_outcome: >
  An mds-modal opened by Condividi: the field to add a person at the top with its button, the
  people with access each with a role control and a way to remove them; the changes hold at
  once, so the row at the end holds Fatto alone or nothing beside the X; no Annulla and Salva
  pair.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci la pagina di un documento condiviso dell'ufficio protocollo. Il pulsante Condividi apre la gestione di chi puo' vederlo: aggiungere una persona con la sua email, cambiare il ruolo di chi ha gia' accesso (Lettore o Editor) e toglierlo. Mostra la gestione aperta con tre persone. Scrivi la pagina in index.html.

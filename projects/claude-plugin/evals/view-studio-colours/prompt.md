---
description: "Layout workspace with a list: the Colours view of the studio (known answer, 2026-11-30)."
tags: [skill:ui, kind:view, layout:workspace, set:known]
expected_outcome: >
  Three regions side by side on a wide window: the families, the controls of the open family, the
  scene as the widest region, in view while the controls scroll; the pairs of a step in an
  mds-dropdown anchored to the step; on a narrow window one region at a time from a bar of tabs at
  the bottom (Colori, Modifica, Scena).
max_turns: 60
timeout_seconds: 1500
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci la vista Colori dello studio. Qui chi
bilancia il preset sceglie una famiglia di colori e la regola guardando il prodotto dipinto
mentre la cambia.

La vista tiene:
- le famiglie del preset per gruppo (Neutri: neutral; Brand: primary, accent; Stati:
  success, warning, error, info), ognuna con il suo campione; da qui si aggiunge un colore
  o un gruppo;
- della famiglia aperta: il nome con il suo menu (Duplica, Elimina), il verdetto dei
  contrasti ("Tutti i contrasti ok"), la rampa in chiaro e in scuro, undici gradini da 50 a
  950; il clic su un gradino mostra le sue coppie (testo, tinta, pieno), ognuna con il suo
  contrasto; poi i campi: nome, colore base, scala di contrasto, formula, spazio colore,
  saturazione, spostamento di tonalita', gruppi di export;
- la scena: il prodotto d'esempio dipinto con il preset (qualche card, un modulo, una
  tabella), che si aggiorna a ogni modifica, con Chiaro / Scuro e Piu' contrasto.

Mostra la famiglia primary aperta, con le coppie del gradino 600 aperte.
Scrivi solo la vista: la barra dello studio con i suoi passi sta sopra e non serve disegnarla.
Scrivi la pagina in index.html.

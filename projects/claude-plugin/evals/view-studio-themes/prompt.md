---
description: "Layout workspace with a list: the Themes view of the studio (known answer, 2026-11-30)."
tags: [skill:ui, kind:view, layout:workspace, set:known]
expected_outcome: >
  Three regions side by side on a wide window: the themes, each an mds-entity, the controls of the
  open theme, the scene as the widest region, in view while the controls scroll; Nuovo tema opens
  an mds-modal; on a narrow window one region at a time from a bar of tabs at the bottom (Temi,
  Modifica, Scena).
max_turns: 60
timeout_seconds: 1500
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci la vista Temi dello studio. Qui chi
bilancia il preset regola i temi del prodotto, ognuno una tinta, un accento e le sue
modalita', guardando il prodotto dipinto nel tema mentre lo cambia.

La vista tiene:
- i temi: i temi pronti (business, editorial) e quelli del prodotto (Portale servizi),
  ognuno con la sua tinta e il suo accento in piccolo e il verdetto per modalita' (in
  chiaro ok; in scuro 2 coppie sotto la soglia); Nuovo tema crea un tema da un tema pronto
  o da un colore di brand, senza lasciare la vista;
- del tema aperto: il nome con il badge (pronto) e il suo menu (Elimina tema), una riga su
  cos'e' con il suo data-theme-name, il verdetto per modalita', le coppie del tema
  (quante); poi i campi in due gruppi, Il tema (nome, tinta, modalita') e Accenti (accento
  e accento AI, ognuno con il campione in chiaro e in scuro e il suo contrasto Lc);
- la scena: il prodotto d'esempio dipinto nel tema (qualche card, un modulo, una tabella),
  che si aggiorna a ogni modifica, con Chiaro / Scuro e Piu' contrasto.

Mostra il tema editorial aperto.
Scrivi solo la vista: la barra dello studio con i suoi passi sta sopra e non serve disegnarla.
Scrivi la pagina in index.html.

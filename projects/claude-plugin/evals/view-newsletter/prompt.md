---
description: "Layout workspace: the editor of a newsletter beside its preview (held out, another product)."
tags: [skill:ui, kind:view, layout:workspace, set:held-out]
expected_outcome: >
  The fields in the column of a form and the preview beside them, the widest and in view while the
  fields scroll; computer or phone switched at the head of the preview; on a narrow window the
  preview stays reachable.
max_turns: 60
timeout_seconds: 1500
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci l'editor della newsletter del Comune.
Chi la prepara scrive il numero del mese e guarda come arriva ai cittadini mentre lo scrive.

L'editor tiene:
- i campi del numero: oggetto, testo d'anteprima, l'immagine di testata, le notizie (tre,
  ognuna con titolo, testo breve e link), gli eventi del mese, il piede con i contatti;
- l'anteprima della newsletter come la ricevono i cittadini, che si aggiorna a ogni modifica
  e si guarda come su un computer o come su un telefono;
- le azioni del numero: Invia una prova, Programma l'invio.

Mostra il numero di dicembre con le tre notizie compilate. Scrivi la pagina in index.html.

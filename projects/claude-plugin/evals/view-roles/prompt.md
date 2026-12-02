---
description: "Layout list and detail: the roles of a back office (held out, another product)."
tags: [skill:ui, kind:view, layout:list-and-detail, set:held-out]
expected_outcome: >
  The roles in a narrow column at the start edge, in groups, the open one marked as current; the
  role beside them, its fields in line with no Save; on a narrow window the list folds into one
  control above the role.
max_turns: 60
timeout_seconds: 1500
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci la pagina Ruoli dell'amministrazione
dei servizi online del Comune. I ruoli sono una decina, in tre gruppi: Uffici (Protocollo,
Anagrafe, Tributi, Edilizia), Revisione (Revisore, Responsabile del procedimento), Sistema
(Amministratore, Supporto, Sola lettura). Chi amministra passa spesso da un ruolo all'altro
per sistemarne i permessi, e ogni modifica vale subito.

Di un ruolo: il nome con il suo menu (Duplica, Elimina), una riga su cosa puo' fare, quanti
utenti ce l'hanno, poi i campi: nome, descrizione, livello di accesso (Lettura, Scrittura,
Approvazione) e i servizi che puo' vedere (Pratiche edilizie, Tributi, Anagrafe,
Protocollo). Si puo' aggiungere un ruolo.

Mostra il ruolo Revisore aperto. Scrivi la pagina in index.html.

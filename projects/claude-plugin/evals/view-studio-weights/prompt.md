---
description: "Layout workspace: the Weights view of the studio (held out: no view done by hand yet)."
tags: [skill:ui, kind:view, layout:workspace, set:held-out]
expected_outcome: >
  The controls and the scene side by side on a wide window, the scene the widest and in view while
  the controls scroll; the mode chosen once at the head (Chiaro / Scuro) and followed by the
  scene; on a narrow window the scene stays reachable. Judged in the end by the maintainer on the
  screenshots.
max_turns: 60
timeout_seconds: 1500
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Nel progetto c'e' index.html, ancora vuoto. Costruisci la vista Pesi dello studio. Qui chi
bilancia il preset regola quanto pesa ogni elemento neutro, una modalita' alla volta,
guardando il prodotto dipinto mentre lo cambia.

La vista tiene, per la modalita' scelta, Chiaro o Scuro:
- Superfici: la luminosita' (L%) di sunken, muted, default, raised e overlay; una
  superficie portata oltre la vicina la spinge con se';
- Bordi: la luminosita' dei tre bordi (subtle, default, strong);
- Testi: l'obiettivo di contrasto dei quattro testi (default, muted, subtle, disabled), con
  la loro soglia;
- Trasparenti: l'intensita' globale, l'alpha di ogni ruolo trasparente, l'inchiostro tinto
  e la saturazione delle velature;
- ogni valore con uno slider che mostra il numero; le modifiche si annullano;
- sempre in vista: il verdetto e il contrasto delle coppie che la modifica sposta, le
  segnalate distinte;
- la scena: il prodotto intero dipinto con il preset (una pagina con card, un modulo, una
  tabella), con il fondo della pagina come condizione, che segue la modalita' scelta.

Mostra la modalita' Chiaro.
Scrivi solo la vista: la barra dello studio con i suoi passi sta sopra e non serve disegnarla.
Scrivi la pagina in index.html.

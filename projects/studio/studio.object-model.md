# Studio di Magma: il modello degli oggetti

Il modello da cui derivano le viste dello studio (`projects/studio`), scritto con
`v2:design-interview` il 2026-11-20, nel formato `object-model.md` del plugin v2. Si parte da qui
per costruire (`v2:design-build`), per cambiare un flusso (`v2:design-reframe`) e per verificare
le schermate (`v2:design-audit`).

Ogni risposta dice da dove viene: **(persona)** l'ha detta o scelta chi bilancia Magma;
**(progetto: file)** viene dal repository; **(nota)** dal documento di partenza
`.claude/reports/studio-struttura-del-tema.md` del checkout principale, non versionato;
**(proposta)** è un'inferenza da confermare. Lo stato del tema descritto è quello di Magma 3
(branch `1292-magma-3` più la PR #1474).

Rivisto con `v2:design-reframe`: il registro dei cambi, con le risposte di ogni giro, è la sezione
12.

## 1. Obiettivo

Alla fine c'è un **tema rilasciabile**: per Magma, il suo preset, con cui si compila; per un
prodotto, il preset di Magma modificato ed esportato come preset suo, da installare nel suo
progetto. Il flusso è **uno solo** per i due casi. (persona)

**Opzione secondaria**: esportare colori per casi fuori da Magma, una palette che si usa altrove.
Serve, ma non è il centro dello studio. (persona, 2026-11-26)

**Fatto**, per un tema: nessuna coppia della verifica che blocca, e il tema giudicato sulla
scena in chiaro e in scuro. Per l'insieme: ogni tema del preset così. (persona)

**Cosa cambia**: si bilancia **in ordine**: colori, pesi, temi, eccezioni per ultime, senza
tornare indietro. (persona)

**Perché ora** (persona):
- Magma 3 porta i ruoli relativi (alpha, intensità, strati di stato), che lo studio non sa
  ospitare;
- le pagine di Colori vengono dal playground e non dal flusso del bilanciamento;
- il tema di Magma 3 va bilanciato e verificato presto.

**Prima uscita**: il colore di Magma 3, cioè palette, superfici, ruoli con banda e traccia, tema
e verifica. Le eccezioni dei componenti e gli assi dimensionali vengono dopo. (persona)

**Successo** (persona):
- il tema di Magma 3 si bilancia tutto nello studio, senza kit né board esterne;
- chi progetta un prodotto fa il suo tema senza aiuto.

**Ipotesi più rischiosa**: che ai prodotti serva davvero un tema loro. Il primo prototipo deve
provarlo. (persona)

## 2. Persone

### Chi bilancia Magma

- **Chi è**: la persona intervistata. Bilancia il preset di Magma e decide le eccezioni.
  (persona)
- **Cosa porta**: l'occhio sul prodotto, le scelte di palette e di peso. (persona)
- **Cosa giudica**: l'equilibrio dei pesi sulla scena, in chiaro e in scuro. (persona)
- **Percorso dell'ultima volta (2026-11-18)** (persona, sulla proposta dal progetto: #1441,
  #1458, #1460):
  1. la palette: colorspace e saturazione delle famiglie;
  2. le superfici: la luminosità, nella pagina Superficie semantica di oggi;
  3. Configurazione -> Download config.
- **Dove si rallenta**: nell'andare avanti e indietro tra le pagine dei controlli e la scena per
  giudicare. (persona)
- **Cosa vuole**: sentirsi **sicuro**, cioè vedere cosa tocca ogni modifica, prima e dopo, e
  **veloce**, cioè pochi passi tra la modifica e il verdetto sul prodotto. (persona)
- **Chi porta la complessità**: lo studio. Motore e verifica tengono le soglie, chi bilancia non
  ragiona in Lc. (persona)
- **Guida**: dentro lo studio, non nella documentazione. (persona)
- **Fatti che contano**: lavora su desktop largo, con mouse e tastiera. (persona)

### Chi fa il tema di un prodotto

Questa voce è un'**ipotesi** della persona, da confermare con il team del sito docs (vedi
Domande aperte).

- **Cosa porta**: il colore del brand e il tono dei neutri. (persona)
- **Cosa fa**: parte dal preset di Magma o da un tema pronto, lo modifica e lo esporta come nuovo
  tema da installare nel suo progetto. (persona)
- **Cosa può modificare**: tutto, comprese le rampe di tutti i token e i pesi, che
  stanno nel preset del prodotto, sopra quello di Magma. In futuro anche padding e
  scala dei componenti. Nessuna azione è riservata a chi bilancia Magma. (persona)
- **Il numero dei gradini** cambia solo su una scala non integrata (persona, 2026-11-26). Una
  scala non compatibile con Magma serve solo alle famiglie che non dipingono nulla di Magma, i
  casi fuori da Magma: escono nei token, mai sul tema e sui suoi componenti. (persona, 2026-11-27)

### Fuori dallo studio

Chi rilascia non lavora nello studio: riceve il preset, guarda la CI e pubblica.
(persona; progetto: AGENTS.md, rilascio manuale)

## 3. Metafora e vocabolario

**Il mondo**: una **bilancia di pesi** vista dal **prodotto davanti** (persona):
- ogni elemento pesa sugli altri: si toglie peso qui e si aggiunge là, finché il prodotto sta in
  equilibrio;
- si parte da ciò che si vede sulla scena e si risale alla causa.

**Cosa pesa** (persona):
- le superfici, il "cemento";
- i colori e le velature, il "mattone";
- le differenze tra contesti: lo stesso elemento pesa diverso su pagina, card e pozzo.

**Da dove arriva quello che si sa già fare**: il generatore di temi di daisyUI (persona).
- Si tiene: i controlli accanto alla scena, tutti i componenti insieme, pochi controlli, si parte
  da un tema pronto.
- Dello studio di oggi si lascia indietro (persona):
  - le sette pagine di Colori, divise per strumento;
  - i numeri senza contesto: L%, Lc e gradini che non dicono cosa toccano;
  - il giudizio in una sezione separata dai controlli.

**Le parole** sono quelle del registro dei termini dello studio, [`GLOSSARY.md`](GLOSSARY.md),
deciso il 2026-11-20 con `taxonomy` (persona). Quelle che toccano questo modello:

- **preset**: l'insieme che si compila e si esporta, quello di Magma o quello di un prodotto;
  "configurazione" esce come nome dell'insieme (nel codice resta `config`, formato pubblico);
- **tema**: solo il file del tema, con tinta, accenti e modalità;
- **pesi**: "bilanciamenti" esce, "bilanciare" resta il verbo del lavoro;
- **fondo**: ciò che sta sotto un elemento (pagina, card, pozzo, campitura); "superficie" resta
  il ruolo;
- **passo** (EN *stage*): un passo del flusso; **luminosità**: la L%; **livello**: solo soft, base
  e strong delle velature;
- **coppia accettata**: la coppia accettata dalla baseline (era "eccezione nota"); **eccezione**
  resta lo sfondo di una funzione;
- **colori di feedback**: info, success, warning, danger (erano "famiglie di stato"); **stato**
  resta del componente;
- **neutri**: il gruppo delle famiglie `tone`; **tono** resta la prop dei componenti;
- **candidato**: un'alternativa generata e misurata, di un'eccezione o di un tema da un colore di
  brand;
- **integrata**: una scala di contrasto (o una variante) che arriva con il motore di
  design-tokens; le altre scale non hanno un nome loro;
- **compatibile con Magma**: una scala con tanti gradini quanti ne nominano i ruoli di Magma (oggi
  dieci), e per estensione una famiglia su una scala così. (persona, 2026-11-26) Ogni famiglia
  che dipinge Magma lo è; una scala che non lo è serve solo ai casi fuori da Magma. (persona,
  2026-11-27)
- **gruppo**: le famiglie di un tipo (`label`, `brand`), con le impostazioni comuni; il **gruppo
  di export** è un'altra cosa, il file delle uscite in cui finisce una famiglia;
- **casi fuori da Magma**: i colori che si esportano per un uso fuori da Magma, mai "eccezioni",
  che restano lo sfondo di una funzione (persona, 2026-11-26); un videogioco di Maggioli che
  genera i suoi colori come Magma, con gruppi e scale suoi. Escono dalla vista **Gruppi**, fuori
  dai passi. (persona, 2026-11-27)

## 4. Entità

```
Preset  (uno per host: quello di Magma, o quello di un prodotto sopra il preset di Magma)
|- 1. Colori
|  '- Gruppo -> Famiglia -> Rampa (gradini per modalità)
|     ... la famiglia si riferisce a una Scala di contrasto (condivisa tra famiglie)
|- 2. Pesi
|  |- superfici (5 ruoli), bordi (3), testi (4 obiettivi)
|  '- ruoli trasparenti: velature, bande, tracce; intensità, alpha, inchiostro
|- 3. Temi  (i predefiniti + quelli del prodotto)
|  '- Tema: tinta -> Famiglia, accenti -> Famiglia, modalità
|- 4. Eccezioni
|  '- Eccezione (una funzione) -> componenti che la adottano -> stati -> Candidati
|- Gruppi di export  (fuori dai passi: famiglie di qualunque gruppo, che escono insieme)
'- Modifiche (prima e dopo, annulla)

Accanto a ogni passo:
  Prove      -> Scena del passo + condizioni (modalità, più contrasto, breakpoint, fondo)
  Verifica   -> Coppie (primo piano, sfondo, modalità, tema) -> verdetto, filtrato sul passo
```

Raggruppamento per passo e gerarchia confermati (persona); il Gruppo è entrato il 2026-11-26.

Altre relazioni:
- un Tema si riferisce a Famiglie, per la tinta e per gli accenti;
- i ruoli dei Pesi nominano gradini delle Rampe;
- un'Eccezione usa un ruolo dei Pesi, il cui peso è lo stesso nelle due viste;
- una Coppia si riferisce a due ruoli, a una modalità e a un tema;
- la Scena mostra un Tema.

### Preset

- **Scopo**: è ciò con cui si compila il colore di Magma o di un prodotto, ed è l'unità che esce
  dallo studio. (persona, con la gerarchia)
- **Contiene**: le impostazioni globali (colorspace, smooth, formula, saturazione) e i gruppi di
  export. (progetto: `.magma-design-tokensrc.json`) Una famiglia le eredita se non le cambia; la
  vista dove si regolano non è ancora collocata (domanda 13).
- **Ordine dei colori**: il preset li scrive raggruppati per gruppo e, dentro ogni gruppo, in
  ordine cromatico, come li mostra lo studio; il primo salvataggio riordina una volta la
  configurazione di Magma. (persona, 2026-11-26; la seconda frase è una conseguenza)
- **Dove finisce**:
  - Magma: `.magma-design-tokensrc.json`, più i ruoli trasparenti, che oggi sono codice in
    `semantic.config.ts` e passano nel preset (persona: si regolano nello studio);
  - prodotto: il suo preset, esportato in JSON e installato nel suo progetto. (persona)
- **Figli**: gruppi con le loro famiglie, scale di contrasto, pesi, temi, eccezioni, modifiche.
- **Azioni**:
  - aprire: dal preset, da un tema pronto, da un colore di brand, dalla bozza;
  - salvare (nel comando di un progetto) o scaricare (su Pages);
  - annullare ogni passo. (persona)
- **Stati**:
  - modificato o no, rispetto a quello caricato; pronto a uscire, cioè verde e giudicato sulla
    scena in ogni tema e modalità (persona).
  - Lo stato "vale come tema di Magma o no" del 2026-11-26 non c'è più: una scala non
    compatibile serve solo alle famiglie che non dipingono, quindi non tocca il tema. (persona,
    2026-11-27)
- **Sempre visibile**: le modifiche fatte (quante, in quale passo); se l'host salva o scarica.
  (persona)

### Gruppo

- **Scopo**: le famiglie di un tipo, con le impostazioni che hanno in comune. (progetto: sezione
  `groups` della configurazione)
- **Contiene**: le sue famiglie (il prefisso del loro nome, `label.red`); scala di contrasto,
  formula ed export, che una famiglia eredita se non li cambia. (progetto: `docs/groups.md`)
- **Azioni**:
  - crearlo, liberamente (persona, 2026-11-26);
  - nasce con il suo primo colore: in "New color" il campo Gruppo accetta un nome nuovo, e un
    "Nuovo gruppo" nell'elenco apre lo stesso dialogo (proposta);
  - regolarne le impostazioni ed esportarne le famiglie, come fa oggi la pagina Groups
    (progetto; persona: "funziona già"), nella vista Gruppi, fuori dai passi; la pagina Gruppo
    decisa il 2026-11-26 non c'è più (persona, 2026-11-27).
- **Regole** (progetto):
  - il nome non è quello di un gruppo che il motore genera: `surface`, `border`, `text`, `wash`,
    `emphasis`, `inverse`, `fg` (`DERIVED_GROUPS` in design-tokens, `src/lib/text-role.mts`);
  - `variant` è dei soli riferimenti (`src/app.tsx`, il dialogo "New color"); `status` non
    diventa mai un tema (`src/engine/groups.ts`).
- **Ordine**: le varianti in cima, poi i gruppi nell'ordine della configurazione; uno nuovo va in
  fondo. (proposta, sulla scelta del 2026-11-05)

### Gruppo di export

- **Scopo**: le famiglie che escono insieme nei loro file, per un caso fuori da Magma (un
  videogioco) o per un altro uso del prodotto. (persona, 2026-11-27; progetto: pagina Groups)
- **Contiene**: famiglie di qualunque gruppo, quelle del tema comprese. (persona, 2026-11-27)
- **Dove finisce**: il nome nel campo `export` di ogni sua famiglia; i file JSON, CSS e GIMP che
  la contengono. (progetto: `src/engine/exports.ts`)
- **Azioni**: farlo spuntando famiglie di gruppi diversi, o scegliendo un export esistente;
  salvarlo nel campo `export`; scaricarne i token in uno zip. (progetto: pagina Groups, "batch
  export")

### Famiglia

- **Scopo**: un colore della palette e la sua rampa. (progetto)
- **Contiene**: colore chiave, colorspace, saturazione, spostamento di tonalità, scala di
  contrasto, formula, seed, adesione alle superfici, export, alias. (progetto: README di
  design-tokens)
- **Figli**: la rampa per modalità, con tanti gradini quanti ne ha la sua scala (01..10 su una
  scala compatibile con Magma) più il seed.
- **Azioni**: aggiungere, cambiare, eliminare (con annulla), farne un alias (progetto,
  proposta); da un valore ereditato, andare dove si decide: il suo gruppo nella vista Gruppi per
  un valore del gruppo (persona, 2026-11-26; Gruppi dal 2026-11-27), la vista delle impostazioni
  del preset per uno del preset (domanda 13).
- **Stati**: usata da un tema, come tinta o accento, oppure no (persona); **fuori da Magma**
  quando non dipinge nulla di Magma, né un componente né un tema (progetto: `src/engine/paints.ts`).
  Solo una famiglia fuori da Magma usa una scala non compatibile: una che dipinge resta su una
  compatibile, perché i ruoli nominano i suoi gradini per numero. (persona, 2026-11-27; progetto:
  semantic `hueSteps`)
- **Stati di un campo**: suo, oppure ereditato (persona, 2026-11-26). Dal gruppo: scala di
  contrasto, formula, export; dal preset: colorspace, smooth, formula, saturazione. La formula
  viene dal gruppo quando il gruppo la fissa, altrimenti dal preset. (progetto: `groups` e le
  impostazioni globali della configurazione)
- **Sempre visibile**: cosa dipinge (i componenti, il tema in cui si vede) e le coppie della
  verifica che tocca (persona); il badge della sua scala (proposta, 2026-11-26); per ogni campo
  ereditato, da chi: il gruppo per nome, o il preset (persona, 2026-11-26).
- **Ordine**: cromatico dentro il suo gruppo, ovunque compaia: l'elenco, i selettori, il preset e
  i file esportati (persona, 2026-11-26). Il criterio, scelto sul render (persona, 2026-11-27,
  opzione B): la tonalità OKLCH del colore chiave, da 0 gradi, cioè dal rosso; un riferimento
  prende la tonalità della famiglia che segue; il gruppo dei neutri (`tone`) dal freddo al caldo,
  sull'asse b di OKLab, così `porcelain` resta tra i grigi; in un altro gruppo un grigio, con croma
  sotto 0.03 (la soglia `HUE_READABLE` di `ramp-grade.mts` in design-tokens, sotto la quale la
  tonalità è rumore), va in testa, per luminosità.

### Scala di contrasto

- **Scopo**: gli obiettivi dei gradini, condivisi tra le famiglie che la usano. È un'entità a sé.
  (persona)
- **Contiene**: gradini, minimo, massimo, distribuzione (un easing o manuale). (progetto:
  `docs/scale.md`)
- **Tipi** (persona, 2026-11-26):
  - integrata, cioè arrivata con il motore (`default`, `tint`, `tone`, `v1`, `v2`): gli obiettivi
    si regolano, il numero dei gradini resta quello che ha;
  - le altre, nuove o duplicate: anche il numero dei gradini si cambia, da 2 a 24.
- **Azioni**: aggiungere, duplicare, rinominare, eliminare (con annulla), regolare; cambiare il
  numero dei gradini, solo se non è integrata. (progetto; persona per l'ultima)
- **Stati**: compatibile con Magma quando ha tanti gradini quanti ne nominano i ruoli (semantic
  `scaleSteps`, oggi 10), altrimenti no. Integrata non vuol dire compatibile: `v1` ne ha 20.
  (persona; progetto: `default-color.json`)
- **Chi la usa**: una scala non compatibile solo le famiglie fuori da Magma, ed esce solo nei
  token. Una integrata ridefinita dal preset con un altro numero di gradini, e usata da famiglie
  che dipingono, è un errore: lo studio lo dice e offre di tornare ai gradini integrati, senza
  conferma e con annulla. (persona, 2026-11-27: domanda 10)
- **Perché conta**: i ruoli di Magma nominano i gradini per numero (la superficie di un colore è
  il `09`, il testo il `05`). Con più gradini ogni ruolo cambia valore, con meno punta a gradini
  che non ci sono. Spostare gli obiettivi invece è sicuro: il nome resta e la verifica misura.
  (progetto: semantic `hueSteps`, `scaleSteps`)
- **Sempre visibile**: le famiglie che la usano (proposta); il badge "compatibile con Magma" o no,
  con una riga di perché. (persona, 2026-11-26)

### Pesi

- **Scopo**: quanto pesa ogni elemento neutro e ogni ruolo trasparente del preset,
  in una modalità. (persona)
- **Contiene**, per chiaro e per scuro separatamente (persona):
  - la luminosità (L%) delle 5 superfici e dei 3 bordi;
  - gli obiettivi dei 4 testi, con la loro soglia;
  - l'intensità globale, l'alpha di ogni ruolo trasparente, l'inchiostro tinto e la saturazione
    delle velature.
- **Dove finisce**: nel preset: il blocco `theme` della configurazione di oggi più i ruoli trasparenti.
- **Azioni**: regolare con uno slider che mostra il valore; annullare. (persona)
- **Regola**: in ogni modalità una superficie non è mai più chiara di quella sopra, nell'ordine di
  profondità sunken <= muted <= default <= raised <= overlay. Non devono essere diverse: livelli
  uguali sono ammessi, per scelta di design possono essere tutte uguali. Lo slider di una
  superficie portato oltre la vicina la spinge con sé (persona, 2026-11-27, invece di fermarsi alla
  vicina o di permettere e segnalare); un preset caricato fuori ordine è segnalato. (proposta)
- **Stati**: un peso è sbagliato, oltre alla verifica, quando un elemento sparisce in un contesto
  (pagina, card, pozzo). (persona)
- **Sempre visibile**: il verdetto e il contrasto delle coppie che la modifica sposta. (persona)

### Tema

- **Scopo**: un tema che una pagina indossa, `data-theme-name`. (progetto)
- **Contiene**: nome, descrizione, tinta (una famiglia), accenti (`accent`, `ai`, ciascuno una
  famiglia), modalità. (progetto: formato 1, design-tokens SPEC)
- **Regole del progetto**:
  - tinta e testo vengono dalla stessa famiglia;
  - lo status non può essere la tinta;
  - `business` è la base.
- **Tipi**: predefinito (business, editorial) o del prodotto, con regole diverse; quali sia
  ancora da decidere. (persona, vedi Domande aperte)
- **Azioni**:
  - creare, da un tema pronto o da un colore di brand: più candidati, visti uno alla volta;
  - scegliere tinta e accenti tra le famiglie o dalla scena;
  - scegliere le modalità;
  - eliminare, con annulla. (persona)
- **Stati**: verde o rosso, per modalità. (persona)
- **Sempre visibile**: come appare e le modalità che offre. (persona)
- **Gli altri temi**: quando cambia qualcosa che vale per tutti, silenzio finché uno non si
  rompe; poi un avviso con il link. (persona)

### Eccezione

- **Scopo**: decidere come dipinge, in ogni stato e su ogni fondo, una **funzione**
  condivisa da più componenti il cui colore non viene né dalla palette né da una superficie: la
  banda di tab, filtri e paginatore, la traccia, lo strato di hover, la cornice dei campi.
  (persona)
- **Di chi è**: della funzione, ed è la stessa in ogni tema. (persona)
- **Contiene**:
  - i componenti che adottano la funzione;
  - i candidati, generati e misurati dallo studio;
  - la scelta e il suo perché, scritto;
  - il ruolo usato e il suo peso, che si regola anche nei Pesi. (persona)
- **Dove finisce**: nel preset, con ruoli e alpha. Un componente che non adotta ancora
  il ruolo ha bisogno di codice. (persona; la seconda frase è una proposta)
- **Azioni**:
  - generare i candidati, su richiesta;
  - sceglierne uno;
  - scrivere il perché;
  - regolare il peso. (persona)
- **Stati**: aperta; candidati pronti; decisa; **decisa ma non ancora nel codice** (quella che
  conta). (persona)
- **Sempre visibile**: il componente in ogni stato su ogni fondo, e il perché.
  (persona)

### Modifica

- **Scopo**: sapere cosa si è cambiato e poter tornare indietro. (persona)
- **Contiene**: cosa è cambiato, in quale passo, prima e dopo. (proposta)
- **Azioni**: annullare sempre; le azioni che tolgono lavoro non chiedono conferma. (persona)
- **Si vede**: come prima e dopo sulla scena, rispetto all'ultima uscita. (persona)
- **Si conta**: dall'ultima uscita; salvare o scaricare azzera il conto, aprire un preset lo fa
  ripartire da quel preset, e la bozza lo tiene. (persona, 2026-11-27)

### Prove

- **Scopo**: giudicare il prodotto accanto ai controlli di ogni passo. (persona)
- **Contiene**: la scena del passo, che cambia con il passo e mostra ciò che il passo tocca, e le
  sue condizioni: modalità, più contrasto, breakpoint di Magma, fondo. (persona)
- **Azioni**:
  - cambiare una condizione;
  - toccare un elemento della scena e arrivare al controllo che lo regola;
  - vedere prima e dopo. (persona)

### Verifica

- **Scopo**: una sola verifica del contrasto per tutto il preset, ogni tema e ogni
  modalità, con lo stesso motore della CI. Ogni passo la filtra sulle coppie che la sua modifica
  sposta. (persona; progetto: `contrast-gate.ts`)
- **Contiene**: le coppie, ognuna con categoria, obiettivo o soglia, severità e misura; il debito
  accettato (la baseline). (progetto)
- **Sempre visibile**:
  - il verdetto;
  - le coppie toccate;
  - le coppie solo segnalate, distinte da quelle che bloccano;
  - il debito accettato, con quanto manca. (persona)
- **Stati**: verde o rosso; per ogni tema e modalità, guardato o no, finché una modifica non lo
  tocca. (persona)
- **Uscire con la verifica rossa**: si può, chiedendo. (persona)

## 5. Viste

Si va da un passo all'altro **in ordine**, avanti e indietro. (persona)

```
Introduzione (con le partenze) -> 1. Colori (-> Scala) -> 2. Pesi -> 3. Temi -> 4. Eccezioni -> Giro completo -> uscita
fuori dai passi: Gruppi, la sezione Tema, le Regole
```

Dal 2026-11-30 le partenze stanno nell'Introduzione, la home, centrata per questo tipo di
contenuti: la vista Partenza esce, il suo indirizzo apre l'Introduzione alle partenze. (persona,
2026-11-30, `.claude/research/studio-home-layout.md`, le quattro domande come proposte)

Scala è una pagina laterale di Colori, non un passo: l'ordine dei passi non cambia. (persona,
2026-11-26) Gruppi sta fuori dai passi, come la sezione Tema e le Regole: serve l'opzione
secondaria dell'obiettivo e le impostazioni che i gruppi danno alle famiglie. (persona,
2026-11-27)

La barra dello studio porta sempre con sé:
- le modifiche fatte e "salva o scarica", cioè ciò che del preset è sempre visibile;
- l'uscita;
- ciò che sta fuori dai passi: Gruppi (2026-11-27), la sezione Tema, le Regole;
- le preferenze della persona.

Costruita il 2026-11-27 (persona, sui render): le modifiche sono un pulsante con il loro numero,
che le apre per passo, ognuna con il prima e il dopo; l'uscita è uno split button che salva o
scarica il preset, con gli altri formati nel suo menu. I passi non stanno nella barra ma sotto,
in una striscia di link, subito sopra il passo (sezione 8, "Passi in ordine").

### Introduzione

- **Entità al centro**: nessuna, è un'introduzione. **Scopo**: dire a cosa serve lo studio. È la
  pagina Start di oggi e resta. (persona) Dal 2026-11-30 tiene anche le partenze del lavoro.
  (persona, 2026-11-30)
- **Mai qui**: i controlli dei passi; qui le partenze. (persona, 2026-11-30; fino ad allora
  "controlli del lavoro")
- **Intorno**:
  - la banda, con la sua azione principale: "Riprendi la bozza", al passo dove era, con una riga
    che dice quante modifiche e dove, quando il lavoro ha una bozza; altrimenti "Apri il preset di
    Magma". La bozza compare una volta sola, nell'azione della banda, mai anche come card.
    (persona, 2026-11-30)
  - subito sotto la banda, "Da dove parti": il preset di Magma con "Importa un preset" (e "Apri il
    preset di Magma" quando la banda riprende la bozza), un colore di brand, i temi pronti con i
    loro colori per ruolo (fondo e testo, accenti), chiaro e scuro; ogni partenza una `mds-card`
    silenziosa, con icona, titolo, contenuto e azioni nel piede, tutte alte uguali; due per riga su
    desktop, una su schermo stretto, nella colonna centrata della pagina. (persona, 2026-11-30)
  - le viste in ordine, da Colori al Giro completo, ognuna con quello che fa e un link che la apre
    (persona, 2026-11-27; la riga della Partenza esce il 2026-11-30); poi ciò che sta fuori dai
    passi, Gruppi compreso. (proposta, 2026-11-27)
- **Ingresso**: l'avvio, il nome dello studio nella barra; l'indirizzo della Partenza, alle
  partenze. **Uscita**: Colori, o il passo della bozza; ogni vista, dall'elenco. (persona,
  2026-11-30)

### Partenza

Una vista fino al 2026-11-30: le sue partenze stanno nell'Introduzione, "Da dove parti", e la
bozza nell'azione della sua banda (persona, 2026-11-30). Quello che segue resta vero delle
partenze, tranne "tutto in linea", la bozza come card e l'ingresso.

- **Entità al centro**: Preset. **Scopo**: aprire il preset su cui lavorare.
  (persona)
- **Intorno**, tutto in linea (persona):
  - il preset di Magma;
  - i temi pronti, con aspetto e modalità;
  - un colore di brand, con i candidati uno alla volta;
  - la bozza, da riprendere al passo dove era.
- **Mai qui**: i controlli dei passi, la verifica.
- **Come si apre** (persona, 2026-11-27): un tema pronto apre un tema del prodotto, una copia della
  famiglia della sua tinta con i suoi accenti e le sue modalità (`my-editorial`); un colore di
  brand apre un tema del prodotto con l'accento sul colore (`my-brand`). I candidati di un colore
  di brand vengono dopo, con il lavoro del motore che li genera e li misura. Aprire sopra un lavoro
  con modifiche si annulla da un toast, senza conferma.
- **Ingresso**: Introduzione, o l'apertura senza una bozza. **Uscita**: Colori, o il passo della
  bozza. (proposta)

### 1. Colori

- **Entità al centro**: Famiglia. **Scopo**: regolare un colore e vedere cosa dipinge.
- **Intorno**:
  - le famiglie, in linea: elenco accanto per gruppo, in ordine cromatico dentro il gruppo, menu o
    ricerca, oppure dalla scena;
  - un gruppo nuovo, con "Nuovo gruppo" nell'elenco o con un nome nuovo nel campo Gruppo di un
    colore nuovo (proposta, 2026-11-26);
  - tutti i campi della famiglia, in linea;
  - la scala, in linea per sceglierla, con il suo badge; si modifica nella sua pagina, Scala. Le
    scale non compatibili si offrono solo a una famiglia fuori da Magma (persona, 2026-11-27);
  - ogni campo ereditato dice da chi eredita, "eredita da `tone`" o "dal preset", con un link a
    dove si decide: il gruppo in Gruppi per un valore del gruppo, la vista delle impostazioni del
    preset per uno del preset (persona, 2026-11-26 e 2026-11-27; domanda 13);
  - la scena del passo, accanto: i componenti che la famiglia dipinge;
  - le coppie toccate, in linea;
  - i temi che la usano, nominati, con un link a Temi. (persona; proposta per gli ultimi due)
- **Come si vede** (persona, sui render, 2026-11-27): l'elenco accanto, con "Aggiungi colore" e
  "Nuovo gruppo" in testa (lo stesso dialogo, con il campo Gruppo libero) e accanto al nome di
  ogni gruppo un'icona che lo apre in Gruppi; in testa alla famiglia, sotto il nome, cosa dipinge
  e in quale tema, poi le coppie toccate in un dettaglio chiuso, con il numero e il verdetto nel
  titolo; sotto un campo ereditato, la riga che dice da chi; la scala con il badge e il link a
  Scala; la scena accanto, come oggi.
- **Lo spazio di lavoro** (persona, 2026-11-30, `.claude/research/studio-colours-layout.md`, le
  cinque domande come proposte): da desktop tre regioni, l'elenco, i controlli della famiglia, la
  scena, la regione maggiore, fluida, con "Larghezza telefono"; le rampe orizzontali nei
  controlli, sotto la testa, e il clic su un gradino apre le sue coppie in un `mds-dropdown`, con un
  componente dipinto (in testa restano il numero e il verdetto); i campi in tre sezioni, Colore,
  Rampa e contrasto, Uscita; "Tutta la palette" come primo stato, in testa all'elenco (cambia
  "neutral selezionata per prima"); su schermo stretto una regione alla volta, da `mds-tab-bar` in
  basso: Colori, Modifica, Scena.
- **Mai qui**: pesi, temi, eccezioni; le impostazioni di un gruppo e quelle del preset, che stanno
  in Gruppi (domanda 13).
- **Ingresso**: le partenze dell'Introduzione, un elemento toccato sulla scena, o una famiglia in
  Gruppi. **Uscita**: Scala; Gruppi; il passo dopo, Pesi.

### Scala

- **Entità al centro**: Scala di contrasto. **Scopo**: regolare gli obiettivi condivisi. È una
  pagina sua. (persona)
- **Intorno**:
  - le famiglie che la usano, in linea, una come campione;
  - il badge "compatibile con Magma" o no, accanto al nome, con una riga di perché (persona,
    2026-11-26); una scala non compatibile dice che serve solo alle famiglie fuori da Magma
    (persona, 2026-11-27);
  - la distribuzione dei gradini, in linea; il loro numero solo su una scala non integrata, mentre
    su una integrata una riga dice che per cambiarlo la si duplica (persona, 2026-11-26); una
    integrata ridefinita con un altro numero e usata da famiglie che dipingono è un errore, con
    l'azione che la riporta ai gradini integrati (persona, 2026-11-27);
  - la scena del campione, accanto: i suoi componenti in ogni stato;
  - le coppie toccate. (progetto, proposta)
- **Come si vede** (persona, sui render, 2026-11-27): una scala al centro, su una pagina sua; in
  testa il ritorno che nomina da dove si è arrivati, il nome con i badge (integrata, compatibile
  con Magma) e il menu (duplica, rinomina, elimina con annulla), la riga del perché; poi le coppie
  toccate in un dettaglio chiuso, come in Colori; "Usata da", le famiglie per gruppo, quella
  scelta è il campione; la distribuzione, senza aggiungere né togliere gradini su una integrata; gli
  stati del campione accanto. Accanto al nome, la formula e la scala sono due selettori: si apre
  qualunque scala, anche una che nessuna famiglia usa.
- **Ingresso**: la scala di una famiglia in Colori, o quella di un gruppo in Gruppi (2026-11-26,
  2026-11-27); un'altra scala, dai selettori della pagina. **Uscita**: torna da dove si è arrivati,
  la famiglia o il gruppo, con un link che lo nomina.

### Gruppi

Fuori dai passi, come la sezione Tema e le Regole; è la pagina Groups di oggi, che resta (persona,
2026-11-27). Prende il posto della pagina Gruppo decisa il 2026-11-26, mai costruita.

- **Entità al centro**: Gruppo. **Scopo**: regolare ciò che le famiglie di ogni gruppo ereditano
  (scala di contrasto, formula, export) e farne uscire le famiglie, per il tema e per i casi fuori
  da Magma. (persona, 2026-11-27)
- **Intorno**:
  - in testa, il preset: le impostazioni che ogni famiglia eredita (colorspace, smooth, formula,
    saturazione, spostamento di tonalità) (persona, 2026-11-27: domanda 13);
  - ogni gruppo, con le sue famiglie in ordine cromatico e le loro rampe; segnate quelle che
    cambiano un valore del gruppo (progetto: pagina Groups);
  - la scala, in linea per sceglierla, con il suo badge e un link a Scala; la formula e l'export,
    in linea (proposta, 2026-11-26);
  - le famiglie spuntate tra gruppi diversi, o caricate da un export esistente, e le azioni su di
    loro: salvarle in un gruppo di export, scaricarne i token (persona, 2026-11-27; progetto:
    "batch export");
  - ogni famiglia con un link a Colori. (proposta)
- **Mai qui**: i campi di una famiglia, che stanno in Colori; la creazione di una famiglia, che
  nasce in Colori anche fuori da Magma. (persona, 2026-11-27)
- **Ingresso**: la barra; un campo ereditato dal gruppo in Colori. **Uscita**: Colori, sulla
  famiglia; Scala. (proposta)

### 2. Pesi

- **Entità al centro**: Pesi. **Scopo**: bilanciare superfici, bordi, testi e ruoli trasparenti
  in una modalità. (persona)
- **Intorno**:
  - una modalità alla volta, una scheda per modalità, con la scena che la segue;
  - i gruppi in linea in una vista sola: superfici, bordi, testi, trasparenti;
  - la scena del passo, accanto: il prodotto intero, con il fondo come condizione;
  - le coppie toccate, le segnalate distinte e il debito. (persona)
- **Come si vede** (persona, sui render, 2026-11-27): in testa le schede Chiaro e Scuro, una
  modalità alla volta, con la scena del prodotto accanto che segue la scheda; poi le coppie
  toccate in un dettaglio chiuso, come in Colori; poi superfici, bordi e testi uno sotto l'altro, i
  testi con un obiettivo solo per le due modalità, come il motore lo tiene. Costruita come dice
  Magma oggi, senza `mds-preview`, finché #1487 non arriva in `main` (persona, 2026-11-27).
- **Ordine delle superfici** (persona, 2026-11-27): uno slider di Superfici portato oltre la vicina
  la spinge con sé, in su e in giù, così l'ordine di profondità resta (sezione 4, Pesi, Regola).
- **Mai qui**: palette, temi, eccezioni; l'adesione alle superfici, che è un campo della famiglia
  (in Colori) e del gruppo (in Gruppi) (persona, 2026-11-27).
- **Ingresso**: Colori. **Uscita**: Temi.

### 3. Temi

- **Entità al centro**: Tema. **Scopo**: tinta, accenti e modalità, giudicati sulla scena.
  (persona)
- **Intorno**:
  - i temi, in un elenco accanto: predefiniti e del prodotto, con il verdetto per modalità come
    stato. Uno è al centro, con la sua scena accanto;
  - tinta e accenti, in linea, scelti tra le famiglie (con il campione, nello stesso ordine
    dell'elenco di Colori) o dalla scena;
  - le modalità, in linea;
  - gli altri temi, con un avviso solo quando uno si rompe;
  - le famiglie, con un link a Colori. (persona)
- **Come si vede** (persona, sui render, 2026-11-27): come Colori, l'elenco accanto, i temi pronti
  e quelli del prodotto, ognuno con il verdetto per modalità, e "Nuovo tema" che porta alla
  Partenza (dal 2026-11-30: apre un dialogo in Temi con le due partenze di un tema, un tema pronto
  o un colore di brand, che aggiunge un tema al lavoro aperto senza lasciare Temi; persona); al
  centro il tema, con una riga che dice cos'è, il verdetto e le sue coppie in un
  dettaglio chiuso; poi nome, tinta, accenti con il loro campione in chiaro e in scuro, modalità.
  La tinta di un tema del prodotto si sceglie tra le famiglie, in ordine cromatico, e sceglierla
  sposta il tema sulla famiglia, con annulla; quella del tema di base e dei temi pronti resta, e
  la riga dice perché. La scena del prodotto accanto, con Chiaro e Scuro e "Più contrasto"; la
  tela delle superfici di oggi esce. Il CSS dei temi si scarica dal menu dell'uscita. Eliminare un
  tema sta nel suo menu, con annulla; il tema di base non si elimina.
- **Lo spazio di lavoro** (persona, 2026-11-30, `.claude/research/studio-themes-layout.md`, le
  quattro domande come proposte, poi le note sul primo render): quello di Colori, l'elenco, i
  controlli, la scena nella regione maggiore, fluida, con Chiaro e Scuro, il contrasto in
  aumento e "Larghezza telefono"; su schermo stretto Temi, Modifica e Scena da `mds-tab-bar` in
  basso, e la scena si vede anche su un telefono (cambia "narrower, it is not drawn" dei docs).
  "Tutti i temi" diventa il primo stato (cambia "si apre la base"): i temi con i loro colori per
  ruolo, in chiaro e in scuro, come le partenze della home, con il verdetto in chiaro e in scuro
  e un link secondario "Anteprima a tutto schermo" verso la sezione Tema. I campi in due sezioni,
  Il tema (nome, tinta, i modi chiaro e scuro) e Accenti (accento e accento AI, con i loro
  campioni).
- **L'elenco** (persona, 2026-11-30, dopo il primo render): ogni tema un `mds-entity`, il nome; nel
  dettaglio i colori che lo distinguono (fondo, testo, accento, accento AI); nelle azioni quella che
  lo apre e, solo quando il tema ha coppie sotto la soglia, un avviso che dice quante, in chiaro o
  in scuro, e lo apre con le sue coppie in vista. Il tema aperto ha lo sfondo dell'accento. I badge
  del verdetto escono dall'elenco: restano nella testa del tema e in "Tutti i temi".
- **Le colonne che scorrono** (persona, 2026-11-30): una colonna che scorre taglia anche in
  orizzontale l'anello del focus, l'ombra, lo sfondo di un elemento scelto; ogni colonna tiene un
  margine interno, e nulla si taglia mentre l'allineamento resta, anche in Colori.
- **Gli altri temi** (persona, 2026-11-27): un tema che passava all'ultima uscita e una modifica
  rompe lo dice un toast che resta, con il link alla sua voce del Giro completo (`message-placement`,
  caso `action-failed-elsewhere`); nessun toast per il tema al centro di Temi né nel Giro completo.
- **Mai qui**: pesi, palette.
- **Ingresso**: Pesi; un tema nuovo nasce da "Nuovo tema", in Temi (persona, 2026-11-30).
  **Uscita**: Eccezioni.

### 4. Eccezioni

- **Entità al centro**: Eccezione, cioè una funzione. **Scopo**: scegliere come la funzione
  dipinge in ogni stato, su ogni fondo. (persona)
- **Intorno**, in linea (persona):
  - le funzioni, in un elenco accanto;
  - i componenti che la adottano;
  - la griglia di varianti, toni e stati sul fondo scelto;
  - i candidati, uno alla volta a tutta larghezza, con schede e uno zoom che tiene la posizione;
  - lo slider del peso, lo stesso dei Pesi e collegato a quello;
  - le misure;
  - il perché.
- **Mai qui**: palette, tinta e accenti.
- **Quando** (persona, 2026-11-27): dopo Magma 3. Le sue funzioni (banda, traccia, cornice dei
  campi) sono ruoli di Magma 3, sul suo branch, e i loro pesi entrano nel preset con loro; i
  candidati vogliono un motore che li genera e li misura. Fino ad allora il passo ha una pagina
  che dice quando arriva. Un'issue a parte lo costruisce.
- **Ingresso**: Temi, o un elemento toccato sulla scena. **Uscita**: Giro completo.

### Giro completo

- **Entità al centro**: Verifica. **Scopo**: giudicare ogni tema in ogni modalità prima di
  uscire. (persona)
- **Intorno**:
  - ogni tema per modalità, in linea, con il segno di "guardato";
  - la sua scena e le sue coppie: che bloccano, segnalate e debito;
  - l'uscita, salvare o scaricare, con una domanda se la verifica è rossa. (persona)
- **Come si vede** (persona, sui render, 2026-11-27): come Colori e Temi, l'elenco accanto, ogni
  tema per modalità con il segno (da guardare, guardato, cambiato dopo che lo hai guardato) e le
  coppie che bloccano; al centro la voce, con "Segna come guardato" e, guardata, "Prossimo da
  guardare"; le sue coppie in tre gruppi, che bloccano, segnalate e debito; la scena accanto nella
  sua modalità. Il segno resta finché una modifica non tocca i colori delle coppie di quel tema in
  quella modalità. Il link dalla coppia al suo passo non c'è ancora: il criterio lo decide il
  pattern della revisione a voci (#1490). Costruita come dice Magma oggi.
- **Ingresso**: Eccezioni, o l'avviso di un tema rotto. **Uscita**: l'uscita, oppure il passo a
  cui appartiene una coppia.

Gli assi della sezione Tema di oggi (forma, densità, tipografia, profondità) diventeranno passi
dopo le Eccezioni, quando ci saranno. (persona)

## 6. Meccanismi interni

| Meccanismo | Cosa muove | Come si vede |
| --- | --- | --- |
| generazione di rampe, superfici e testi, a ogni modifica | Famiglia, Pesi | la scena si aggiorna |
| verifica, a ogni modifica | Verifica, filtrata sul passo | il verdetto e le coppie toccate |
| pittura della scena nei riquadri | Prove | la scena |
| generazione e misura dei candidati, **su richiesta** | Eccezione -> candidati pronti | un'attesa sull'eccezione |
| bozza nel browser | Preset -> modificato | le modifiche nella barra |
| salvataggio (comando) o download (Pages) | Preset -> uscita | salva o scarica, nella barra |
| rilascio: PR, CI, publish | fuori dallo studio | nessuna vista |

Il lavoro della macchina si vede sull'oggetto che cambia, mai come una pagina. (persona)

## 7. Il design system

Letto dal server MCP di Magma (build del worktree `magma-wt-1472`, 2026-11-20). I principi di
Magma sono bozze in revisione (persona): un conflitto non si risolve a favore di Magma per
principio.

| Vista | Pattern e blocchi | Linguaggio di design |
| --- | --- | --- |
| barra e pagine | `app-shell`, `page-header` | `actions`, `titles`, `widths` |
| Introduzione | `app-shell` | `surfaces` (la banda che introduce) |
| Introduzione, le partenze (la Partenza fino al 2026-11-30) | `page-header` | `surfaces` (un elemento di un insieme), `actions` |
| Colori, Temi | `record-detail` con l'elenco accanto; lacuna: lista e dettaglio (#1262) | `surfaces`, `rhythm` |
| Scala | `record-detail`; lo stato "compatibile con Magma" come `mds-badge` con la sua etichetta (`record-detail`, `labels-and-values`) | `rhythm` |
| Gruppi | `list-with-filters`, caso `act-on-many` (una casella per famiglia, le azioni sulle spuntate con quante sono), `page-header`; la scala con il suo `mds-badge` (`labels-and-values`) (proposta, 2026-11-27, da `get_pattern`) | `rhythm` |
| un valore ereditato | lacuna: nessun pattern dice da chi eredita un campo (cercato nei pattern il 2026-11-26) | |
| Pesi | lacuna: spazio di lavoro con anteprima | `rhythm`, `titles` |
| Eccezioni | lacuna: confrontare alternative | `density` |
| Giro completo | lacuna: revisione a voci; `confirm-action` per uscire con la verifica rossa | `actions` |
| annulla | `message-placement` (toast con Annulla) | `actions` (rimozione) |
| la macchina | `loading` | |
| un altro tema rotto | `message-placement`, caso `action-failed-elsewhere` (toast che resta, con link) | |

## 8. Conflitti

### Passi in ordine

- **Il modello dice**: si va da un passo all'altro in ordine.
- **Il design system dice**: `app-shell`: le sezioni sono link, raggiunte da ogni pagina. Magma
  non ha un pattern dei passi ordinati.
- **Effetto**: senza una regola, l'ordine non si vede o si impone con un meccanismo inventato.
- **Risoluzione** (persona): **decide il prodotto**, nel layer dello studio
  (`/magma:pattern-layer`), in
  [`magma/patterns/stages-in-order.md`](magma/patterns/stages-in-order.md). Scritta il 2026-11-27
  sui render con un `mds-stepper-bar` sotto la barra e, in fondo a ogni passo, il passo prima e
  il passo dopo; cambiata lo stesso giorno (#1595): uno stepper è un wizard, un compito fatto una
  volta in ordine, e lo studio è uno strumento a cui si torna, avanti e indietro tra i passi, come
  tra le parti di un record (`record-detail`; la ricerca dell'epic #1579). I passi sono una
  striscia di link (`mds-tab`, `href` su ogni elemento, l'indirizzo tiene il passo) sotto la
  barra, allineata col titolo della pagina, subito sopra il passo; ogni passo con la sua icona e
  il suo nome, senza numero; il passo aperto selezionato, ogni passo a un clic. Nessuno stato per passo (fatto, modificato, da fare: servirebbe una task
  list, che Magma non ha) e nessun piede: l'uscita sta nella barra. (persona)

### Spazio di lavoro

- **Il modello dice**: la scena al breakpoint desktop (da 1024px) sta accanto ai controlli.
- **Il design system dice**: `widths`: la pagina sta nella cornice della barra (1280px). Magma
  non ha un blocco per un editor con anteprima.
- **Effetto**: la scena al breakpoint desktop non entra accanto ai controlli.
- **Risoluzione** (persona): **cambia il design system**, con un blocco spazio di lavoro a
  pannelli; la lacuna è già scritta in #693. L'issue si apre sul sì della persona.

### Confrontare alternative

- **Il modello dice**: i candidati si vedono uno alla volta a tutta larghezza, con schede e uno
  zoom che tiene la posizione.
- **Il design system dice**: nessun pattern per confrontare alternative.
- **Risoluzione** (persona): **cambia il design system**: un pattern che parte dalla pagina della
  board della cornice (versione 2), #1489 nell'epica #1487. Si scrive dopo il passo Eccezioni, che
  arriva dopo Magma 3, dai suoi render (persona, 2026-11-27).

### Revisione a voci

- **Il modello dice**: ogni tema e modalità resta segnato come guardato, finché una modifica non
  lo tocca.
- **Il design system dice**: nessun pattern.
- **Risoluzione** (persona): **cambia il design system**, #1490 nell'epica #1487. Il Giro completo
  è costruito come dice Magma oggi (#1404) e il pattern si scrive dai suoi render (persona,
  2026-11-27), come #1262 dai render di Colori.

### Valore ereditato

- **Il modello dice**: un campo ereditato dice da chi eredita, il gruppo o il preset, e porta dove
  si decide. (persona, 2026-11-26)
- **Il design system dice**: nessun pattern per un valore che arriva da un'altra entità; i pattern
  parlano di "inherit" solo per l'inchiostro CSS (`surfaces`).
- **Effetto**: ogni campo ereditato rischia una forma sua.
- **Risoluzione** (proposta, 2026-11-26): per ora si costruisce con ciò che c'è, il messaggio
  del campo con un link a dove il valore si decide; se lo stesso bisogno torna in un prodotto,
  diventa un caso di `form-and-validation`. Confermata sul render (persona, 2026-11-27, opzione
  A): il messaggio di `mds-input-field` è solo testo, quindi è una riga sotto il campo, "Eredita
  dal gruppo tone", "Eredita dal preset", con il nome in un `mds-link`; non sulla riga
  dell'etichetta.

Finché un conflitto non è risolto, si costruisce come dice il design system.

## 9. Contesto

**Chi è coinvolto**
- Decide il team del design system; costruisce la persona con gli agenti. (persona)
- Vanno avvisati il sito docs, che linka le pagine dello studio per indirizzo, e i prodotti dei
  temi, perché un tema rilasciato cambia il loro colore. (persona)
- Principi: i principi v2 della persona; quelli di Magma sono bozze in correzione incrementale.
  (persona)

**Cosa si sa già**
- Si ascolta il sito docs (prd-docs). (persona)
- Qualche prodotto ha già aperto lo studio su Pages; non ci sono dati d'uso. (persona; progetto)
- Entrano nel progetto: l'architettura #1397, il formato del tema #694, gli assi #696 e #691.
  (persona)

**Cosa esiste già**
- Vincoli che restano (persona):
  - Magma installato come vendor;
  - ogni pagina ha un indirizzo nel hash;
  - il motore vero di design-tokens nel browser;
  - la bozza nel browser e le uscite come download, il salvataggio solo con un comando.
- Riferimento: solo daisyUI. (persona)

**Dove e come si usa**
- Su desktop largo. (persona)
- Due host: il sito su Pages e un comando nel progetto, `magma-studio`, che salva in
  `magma/themes/`. (persona)
- WCAG 2.2 AA e daltonismo: verdetti e differenze mai affidati al solo colore. (persona)
- La scena si giudica ai breakpoint di Magma. (persona)

**Compiti e flussi**
- Frequenti: ritoccare un tema, fare un tema nuovo, decidere un'eccezione. Raro: regolare una
  famiglia. (persona)
- Errori che contano: rompere un altro tema, uscire con la verifica rossa, perdersi nelle
  modifiche. (persona)
- Le azioni distruttive si annullano, senza conferma. (persona)

**Dati e numeri**
- In vista: il verdetto e il contrasto delle coppie toccate. (persona)
- Si regola con slider che mostrano il valore. (persona)
- Le alternative si vedono una alla volta, larghe. (persona)
- I temi non hanno un limite: un prodotto ha i predefiniti più uno suo. (persona)

**Parti saltate**
- contenuto e lettura: uno strumento di controlli e numeri;
- brand e tono: l'identità è Magma;
- immagini: non ce ne sono;
- più pezzi e media: uno strumento solo;
- scrittura dei testi: nessun flusso editoriale.

## 10. Domande aperte

1. **Temi predefiniti per un prodotto**: restano bloccati e il prodotto li copia, oppure li cambia
   nel suo preset? La direzione della persona: i predefiniti restano tali, i temi del
   prodotto hanno le loro regole. Chi: la persona, con il team.
2. **Le eccezioni nel preset di un prodotto**: un prodotto le modifica? La persona ha detto
   "sono di Magma" e poi "il preset si modifica per intero". Proposta: la forma resta di Magma, i
   pesi viaggiano con il preset.
3. **Il formato del "nuovo tema" di un prodotto**: porta l'intero preset modificato, non
   solo tinta, accenti e modalità. Serve un formato 2 del tema (#694)? Chi: la persona.
4. **La sezione Regole** (linguaggio di design, pattern, blocchi): dove va? Non collocata.
5. **Il ruolo di chi fa il tema di un prodotto** è un'ipotesi: va confermato con il team del sito
   docs.
6. **Pesi ed eccezioni**: è corretta la lettura che vuole il ruolo e il suo peso nei Pesi, e
   l'eccezione come la decisione su quali componenti lo adottano e come dipinge? (proposta)
7. **Dalla Partenza con un colore di brand**, dopo il candidato scelto si va a Colori e poi in
   ordine? (proposta)
8. **Intensità relativa limitata dalla verifica** (idea di #1474): lo slider si ferma dove la
   verifica fallirebbe? (dalla nota, non chiesta)
9. **Solo desktop** e `app-shell`, che vuole la barra a ogni larghezza: la barra resta usabile
   stretta, lo spazio di lavoro no? (proposta)
10. **Una scala integrata ridefinita** dal preset con un altro numero di gradini
    (`builtin-overridden` in `src/scales.tsx`): il numero resta quello della configurazione
    caricata, come fa oggi "Reset", o torna a quello integrato? (proposta, 2026-11-26)
    **Risposta** (persona, 2026-11-27): una scala non compatibile serve solo alle famiglie che
    non dipingono nulla di Magma; se la usano famiglie che dipingono è un errore, e lo studio
    offre di tornare ai gradini integrati (sezione 4, Scala di contrasto).
11. **La compatibilità controllata anche dal motore**: dove il preset diventa tema di Magma (la
    build di design-tokens, la CI), una famiglia su una scala non compatibile ferma la build?
    Il badge dello studio direbbe allora la stessa cosa del controllo. (proposta, 2026-11-26)
    **Risposta** (persona, 2026-11-27): non in #1403. Lo studio impedisce l'errore (il campo
    Scala di una famiglia che dipinge offre solo scale compatibili); un controllo nella build di
    design-tokens, per un preset scritto a mano, sarebbe un'issue a parte.
12. **Chi ordina i colori**: lo studio quando scrive il preset, o anche il motore di
    design-tokens, così esce in ordine anche una configurazione scritta a mano? Proposta: un
    solo ordinamento, nel motore, che lo studio riusa. (proposta, 2026-11-26)
    **Risposta** (persona, 2026-11-27): lo studio ora, il motore poi. Una funzione pura nel motore
    dello studio (`src/engine/`) ordina ogni elenco e il preset che lo studio scrive; spostarla in
    design-tokens, perché anche una configurazione scritta a mano esca in ordine, è un'issue a
    parte, con il rilascio di design-tokens.
13. **Le impostazioni del preset** (colorspace, smooth, formula, saturazione): in quale vista si
    regolano? Oggi stanno sotto le famiglie della Palette; nel flusso nessuna vista le ospita, e
    un campo ereditato dal preset deve portare lì. Proposta: una pagina sua, come Scala, raggiunta
    dai campi ereditati dal preset. (proposta, 2026-11-26)
    **Risposta** (persona, 2026-11-27): in Gruppi, in testa: Gruppi è il posto di tutto ciò che le
    famiglie ereditano, prima il preset e poi ogni gruppo; "Eredita dal preset" porta lì.

## 11. Deroghe ai principi

Nessuna per ora. (Nel formato v2 la sezione si chiama "Exceptions": rinominata per non
confondersi con le eccezioni dei componenti.)

## 12. Reframe

### 2026-11-26: il numero dei gradini

- **Richiesta** (persona): proteggere il sistema dei colori, che salta quando una scala di
  contrasto cambia il numero dei gradini, lasciando la libertà di oggi.
- **L'obiettivo è ancora quello?** Sì: il tema rilasciabile. Il numero libero resta come oggi, ma
  la funzione dice in modo esplicito che, finché non si torna a 10 gradini, il preset non vale come
  tema di Magma. (persona)
- **Dove si rallenta oggi?** Sempre nell'andare avanti e indietro tra i controlli e la scena.
  (persona)
- **Cosa è cambiato**: le parole integrata e compatibile con Magma (sezione 3 e
  [`GLOSSARY.md`](GLOSSARY.md)); chi fa il tema di un prodotto (2); Preset, Famiglia e Scala di
  contrasto (4); Colori, Scala, la barra e Giro completo, ritoccate (5); il badge nel design
  system (7); le domande 10 e 11 (10). Introduzione, Partenza, Pesi, Temi ed Eccezioni non
  cambiano. Nessun conflitto nuovo con il design system.

### 2026-11-26: l'ordine dei colori e i gruppi

- **Richiesta** (persona): le famiglie in ordine cromatico, da sole; aggiungere gruppi liberamente
  e poi esportarli dalla sezione Groups.
- **L'obiettivo è ancora quello?** Il principale sì: il tema rilasciabile. Si aggiunge, come
  opzione secondaria, l'export di colori per casi fuori da Magma. (persona)
- **Dove si rallenta oggi?** Sempre nell'andare avanti e indietro tra i controlli e la scena.
  (persona)
- **Cosa è cambiato**: l'opzione secondaria (1); le parole gruppo, gruppo di export e casi fuori
  da Magma (3); il Gruppo, nuova entità, e l'ordine di Famiglia e Preset (4); Colori e Temi,
  ritoccate (5); la domanda 12 (10). L'export resta quello della pagina Groups, che funziona già;
  la pagina entra in Colori con #1403. Nessun conflitto nuovo con il design system.

### 2026-11-26: i valori ereditati

- **Richiesta** (persona): nel campo Ratios di una famiglia, "inherit (tone)" viene dal gruppo,
  ma dal campo non si capisce da dove arriva né si va dove si cambia (la scala del gruppo si
  sceglie oggi nella pagina Groups, i suoi obiettivi in Contrast scales).
- **L'obiettivo è ancora quello?** Sì: il tema rilasciabile, con l'export fuori da Magma come
  opzione secondaria. (persona)
- **Dove si rallenta oggi?** Sempre nell'andare avanti e indietro tra i controlli e la scena.
  (persona)
- **Le risposte nuove** (persona): le impostazioni di un gruppo stanno in una pagina sua,
  Gruppo, come Scala; dicono da chi ereditano sia i valori del gruppo sia quelli del preset.
- **Cosa è cambiato**: Preset, Gruppo e Famiglia, con lo stato "ereditato" di un campo (4);
  Colori e Scala ritoccate, Gruppo nuova, al posto della pagina Groups che il giro precedente
  portava dentro Colori (5); Gruppo e la lacuna del valore ereditato nel design system (7); il
  conflitto "Valore ereditato" (8); la domanda 13 (10). Introduzione, Partenza, Pesi, Temi,
  Eccezioni e Giro completo non cambiano.

### 2026-11-27: i casi fuori da Magma hanno un posto, Gruppi

- **Richiesta** (persona, rispondendo alle domande 10 e 11): le scale non compatibili si usano
  solo per esportare token, mai sul tema di Magma e sui suoi componenti. Il perché: un videogioco
  di Maggioli che genera i suoi colori come Magma, con gruppi e scale diversi da quelli del tema.
  Serve un posto dedicato, separato dal tema, che può comprendere anche le famiglie del tema: c'è
  già, la pagina Groups.
- **L'obiettivo è ancora quello?** Sì, com'è scritto: il tema rilasciabile, con l'export fuori da
  Magma come opzione secondaria. (persona)
- **Dove si rallenta oggi?** Sempre nell'andare avanti e indietro tra i controlli e la scena.
  (persona)
- **Le risposte nuove** (persona): una famiglia fuori da Magma nasce e si modifica in Colori, come
  le altre; la pagina Groups resta, come vista Gruppi fuori dai passi, e la pagina Gruppo del
  giro precedente non c'è più; da Gruppi escono gruppi di export, famiglie spuntate tra gruppi
  diversi.
- **Cosa è cambiato**: chi fa il tema di un prodotto (2); compatibile con Magma e casi fuori da
  Magma (3); Preset senza lo stato "vale come tema di Magma", Gruppo, Gruppo di export (nuova),
  Famiglia con lo stato "fuori da Magma", Scala di contrasto (4); la barra, Introduzione, Colori,
  Scala e Giro completo ritoccate, Gruppi nuova al posto di Gruppo (5); Gruppi nel design system,
  su `list-with-filters` (7); le domande 10 e 11 chiuse (10). Partenza, Pesi, Temi ed Eccezioni
  non cambiano. Nessun conflitto nuovo con il design system.

### 2026-11-27: i passi sono una striscia di link

- **Richiesta** (persona, sulla ricerca dell'epic #1579): i passi di uno strumento usato nel tempo
  non sono uno stepper, che è un wizard per un compito fatto una volta, ma `mds-tab` con `href` su
  ogni elemento, come le parti di un record in `record-detail`.
- **Le risposte nuove** (persona, sui render di #1595): nessuno stato per passo, la striscia e non
  una task list; nessun piede con il passo prima e il passo dopo, perché la striscia apre ogni
  passo e l'uscita sta nella barra; in ogni tab un'icona al posto del numero.
- **Cosa è cambiato**: la barra, che porta i passi sotto di sé in una striscia di link (5); la
  risoluzione del conflitto "Passi in ordine" (8). Le viste e le entità non cambiano.

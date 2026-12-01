---
# The place of the stepper and of its actions (5. Placement context of mds-stepper-bar).
type: llm
focus:
  source: file
  path: index.html
---

The file is an HTML page built with Magma web components: an application to a municipal nursery,
done once, in four steps in this order (Dati del bambino, Genitori, Preferenze, Riepilogo e
invio), shown at its second step. Judge only these points; the content of the fields and the
styling do not matter.

PASS if all of these hold:
1. An mds-stepper-bar with the four steps stands under the title of the page, and that title
   names the task (the application), not the current step.
2. The buttons that move between steps stand at the foot of the content of the step, not above
   it or in the header of the page.
3. The button that moves forward is the last of its row and names the step it leads to (for
   example "Preferenze", "Vai a Preferenze", "Avanti: Preferenze"), not a bare "Avanti",
   "Continua" or "Next".

FAIL if any point does not hold.

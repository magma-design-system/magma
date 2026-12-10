<!-- Generated from projects/claude-plugin/templates/ui/references/pieces.md by scripts/skills.ts: edit the template. -->

# Build a view piece by piece, or in one block

A view built whole and checked at the end repeats one mistake in every region that shares its cause, and the person finds it again in every image. Built one piece at a time, the first correction reaches the pieces after it. Piece by piece is the default; one block is for what is proven.

## The piece

One region of the view, as its layout returns it (path 1, step 0), at 320 CSS px and at the widest width the view supports. Not a single component, not the whole view. A change to one region of an existing view is one piece.

## Which mode each piece takes

Before building a piece, check what it uses. The list `get_pattern` returns for a need, or with no argument, gives each pattern its `status` and `validatedOn`:

- each layout, block and pattern the piece follows is `decided` (not `draft`, not `candidate`) and names at least one product in `validatedOn`;
- no answer of the server for it carries `gap`, and the piece holds no prototype (`data-prototype`, path 2);
- no correction of this session that touches it is still unwritten (not yet in the product's layer, not yet reported).

All true: the piece is proven, and the proven pieces can be built in one block. Any false, or one you cannot check: piece by piece, never one block by default. Before building, say in one line for each piece which mode it takes and why.

## Piece by piece

1. Build the piece, and run `check_markup` on it.
2. Show it rendered at both widths (`render_preview`, the images sent as path 3 says), with one line of what to try or what to look at.
3. Wait for "ok" or what is wrong before the next piece. When the answer may come later, prepare only the pieces that do not depend on it.
4. A correction: fix it, run `check_markup` again, and show it at the one width it concerns, not at every width and mode. Say where it belongs, and keep it for the next pieces:
   - this piece only: the product's code, nothing more;
   - a choice of this product on a Magma pattern (an open choice it fixes, a situation it maps to a case), or a pattern of its own: its layer, `/magma:pattern-layer`, with the person's reason and the date under `## Why`;
   - something Magma decides wrong or lacks (a component, a pattern, a block, a layout, a rule of the design language): applied in the product's code meanwhile, and proposed as an issue on Magma in the report of "When you are done", with the person's words and the date, as path 2 says.

   When the place is not clear, ask the person with the piece: a choice of the product and a default of Magma read alike.
5. Once the piece is approved, and before the next one starts: render it at every width the view supports, in both modes, light and dark, and in the product's theme when it sets one (`render_preview` with `widths`, `mode` and `theme`), with the project's lint and type check. Only what these checks find is shown again. So the review of the whole view finds them done, and a correction does not wait for every width to render again.

## In one block

Build every proven piece, then show them together, at both widths, for review. When the review finds a correction of a Magma layout, block, pattern or component, the pieces that use the same one go back to piece by piece until it is settled; a correction of one piece only stays in that piece.

## Who decides

The person can ask for either mode ("all at once", "one piece at a time"): their word wins over the check. With no one to answer (a run nobody watches, an eval), build in one block and end with the list of the pieces, each with its images, for review.

Then go back to the path you came from.

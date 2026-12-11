# Build a view piece by piece, or in one block

Decided by the maintainer on 2026-12-03 (#1625, "Building a view piece by piece"): a view is
built in small pieces, each shown and approved before the next, never built whole and then
reviewed from hundreds of screenshots. The 129 shots of the studio redesign (2026-11-30) showed
one cause, the missing layout, in every one of them: it was found many times instead of once,
and the other pieces were built on it. First use: the home of the studio (#1649, PR #1664),
four pieces, the bar, the hero, the starts, the parts of the theme.

The consumer skill `ui` follows the same rule (`projects/claude-plugin/templates/ui/references/pieces.md`),
and `v2:design-build` its counterpart for any design system.

## The piece

The smallest thing judged by looking at it: one region of one view, as its layout gives it, at
320 CSS px and at the widest width the view supports. Not a single component, not a whole view.
A change to one region of a view is one piece.

## Which mode each piece takes

Piece by piece is the default. A piece joins one block, reviewed at the end, only when
everything it uses is proven:

- each layout, block and pattern it follows is `decided` and names a product in
  `validated-on` (`npx nx run stencil:list.patterns`, or the list of `get_pattern`, gives both);
- no answer of the server for it carries `gap`, and the piece holds no prototype
  (`data-prototype`);
- no correction that touches it is still waiting in the register or in the product's layer.

Anything not proven, or that cannot be checked, means piece by piece, never one block by
default. One view may mix both: the proven pieces in one block, in order, up to the first piece
that is not; that one is shown with the block before it listed for review. Before building, say
in one line for each piece which mode it takes and why. So the block mode switches on by itself
as the patterns mature, with no rule to change later.

## Piece by piece

1. **Build it**, with every correction so far applied, and run its checks: `check_markup` of the
   MCP server, the project's lint and type check, then `v2:design-audit` as the gate.
2. **Show it live**: a preview on a local port (the product's dev server, or
   `mcp:serve.previews` for a draft) or a live widget, at 320 px and at the widest width, with
   one line of what to try or what to look at.
3. **Wait** for "ok" or what is wrong before the next piece. The answer may come later, from the
   phone: meanwhile prepare only the pieces that do not depend on it.
4. **A correction**: apply it, record it in the register at once with its level
   (`register.md`), and show it at the one width it concerns, not at every width and mode
   (the maintainer, 2026-12-10: rendering everything again at every correction costs time in
   the computing and in the waiting). The next piece is built with it already applied; a
   correction of a Magma level is kept in the product until Magma has it.
5. **Once the piece is approved**, before the next one starts: render it at every width the view
   supports, light and dark, in each theme the product sets, and run the rendered checks
   (contrast, targets, overflow). Only what they find is shown again. So the review of the whole
   view finds them done.

## In one block

Build every proven piece, then show them together, at both widths, for review. When the review
finds a correction of a Magma level, the pieces that use the same layout, block, pattern or
component go back to piece by piece until its line is written; a correction of one piece only
stays in that piece.

The batch review (every case prepared first, then shown in sequence) stays for decisions
independent of each other, such as the previews of a pattern; a build is sequential, because
each correction changes the pieces after it.

## Who decides

The maintainer can force either mode ("tutto a blocco", "a pezzi"): his word wins over the
check. With no one to answer (an eval, a run nobody watches), build in one block and end with the
list of the pieces, each with its images, for review.

## At the end of the view

The lines of a Magma level become work on Magma, one pull request per destination; the lines of
the product stay in its layer (`register.md`, "Emptying the register").

# Studio di Magma

The theme studio of the Magma design system: a web tool where the person who looks after a
product's design system balances the colours, the weights and the themes of a preset, looking at
the product painted with them. People work in it over days, going back and forth between its
steps (Colori, Pesi, Temi, Eccezioni, Giro completo).

Built with the Magma web components (`@maggioli-design-system/magma`, installed). The styles are
set up as Magma's guide says: `src/app.css` imports the Magma styles and fonts, `src/tailwind.css`
Tailwind 4 with the Magma theme; the build compiles them, with the Tailwind classes of
`index.html`, into `dist/app.css`, which `index.html` links.

Write each page in `index.html`. Use the Magma components and its MCP server; do not add other
libraries.

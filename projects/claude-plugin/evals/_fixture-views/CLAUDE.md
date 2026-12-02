# Servizi online del Comune

The web pages of the online services of a municipality and of their administration, built with
the Magma web components (`@maggioli-design-system/magma`, installed).

The styles are set up as Magma's guide says: `src/app.css` imports the Magma styles and fonts,
`src/tailwind.css` Tailwind 4 with the Magma theme; the build compiles them, with the Tailwind
classes of `index.html`, into `dist/app.css`, which `index.html` links.

Write each page in `index.html`. Use the Magma components and its MCP server; do not add other
libraries.

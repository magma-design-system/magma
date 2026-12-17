# Changelog

Every release of `@maggioli-design-system/identity`, newest first. Each section is the body of the GitHub
release with the same tag, written by git-cliff from the conventional commits of the
package.

## [identity@3.0.0] - 2026-12-17

### Documentation

- *(identity)* Name Maggioli Academy among the registered marks

### Features

- *(identity)* [**breaking**] Remove the dated product logos
  - The removed families are gone from dist/products/ and dist/identity.json. A product that still shows one of them keeps the files of identity 2.x, or copies them from there.
- *(identity)* Declare the rights of each artwork

## [identity@2.2.0] - 2026-10-15

### Bug Fixes

- *(identity)* Encode the webp files as webp, and check every format in the build
- *(identity)* List the webp files in directory-tree.json

### Build

- *(design-tokens,identity,styles,svg-icons,icons,magma)* Ship CHANGELOG.md in every package

### Features

- *(identity)* Publish dist/identity.json, the facts the file names lose

# typescript language reading

Statement ids: complete

## Observable Behaviour

* {#s-mz9otb <arch,m-yy30zw} The TypeScript reading parses JSX syntax in files whose names end `.tsx`.

* {#s-6iteu3 <arch,m-jz8p3b} **Source files.** The TypeScript reading reads files whose names end `.ts` or `.tsx`.

* {#s-ghis6o <arch,m-jz8p3b} A TypeScript file under a configured test directory is a test file when its name ends `.test.ts` or `.test.tsx`.

* {#s-ynddle <arch,m-jz8p3b} A TypeScript file explicitly listed in `test_files` is a test file.

* {#s-4a649q <arch,m-jz8p3b} Comment offsets returned for a TypeScript reading refer to positions in the original source text, not text masked for parsing.

* {#s-qkq11z <arch,m-jz8p3b} **Tests and groups.** TypeScript uses JavaScript's `describe`,
  `test` and `it` calls, including their supported modifiers and declared
  wrappers, as grouping and test units; test names follow the JavaScript
  reading.

* {#s-me9dys <arch,m-jz8p3b} **Normalisation.** TypeScript normalization removes comments outside literals.

* {#s-ofl0ov <arch,m-jz8p3b} TypeScript normalization removes syntax erased by TypeScript from normalized source.

* {#s-xsehoc <arch,m-jz8p3b} TypeScript normalization preserves runtime syntax and literal contents.

* {#s-mnq4ul <arch} A type-only export declaration is erased from normalized runtime
  source; in a mixed export, type-only specifiers are erased while value
  specifiers and the syntax needed to export them remain.

* {#s-y95kc0 <arch,m-yy30zw} **TSX text normalisation.** In the normalised text of a `.tsx` file, every run of whitespace in JSX text becomes one space.

* {#s-ijgfvl <arch,m-yy30zw} The normalised text of a `.tsx` file keeps JSX attribute string values as written.

* {#s-r1w009 <arch} The TypeScript language reader returns dependency candidates as source-level references without resolving them to project paths.
## Dependencies

* `specs/language-readers.md` defines the shared reader interface.
* `specs/language-registry.md` defines path-based reader selection.
* `specs/language-javascript.md` defines JavaScript test-name and JSX behavior reused by the TypeScript reading.


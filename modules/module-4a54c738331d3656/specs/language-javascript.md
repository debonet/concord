# javascript language reading

Statement ids: complete

## Observable Behaviour

* {#s-wthfms <arch,m-yy30zw} **Files.** The JavaScript reading reads files whose
  names end `.js`, `.mjs`, `.cjs` or `.jsx`. {#s-dnog08 <arch,m-yy30zw} A test file
  is such a file under a configured test directory whose name ends
  `.test.js`, `.test.mjs`, `.test.cjs` or `.test.jsx`, or is explicitly listed
  in `test_files`; it is read with the
  same comments, directives, test and grouping units and header as a
  `.test.js` file.

* {#s-5b1pwd <arch,m-yy30zw} The JavaScript reading parses JSX syntax in files whose names end `.jsx`.

* {#s-lwbls1 <arch,m-yy30zw} **JSX literal content.** JSX text and the string values of JSX attributes are literals: nothing inside them is read as a directive or as a `describe`, `test` or `it` call, and punctuation in JSX text does not open a JavaScript literal or comment. 
* {#s-z7g07z <arch,m-yy30zw} A comment
  inside a JSX expression container, as `{/* … */}`, is a block comment,
  so a directive keyword in it is no directive.
  {#s-6t6hbx <arch} For JavaScript code normalization, characters in JSX text receive the JSX-text classification and characters in JSX attribute string values receive the attribute-string classification; characters in JSX expressions retain their JavaScript classification.

* {#s-9guyrl <arch,m-yy30zw} **No JSX elsewhere.** A file whose name ends `.js`,
  `.mjs` or `.cjs` is read with no JSX: a `<` in it never opens a JSX
  element.

* {#s-nl54ky <arch} The JavaScript JSX parser returns no program when source is
  syntactically invalid instead of throwing; the reading then treats the
  source as unparsed text.

* {#s-yu9dcv <arch,m-yy30zw} **JSX text normalisation.** In the normalised text of a `.jsx` file, every run of whitespace in JSX text becomes one space.

* {#s-xg7vjk <arch,m-yy30zw} The normalised text of a `.jsx` file keeps JSX attribute string values as written.

* {#s-0fwl0f <arch} The JavaScript language reader returns dependency candidates as source-level references without resolving them to project paths.
* {#s-r4c7m2 <arch} A JavaScript `import()` with a string literal source returns that specifier as a dependency candidate with kind `dynamic import`; a computed source is unexamined evidence.
* {#s-v8q2n5 <arch} JavaScript directive scanning advances across line and block comment offsets in source order and reads a directive only when its comment begins at the first non-whitespace character of its line.
## Dependencies

* `specs/language-readers.md` defines the shared reader interface.
* `specs/language-registry.md` defines path-based reader selection.
* `specs/artifact-model.md` defines the shared test-unit and wrapper model.


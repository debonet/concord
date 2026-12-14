# html language reading

Statement ids: complete

## Observable Behaviour

* {#s-nachij <arch,m-yy30zw} **Files.** The HTML reading reads files whose names
  end `.html` or `.htm`. {#s-uhmyhr <arch,m-yy30zw} The HTML reading never
  classifies an HTML file as a test file.

* {#s-qwlue5 <arch,m-yy30zw} In HTML files, `@spec`, `@proves`, `@guards` and
  `@test-wrapper` comments do not create test ownership, proof, guard or wrapper
  relationships.

* {#s-2moieq <arch,m-yy30zw} **HTML comment spans.** Outside `<script>` and `<style>` content, an HTML comment starts at `<!--` and ends at the next `-->`.

* {#s-37d7y5 <arch,m-yy30zw} A `<!--` sequence inside an HTML attribute value does not start an HTML comment.
  {#s-1j5z4y <arch,m-yy30zw} Nothing inside the content
  of a `<script>` or `<style>` element or inside an attribute value is read
  as a directive.

* {#s-2nnztd <arch,m-yy30zw} **Directive comment boundary.** An HTML directive comment opens and closes on one line and has only whitespace outside its directive text.

* {#s-x6hqft <arch,m-yy30zw} The text between `<!--` and `-->`, trimmed, is the directive text, as in `<!-- @checks i-xxxxxx@hhhhhhh -->`, `<!-- @implements s-xxxxxx@hhhhhhh -->`, `<!-- @tested-by test/page.test.js -->` or `<!-- @follows g-xxxxxx@hhhhhhh -->`.

* {#s-jsskax <arch,m-yy30zw} The HTML reading classifies text inside an actual HTML comment span as `m`, and comment-like text inside an attribute value as `c`.
  {#s-zney60 <arch,m-yy30zw} A comment whose
  trimmed text begins `@implements`, `@tested-by`, `@checks` or `@follows`
  is read as that directive, well formed or not; one spanning several
  lines, or sharing its line with other text, is malformed.

* {#s-qb233y <arch,m-yy30zw} **Header.** An HTML file's header ends at its first
  line holding, outside comments, anything but whitespace and a
  `<!DOCTYPE …>` declaration, so its directives may sit above or below the
  doctype.

* {#s-zsxa7g <arch,m-yy30zw} **Normalisation.** The normalised text of an HTML
  file is its text with every comment removed, then every run of
  whitespace collapsed to one space and both ends trimmed.

* {#s-g6sic0 <arch} The HTML language reader returns dependency candidates as source-level references without resolving them to project paths.
## Dependencies

* `specs/language-readers.md` defines the shared reader interface.
* `specs/language-registry.md` defines path-based reader selection.


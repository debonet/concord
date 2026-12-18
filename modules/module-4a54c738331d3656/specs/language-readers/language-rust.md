# language rust

Statement ids: complete

{#s-jqqjjj <arch,m-yy30zw} **Files.** The Rust reading reads files whose names
  end `.rs`. {#s-rdpnaf <arch,m-yy30zw} An `.rs` file under a configured
  test directory is a Rust test file. {#s-z6r8qu <arch,m-yy30zw} **Comments and literals.** Its comments are `//` line
  comments, `///` and `//!` doc comments among them, and `/* */` block
  comments, which nest. {#s-p069rs <arch,m-yy30zw} Its literals are strings with
  escapes, raw strings `r"…"` and `r#"…"#` with any number of `#`, byte and
  raw byte strings, and character literals, a `'` opening one only when one
  character or one escape and then a `'` follow it, and a lifetime otherwise.
  {#s-m7xrlq <arch,m-yy30zw} Nothing inside a literal or a comment is read as a
  directive.

* {#s-wut129 <arch,m-yy30zw} A directive keyword at
  the start of a doc comment's or a block comment's text is no directive.

* {#s-846yjd <arch,m-yy30zw} **Tests and groups.** A function item is a test
  unit when it carries an attribute outside comments and literals whose path is
  `test` or ends in `::test`. {#s-3cyz1y <arch,m-yy30zw} This includes
  `#[test]` and `#[tokio::test]`.
  {#s-qi99eu <arch,m-yy30zw} A Rust test unit is named by its function
  identifier. {#s-n4r9dw <arch,m-yy30zw}
  An inline module, `mod <identifier> {`, is a grouping unit named by its
  identifier, enclosing every item inside its braces; a module declared with
  no body, `mod a;`, is none.

* {#s-zrjuk3 <arch,m-yy30zw} **Header.** A Rust file's header ends at its first
  line holding code once comments are masked; an inner attribute (`#![…]`)
  is code, and nothing is pinned above the header.

* {#s-k6leed <arch,m-yy30zw} **No wrappers.** Wrapper lines are read only in
  JavaScript files; in a Rust file a wrapper line is misplaced.

* {#s-1a9ecj <arch,m-yy30zw} **Normalisation.** The normalised text of a Rust file
  is its source with every comment, doc comments included,
  removed outside literals, then every run of whitespace outside literals
  removed, except a run between two characters each a letter, a digit or
  `_`, which becomes one space.

* {#s-1rur3q <arch} The Rust language reader returns dependency candidates as source-level references without resolving them to project paths.
## Dependencies

* `specs/language-readers.md` defines the shared reader interface.
* `specs/language-registry.md` defines path-based reader selection.


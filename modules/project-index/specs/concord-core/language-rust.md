# Language Rust

Statement ids: complete

{#s-kp16mu <arch,m-yy30zw} An `.rs`
  file explicitly listed in `test_files` is a Rust test file.

* {#s-op9bak <arch,m-yy30zw} **Test modules.** An owner line directly above a test
  module inside a source file is block-level and owns every test inside that
  module. Proof, guard and test-implementation groups do not inherit through
  module nesting; a test uses the groups whose source ranges overlap it.

* {#s-trdu1m <arch,m-yy30zw} **Directives.** A directive is a `//` line comment
  that is not a doc comment, the line optionally indented, as
  `// @proves s-xxxxxx@hhhhhhh`, `// @implements s-xxxxxx@hhhhhhh`,
  `// @tested-by test/path.test.rs` or `// @checks i-xxxxxx@hhhhhhh`.
  
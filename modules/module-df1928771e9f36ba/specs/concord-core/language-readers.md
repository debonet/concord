# Language Readers

Statement ids: complete

{#s-5qkgm9 <m-efrniq} Shared Concord code determines indentation-scoped directive groups from comment locations.

* {#s-5un01z <arch,m-yy30zw} **Directives in each language's comments.** Owner
  lines, link lines, wrapper lines, implementation links and guidance references are written in the
  directive comment of the file's language reading, with the same text after
  the comment opener as in JavaScript (`@spec specs/<path>.md`,
  `@proves s-xxxxxx@hhhhhhh`, `@implements s-xxxxxx@hhhhhhh`,
  `@tested-by test/file.test.js`, `@checks i-xxxxxx@hhhhhhh` and
  `@follows g-xxxxxx@hhhhhhh`).
  {#s-k6laav <m-efrniq} Language readings do not assign directive ownership based on language syntax or test-framework nesting.

* {#s-pg0vpb <m-efrniq} A language reading associates each supported stable identity marker with its test unit.

* 
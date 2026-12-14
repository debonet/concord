# readers language reading

Statement ids: complete

## Observable Behaviour

  {#s-3fzgrr <m-efrniq} The user asked for language support to live in one file per language.
* {#s-5un01z <arch,m-yy30zw} **Directives in each language's comments.** Owner
  lines, link lines, wrapper lines, implementation links and guidance references are written in the
  directive comment of the file's language reading, with the same text after
  the comment opener as in JavaScript (`@spec specs/<path>.md`,
  `@proves s-xxxxxx@hhhhhhh`, `@implements s-xxxxxx@hhhhhhh`,
  `@tested-by test/file.test.js`, `@checks i-xxxxxx@hhhhhhh` and
  `@follows g-xxxxxx@hhhhhhh`).
  {#s-rkbz86 <arch,m-yy30zw} Wherever Concord's specs say a `//` line comment,
  `describe`, or `test` and `it`, they mean, in a file of another language,
  that language's directive comment, grouping unit and test unit.

* {#s-rh750h <m-efrniq} **One module per language.** The language-specific reading for each supported programming language resides in its own dedicated language module file.

* {#s-p54hx2 <m-efrniq} **Shared checker boundary.** The checker consumes language modules through one common reading interface. It owns project traversal, spec and link resolution, coverage, reporting and shared language-independent helpers; it does not select language behavior through extension lists or language-specific branches spread through the checker. Adding a language means adding its reading module and registering that module in one central language registry.

* {#s-k9xdwy <m-efrniq} **Language module contract.** A language reading declares its language name.

* {#s-xp3ei7 <m-efrniq} A language reading declares the file extensions it supports.

* {#s-2t4tbs <m-efrniq} A language reading determines whether a source file is a test file.

* {#s-1lzwxr <m-efrniq} A language reading returns source text for a file it reads.

* {#s-ovyl2e <m-efrniq} A language reading locates comments and directive markers in source text.

* {#s-cn3oqp <m-efrniq} A language reading determines the test units in a test file.

* {#s-pg0vpb <m-efrniq} A language reading associates each supported stable identity marker with its test unit.

* {#s-ytxfg0 <m-efrniq} A language reading normalizes source content for comparison.

* {#s-24nin4 <m-efrniq} Each test unit exposes its declaration-start location.

* {#s-ke7dcy <m-efrniq} Each test unit exposes the comment form used for its stable identity marker.

* {#s-uuemtd <m-efrniq} Shared Concord code determines file-header directive groups from comment locations.

* {#s-5qkgm9 <m-efrniq} Shared Concord code determines indentation-scoped directive groups from comment locations.

* {#s-k6laav <m-efrniq} Language readings do not assign directive ownership based on language syntax or test-framework nesting.

* {#s-5sx69i <m-edoxhm} Each language reading exposes named function and method regions for the tree viewer, with the declaration name and physical source range; regions are returned in source order and retain nesting, while readings with no supported declarations return an empty list.
## Dependencies

* `specs/source-text-normalization.md` defines the shared normalization helpers available to language readers.

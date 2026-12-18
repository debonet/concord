# Rust owner-line parsing

Statement ids: complete

## Owner-line placement

* {#s-8tx2ob <arch,m-yy30zw} **Owner-line placement.** A run of Rust owner lines sits
  directly above a test or grouping unit when every line between the run's
  last line and the item's `fn` or `mod` line is an outer attribute (`#[…]`)
  or a doc comment and no line from the run to the item is blank. `@proves`,
  `@guards` and test `@implements` directives instead define source regions
  by their indentation and do not need to sit above an item.

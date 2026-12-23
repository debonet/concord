# artifact markers

Statement ids: complete

{#s-tgl5ly <arch} The JavaScript reading recognizes an otherwise extensionless file whose first line is `#!/usr/bin/env node` as JavaScript, so its source groups and directives are parsed using JavaScript rules.
* {#s-rv4wbq <arch,m-r3llz8} JavaScript, TypeScript, Rust, CSS and HTML implementation files use the comment syntax of their declared language reading; no directive inside a string, literal or block comment is read unless that language's reading expressly accepts it.
* {#p-38eqyz >specs/artifact-model.md#statements-that-describe-a-test} A test file may
  carry an implementation reference for a statement that describes a test,
  at the test rather than in its header.
* 
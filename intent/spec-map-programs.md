# Separate Concord map programs

* {#m-b4h874} USER: “Refactor Concord’s `spec-map` into distinct programs and cohesive implementation modules. Do not make code changes before updating the specifications.

Start by inventorying every `spec-map` option, its behavior, callers, tests, and documentation. Assign each responsibility to its canonical command: `diagnostics`, `query`, `validate`, `remap`, `clean`, or `migrate`. Decide where the remaining legacy behaviors belong: `--gate` and `--cache-checksum`. If either behavior should be retired, specify the transition and write a dated migration guide.

Then split the implementation by responsibility. `scripts/spec-map.js` must no longer be the shared home for command handlers and unrelated features. Commands should import focused modules; shared parsing and mapping logic should live in cohesive library modules with clear interfaces. Keep a deprecated `spec-map` shim only for the compatibility period defined by the specs. Do not merely move the existing monolith behind new command wrappers.

Update all affected specifications first. Then implement from those specs, updating binaries, command dispatch, tests, documentation, and migration guidance. Search for and resolve stale `spec-map` instructions, especially in older migration guides. Preserve project behavior unless the specs explicitly change it.

Run the full test suite after implementation and run `bin/concord validate`. Report the new module boundaries, the fate of each old option, compatibility behavior, and verification results.”

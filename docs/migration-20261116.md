# Language reader modules

**Relevant since: 2026-11-16.**

Concord now keeps each configured language's reader declaration in
`scripts/languages/<language>.js`. The central registry is
`scripts/languages/index.js`; the checker uses that registry for language
names, source extensions, test-file suffixes, source reading, test units,
normalization, code references, guidance references, and comment locations.

Existing adopting projects do not need to change `concord.json`, their source
files, or their checker commands. The configured names are `javascript`,
`typescript`, `css`, `html`, `rust`, and `bash`.

Bash projects can declare `"bash"` in `languages`. Concord reads `.sh` and
`.bash` files and executable extensionless files with a Bash shebang. Bash
suite scripts may use `*.test.sh`, `*.test.bash`, `test_*.sh`, `*_test.sh`, or
`run_tests.sh` names. Since shell scripts have no shared test-case syntax,
Concord treats each such test script as one test unit; put `@proves` groups in
`#` comments at the source regions they cover. Since the test unit spans the
whole script, every proof region intersects that unit.

When adding a language to Concord:

1. Add one reader module in `scripts/languages/` that declares the language's
   files and implements the common reader operations.
2. Register that module in `scripts/languages/index.js`.
3. Add the language name and behavior to the language-reading sections of
   `specs/concord-process.md`, plus behavior tests in
   `test/language-readings.test.js`.
4. Add `@implements` and `@tested-by` links to the new module and its tests.

Do not add a language-specific extension list, test suffix, or parser branch
to the command dispatcher, deprecated `scripts/spec-map.js` shim, or config
loader. Register language-specific syntax and source-reading behavior in the
language reader modules and focused parser modules they use. Shared utilities
may be used by readers, while each reader determines how those utilities
apply to its language.

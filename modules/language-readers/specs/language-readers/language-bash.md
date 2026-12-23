# language bash

Statement ids: complete

{#s-9fk6j3 <m-y2l3xm} **Bash comments.** A `#` begins a comment only where Bash grammar permits it; a `#` inside single-quoted, double-quoted or ANSI-C-quoted text, an escaped word, or a here-document body does not begin a comment.

* {#s-sqyhjm <m-y2l3xm} **Bash directives.** A full-line Bash comment may carry `@spec`, `@proves`, `@guards`, `@follows`, `@implements`, `@tested-by` or `@checks` directives, using the same meanings and source-group placement rules as other script languages.

* {#s-eomkj8 <m-y2l3xm} A shebang beginning `#!` on the first line is not read as a Bash directive.

* {#s-fptplo <m-y2l3xm} A Bash here-string (`<<<`) supplies a word to its command; it does not begin a here-document or hide following lines from comment and directive reading.

* {#s-vdv2uu <arch} The reading removes a backslash immediately followed by a newline before deciding whether a `#` at the start of the next word begins a comment.

* {#s-mfkc16 <arch} A here-document delimiter is matched after shell quote removal, including when quoted and escaped portions are concatenated in one delimiter word.

* {#s-yrnp5s <m-x1h6py} For Bash parsing, each CRLF pair is equivalent to one LF line ending, including in escaped continuations and here-document delimiter termination; the carriage return is not part of a continued shell word or closing delimiter.

* {#s-wbx0sc <m-x1h6py} On CRLF input, source slices and offsets refer to the original text.

* {#s-00p5e4 <m-x1h6py} A CRLF pair counts as one physical line ending for reported source line numbers and ranges.

* {#s-3rt4nj <arch} A `<<` shift operator inside an arithmetic expansion is not a here-document introducer.

* {#s-g76ukd <s-k9xdwy,m-y2l3xm} **Bash normalization.** The normalized text of a Bash file preserves shell words and literals while removing comments.

* {#s-wqmdfn <s-k9xdwy,m-y2l3xm} A Bash file under a configured test directory is a test file when its name matches `*.test.sh`, `*.test.bash`, `test_*.sh`, `*_test.sh` or `run_tests.sh`.

* {#s-9mj5o1 <s-k9xdwy,m-y2l3xm} Each Bash test file contains exactly one test unit.

* {#s-iygaes <s-k9xdwy,m-y2l3xm} A Bash test unit is named by its file's basename.

* {#s-wt2uai <s-k9xdwy,m-y2l3xm} A Bash test unit's source range covers its entire file.

* {#s-tty9h2 <s-k9xdwy,m-y2l3xm} Bash test files do not declare Concord test wrappers.

* {#s-55ezqi <m-gd4p2n,m-crpm38,arch} A Bash test file's single whole-file unit places its identity marker in a trailing Bash comment on the final physical line of the first non-shebang logical command. When that command continues across lines, the marker follows its final continuation line; adding the marker does not split or alter the command. The Bash reading associates the marker at that language-defined location with the file's sole test unit, without requiring the marker's physical line to equal the command's first line.

* {#s-s58i23 <arch} The Bash language reader returns dependency candidates as source-level references without resolving them to project paths.

* {#s-qv82la <arch} The Bash reader recognizes `.sh` and `.bash` paths, and recognizes an extensionless path when its first line has a Bash shebang.

* {#s-ux7w2m <arch} When a Bash `source` or `.` command has a computed path, the reader reports it as unexamined evidence with its source line and reason `Bash source path is dynamic`.

* {#s-r98w2a <arch} A Bash dependency candidate is reported only when the `source` or `.` command word occurs as shell syntax, outside comments, quoted literals and here-document bodies; command-like text inside those regions is ignored.

* {#s-j8h3ks <arch} `fvnExecutableLineBash` returns the physical lines that contain executable Bash commands, excluding shell-control syntax and continuation lines.

* {#s-b4h2tr <arch} `fvaTraceBash` resolves each `__CONCORD_COV__<path>:<line>__ ` record against its working directory and returns unique line numbers grouped by absolute path.
## Dependencies

* `specs/language-readers.md` defines the shared reader interface.
* `specs/language-registry.md` defines path-based reader selection.


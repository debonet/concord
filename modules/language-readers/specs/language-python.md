# Python language reading

Statement ids: complete

## Purpose

* {#s-qx8v2a <m-qx8v2p} The Python language reader makes Python source and test declarations available to Concord's shared project index.

## Observable Behaviour

* {#s-qx8v2b <m-qx8v2p} The Python reading is named `python` and reads `.py` files when `python` is present in the project's configured `languages`.
* {#s-qx8v2c <m-qx8v2p} A `.py` file is a Python test file when its path is under a configured test directory and its basename matches `test_*.py` or `*_test.py`, or when the path is explicitly listed in `test_files`.
* {#s-qx8v2d <m-qx8v2p} A Python comment begins at `#` only where Python lexical rules recognize a comment; `#` inside a string literal is not a comment.
* {#s-qx8v2e <m-qx8v2p} Concord directives in Python use full-line `#` comments; an inline comment after Python code is not a directive location.
* {#s-qx8v2f <m-qx8v2p} Python directives use the shared Concord directive names and source-group scope rules, including the header separator and indentation-based nesting rules.
* {#s-qx8v2g <m-qx8v2p} Source offsets and reported line ranges from Python reading refer to the original file contents, including files with CRLF line endings.
* {#s-qx8v2h <m-qx8v2p} Python normalization removes comments and normalizes whitespace outside string literals while preserving string literal contents.
* {#s-qx8v2i <m-qx8v2p} The Python reading exposes named `def` and `async def` function and method regions with declaration names and physical ranges that include decorators, signatures, and bodies; nested regions are retained in source order.
* {#s-qx8v2j <m-qx8v2p} A Python test file's test units are module-level `def` or `async def` declarations named `test_*`, methods named `test_*` in classes named `Test*`, and methods whose names begin with `test` in classes declaring a base whose name ends in `TestCase`.
* {#s-pycv03 <m-qx8v2p} A Python test unit's stable identity is a `#ut-xxxxxx` or `#it-xxxxxx` marker either in a full-line `#` comment immediately before its first decorator or declaration, or in a trailing `#` comment on its `def` or `async def` declaration line; the marker prefix determines the test kind.
* {#s-pycv04 <m-py6cv1} Concord associates a Python test identity marker in either accepted position with exactly one recognized test unit, including decorated, asynchronous and class-method test units, and reports ambiguous or unattached markers.
* {#s-pycv06 <m-py6cv1} A parsed Python test unit exposes its declaration line, preceding marker line and same-line marker position separately, so runtime collection locations and stable identity markers resolve to that same declaration.
* {#s-pycv07 <m-py6cv1} A parsed Python test unit exposes its first and last source lines as one-based `nFirstLine` and `nLastLine` values, so shared test-identity diagnostics report a valid declaration range.
* {#s-qx8v2m <m-qx8v2p} A Python test unit is named by its function name, or by `<class-name>.<method-name>` for a class method; parameterized invocations retain the source unit's single identity.
* {#s-qx8v2n <m-qx8v2p} Python test kind is never inferred from a test's name, decorators, or file path when its identity marker is missing or malformed.
* {#s-qx8v2o <m-qx8v2p} Python dependency reading returns source-level candidates for `import` and `from ... import ...` statements without resolving candidates to project paths.
* {#s-qx8v2q <m-qx8v2p} Calls to `importlib.import_module` or `__import__` with a string-literal target are returned as Python dependency candidates without resolving them to project paths.
* {#s-qx8v2r <m-qx8v2p} Python wrapper declarations do not create test units; only the declared Python test forms are recognized.
* {#s-qx8v2y <m-qx8v2p} A call to `importlib.import_module` or `__import__` whose target is not a string literal is reported as unexamined evidence with its source line and reason `Python import target is dynamic`.
* {#s-qx8v2z <m-qx8v2p} When Python syntax cannot be read, the reader reports a parse failure and does not infer test units, function regions, or dependencies from that file.

## Dependencies

* `specs/language-readers/language-readers.md` defines the common language-reading interface.
* `specs/language-readers/language-registry.md` defines project-configured reader selection.
* `specs/language-readers/directives-and-test-identities.md` defines shared directive and stable test identity rules.
* `specs/language-readers/dependency-detection.md` defines shared dependency evidence.

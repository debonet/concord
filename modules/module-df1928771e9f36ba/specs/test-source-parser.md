# Test source parser

Statement ids: complete

## Purpose

* {#p-yc7sgj >modules/module-df1928771e9f36ba/specs/artifact-parsing.md} `artifact-parsing.md` defines the normalized source records and parsed artifact records used in parser composition.
* {#p-y3c1aw >modules/module-df1928771e9f36ba/specs/source-text-utilities.md} `source-text-utilities.md` defines the injected source line offset helpers.
* {#p-h4m2rd >specs/language-readers.md} `language-readers.md` defines the injected path-based language selection and comment masking helpers.
* `specs/project-path-utilities.md` defines the injected POSIX path normalizer.
* `specs/test-directive-syntax.md` defines the `@proves`, `@guards`, and `@implements` form records consumed by the parser.
* `specs/implementation-region-index.md` defines the source-region scope helper consumed by the parser.
* {#p-gayyvr >modules/module-4a54c738331d3656/specs/concord-core/artifact-model-shared-contracts.md#test-files-and-owner-lines,specs/artifact-model.md#statements-that-describe-a-test,modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-markers.md#code-references} The artifact specifications define test ownership, proof and test-implementation links, and guard forms recognized by this parser.

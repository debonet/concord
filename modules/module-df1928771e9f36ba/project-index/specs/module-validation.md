# Module Validation

Statement ids: complete

* {#s-j9w4c2 <m-3x7kqv} A generated project file outside module roots identifies its module-owned source with a Concord-generated-from comment; Concord treats copied Concord tags in that output as non-owning copies, not separate artifacts.
* {#s-5a7c2e <m-3x7kqv} A generated output file declares its source with a language-appropriate comment containing `@concord-generated-from <project-relative-source-path>`; the source is an explicitly assigned module source or lies beneath exactly one module root.
* {#s-6b1d9f <m-3x7kqv} Concord excludes the generated output's copied tags from artifact ownership, relationship, coverage, and query indexes after verifying that its parsed tags match the declared source's tags.

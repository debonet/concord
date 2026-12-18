# Code text normalization

Statement ids: complete

## Purpose

Normalize source text using language-aware lexical classifications while preserving meaningful code differences.

## API

* {#s-e55201 <arch} `fsCodeNormal(sText, vsClass)` returns a normalized string from one class label per source character: it removes characters labeled `m`, collapses whitespace labeled `c` to one space only when the run separates Unicode letters or numbers, `_`, or `$`, and collapses each whitespace run labeled `j` to one space. Characters with other labels are preserved and do not participate in whitespace collapsing.

## Dependencies

* `specs/language-readers.md` supplies the language-specific classifications used to normalize code.
* `specs/source-text-normalization.md` defines generic whitespace normalization.

* {#s-zcb6gq <arch,m-2xr2e6} **Code normalisation.** The normalized text of a checked source region is its source with
  every comment removed (`//` line comments and `/* */` block comments in
  JavaScript, `/* */` comments in CSS), outside string, template and
  regular-expression literals, then every run of whitespace outside those
  literals removed, except a run lying between two characters each a
  letter, a digit, `_` or `$`, which becomes one space. 

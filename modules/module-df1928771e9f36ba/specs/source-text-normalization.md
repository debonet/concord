# Source text normalization

Statement ids: complete

## Purpose

Provide generic source-text normalizers for stable comparison.

## API

* {#s-d6ed88 <arch} `fsNormal(sText)` returns the text with each run of whitespace collapsed to one space and both ends trimmed.

## Dependencies

* `specs/language-readers.md` defines language-reader normalization behavior that may use these shared operations.

* {#s-3bftr3 <arch} The
  normalised text of any other region is its text with every run of
  whitespace collapsed to one space and both ends trimmed. 

## Dependencies

* `specs/language-readers.md` provides language-specific comment and lexical classifications.
* `specs/code-text-normalization.md` defines normalization for language-classified code text.
* `specs/source-text-normalization.md` defines generic whitespace normalization.

## Language-classified code


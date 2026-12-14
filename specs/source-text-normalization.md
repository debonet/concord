# Source text normalization

Statement ids: complete

## Purpose

Provide generic source-text normalizers for stable comparison.

## API

* {#s-d6ed88 <arch} `fsNormal(sText)` returns the text with each run of whitespace collapsed to one space and both ends trimmed.

## Dependencies

* `specs/language-readers.md` defines language-reader normalization behavior that may use these shared operations.

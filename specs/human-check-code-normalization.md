# Human check code normalization

Statement ids: complete

## Purpose

Normalize checked source regions so comment and whitespace-only edits do not invalidate human-check evidence.

## API

## Observable Behaviour

* {#s-zcb6gq <arch,m-2xr2e6} **Code normalisation.** The normalized text of a checked source region is its source with
  every comment removed (`//` line comments and `/* */` block comments in
  JavaScript, `/* */` comments in CSS), outside string, template and
  regular-expression literals, then every run of whitespace outside those
  literals removed, except a run lying between two characters each a
  letter, a digit, `_` or `$`, which becomes one space. {#s-3bftr3 <arch} The
  normalised text of any other region is its text with every run of
  whitespace collapsed to one space and both ends trimmed. 

## Dependencies

* `specs/language-readers.md` provides language-specific comment and lexical classifications.
* `specs/code-text-normalization.md` defines normalization for language-classified code text.
* `specs/source-text-normalization.md` defines generic whitespace normalization.

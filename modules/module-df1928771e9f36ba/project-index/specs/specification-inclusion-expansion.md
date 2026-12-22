# Specification Inclusion Expansion

Statement ids: complete

* {#s-m9w2vx <arch} `ffsTextIncluded(vaInclusion)` returns `fsText(marker)`, which recursively expands the valid inclusion edges belonging to that marker.
* {#s-b4q8zt <arch} Inclusion expansion applies valid edges in descending relative-offset order, substitutes each included statement's recursively expanded text at its written inclusion token, and normalizes the resulting text with the shared source-text normalizer.
* {#s-0b7m1c <arch} `fvaSpecIncluded(vaSpecRaw, aParseCache)` returns specification records derived from the raw parsed markers, with inclusion relationships constructed from those markers; a marker with inclusions receives `sTextIncluded` and its included-text `sHash`, computed through the supplied text-hash provider when one is available.
* {#s-4w1s8q <arch} A raw parsed marker with no inclusion references is returned unchanged, preserving its existing fields; a marker with one or more inclusion references receives normalized `sTextIncluded` and `sHash` even if none resolve, and unresolved inclusion tokens remain written and unexpanded.
* {#s-fc4ubx <arch,m-5err3p} **The hash follows the parent.** A statement's hash is
  taken (The text hash) over its text with each resolving inclusion
  replaced by the normalised text of the line it names, an included
  statement's own resolving inclusions replaced first; an inclusion that
  does not resolve stays as written. {#s-83mryk <arch,m-5err3p} A
  change to a parent's normalized text changes the hash of each statement
  derived from it.
* {#s-df84cf <m-5err3p} **Each derived statement is implemented whole.** An
  `@implements` reference naming a parent implements the parent only: it
  counts for no statement derived from it, in (31) or anywhere else.

## Dependencies

* `specs/specification-roots.md` defines resolution and cycle classification for root and inclusion edges.
* `specs/artifact-parsing.md` defines the raw specification marker records supplied to this provider.
* `specs/artifact-model.md` defines inclusion syntax, normalized expanded text, and the statement hash derived from that text.
* `specs/parse-cache.md` defines cached text hashing when an included-text hash provider is supplied.

# Query term analysis

Statement ids: complete

## Purpose

Extract compact search terms from text for Concord query and link-proposal ranking.

## API

* {#s-6k9r3m <arch} `fvsTermForText(sText)` returns unique spans and quoted strings from the input whose terms have at least three characters.

## Dependencies

* `specs/relationship-analysis.md` defines ranking and analysis that consume normalized query terms.

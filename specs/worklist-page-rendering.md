# Worklist page rendering

Statement ids: complete

## Purpose

Render the HTML page for interactive-check worklists.

## API

* {#s-su7q4e <arch} `fsPageForChecks(sTemplate, sName, vaCheck, hasher)` returns an HTML string with escaped name, rendered check cards, and embedded unit data.
* {#s-fcd83b <arch} `asEntityForChar` maps `&`, `<`, `>`, double quote, and apostrophe to their corresponding HTML entities.
* {#s-5osko4 <arch} `asWhyForReason` maps `reworded` to `Reworded since its pass on ` and `code` to `The code it checks changed since its pass on `.
* {#s-g8fb3h <arch} `faWorklistPageRenderers({asEntityForChar, fvtSpanForText, asWhyForReason, fsPlace, fasHashForTargets, fsOwnToolPath})` returns the page-rendering functions `{fsHtmlEscaped, fsPlainForSpec, fsWhyForCheck, fsOptionHtml, fsCardHtml, fsJsonForScript, fsPageForChecks}`.

## Dependencies

* `specs/human-checks.md` defines worklist status and check content.

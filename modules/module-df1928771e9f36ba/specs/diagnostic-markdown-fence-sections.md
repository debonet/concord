# Diagnostic Markdown fence sections

Statement ids: complete

## Purpose

Render diagnostic output for unclosed specification fences.

## API

* {#p-fenc01 >modules/module-df1928771e9f36ba/specs/diagnostic-rendering.md} Shared section-rendering and report-composition contract.

## Observable Behaviour

* {#s-du4nns <arch} **Unclosed fences.** A fence with no closing line runs to
  the end of its spec, and beside the other lists the command reports
  (18) each such fence, naming the spec and the opening line's number and
  text. 

## Dependencies

* `specs/artifact-markdown-structure.md` defines fence boundaries.
* `specs/diagnostic-rendering.md` defines how sections are composed into the command report.

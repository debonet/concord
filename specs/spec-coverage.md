# Spec Coverage Map

Statement ids: complete

## Purpose

Measure which source lines each test executes and join that with the tests'
statement links, so every source line names the statements that depend on it
and every line no statement depends on is surfaced for a person to classify.

The question the ruling below answered was this proposal: "generate the map
from the tests. Run each test with coverage on and record which lines of code
it executes. Each test already says which statements it checks, so every line
of code gets 'these statements depend on me' for free. It can't drift, because
it's measured, not written. It handles rules that are spread across modules,
because a test exercises all the code involved. It answers the questions
above: code no test reaches shows up as unexercised, and a reworded statement
shows exactly which lines its tests touch."



## API

* {#p-b79e6f >specs/language-readers/spec-coverage.md} Moved unchanged to specs/language-readers/spec-coverage.md.{#p-d684c2 >specs/language-readers/spec-coverage.md} Moved unchanged to specs/language-readers/spec-coverage.md.
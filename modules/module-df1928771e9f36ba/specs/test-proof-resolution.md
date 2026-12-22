# Test proof resolution

Statement ids: complete

## Purpose

Resolve parsed test relationships and associate proof and test-implementation groups with the test calls whose source they cover.

## API

* {#s-tvuwev <arch,m-154s6w} **Unlinked tests.** Beside the other lists the command reports (21) each discovered test call whose source range intersects no resolving `@proves` region. It reports one count per test file and an overall count. Link regions are determined only from directive groups and indentation; test declarations are used only to identify a test call intersecting the region.
  {#s-ggaonb <arch} With no argument it reports (21) over the whole tree; with a spec path, over that spec's test files; (21) never changes the exit code. 

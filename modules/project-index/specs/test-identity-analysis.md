# Test Identity Analysis

Statement ids: complete

* {#s-v8artq <arch} `fvaTestIdentityBad(aModel)` associates parsed identity markers with test calls, annotates calls with their unit id and test kind, and returns findings for malformed, missing, duplicate, misplaced, or unclassified identities.
* {#s-93643t <m-efrniq} Shared Concord code validates stable test-unit identities.
* {#s-4k7p2c <arch} Test-identity analysis does not determine whether an implementation region has unit-test coverage.
* {#s-6rxsc2 <m-gd4p2n,m-crpm38} Test identity ids are globally unique across the project marker namespace. A marker with a malformed id, a duplicate id, two markers associated with one test unit, a marker associated with no test unit, or a discovered unit without exactly one marker is reported in (40) and refuses the commit gate.
* {#s-yq1da9 <arch,m-itacmk} Current `#ut-` and `#it-` markers carry their test kind in the prefix and have no `kind` attribute. During migration, Concord reads legacy `{#t-xxxxxx kind=unit}` and `{#t-xxxxxx kind=integration}` markers as explicit classifications. A legacy marker may have at most one kind attribute; any other value or repeated kind attribute is malformed.
* {#s-pycv05 <m-py6cv1} Project identity analysis associates a Python test identity marker either at the reader-reported preceding-marker line or at the reader-reported same-line declaration position with exactly one recognized test declaration.

## Dependencies


# Test identities

Statement ids: complete

* {#s-ai27le <m-gd4p2n,m-crpm38,arch} A unit-test identity marker is `{#ut-xxxxxx}` and an integration-test identity marker is `{#it-xxxxxx}`, where each six-character id body is lowercase letters or digits. These are explicit stable identities, not synthetic ids, spec line types, proof directives or test names. Each parsed test unit has exactly one matching marker at the marker location defined and recognized by its language reading, in a comment position that reading supports. For JavaScript, the marker may prefix the test call as `/* {#ut-xxxxxx} */ test( "does a thing", () => {} );`. A test language reading that cannot carry the marker inline may use a `.concord` insertion diff with the standalone marker immediately before that declaration; Concord associates that virtual marker with the following test call.

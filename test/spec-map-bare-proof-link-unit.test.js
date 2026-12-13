"use strict";

const {
  faSourceForText, fvaLinkForForm, aFormLink
} = require( "../scripts/spec-map-index.js" );

// @proves s-7feec8
/* {#ut-dhk6vz} */ test( "reads a bare proof-link id without a content hash", () => {
  const aSource = faSourceForText(
    "// @proves s-abcdef\n", "test/example.test.js"
  );

  expect( fvaLinkForForm(
    aSource, Array.from( aSource.asnComment ), aFormLink
  )).toMatchObject([
    { sId: "s-abcdef", sHash: "", bWell: true, bGuard: false }
  ]);
});

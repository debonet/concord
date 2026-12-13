"use strict";

const aIndex = require( "../scripts/spec-map-index.js" );
const { fsErrForPartList } = require( "../scripts/spec-map-split-parts.js" )
  .faSplitParts( aIndex );

// @spec specs/spec-map.md
// @proves s-iwko4c
/* {#ut-6m4z7u} */ test( "reports placeholder, duplicate-id, and malformed part lists", () => {
  const aMarker = ( aOverride ) => ({
    sPath: "specs/sample.md", nLine: 7, sToken: "{#s-part01 parts=a,b}",
    sId: "s-part01", bPlaceholder: false,
    ...aOverride
  });
  const aModel = { avaMarkerForId: new Map([
    [ "s-part01", [ aMarker({}), aMarker({ nLine: 9 }) ] ],
    [ "s-part02", [ aMarker({ sId: "s-part02" }) ] ]
  ]) };

  expect( fsErrForPartList( aModel, aMarker({
    sToken: "{#s-? parts=a,b}", sId: null, bPlaceholder: true
  }))).toBe(
    "migrate: specs/sample.md:7  {#s-? parts=a,b}  part list left as written: on a placeholder\n"
  );
  expect( fsErrForPartList( aModel, aMarker({}))).toBe(
    "migrate: specs/sample.md:7  {#s-part01 parts=a,b}  part list left as written: duplicate id\n"
  );
  expect( fsErrForPartList( aModel, aMarker({
    sToken: "{#s-part02 parts=Bad,x}", sId: "s-part02"
  }))).toBe(
    "migrate: specs/sample.md:7  {#s-part02 parts=Bad,x}  part list left as written: not two or more distinct labels of lowercase letters, digits or -\n"
  );
});

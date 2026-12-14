"use strict";

const { favaMarkerForLabel } = require( "../scripts/specification-roots.js" );

const faMarker = ( sPath, sType, sLabel, aOverride = {} ) => ({
  sPath, sType, sLabel, bPlaceholder:true, bMalformed:false, ...aOverride
});

// @proves s-wakfil
// @proves s-y462l3
// @proves s-gq9hu3
// @proves s-5w8r1c
/* {#ut-v59yg6} */ test( "groups eligible placeholder labels by their own spec and type", () => {
  const aStatement = faMarker( "specs/a.md", "s", "shared" );
  const aDuplicate = faMarker( "specs/a.md", "s", "shared" );
  const aOtherType = faMarker( "specs/a.md", "m", "shared" );
  const aOtherSpec = faMarker( "specs/b.md", "s", "shared" );
  const aGrouped = favaMarkerForLabel([
    aStatement,
    aDuplicate,
    aOtherType,
    aOtherSpec,
    faMarker( "specs/a.md", "s", "ignored", { bMalformed:true } ),
    faMarker( "specs/a.md", "s", "", {} ),
    faMarker( "specs/a.md", "s", "not-placeholder", { bPlaceholder:false })
  ]);

  expect( Array.from( aGrouped.entries())).toEqual([
    [ "specs/a.md\ns-shared", [ aStatement, aDuplicate ]],
    [ "specs/a.md\nm-shared", [ aOtherType ]],
    [ "specs/b.md\ns-shared", [ aOtherSpec ]]
  ]);
});

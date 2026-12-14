"use strict";

const { faTargetForLabel } = require( "../scripts/specification-roots.js" );

const faResolve = ( sPath, sType, vaTarget ) => faTargetForLabel(
  { sType, sLabel: "rule" },
  { sPath },
  { avaMarkerForLabel: new Map([[ sPath + "\n" + sType + "-rule", vaTarget ]]) }
);

// @proves s-3m6k9d
// @proves s-gq9hu3
// @proves s-5w8r1c
// @proves s-wakfil
/* {#ut-1t7inp} */ test( "resolves a placeholder label only for its type and spec, rejecting absent or duplicate labels", () => {
  const aMotive = { sId: "m-abc123", sPath: "specs/current.md" };
  expect( faResolve( "specs/current.md", "m", [ aMotive ])).toEqual({
    aTarget: aMotive,
    sIdRetyped: null,
    sReason: null
  });

  const aSpec = { sId: "s-def456", sPath: "specs/current.md" };
  expect( faResolve( "specs/current.md", "s", [ aSpec ])).toMatchObject({
    aTarget: aSpec,
    sReason: null
  });

  const aWrongType = faTargetForLabel(
    { sType: "s", sLabel: "rule" },
    { sPath: "specs/current.md" },
    { avaMarkerForLabel: new Map([[ "specs/current.md\nm-rule", [ aMotive ]]]) }
  );
  expect( aWrongType ).toEqual({
    aTarget: null,
    sIdRetyped: null,
    sReason: "names a label marked nowhere"
  });

  const aOtherSpec = { sId: "m-ghi789", sPath: "specs/other.md" };
  const aOtherOnly = faTargetForLabel(
    { sType: "m", sLabel: "rule" },
    { sPath: "specs/current.md" },
    { avaMarkerForLabel: new Map([[ "specs/other.md\nm-rule", [ aOtherSpec ]]]) }
  );
  expect( aOtherOnly ).toEqual({
    aTarget: null,
    sIdRetyped: null,
    sReason: "names a label marked nowhere"
  });

  const aDuplicate = faResolve(
    "specs/current.md", "m", [ aMotive, { ...aMotive, sId: "m-jkl012" }]
  );
  expect( aDuplicate ).toEqual({
    aTarget: null,
    sIdRetyped: null,
    sReason: "names a label marked twice"
  });
});

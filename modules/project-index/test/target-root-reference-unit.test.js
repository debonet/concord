"use strict";

const { faTargetForRefId } = require( "../scripts/specification-roots.js" );

const faContextForLines = ( vaLine ) => ({
  avaMarkerForId: new Map(vaLine.map(( aLine ) => [ aLine.sId, [ aLine ] ])),
  avaMarkerForBody: new Map(vaLine.map(( aLine ) => [
    aLine.sId.slice( 2 ), [ aLine ]
  ]))
});

// @proves s-duj9ya
// @proves s-fd3g3x
// @proves s-y8lzbs
/* {#ut-8il33p} */ test( "resolves a root reference ID and reports missing, duplicate, and retyped IDs", () => {
  const aRoot = { sId: "s-root01", sType: "s" };
  expect( faTargetForRefId({ sId: "s-root01" }, faContextForLines([ aRoot ])))
    .toEqual({ aTarget: aRoot, sIdRetyped: null, sReason: null });

  expect( faTargetForRefId({ sId: "s-missing" }, faContextForLines([])))
    .toEqual({
      aTarget: null, sIdRetyped: null, sReason: "names an id marked nowhere"
    });

  const aReplacement = {
    sId: "s-replce", sType: "s", sTextRaw: "Same obligation"
  };
  expect( faTargetForRefId(
    { sId: "s-deleted" }, faContextForLines([ aReplacement ])
  )).toEqual({
    aTarget: null, sIdRetyped: null, sReason: "names an id marked nowhere"
  });

  const aDuplicateA = { sId: "s-dup001", sType: "s" };
  const aDuplicateB = { sId: "s-dup001", sType: "s" };
  expect( faTargetForRefId({ sId: "s-dup001" }, {
    avaMarkerForId: new Map([[ "s-dup001", [ aDuplicateA, aDuplicateB ] ]]),
    avaMarkerForBody: new Map([[ "dup001", [ aDuplicateA, aDuplicateB ] ]])
  })).toEqual({
    aTarget: null, sIdRetyped: null, sReason: "names an id marked twice"
  });

  const aRetyped = { sId: "m-retyp1", sType: "m" };
  expect( faTargetForRefId({ sId: "s-retyp1" }, faContextForLines([ aRetyped ])))
    .toEqual({
      aTarget: null,
      sIdRetyped: "m-retyp1",
      sReason: "retyped: now m-retyp1, a line of type motive (m)"
    });
});

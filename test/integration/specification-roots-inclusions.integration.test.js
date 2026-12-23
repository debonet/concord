"use strict";

const {
  faInclusionResolved, fvaInclusionForMarker
} = require( "../../modules/project-index/scripts/specification-roots.js" );
const { faRefParsed } = require(
  "../../modules/artifact-model/scripts/artifact-reference-syntax.js"
);

const faMotive = ( sId ) => ({
  sId,
  sType: "m",
  sSupersededBy: null,
  sList: null,
  vaInclusion: [],
  bClosed: true,
  sPath: "intent/motives.md",
  nLine: 1
});

const faStatement = ( sId, sList = null, vaInclusion = []) => ({
  sId,
  sType: "s",
  sSupersededBy: null,
  sList,
  vaInclusion,
  bClosed: true,
  bMalformed: false,
  bPlaceholder: false,
  sLabel: null,
  sPath: "specs/child.md",
  nLine: 4
});

// @proves s-6p3k8a
/* {#it-1x5jkd} */ test( "root inclusions resolve and reject self and duplicate roots", () => {
  const aMotive = faMotive( "m-incl01" );
  const aStatement = faStatement( "s-incl01", null, [{
    sRef: "m-incl01", aRef: faRefParsed( "m-incl01" )
  }]);
  const aCtx = {
    avaMarkerForId: new Map([[ aMotive.sId, [ aMotive ] ]]),
    avaMarkerForBody: new Map(),
    avaMarkerForLabel: new Map()
  };
  const aIncl = { aRef: faRefParsed( "m-incl01" ) };
  const aSelf = faInclusionResolved( aIncl, aStatement, aCtx, new Set());
  const aDuplicate = faInclusionResolved(
    aIncl, aStatement, aCtx, new Set([ aMotive ])
  );

  expect( aSelf ).toMatchObject({ aTarget: aMotive, sReason: null });
  expect( aDuplicate ).toMatchObject({
    aTarget: null, sReason: "names a line its root list also names"
  });
  expect( fvaInclusionForMarker( aStatement, aCtx, { vaRef: [] }) )
    .toMatchObject([{ aTarget: aMotive, sReason: null }]);
});

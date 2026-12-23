"use strict";

const { faInclusionResolved } = require(
  "../../modules/project-index/scripts/specification-roots.js"
);
const { faRefParsed } = require(
  "../../modules/artifact-model/scripts/artifact-reference-syntax.js"
);

const aCurrent = { sId: "s-parent", sType: "s" };

const faContext = ( vaMarker ) => ({
  avaMarkerForId: new Map([
    ...new Set( vaMarker.map(( aMarker ) => aMarker.sId ))
  ].map(( sId ) => [ sId, vaMarker.filter(( aMarker ) => aMarker.sId === sId) ])),
  avaMarkerForBody: new Map([
    ...new Set( vaMarker.map(( aMarker ) => aMarker.sId.slice( 2 )))
  ].map(( sBody ) => [ sBody, vaMarker.filter(( aMarker ) => (
    aMarker.sId.slice( 2 ) === sBody
  )) ])),
  avaMarkerForLabel: new Map()
});

// @spec modules/artifact-model/specs/specification-inclusion-expansion.md
// @proves s-3vhy40
/* {#it-ot0331} */ test( "resolves typed inclusion labels only within their source spec", () => {
  const aSource = { ...aCurrent, sPath: "specs/a.md" };
  const aTargetS = {
    sId: "s-label1", sType: "s", sPath: "specs/a.md", sLabel: "rule1"
  };
  const aTargetM = {
    sId: "m-label2", sType: "m", sPath: "specs/a.md", sLabel: "why2"
  };
  const aOtherSpecTarget = {
    ...aTargetS, sId: "s-other1", sPath: "specs/b.md"
  };
  const aCtx = {
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map(),
    avaMarkerForLabel: new Map([
      [ "specs/a.md\ns-rule1", [ aTargetS ] ],
      [ "specs/a.md\nm-why2", [ aTargetM ] ],
      [ "specs/b.md\ns-rule1", [ aOtherSpecTarget ] ]
    ])
  };
  const faInclusionFor = ( sRef ) => ({
    sWritten: `{${sRef}}`, aRef: faRefParsed( sRef )
  });

  expect( faInclusionResolved(
    faInclusionFor( "s-?rule1" ), aSource, aCtx, new Set()
  )).toMatchObject({ aTarget: aTargetS, sReason: null });
  expect( faInclusionResolved(
    faInclusionFor( "m-?why2" ), aSource, aCtx, new Set()
  )).toMatchObject({ aTarget: aTargetM, sReason: null });
  expect( faInclusionResolved(
    faInclusionFor( "s-?missing" ), aSource, aCtx, new Set()
  )).toMatchObject({ aTarget: null, sReason: "names a label marked nowhere" });
  expect( faInclusionResolved(
    faInclusionFor( "s-?rule1" ),
    { ...aSource, sPath: "specs/c.md" }, aCtx, new Set()
  )).toMatchObject({ aTarget: null, sReason: "names a label marked nowhere" });
  expect( faInclusionResolved(
    faInclusionFor( "p-trgt01" ), aSource,
    faContext([{ sId: "p-trgt01", sType: "p" }]), new Set()
  )).toMatchObject({
    aTarget: null,
    sReason: expect.stringMatching( /names a line of type .+\(p\)/ )
  });
});

"use strict";

const { faInclusionResolved } = require( "../scripts/specification-roots.js" );

// @proves s-13qcjo
// @proves s-bbaxpr
// @proves s-6p3k8a
// @proves s-6p3k8a
// @proves s-dbf45f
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

const faInclusion = ( sId ) => ({
  sWritten: "{" + sId + "}",
  aRef: { sId, sType: sId[ 0 ], sLabel: null }
});

/* {#ut-0xkkmk} */ test( "resolves only valid inclusion roots and records rejection reasons", () => {
  const aTarget = { sId: "s-target", sType: "s" };
  const aValid = faInclusionResolved(
    faInclusion( "s-target" ), aCurrent, faContext([ aTarget ]), new Set()
  );
  expect( aValid ).toMatchObject({
    aMarker: aCurrent,
    aTarget,
    sReason: null,
    bIdAbsent: false
  });

  const aMissing = faInclusionResolved(
    faInclusion( "s-missing" ), aCurrent, faContext([]), new Set()
  );
  expect( aMissing ).toMatchObject({
    aTarget: null,
    sReason: "names an id marked nowhere",
    bIdAbsent: true
  });

  const aDuplicate = { sId: "s-target", sType: "s" };
  expect( faInclusionResolved(
    faInclusion( "s-target" ), aCurrent,
    faContext([ aTarget, aDuplicate ]), new Set()
  )).toMatchObject({
    aTarget: null,
    sReason: "names an id marked twice",
    bIdAbsent: false
  });

  const aWrongType = { sId: "i-target", sType: "i" };
  expect( faInclusionResolved(
    faInclusion( "i-target" ), aCurrent,
    faContext([ aWrongType ]), new Set()
  )).toMatchObject({
    aTarget: null,
    sReason: expect.stringMatching( /names a line of type .*\(i\)/ ),
    bIdAbsent: false
  });

  expect( faInclusionResolved(
    faInclusion( "s-parent" ), aCurrent, faContext([ aCurrent ]), new Set()
  )).toMatchObject({ aTarget: null, sReason: "names its own statement" });

  expect( faInclusionResolved(
    faInclusion( "s-target" ), aCurrent, faContext([ aTarget ]),
    new Set([ aTarget ])
  )).toMatchObject({
    aTarget: null,
    sReason: "names a line its root list also names"
  });

  expect( faInclusionResolved(
    { sWritten: "{s-bad}", aRef: null }, aCurrent, faContext([]), new Set()
  )).toMatchObject({
    aTarget: null,
    sReason: "not in the form {s-xxxxxx}",
    bIdAbsent: false
  });
});


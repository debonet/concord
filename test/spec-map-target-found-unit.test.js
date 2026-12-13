"use strict";

const { fsReasonForTargetFound } = require( "../scripts/spec-map-index.js" );

const faModel = ( vaMarker = [], vaSpecParsed = [] ) => {
  const avaMarkerForId = new Map();
  const avaMarkerForBody = new Map();
  vaMarker.forEach(( aMarker ) => {
    const vaId = avaMarkerForId.get( aMarker.sId ) || [];
    avaMarkerForId.set( aMarker.sId, vaId.concat([ aMarker ]));
    const sBody = aMarker.sId.slice( 2 );
    const vaBody = avaMarkerForBody.get( sBody ) || [];
    avaMarkerForBody.set( sBody, vaBody.concat([ aMarker ]));
  });
  return { avaMarkerForId, avaMarkerForBody, vaSpecParsed };
};

const faEnv = ( vsExisting = [], sCollectionReason = "collection result" ) => ({
  aFiles: {
    fbPathInSpec: ( sPath ) => sPath.startsWith( "specs/" ),
    fvaSpecCollection: jest.fn(() => ({ sReason: sCollectionReason }))
  },
  fbExists: ( sPath ) => vsExisting.includes( sPath )
});

// @proves s-j8ahje
// @proves s-t8un02
// @proves s-dhs2hx
// @proves s-0f78mr
// @proves s-u2gns6
// @proves s-vjgnay
/* {#ut-xl70fg} */ test( "classifies id, collection, spec-path, and heading targets", () => {
  const aMarker = { sId: "s-abcdef" };
  const aEnv = faEnv([ "specs/a.md" ]);
  const fReason = ( sTarget, aModel = faModel()) => (
    fsReasonForTargetFound( aModel, aEnv, sTarget )
  );

  expect( fReason( "s-abcdef", faModel([ aMarker ]))).toBeNull();
  expect( fReason( "s-abcdef" )).toBe( "no marker holds it" );
  expect( fReason( "s-abcdef", faModel([
    aMarker, { sId: "s-abcdef" }
  ]))).toBe( "held by more than one marker" );
  expect( fReason( "s-abcdef", faModel([
    { sId: "m-abcdef" }
  ]))).toBe( "retyped: now m-abcdef, a line of type motive (m)" );

  expect( fReason( "packages/*/specs/" )).toBe( "collection result" );
  expect( aEnv.aFiles.fvaSpecCollection ).toHaveBeenCalledWith(
    "packages/*/specs/"
  );

  expect( fReason( "src/a.md" )).toBe( "pointer target is outside specs" );
  expect( fReason( "specs/a.js" )).toBe( "target is not a spec file" );
  expect( fReason( "specs/missing.md" ))
    .toBe( "no such file or directory" );
  expect( fReason( "specs/a.md" )).toBeNull();

  const aSpec = { sPath: "specs/a.md", asSlug: new Set([ "api" ]) };
  expect( fReason( "specs/a.md#api", faModel( [], [ aSpec ]))).toBeNull();
  expect( fReason( "specs/a.md#missing", faModel( [], [ aSpec ])))
    .toBe( "no heading with that slug" );
  expect( fReason( "packages/a/spec.md#api", faModel( [], [ aSpec ])))
    .toBe( "pointer target is outside specs" );
  expect( fReason( "specs/missing.md#api", faModel()))
    .toBe( "no such spec" );
});

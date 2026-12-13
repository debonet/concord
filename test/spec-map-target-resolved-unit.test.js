"use strict";

const { faTargetResolved } = require( "../scripts/spec-map-index.js" );

const faModel = ( vaMarker = [], vaSpecParsed = []) => {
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

const faEnv = () => ({
  aFiles: {
    fbPathInSpec: ( sPath ) => sPath.startsWith( "specs/" ),
    fvaSpecCollection: ( sTarget ) => ({
      vsPath: sTarget === "packages/*/specs/"
        ? [ "packages/alpha/specs/alpha.md" ] : [],
      sReason: sTarget === "packages/*/specs/" ? null : "empty collection"
    })
  },
  fbExists: ( sPath ) => sPath === "specs/target.md"
});

// @spec specs/spec-map-line-types.md
// @proves s-en1xk7
// @proves s-dhs2hx
// @proves s-0f78mr
// @proves s-u2gns6
// @proves s-gueyj8
// @proves s-j8ahje
// @proves s-t8un02
// @proves s-vjgnay
// @proves s-9zllrl
// @proves s-d2n4qy
/* {#ut-d3zuuj} */ test( "target resolution returns scoped results for each supported target form", () => {
  const aMarker = {
    sId: "p-source1", sPath: "specs/source.md", nLine: 4, sType: "p"
  };
  const aExact = { sId: "s-aaaaaa", sPath: "specs/target.md", nLine: 2 };
  const aRetyped = { sId: "p-cccccc", sPath: "specs/target.md", nLine: 3 };
  const aDuplicateA = { sId: "s-bbbbbb", sPath: "specs/a.md", nLine: 2 };
  const aDuplicateB = { sId: "s-bbbbbb", sPath: "specs/b.md", nLine: 2 };
  const aModelForIds = faModel([
    aExact, aRetyped, aDuplicateA, aDuplicateB
  ], [{ sPath: "specs/target.md", asSlug: new Set([ "api" ]) }]);
  const aEnv = faEnv();
  const fResolve = ( sTarget, aModel = aModelForIds ) => (
    faTargetResolved( aModel, aEnv, aMarker, sTarget )
  );

  expect( fResolve( "s-aaaaaa" )).toMatchObject({
    aMarker, sPath: aMarker.sPath, nLine: 4, sTarget: "s-aaaaaa",
    sRelationship: "points-to",
    vsChildSpec: [], bForm: true, sIdRetyped: null, sReason: null
  });
  expect( fResolve( "s-bbbbbb" ).sReason )
    .toBe( "held by more than one marker" );
  expect( fResolve( "s-cccccc" )).toMatchObject({
    sIdRetyped: "p-cccccc",
    sReason: "retyped: now p-cccccc, a line of type pointer (p)"
  });
  expect( fResolve( "packages/*/specs/" )).toMatchObject({
    bForm: true,
    vsChildSpec: [ "packages/alpha/specs/alpha.md" ],
    sReason: null
  });
  expect( fResolve( "packages/*/other/*/spec/" )).toMatchObject({
    bForm: false, vsChildSpec: [], sReason: null
  });
  expect( fResolve( "specs/target.md" ).sReason ).toBeNull();
  expect( fResolve( "specs/missing.md" ).sReason )
    .toBe( "no such file or directory" );
  expect( fResolve( "packages/alpha/specs/target.md" ).sReason )
    .toBe( "pointer target is outside specs" );

  expect( faTargetResolved(
    aModelForIds, aEnv, { ...aMarker, sType: "s" }, "s-missing"
  ).sRelationship ).toBe( "derived-from" );
  expect( fResolve( "test/example.test.js" ).sReason )
    .toBe( "pointer target is outside specs" );
  expect( fResolve( "src/example.js" ).sReason )
    .toBe( "pointer target is outside specs" );
  expect( fResolve( "specs/target.md#api" ).sReason ).toBeNull();
  expect( fResolve( "specs/target.md#missing" ).sReason )
    .toBe( "no heading with that slug" );
});

"use strict";

const assert = require( "assert" );
const { faRecommendations } = require( "../scripts/modularization.js" );

const fModel = ( vaGroup, aOptions = {}) => {
  const vaImplements = [], vaTestedBy = [], vaCode = [];
  const vsSpecId = Array.from( new Set( vaGroup.flatMap(( aGroup ) => aGroup.specs )));
  const maCode = new Map();
  vaGroup.forEach(( aGroup ) => {
    aGroup.specs.forEach(( sId ) => vaImplements.push({
      sPath: aGroup.path, sReason: null, sId,
      nSourceStartLine: aGroup.start, nSourceEndLine: aGroup.end
    }));
    aGroup.units.forEach(( sUnitId ) => vaTestedBy.push({
      sPath: aGroup.path, sReason: null, sTestUnitId: sUnitId,
      sTestKind: "unit", nSourceStartLine: aGroup.start,
      nSourceEndLine: aGroup.end, sTestPath: `test/${sUnitId}.test.js`
    }));
    aGroup.integrations.forEach(( sUnitId ) => vaTestedBy.push({
      sPath: aGroup.path, sReason: null, sTestUnitId: sUnitId,
      sTestKind: "integration", nSourceStartLine: aGroup.start,
      nSourceEndLine: aGroup.end, sTestPath: `test/${sUnitId}.test.js`
    }));
    maCode.set( aGroup.path, aOptions.maSourceText?.[ aGroup.path ]
      || "export const behavior = true;\n" );
  });
  const vaMarker = vsSpecId.map(( sId ) => ({
    sType: "s", sId, sPath: aOptions.sSpecPath || "specs/modularization.md",
    sText: `Contract for ${sId}.`, bMalformed: false
  }));
  return {
    aLines: { vaImplements, vaTestedBy },
    vaMarker,
    aRootRefs: { vaList: vsSpecId.map(( sId ) => ({
      aMarker: { sId }, sReason: null,
      vaRef: [{ aTarget: { sId: `m-${sId}`, sType: "m" }, sReason: null }]
    }))},
    vaSupersession: [], vaTestParsed: [],
    vaCode: Array.from( maCode, ([ sPath, sText ]) => ({ sPath, sText }))
  };
};

// @proves s-emjfbe
// @proves s-rupnjk
// @proves s-fjq6de
// @proves s-jfjxwk
// @proves s-wg5p06
// @proves s-8d2du5
// @proves s-w7v08t
// @proves s-jo065h
// @proves s-cdc659
// @proves s-ad00a0
// @proves s-e21f9a
/* {#ut-x4n7g2} */ test( "code-split recommendations use disjoint unit evidence and stable semantic identity", () => {
  const aModel = fModel([
    { path: "src/shared.js", specs: [ "s-A" ], start: 2, end: 4,
      units: [ "ut-alpha" ], integrations: [ "it-cross" ] },
    { path: "src/shared.js", specs: [ "s-B" ], start: 10, end: 12,
      units: [ "ut-beta" ], integrations: [ "it-cross" ] }
  ]);
  const aBefore = structuredClone( aModel );
  const vaRecommendation = faRecommendations( aModel );
  const vaCodeSplit = vaRecommendation.filter(( aRec ) => aRec.kind === "code-split" );
  assert.strictEqual( vaCodeSplit.length, 1 );
  assert.strictEqual( vaCodeSplit[ 0 ].independence_score, 1 );
  assert.deepStrictEqual( vaCodeSplit[ 0 ].groups.map(( aGroup ) => (
    aGroup.test_unit_ids
  )), [[ "#ut-alpha" ], [ "#ut-beta" ]]);
  assert.strictEqual( JSON.stringify( aModel ), JSON.stringify( aBefore ),
    "recommendation analysis does not mutate its supplied project model" );

  const aShifted = structuredClone( aModel );
  aShifted.aLines.vaImplements.forEach(( aRef ) => {
    aRef.nSourceStartLine += 500;
    aRef.nSourceEndLine += 500;
  });
  aShifted.aLines.vaTestedBy.forEach(( aRef ) => {
    aRef.nSourceStartLine += 500;
    aRef.nSourceEndLine += 500;
  });
  const aShiftedRecommendation = faRecommendations( aShifted ).find(( aRec ) => (
    aRec.kind === "code-split"
  ));
  assert.strictEqual( aShiftedRecommendation.id, vaRecommendation[ 0 ].id );
  assert.strictEqual(
    aShiftedRecommendation.evidence_fingerprint,
    vaRecommendation[ 0 ].evidence_fingerprint
  );

  const aSharedUnit = fModel([
    { path: "src/shared.js", specs: [ "s-A" ], start: 2, end: 4,
      units: [ "ut-shared" ], integrations: [ "it-cross" ] },
    { path: "src/shared.js", specs: [ "s-B" ], start: 10, end: 12,
      units: [ "ut-shared" ], integrations: [ "it-cross" ] }
  ]);
  assert.strictEqual( faRecommendations( aSharedUnit ).some(( aRec ) => (
    aRec.kind === "code-split"
  )), false,
  "a shared unit-test identity prevents an independent code-split recommendation" );

  const aNoSignals = fModel([
    { path: "src/alpha.js", specs: [ "s-A" ], start: 2, end: 4,
      units: [ "ut-alpha" ], integrations: [] },
    { path: "src/beta.js", specs: [ "s-B" ], start: 2, end: 4,
      units: [ "ut-beta" ], integrations: [] }
  ]);
  assert.strictEqual( faRecommendations( aNoSignals ).some(( aRec ) => (
    aRec.kind === "code-split"
  )), false, "independent files alone do not produce a code-split recommendation" );

  const aApiOnly = fModel([
    { path: "src/api.js", specs: [ "s-A" ], start: 2, end: 4,
      units: [ "ut-behavior" ], integrations: [] },
    { path: "src/api.js", specs: [ "s-B" ], start: 10, end: 11,
      units: [ "ut-api" ], integrations: [] }
  ], { maSourceText: {
    "src/api.js": [
      "const faModel = () => ( {} );",
      "function fBehavior(){",
      "  return true;",
      "}",
      "",
      "",
      "",
      "",
      "",
      "module.exports = { faModel };"
    ].join( "\n" )
  }});
  assert.strictEqual( faRecommendations( aApiOnly ).some(( aRec ) => (
    aRec.kind === "code-split"
  )), false,
  "a CommonJS export-only group does not count as an independent implementation" );

  const aDependent = fModel([
    { path: "src/dependent.js", specs: [ "s-A" ], start: 1, end: 5,
      units: [ "ut-provider" ], integrations: [] },
    { path: "src/dependent.js", specs: [ "s-B" ], start: 10, end: 13,
      units: [ "ut-consumer" ], integrations: [] }
  ], { maSourceText: {
    "src/dependent.js": [
      "const fShared = () => true;",
      "function fProvider(){",
      "  return true;",
      "}",
      "",
      "",
      "",
      "",
      "",
      "function fConsumer(){",
      "  return fShared();",
      "}"
    ].join( "\n" )
  }});
  assert.strictEqual( faRecommendations( aDependent ).some(( aRec ) => (
    aRec.kind === "code-split"
  )), false,
  "a reference to another region's named declaration joins the regions" );

  const aSharedExternal = fModel([
    { path: "src/external.js", specs: [ "s-A" ], start: 3, end: 6,
      units: [ "ut-one" ], integrations: [] },
    { path: "src/external.js", specs: [ "s-B" ], start: 8, end: 11,
      units: [ "ut-two" ], integrations: [] }
  ], { maSourceText: {
    "src/external.js": [
      "const fShared = () => true;",
      "",
      "function fOne(){",
      "  return fShared();",
      "}",
      "",
      "",
      "function fTwo(){",
      "  return fShared();",
      "}"
    ].join( "\n" )
  }});
  assert.strictEqual( faRecommendations( aSharedExternal ).some(( aRec ) => (
    aRec.kind === "code-split"
  )), false,
  "regions using the same unlinked top-level declaration are joined" );
});

// @proves s-emjfbe
// @proves s-rupnjk
// @proves s-6qboe1
// @proves s-jfjxwk
// @proves s-3oite7
// @proves s-w7v08t
// @proves s-jo065h
/* {#ut-qsvvtj} */ test( "spec-split recommendations require an articulation and local code edges count", () => {
  const vaGroup = [
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ].map(( specs, n ) => ({
    path: `src/group-${n + 1}.js`, specs, start: 2, end: 4,
    units: n === 0 ? [ "ut-left" ] : n === 4 ? [ "ut-right" ] : [],
    integrations: n === 0 || n === 4 ? [ "it-cross" ] : []
  }));
  const aModel = fModel( vaGroup );
  const aBefore = structuredClone( aModel );
  const vaRecommendation = faRecommendations( aModel );
  assert.deepStrictEqual( vaRecommendation.map(( aRec ) => aRec.kind ), [ "specification-split" ]);
  const aBridge = vaRecommendation[ 0 ];
  assert.deepStrictEqual( aBridge.candidate_statements.map(( aSpec ) => aSpec.id ), [ "s-D" ]);
  assert.deepStrictEqual( aBridge.shared_test_unit_ids, [] );
  assert.deepStrictEqual( aBridge.shared_integration_test_unit_ids, [ "#it-cross" ]);
  assert.strictEqual( JSON.stringify( aModel ), JSON.stringify( aBefore ),
    "graph analysis leaves the caller's model unchanged" );

  const aShifted = structuredClone( aModel );
  aShifted.aLines.vaImplements.forEach(( aRef ) => {
    aRef.nSourceStartLine += 500;
    aRef.nSourceEndLine += 500;
  });
  aShifted.aLines.vaTestedBy.forEach(( aRef ) => {
    aRef.nSourceStartLine += 500;
    aRef.nSourceEndLine += 500;
  });
  const aShiftedRecommendation = faRecommendations( aShifted ).find(( aRec ) => (
    aRec.kind === "specification-split"
  ));
  assert.strictEqual( aShiftedRecommendation.id, aBridge.id );
  assert.strictEqual(
    aShiftedRecommendation.evidence_fingerprint, aBridge.evidence_fingerprint
  );

  const aLocalDependency = fModel( vaGroup, { maSourceText: {
    "src/group-4.js": 'import "./group-5.js";\n'
  }});
  assert.deepStrictEqual( faRecommendations( aLocalDependency ), [],
    "a resolved project-local dependency supplies an alternate graph edge" );

  const aDisconnected = fModel([
    { path: "src/alpha.js", specs: [ "s-X" ], start: 2, end: 4,
      units: [ "ut-alpha" ], integrations: [] },
    { path: "src/beta.js", specs: [ "s-Y" ], start: 2, end: 4,
      units: [ "ut-beta" ], integrations: [] }
  ], { sSpecPath: "specs/shared-contract.md" });
  const vaDisconnectedRecommendation = faRecommendations( aDisconnected );
  assert.deepStrictEqual( vaDisconnectedRecommendation.map(( aRec ) => aRec.kind ), [
    "specification-file-split"
  ], "unconnected obligations still require separate files when their modules differ" );
});

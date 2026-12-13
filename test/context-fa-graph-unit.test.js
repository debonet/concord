"use strict";

const assert = require( "assert" );
const { faGraph } = require( "../scripts/context.js" );

const faMarker = ( sType, sId, sTextRaw ) => ({
  sType, sId, sPath: `${sType}/${sId}.md`, nLine: 1,
  sTextRaw, sToken: `{#${sType}-${sId}} `, sTextIncluded: sTextRaw
});

const fModel = () => {
  const aSeed = faMarker( "m", "seed01", "Improve graph traversal" );
  const aRelated = faMarker( "m", "relate1", "An inherited motive" );
  const aFirst = faMarker( "s", "first1", "First graph requirement" );
  const aSecond = faMarker( "s", "second", "Second graph requirement" );
  const aThird = faMarker( "s", "third1", "Third graph requirement" );
  const aUnreachable = faMarker(
    "s", "orphan1", "Improve graph traversal by matching every node"
  );
  const aList = ( aMarker, ...vaRoot ) => ({
    aMarker, sReason: null, vaRef: vaRoot.map(( aTarget ) => ({ aTarget }))
  });
  const aTest = {
    sPath: "test/feature.test.js", sText: "entire test file",
    vaCall: [
      {
        sKind: "test", sUnitId: "ut-unit01", sName: "reachable unit",
        nLine: 3, nFirstLine: 4, nLastLine: 5, sBody: "unit body",
        vaStmtCounted: [{ sId: "first1" }, { sId: "second" }]
      },
      {
        sKind: "test", sUnitId: "ut-unit02", sName: "unrelated unit",
        nLine: 8, nFirstLine: 9, nLastLine: 10, sBody: "unrelated body",
        vaStmtCounted: [{ sId: "orphan1" }]
      }
    ],
    vaLink: [{ sReason: null, sId: "first1" }]
  };
  const aCode = {
    sPath: "src/feature.js", sText: "before\nregion source\nafter\n"
  };
  return {
    aModel: {
      vaMarker: [
        aSeed, aRelated, aFirst, aSecond, aThird, aUnreachable
      ],
      avaMarkerForId: new Map([
        [ "seed01", [ aSeed ] ], [ "relate1", [ aRelated ] ]
      ]),
      aRootRefs: {
        vaList: [
          aList( aFirst, aSeed ),
          aList( aSecond, aFirst ),
          aList( aSecond, aRelated ),
          aList( aThird, aRelated )
        ],
        vaInclusion: [{
          sReason: null, aTarget: aSecond, aMarker: aThird
        }]
      },
      vaTestParsed: [ aTest ],
      aLines: {
        vaImplements: [{
          sId: "first1", sPath: "src/feature.js", nLine: 1,
          nSourceStartLine: 2, nSourceEndLine: 3,
          nRegionStart: 1, bFileWide: false
        }],
        vaTestedBy: [{
          sKind: "tested-by", sReason: null,
          sPath: "src/feature.js", sTarget: "#ut-unit01",
          sTestPath: "test/feature.test.js", sTestUnitId: "ut-unit01", nLine: 2
        }]
      },
      vaCode: [ aCode ],
      vaCodeRef: []
    },
    aSeed, aRelated, aFirst, aSecond, aThird, aUnreachable
  };
};

// @proves s-l7o3mk
// @proves s-1ig26d
// @proves s-prordk
// @proves s-qb1zch
// @proves s-ixtkjn
// @proves s-dmd19e
// @proves s-9ussv8
// @proves s-7clqp3
// @proves s-bvdft3
// @proves s-3e5zk8
// @proves s-tksqmb
// @proves s-s0ly8j
// @proves s-clt7np
// @proves s-wczz3r
// @proves s-2846ir
// @proves s-pn6jz3
/* {#ut-8iu7u0} */ test( "context graph follows only recorded roots and creates scoped nodes", () => {
  const { aModel, aSeed, aRelated, aFirst, aSecond, aThird, aUnreachable } =
    fModel();
  const aArchitect = faGraph( aModel, "Improve graph traversal", "architect" );
  assert.strictEqual( aArchitect.sProblem, null );
  const maArchitect = new Map(aArchitect.vaNode.map(( aNode ) => (
    [ `${aNode.sType}:${aNode.sKey}`, aNode ]
  )));

  // The supplied intent chooses the starting motive; it is not itself a node.
  assert.ok( maArchitect.has( `m:${aSeed.sId}` ));
  assert.ok( !aArchitect.vaNode.some(( aNode ) => (
    aNode.sKey === "Improve graph traversal"
  )));

  // Every linked statement and the motive reached from its root is included.
  assert.ok( maArchitect.has( `s:${aFirst.sId}` ));
  assert.ok( maArchitect.has( `s:${aSecond.sId}` ));
  assert.ok( maArchitect.has( `s:${aThird.sId}` ));
  assert.ok( maArchitect.has( `m:${aRelated.sId}` ));
  assert.strictEqual(
    aArchitect.vaNode.filter(( aNode ) => aNode.sKey === aSecond.sId).length,
    1
  );
  const aSecondNode = maArchitect.get( `s:${aSecond.sId}` );
  assert.deepStrictEqual( aSecondNode.vsVia.sort(), [
    `m:${aRelated.sId}`, `s:${aFirst.sId}`
  ].sort());

  // Similar downstream text does not create an unrecorded relationship.
  assert.ok( !maArchitect.has( `s:${aUnreachable.sId}` ));

  const aFixer = faGraph( aModel, "Improve graph traversal", "fixer" );
  const aFile = aFixer.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sKey === "src/feature.js"
  ));
  const aRegion = aFixer.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sKey === "src/feature.js:L2-L2@1"
  ));
  const aUnit = aFixer.vaNode.find(( aNode ) => aNode.sKey === "ut-unit01");
  assert.ok( aFile );
  assert.strictEqual( aFile.sContent, undefined );
  assert.ok( aRegion );
  assert.match( aRegion.sContent, /2: region source/ );
  assert.doesNotMatch( aRegion.sContent, /before|after/ );

  // A test node contains the identified call's range, source and proof links.
  assert.ok( aUnit );
  assert.strictEqual( aUnit.sContent,
    "// test/feature.test.js:L4-L5\nunit body"
  );
  assert.deepStrictEqual( aUnit.vaLocation[ 0 ].vsStatement,
    [ aFirst.sId, aSecond.sId ]
  );
  assert.ok( !aFixer.vaNode.some(( aNode ) => aNode.sKey === "ut-unit02" ));
});

// @proves s-l7o3mk
// @proves s-ixtkjn
/* {#ut-eqn5hi} */ test( "context graph uses intent only to select starting motives", () => {
  const { aModel, aSeed, aUnreachable } = fModel();
  const aGraph = faGraph( aModel, "Improve graph traversal", "architect" );

  assert.ok( aGraph.vaNode.some(( aNode ) => (
    aNode.sType === "m" && aNode.sKey === aSeed.sId
  )));
  assert.ok( !aGraph.vaNode.some(( aNode ) => (
    aNode.sKey === "Improve graph traversal"
  )));
  assert.ok( !aGraph.vaNode.some(( aNode ) => (
    aNode.sType === "s" && aNode.sKey === aUnreachable.sId
  )));
});

// @proves s-1ig26d
/* {#ut-7189n0} */ test( "context graph walks every recorded root from a matched motive", () => {
  const { aModel, aSeed, aRelated, aFirst, aSecond, aThird, aUnreachable } =
    fModel();
  const aGraph = faGraph( aModel, "Improve graph traversal", "architect" );
  const vsReachable = aGraph.vaNode
    .filter(( aNode ) => [ "m", "s" ].includes( aNode.sType ))
    .map(( aNode ) => aNode.sKey).sort();

  assert.deepStrictEqual( vsReachable, [
    aFirst.sId, aRelated.sId, aSecond.sId, aSeed.sId, aThird.sId
  ].sort());
  assert.ok( !vsReachable.includes( aUnreachable.sId ));
});

// @proves s-prordk
// @proves s-g5k75w
// @proves s-s0ly8j
// @proves s-wczz3r
// @proves s-2846ir
// @proves s-ntbxd3
/* {#ut-4o4dd8} */ test( "context test nodes retain only the parsed call's identity, range, and proof links", () => {
  const { aModel, aFirst, aSecond } = fModel();
  const aGraph = faGraph( aModel, "Improve graph traversal", "fixer" );
  const aUnit = aGraph.vaNode.find(( aNode ) => (
    aNode.sType === "t" && aNode.sKey === "ut-unit01"
  ));

  assert.ok( aUnit );
  assert.strictEqual( aUnit.sContent,
    "// test/feature.test.js:L4-L5\nunit body"
  );
  assert.ok( aUnit.vaLocation.some(( aLocation ) => (
    aLocation.nStartLine === 4 && aLocation.nEndLine === 5
      && aLocation.vsStatement.join( "," )
        === [ aFirst.sId, aSecond.sId ].sort().join( "," )
  )));
  assert.ok( !aGraph.vaNode.some(( aNode ) => aNode.sKey === "ut-unit02" ));

  const aLegacyModel = fModel().aModel;
  const aLegacyTest = aLegacyModel.vaTestParsed[ 0 ];
  aLegacyTest.vaCall.push({
    sKind: "test", sUnitId: "t-legacy01", sName: "legacy identity",
    nLine: 11, nFirstLine: 12, nLastLine: 13,
    vaStmtCounted: [{ sId: "first1" }]
  }, {
    sKind: "test", sUnitId: "tu-legacy02", sName: "legacy location identity",
    nLine: 15, nFirstLine: 16, nLastLine: 17,
    vaStmtCounted: [{ sId: "first1" }]
  });
  aLegacyModel.aLines.vaTestedBy.push({
    sKind: "tested-by", sReason: null, sPath: "src/feature.js",
    sTarget: "#t-legacy01", sTestPath: "test/feature.test.js",
    sTestUnitId: "t-legacy01", nLine: 8
  }, {
    sKind: "tested-by", sReason: null, sPath: "src/feature.js",
    sTarget: "#tu-legacy02", sTestPath: "test/feature.test.js",
    sTestUnitId: "tu-legacy02", nLine: 9
  });
  const aLegacyGraph = faGraph(
    aLegacyModel, "Improve graph traversal", "fixer"
  );
  expect( aLegacyGraph.vaNode.map(( aNode ) => aNode.sKey )).toEqual(
    expect.arrayContaining([ "t-legacy01", "tu-legacy02" ])
  );
});

// @proves s-qb1zch
// @proves s-clt7np
/* {#ut-h81qmm} */ test( "context graph keeps the source file parent and scoped region range", () => {
  const { aModel } = fModel();
  const aGraph = faGraph( aModel, "Improve graph traversal", "fixer" );
  const aFile = aGraph.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sKey === "src/feature.js"
  ));
  const aRegion = aGraph.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sKey === "src/feature.js:L2-L2@1"
  ));

  assert.ok( aFile );
  assert.strictEqual( aFile.sContent, undefined );
  assert.ok( aRegion );
  assert.strictEqual( aRegion.sPath, aFile.sPath );
  assert.strictEqual( aRegion.sContent, "2: region source" );
  assert.ok( aRegion.vaLocation.some(( aLocation ) => (
    aLocation.nStartLine === 2 && aLocation.nEndLine === 2
  )));
});

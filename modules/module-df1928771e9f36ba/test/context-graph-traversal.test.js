"use strict";

const assert = require( "assert" );

const faMarker = ( sType, sId, sTextRaw ) => ({
  sType, sId, sTextRaw, sTextIncluded: sTextRaw,
  sPath: `${sType}/${sId}.md`, nLine: 1
});

const faRootList = ( aMarker, aTarget ) => ({
  aMarker, sReason: null, vaRef: [{ aTarget }]
});

// @proves s-e2p7qo
/* {#ut-6e43hr} */ test( "context graph adds a motive named as a reached statement's root", () => {
  const { faGraph } = require( "../scripts/context.js" );
  const aRoot = faMarker( "m", "root", "alpha beta" );
  const aRelated = faMarker( "m", "related", "related capability" );
  const aStatement = faMarker( "s", "statement", "reached requirement" );
  const aFollowup = faMarker( "s", "followup", "related followup" );
  const aStatementList = {
    aMarker: aStatement, sReason: null,
    vaRef: [{ aTarget: aRoot }, { aTarget: aRelated }]
  };
  const aModel = {
    vaMarker: [ aRoot, aRelated, aStatement, aFollowup ],
    aRootRefs: {
      vaList: [ aStatementList, faRootList( aFollowup, aRelated ) ],
      vaInclusion: []
    },
    vaTestParsed: [],
    aLines: { vaImplements: [], vaTestedBy: [] },
    vaCode: [], vaCodeRef: []
  };

  const aGraph = faGraph( aModel, "alpha beta", "architect" );
  assert.ok( aGraph.vaNode.some(( aNode ) => (
    aNode.sType === "m" && aNode.sKey === "related"
  )));
  assert.ok( aGraph.vaNode.some(( aNode ) => aNode.sKey === "followup" ));
});

// @proves s-lcw0l7
/* {#ut-z7jsex} */ test( "context visitor records paths while keeping only the shortest scheduled distance", () => {
  const { fVisit } = require( "../scripts/context/context-graph-visit.js" );
  const aFrom = faMarker( "s", "from", "source statement" );
  const aTo = faMarker( "m", "related", "related motive" );
  const aExistingNode = { nDistance: 4 };
  const maNode = new Map([[ "m:related", aExistingNode ]]);
  const maDistance = new Map([[ aTo, 4 ]]);
  const maVia = new Map([[ aTo, new Set([ "s:previous" ]) ]]);
  const vaTodo = [];
  const aState = {
    maDistance, maNode, maVia, vaTodo,
    fsNodeKey: ( sType, sId ) => `${sType}:${sId}`,
    fNodeForMarker: () => aExistingNode
  };

  fVisit( aState, aFrom, aTo, 3 );
  assert.deepStrictEqual( Array.from( maVia.get( aTo )).sort(), [ "s:from", "s:previous" ] );
  assert.strictEqual( maDistance.get( aTo ), 3 );
  assert.strictEqual( aExistingNode.nDistance, 3 );
  assert.deepStrictEqual( vaTodo, [ aTo ] );

  const aOtherFrom = faMarker( "m", "other", "another path" );
  fVisit( aState, aOtherFrom, aTo, 5 );
  assert.strictEqual( maDistance.get( aTo ), 3 );
  assert.strictEqual( aExistingNode.nDistance, 3 );
  assert.deepStrictEqual( Array.from( maVia.get( aTo )).sort(), [ "m:other", "s:from", "s:previous" ] );
  assert.deepStrictEqual( vaTodo, [ aTo ] );
});

// @spec modules/module-df1928771e9f36ba/specs/context.md
// @proves s-lcw0l7
/* {#ut-7yyxvv} */ test( "context traversal retains one node at its shortest distance through a cycle", () => {
  const { faGraph } = require( "../scripts/context.js" );
  const aRoot = faMarker( "m", "root", "alpha beta" );
  const aOther = faMarker( "m", "other", "unrelated words" );
  const aLeft = faMarker( "s", "left", "left branch" );
  const aRight = faMarker( "s", "right", "right branch" );
  const aJoin = faMarker( "s", "join", "joined branch" );
  const aModel = {
    vaMarker: [ aRoot, aOther, aLeft, aRight, aJoin ],
    aRootRefs: {
      vaList: [
        faRootList( aLeft, aRoot ),
        faRootList( aRight, aRoot ),
        faRootList( aJoin, aOther )
      ],
      vaInclusion: [
        { sReason: null, aTarget: aLeft, aMarker: aJoin },
        { sReason: null, aTarget: aRight, aMarker: aJoin }
      ]
    },
    vaTestParsed: [],
    aLines: { vaImplements: [], vaTestedBy: [] },
    vaCode: [], vaCodeRef: []
  };

  const aGraph = faGraph( aModel, "alpha beta", "architect" );
  assert.strictEqual( aGraph.sProblem, null );
  const vaJoin = aGraph.vaNode.filter(( aNode ) => aNode.sKey === "join");
  assert.strictEqual( vaJoin.length, 1 );
  assert.strictEqual( vaJoin[ 0 ].nDistance, 2 );
  assert.deepStrictEqual( vaJoin[ 0 ].vsVia, [ "m:other", "s:left", "s:right" ]);
  assert.strictEqual(
    aGraph.vaNode.find(( aNode ) => aNode.sKey === "other").nDistance, 3
  );
});

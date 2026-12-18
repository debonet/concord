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
// @proves s-lcw0l7
// @proves s-3e5zk8
// @proves s-pn6jz3
/* {#it-ay2rs0} */ test( "context expands a reached motive and retains one joined node", () => {
  const { faGraph } = require( "../scripts/context.js" );
  const aRoot = faMarker( "m", "root", "alpha beta" );
  const aRelated = faMarker( "m", "related", "related motive" );
  const aLeft = faMarker( "s", "left", "left branch" );
  const aRight = faMarker( "s", "right", "right branch" );
  const aJoin = faMarker( "s", "join", "joined branch" );
  const aFollowup = faMarker( "s", "followup", "followup requirement" );
  const aModel = {
    vaMarker: [ aRoot, aRelated, aLeft, aRight, aJoin, aFollowup ],
    aRootRefs: {
      vaList: [
        faRootList( aLeft, aRoot ),
        faRootList( aRight, aRoot ),
        faRootList( aJoin, aRelated ),
        faRootList( aFollowup, aRelated )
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
  const vaJoin = aGraph.vaNode.filter(( aNode ) => aNode.sKey === "join");
  assert.strictEqual( vaJoin.length, 1 );
  assert.strictEqual( vaJoin[ 0 ].nDistance, 2 );
  assert.deepStrictEqual( vaJoin[ 0 ].vsVia,
    [ "m:related", "s:left", "s:right" ]);
  assert.ok( aGraph.vaNode.some(( aNode ) => (
    aNode.sType === "m" && aNode.sKey === "related"
  )));
  assert.ok( aGraph.vaNode.some(( aNode ) => aNode.sKey === "followup" ));
});

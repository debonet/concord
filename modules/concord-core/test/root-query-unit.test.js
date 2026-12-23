"use strict";

const { fsRoot } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-1f2z8r
// @proves s-tahhc8
// @proves s-qmf2lg
/* {#ut-uugpja} */ test( "prints a motive's derived conclusions and their surfaces", () => {
  const aRoot = {
    sId: "m-root", sType: "m", sPath: "intent/root.md", nLine: 5,
    sHash: "root-hash", sSurface: null
  };
  const aChild = {
    sId: "s-child", sType: "s", sPath: "specs/child.md", nLine: 8,
    sHash: "child-hash", sSurface: "browser"
  };
  const aModel = {
    vaMarker: [ aRoot, aChild ],
    vaCallTest: [],
    aRootRefs: {
      vaList: [{
        aMarker: aChild, sReason: null, sReasonBase: null,
        vaRef: [{
          aTarget: aRoot, sId: "m-root", sRef: "m-root", sStamp: null
        }]
      }],
      vaInclusion: []
    },
    vaSupersession: []
  };

  expect( fsRoot( aModel, aRoot )).toBe([
    "intent/root.md:5  m-root",
    "  specs/child.md:8  s-child  surface=browser  unsatisfied",
    "  0 of 1 satisfied",
    ""
  ].join( "\n" ));
  const aLeaf = {
    sId: "s-leaf", sType: "s", sPath: "specs/leaf.md", nLine: 12,
    sHash: "leaf-hash", sSurface: null
  };
  expect( fsRoot({ ...aModel, vaMarker: [ ...aModel.vaMarker, aLeaf ] }, aLeaf))
    .toBe( "specs/leaf.md:12  s-leaf  has no conclusions\n" );
});

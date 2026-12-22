"use strict";

const {
  faIndexForMarkers
} = require( "../scripts/specification-statements.js" );
const { faRootRefs } = require( "../../artifact-model/scripts/specification-roots.js" );
const { fvaTargetForModel } = require(
  "../scripts/artifact-target-resolution.js"
);

// @spec specs/artifact-markers.md
// @spec modules/module-df1928771e9f36ba/specs/artifact-target-resolution.md
// @proves s-7h4j0s
// @proves s-3ok5yk
/* {#ut-83o43h} */ test( "target model resolves pointers and derived-from roots", () => {
  const vaMarker = [
    {
      sId: "s-aaaaaa", sType: "s", sBody: "First rule.", sList: null,
      vaInclusion: [], bMalformed: false
    },
    {
      sId: "s-bbbbbb", sType: "s", sBody: "Second rule.", sList: null,
      vaInclusion: [], bMalformed: false
    },
    {
      sId: "m-eeeeee", sType: "m", sBody: "Human intent.", sList: null,
      vaInclusion: [], bMalformed: false
    },
    {
      sId: "s-ffffff", sType: "s", sList: "m-eeeeee",
      sPath: "specs/derived.md", nLine: 3, vaInclusion: [], bMalformed: false
    },
    {
      sId: "p-cccccc", sType: "p", sTargets: "s-aaaaaa,s-bbbbbb",
      sList: null, sPath: "specs/example.md", nLine: 5, vaInclusion: [],
      bMalformed: false
    },
    {
      sId: "p-gggggg", sType: "p", sTargets: "packages/*/specs/",
      sList: null, sPath: "specs/example.md", nLine: 6, vaInclusion: [],
      bMalformed: false
    },
    {
      sId: "p-dddddd", sType: "p", sTargets: null,
      sList: null, sPath: "specs/example.md", nLine: 7, vaInclusion: [],
      bMalformed: false
    }
  ];
  const aModel = {
    vaMarker,
    ...faIndexForMarkers( vaMarker )
  };
  aModel.aRootRefs = faRootRefs( aModel );

  const vaTarget = fvaTargetForModel( aModel, {
    aFiles: {
      fbPathInSpec: ( sPath ) => sPath.startsWith( "specs/" ),
      fvaSpecCollection: () => ({
        vsPath: [ "packages/alpha/specs/alpha.md" ], sReason: null
      })
    },
    fbExists: () => true
  });
  expect( vaTarget.map(( aTarget ) => aTarget.sTarget )).toEqual([
    "s-aaaaaa", "s-bbbbbb", "packages/*/specs/", "m-eeeeee"
  ]);
  expect( vaTarget.every(( aTarget ) => aTarget.sReason === null )).toBe( true );
  expect( vaTarget[ 0 ].aMarker.sId ).toBe( "p-cccccc" );
  expect( vaTarget[ 1 ].aMarker.sId ).toBe( "p-cccccc" );
  expect( vaTarget[ 2 ]).toMatchObject({
    aMarker: { sId: "p-gggggg" },
    vsChildSpec: [ "packages/alpha/specs/alpha.md" ],
    sRelationship: "points-to"
  });
  expect( vaTarget[ 3 ]).toMatchObject({
    aMarker: { sId: "s-ffffff" },
    sPath: "specs/derived.md",
    sRelationship: "derived-from",
    sTarget: "m-eeeeee"
  });
});

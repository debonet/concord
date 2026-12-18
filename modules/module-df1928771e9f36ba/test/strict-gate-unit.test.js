"use strict";

const { fvsLineStrictGate } = require( "../scripts/validate.js" );

const aFileWide = {
  sPath: "src/wide.js", nLine: 2,
  nSourceStartLine: 3, nSourceEndLine: 5,
  sKind: "implements", sTarget: "s-abc123"
};
const aUncovered = {
  sPath: "src/uncovered.js", nLine: 10,
  nSourceStartLine: 11, nSourceEndLine: 15,
  sId: "s-def456"
};

const faMap = ( aOverrides = {} ) => ({
  vaFileWide: [ aFileWide ],
  vaNoTestUnit: [ aUncovered ],
  vaObsoleteSpec: [],
  vaImplementationIdentityBad: [],
  ...aOverrides
});

// @proves s-omuiw4
// @proves s-5d2kk8
// @proves s-70oy5k
// @proves s-dawgi9
// @proves s-91be28
// @proves s-fculuf
// @proves s-mlemao
// @proves s-zsvqnc
// @proves s-aosgdr
// @proves s-cvcvj4
// @proves s-8e5lcx
// @proves s-ydk97y
// @proves s-a6m648
/* {#ut-elf1gk} */ test( "reports strict link findings and honors independent exceptions", () => {
  const vaDefault = fvsLineStrictGate( faMap(), {} );
  expect( vaDefault ).toEqual([
    {
      sLine: "(42) src/wide.js:2  lines 3-4  @implements s-abc123"
        + "; run concord migrate link-refine --next",
      bRefuses: true
    },
    {
      sLine: "(43) src/uncovered.js:10  lines 11-14  @implements s-def456"
        + "; run concord migrate test-refine --next",
      bRefuses: true
    }
  ]);

  expect( fvsLineStrictGate( faMap(), { bAllowFileWide: true }))
    .toEqual([ vaDefault[ 1 ] ]);
  expect( fvsLineStrictGate( faMap(), { bAllowUncoveredCode: true }))
    .toEqual([ vaDefault[ 0 ] ]);
  expect( fvsLineStrictGate( faMap(), {
    bAllowFileWide: true, bAllowUncoveredCode: true
  })).toEqual([]);
  expect( fvsLineStrictGate( faMap(), {
    vsPathFileWideExceptions: [ "src/wide.js" ]
  })[ 0 ]).toEqual({ ...vaDefault[ 0 ], bRefuses: false });
});

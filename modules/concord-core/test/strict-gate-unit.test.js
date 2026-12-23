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
// @proves s-6c6fce
// @proves s-70oy5k
// @proves s-6e627b
// @proves s-91be28
// @proves s-fculuf
// @proves s-6e627b
// @proves s-zsvqnc
// @proves s-6c6fce
// @proves s-cvcvj4
// @proves s-8e5lcx
// @proves s-6c6fce
// @proves s-6c6fce
/* {#ut-elf1gk} */ test( "reports strict findings and only exempts configured files", () => {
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

  expect( fvsLineStrictGate( faMap(), {
    vsPathFileWideExceptions: [ "src/wide.js" ]
  })[ 0 ]).toEqual({ ...vaDefault[ 0 ], bRefuses: false });

  expect( fvsLineStrictGate( faMap({ vaImplementationIdentityBad: [{
    sPath: "src/identity.js", nLine: 8, sProblem: "duplicate implementation identity"
  }] }), {} )).toContainEqual({
    sLine: "(45) src/identity.js:8  duplicate implementation identity; run concord remap",
    bRefuses: true
  });
});

// @proves s-bnd079
/* {#ut-bnd079} */ test( "refuses specifications derived from superseded motives", () => {
  const vaLine = fvsLineStrictGate( faMap({ vaObsoleteSpec: [{
    sPath: "specs/old.md", nLine: 4, sId: "s-old01",
    vaSupersededMotive: [ "m-blue" ]
  }] }), {} );
  expect( vaLine ).toContainEqual({
    sLine: "(44) specs/old.md:4  s-old01  derives from superseded motive(s) m-blue"
      + "; remove this obsolete spec, then retarget or remove its code and tests",
    bRefuses: true
  });
});

"use strict";

const { fvaCodeReferenceResolved } = require(
  "../scripts/implementation-reference-resolution.js"
);
const { faImplementationReferenceParsing } = require(
  "../scripts/implementation-reference-parsing.js"
);
const { fvaRegionScope } = require(
  "../scripts/implementation-region-index.js"
);
const { faResolvedForCodeRef, faResolvedForTestedByRef } = require(
  "../scripts/implementation-reference-resolution.js"
);

const fvaCodeReferenceForFile = faImplementationReferenceParsing({
  faLanguageForPath: () => ({
    fvaCodeReference: ( aFile ) => aFile.vaRawReference || []
  }),
  fvaRegionScope,
  fsPosix: ( sPath ) => sPath.replaceAll( "\\", "/" )
}).fvaCodeReferenceForFile;

// @proves s-cwh5k5
// @proves s-0lutrv
// @proves s-bnd038
/* {#ut-fq4cjz} */ test( "resolves parsed code relationships, mutates implemented refs, and appends test-file findings", () => {
  const aStatement = {
    sId: "s-abc123", sType: "s", sHash: "1234567",
    sPath: "specs/example.md", nLine: 4
  };
  const aRefMisplaced = {
    sKind: "checks", sReason: "misplaced", sPath: "test/a.test.js"
  };
  const aTestFileImplementation = {
    sKind: "implements", sId: "s-test01", sReason: null
  };
  const aModel = {
    vaCode: [{
      sPath: "src/example.js",
      sText: "// @implements s-abc123\nconst value = 1;\n",
      vaRawReference: [{
        sPath: "src/example.js", nLine: 1, sKind: "implements",
        sTarget: "s-abc123", sStamp: "", bWell: true
      }]
    }],
    vaTestParsed: [{
      vaImplements: [ aTestFileImplementation ],
      vaRefMisplaced: [ aRefMisplaced ]
    }],
    avaMarkerForId: new Map([[ aStatement.sId, [ aStatement ] ]]),
    avaMarkerForBody: new Map()
  };

  expect(() => fvaCodeReferenceResolved( aModel )).toThrow(
    "fvaCodeReferenceForFile is required"
  );

  const vaResolved = fvaCodeReferenceResolved( aModel, {
    fvaCodeReferenceForFile,
    faResolvedForCodeRef,
    faResolvedForTestedByRef
  });

  expect( aModel.vaCodeRef ).toEqual([
    expect.objectContaining({
      sKind: "implements", sId: "s-abc123", sReason: null,
      bFileWide: true, nSourceStartLine: 1, nSourceEndLine: 3
    })
  ]);
  expect( vaResolved ).toEqual([
    aModel.vaCodeRef[ 0 ], aTestFileImplementation, aRefMisplaced
  ]);

  const aInteractive = {
    sId: "i-def456", sType: "i", sHash: "7654321",
    sPath: "specs/example.md", nLine: 8
  };
  const aInteractiveModel = {
    vaCode: [{
      sPath: "src/checks.js",
      sText: "// @checks i-def456\nrunCheck();\n",
      vaRawReference: [{
        sPath: "src/checks.js", nLine: 1, sKind: "checks",
        sTarget: "i-def456", sStamp: "", bWell: true
      }]
    }],
    vaTestParsed: [],
    avaMarkerForId: new Map([[ aInteractive.sId, [ aInteractive ] ]]),
    avaMarkerForBody: new Map()
  };
  const vaMissingCheckStamp = fvaCodeReferenceResolved(
    aInteractiveModel, { fvaCodeReferenceForFile }
  );
  expect( vaMissingCheckStamp[ 0 ]).toMatchObject({
    sKind: "checks", sReason: "malformed", sId: "i-def456"
  });

  const aLegacyHashedModel = {
    vaCode: [{
      sPath: "src/legacy.js",
      sText: "// @implements s-abc123@1234567\nconst value = 1;\n",
      vaRawReference: [{
        sPath: "src/legacy.js", nLine: 1, sKind: "implements",
        sTarget: "s-abc123", sStamp: "1234567", bWell: true
      }]
    }],
    vaTestParsed: [],
    avaMarkerForId: new Map([[ aStatement.sId, [ aStatement ] ]]),
    avaMarkerForBody: new Map()
  };
  jest.useFakeTimers().setSystemTime( new Date( "2027-03-12T00:00:00Z" ));
  try{
    const vaLegacyHashed = fvaCodeReferenceResolved(
      aLegacyHashedModel, { fvaCodeReferenceForFile }
    );
    expect( vaLegacyHashed[ 0 ]).toMatchObject({
      sKind: "implements",
      sReason: "malformed legacy syntax",
      sId: null
    });
    const aBareModel = {
      vaCode: [{
        sPath: "src/bare.js",
        sText: "// @implements s-abc123\nconst value = 1;\n",
        vaRawReference: [{
          sPath: "src/bare.js", nLine: 1, sKind: "implements",
          sTarget: "s-abc123", bWell: true
        }]
      }],
      vaTestParsed: [],
      avaMarkerForId: new Map([[ aStatement.sId, [ aStatement ] ]]),
      avaMarkerForBody: new Map()
    };
    expect(fvaCodeReferenceResolved(
      aBareModel, { fvaCodeReferenceForFile }
    )[ 0 ]).toMatchObject({
      sKind: "implements", sReason: null, sId: "s-abc123"
    });
  }
  finally{
    jest.useRealTimers();
  }
});

// @proves s-3qxx5r
/* {#ut-15n7tl} */ test( "unresolved references do not link their region while resolved siblings remain effective", () => {
  const aStatement = {
    sId: "s-abc123", sType: "s", sHash: "1234567",
    sPath: "specs/example.md", nLine: 4
  };
  const aRegion = {
    sPath: "src/example.js", nLine: 1,
    nRegionStart: 0, nRegionEnd: 31,
    nSourceStartLine: 1, nSourceEndLine: 3,
    sStamp: "", bWell: true, bMisplaced: false
  };
  const aModel = {
    vaCode: [{
      sPath: aRegion.sPath,
      sText: "// directives\nconst value = 1;\n",
      vaRawReference: [
        { ...aRegion, sKind: "implements", sTarget: "s-abc123" },
        { ...aRegion, sKind: "implements", sTarget: "s-missng" }
      ]
    }],
    vaTestParsed: [],
    avaMarkerForId: new Map([[ aStatement.sId, [ aStatement ] ]]),
    avaMarkerForBody: new Map()
  };

  fvaCodeReferenceResolved( aModel, { fvaCodeReferenceForFile });

  expect( aModel.vaCodeRef ).toHaveLength( 2 );
  expect( aModel.vaCodeRef.map(({ sId, sReason }) => [ sId, sReason ]))
    .toEqual([
      [ "s-abc123", null ],
      [ null, "statement id does not resolve uniquely" ]
    ]);
  expect( aModel.vaCodeRef.filter(( aRef ) => aRef.sReason === null )
    .map(( aRef ) => aRef.sId )).toEqual([ "s-abc123" ]);
  expect( aModel.vaCodeRef.map(( aRef ) => [
    aRef.nRegionStart, aRef.nRegionEnd,
    aRef.nSourceStartLine, aRef.nSourceEndLine
  ])).toEqual([[0, 31, 1, 3], [0, 31, 1, 3]]);
});

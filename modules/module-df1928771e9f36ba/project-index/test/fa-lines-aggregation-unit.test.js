"use strict";

const { faLines } = require( "../scripts/code-line-relationship-analysis.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );

// @spec modules/module-df1928771e9f36ba/specs/code-line-relationship-analysis.md
// @proves s-n4cy8b
/* {#ut-ipc32c} */ test( "aggregates unresolved requirements, implementation status, links, and guidance", () => {
  const sUnimplemented = "A required behavior has no implementation.";
  const sPending = "A pending behavior is already implemented.";
  const sGuidance = "Guidance followed by this source file.";
  const aUnimplemented = {
    sId: "s-open01", sType: "s", sHash: fsHashForText( sUnimplemented ),
    sText: sUnimplemented, sPath: "specs/example.md", nLine: 1,
    bMalformed: false, bNotImplemented: false, sTargets: null,
    vsReasonAttr: []
  };
  const aPending = {
    sId: "s-pend01", sType: "s", sHash: fsHashForText( sPending ),
    sText: sPending, sPath: "specs/example.md", nLine: 2,
    bMalformed: false, bNotImplemented: true, sTargets: null,
    vsReasonAttr: []
  };
  const aGuidance = {
    sId: "g-guide1", sType: "g", sHash: fsHashForText( sGuidance ),
    sText: sGuidance, sPath: "guidance/example.md", nLine: 1,
    bMalformed: false, bNotImplemented: false, sTargets: null,
    vsReasonAttr: []
  };
  const vaMarker = [ aUnimplemented, aPending, aGuidance ];
  const aModel = {
    vaMarker,
    vaCode: [{
      sPath: "src/example.js",
      sText: "// @implements " + aPending.sId + "@" + aPending.sHash + "\n"
        + "// @tested-by #ut-nope01\n"
        + "function pendingImplementation(){ return true; }\n"
    }],
    vaTestParsed: [{
      sPath: "test/example.test.js",
      sSideProblem: null,
      vaTestIdentity: [],
      vaCall: [{
        sKind: "test", nLine: 1, nFirstLine: 1, nStart: 0, nEnd: 10
      }]
    }],
    vaCodeRef: [],
    aRootRefs: { vaList: [], vaInclusion: [] },
    avaMarkerForId: new Map( vaMarker.map(( aMarker ) => (
      [ aMarker.sId, [ aMarker ] ]
    ))),
    avaMarkerForBody: new Map()
  };
  const aEnv = {
    vaGuided: [{
      sPath: "src/example.js",
      sText: "// @follows " + aGuidance.sId + "@" + aGuidance.sHash + "\n"
        + "const guided = true;\n"
    }],
    vaRecord: [],
    aFiles: { fsKind: () => "missing" }
  };

  const vaReference = [
    {
      sKind: "implements", sReason: null, sId: aPending.sId,
      sPathCode: "src/example.js", sPath: "src/example.js",
      nSourceStartLine: 2, nSourceEndLine: 4
    },
    {
      sKind: "tested-by", sReason: "no test unit has that id", sId: null,
      sPathCode: "src/example.js", sPath: "src/example.js"
    }
  ];
  const aProviders = {
    "artifact-target-resolution": {
      fvaTargetForModel: () => []
    },
    "artifact-target-hashing": { TargetHasher: class TargetHasher {} },
    "human-check-analysis": { faCheckForMarker: () => ({}) },
    "implementation-reference-resolution": {
      fvaCodeReferenceResolved: ( aInput ) => {
        aInput.vaCodeRef = vaReference.filter(( aRef ) => (
          aRef.sKind === "implements"
        ));
        return vaReference;
      }
    },
    "unit-coverage-analysis": {
      fvaNoUnitCoverage: ( aInput, aLines ) => aLines.vaImplements
    },
    "specification-definitions": { fvaDefinitionForModel: () => [] },
    "guidance-reference-analysis": {
      fvaFollowsForFile: () => [{
        sPath: "src/example.js", sId: aGuidance.sId, sReason: null,
        bStale: false
      }],
      faFollowsResolved: ( aInput, aFollows ) => aFollows
    }
  };
  const aLines = faLines( aModel, aEnv, aProviders );

  expect( aLines.vaNoImplementation.map(( aMarker ) => aMarker.sId ))
    .toEqual([ "s-open01" ]);
  expect( aLines.vaStatusConflict.map(( aEntry ) => aEntry.aMarker.sId ))
    .toEqual([ "s-pend01" ]);
  expect( aLines.vaNoTestedBy.map(( aFile ) => aFile.sPath ))
    .toEqual([ "src/example.js" ]);
  expect( aLines.vaNoTestUnit.map(( aImpl ) => aImpl.sId ))
    .toEqual([ "s-pend01" ]);
  expect( aLines.vaCodeRefBad.map(( aRef ) => aRef.sReason ))
    .toContain( "no test unit has that id" );
  expect( aLines.vaTestIdentityBad ).toEqual([{
    sPath: "test/example.test.js",
    nLine: 1,
    sProblem: "test unit has no identity marker"
  }]);
  expect( aLines.vaFollows.map(( aFollows ) => [
    aFollows.sId, aFollows.sReason, aFollows.bStale
  ])).toEqual([[ "g-guide1", null, false ]]);
});

// @spec modules/module-df1928771e9f36ba/specs/code-line-relationship-analysis.md
// @proves s-n4cy8b
// @proves s-df84cf
/* {#ut-2hdrr2} */ test(
  "implementation accounting does not carry a parent link to derived statements",
  () => {
    const aParent = {
      sId: "s-parent", sType: "s", sPath: "specs/a.md",
      bMalformed: false, bProbe: false, bNotImplemented: false,
      vsReasonAttr: []
    };
    const aDerived = {
      sId: "s-derived", sType: "s", sPath: "specs/a.md",
      bMalformed: false, bProbe: false, bNotImplemented: false,
      vsReasonAttr: []
    };
    const aModel = {
      vaMarker: [ aParent, aDerived ],
      vaTestParsed: [], vaSpecParsed: [], vaCode: [],
      vaCodeRef: [{ sKind: "implements", sReason: null, sId: "s-parent" }],
      aRootRefs: {
        vaList: [],
        vaInclusion: [{ sReason: null, aTarget: aParent, aMarker: aDerived }]
      }
    };
    const aProviders = {
      "artifact-target-hashing": { TargetHasher: class TargetHasher {} },
      "artifact-target-resolution": { fvaTargetForModel: () => [] },
      "specification-definitions": { fvaDefinitionForModel: () => [] },
      "implementation-reference-resolution": {
        fvaCodeReferenceResolved: ( aInput ) => aInput.vaCodeRef
      },
      "unit-coverage-analysis": { fvaNoUnitCoverage: () => [] },
      "guidance-reference-analysis": {
        fvaFollowsForFile: () => [], faFollowsResolved: () => []
      }
    };
    const aLines = faLines(
      aModel, { vaGuided: [], vaRecord: [] }, aProviders
    );

    expect( aLines.vaNoImplementation.map(( aMarker ) => aMarker.sId ))
      .toEqual([ "s-derived" ]);
    expect( aLines.vaImplements.map(( aRef ) => aRef.sId ))
      .toEqual([ "s-parent" ]);
  }
);

// @spec modules/module-df1928771e9f36ba/specs/code-line-relationship-analysis.md
// @proves s-n4cy8b
/* {#ut-clr401} */ test(
  "uses the source's code references when no resolver provider is supplied",
  () => {
    const aProviders = {
      "artifact-target-hashing": { TargetHasher: class TargetHasher {} },
      "artifact-target-resolution": { fvaTargetForModel: () => [] },
      "specification-definitions": { fvaDefinitionForModel: () => [] },
      "human-check-analysis": { faCheckForMarker: () => ({}) },
      "unit-coverage-analysis": { fvaNoUnitCoverage: () => [] },
      "guidance-reference-analysis": {
        fvaFollowsForFile: () => [], faFollowsResolved: () => []
      }
    };
    const faSource = ( vaCodeRef ) => ({
      vaMarker: [], vaTestParsed: [], vaSpecParsed: [], vaCode: [],
      vaCodeRef, aRootRefs: { vaList: [], vaInclusion: [] }
    });
    const aExpected = {
      sKind: "implements", sReason: null, sId: "s-fallback"
    };
    const aWithReferences = faLines(
      faSource([ aExpected ]), { vaGuided: [], vaRecord: [] }, aProviders
    );
    const aWithoutReferences = faLines(
      faSource( undefined ), { vaGuided: [], vaRecord: [] }, aProviders
    );

    expect( aWithReferences.vaCodeRef ).toEqual([ aExpected ]);
    expect( aWithReferences.vaImplements ).toEqual([ aExpected ]);
    expect( aWithoutReferences.vaCodeRef ).toEqual([]);
  }
);

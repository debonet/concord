"use strict";

const { faCreateObservationAnalysis } = require(
  "../scripts/observation-analysis.js"
);

const faDependencies = ( faObservations ) => ({
  faObservations,
  fvsKindForLines: jest.fn(),
  fvaBlockForKind: jest.fn(),
  fvtSpanForText: jest.fn(),
  fbInSpan: jest.fn(),
  fvnLineStart: jest.fn(),
  fnLineAt: jest.fn(),
  fsWords: jest.fn(),
  fsTypeLine: jest.fn(),
  fvsClassForFile: jest.fn()
});

const faModelForTest = () => {
  const aMarker = { sType: "s", sId: "s-unique1" };
  const aDuplicate = { sType: "s", sId: "s-duplicate" };
  const aDuplicateOther = { sType: "s", sId: "s-duplicate" };
  const aPassed = { sType: "i", sId: "i-passed1" };
  const aFailed = { sType: "i", sId: "i-failed1" };
  const aModel = {
    aObsInput: { sTextObs: "observation text", vaRules: [ "rule" ] },
    vaSpecParsed: [ "parsed spec" ],
    aParseCache: { cached: true },
    avaMarkerForId: new Map([
      [ aMarker.sId, [ aMarker ] ],
      [ aDuplicate.sId, [ aDuplicate, aDuplicateOther ] ]
    ]),
    avaMarkerForBody: new Set([ "body-1" ]),
    aLines: { vaCheck: [
      { aMarker: aPassed, sStatus: "passed" },
      { aMarker: aFailed, sStatus: "failed" }
    ] }
  };
  return { aModel, aMarker, aDuplicate, aPassed, aFailed };
};

// @spec modules/module-a8976e5bcf0afaf4/specs/observations/observations.md
// @spec modules/module-a8976e5bcf0afaf4/specs/observation-analysis.md
// @proves s-v4j8pk
// @proves s-0f54cd
// @proves s-vq6mbm
/* {#ut-azc72b} */ test(
  "builds model marker lookups and forwards statement and check satisfaction",
  () => {
    const { aModel, aMarker, aDuplicate, aPassed, aFailed } = faModelForTest();
    const aDependencies = faDependencies( jest.fn());
    const { faKitForModel } = faCreateObservationAnalysis( aDependencies );
    const aAnalysisSatisfied = jest.fn(() => false);
    const aKit = faKitForModel( aModel, aAnalysisSatisfied );

    expect( aKit.fbLegacySpecificationLinkHashes()).toBe( false );
    expect( aKit.faMarkerForId( aMarker.sId )).toBe( aMarker );
    expect( aKit.faMarkerForId( aDuplicate.sId )).toBeNull();
    expect( aKit.faMarkerForId( "s-missing1" )).toBeNull();
    expect( aKit.fbBodyInSpec( "body-1" )).toBe( true );
    expect( aKit.fbBodyInSpec( "body-missing" )).toBe( false );
    expect( aKit.fbSatisfied( aMarker )).toBe( false );
    expect( aKit.fbSatisfied( aPassed )).toBe( true );
    expect( aKit.fbSatisfied( aFailed )).toBe( false );
    expect( aAnalysisSatisfied ).toHaveBeenCalledTimes( 1 );
    expect( aAnalysisSatisfied ).toHaveBeenCalledWith( aMarker );
  }
);

// @spec modules/module-a8976e5bcf0afaf4/specs/observation-analysis.md
// @proves s-vq6mbm
// @proves s-0c51b8
// @proves s-hf5hn9
/* {#ut-f4e1c9} */ test(
  "returns scoped lists and composes unscoped observation input",
  () => {
    const aObservations = {
      vaObsBad: [ "bad" ],
      vaCitationDangling: [ "dangling" ],
      vaObsLike: [ "like" ],
      vaObs: [ "active" ]
    };
    const faObserve = jest.fn(() => aObservations);
    const aDependencies = faDependencies( faObserve );
    const { faObsLists, faObservationsForModel } = (
      faCreateObservationAnalysis( aDependencies )
    );
    const { aModel, aMarker, aPassed } = faModelForTest();
    const aAnalysisSatisfied = jest.fn(( aTarget ) => aTarget === aMarker );
    const aAnalysis = { aStmtList: { fbSatisfied: aAnalysisSatisfied } };

    expect( faObsLists( aModel, aAnalysis, "specs/example.md" )).toEqual({
      bObs: false,
      vaObsBad: [],
      vaCitationDangling: [],
      vaObsLike: []
    });
    expect( faObserve ).not.toHaveBeenCalled();

    expect( faObservationsForModel(
      aModel, aAnalysis.aStmtList.fbSatisfied
    )).toEqual( aObservations );
    expect( faObserve ).toHaveBeenLastCalledWith({
      sTextObs: "observation text",
      vaRules: [ "rule" ],
      vaSpec: [ "parsed spec" ],
      aParseCache: { cached: true }
    }, expect.any( Object ));
    const aKit = faObserve.mock.calls[ 0 ][ 1 ];
    for( const sName of [
      "fvsKindForLines", "fvaBlockForKind", "fvtSpanForText", "fbInSpan",
      "fvnLineStart", "fnLineAt", "fsWords", "fsTypeLine",
      "fvsClassForFile"
    ] ){
      expect( aKit[ sName ]).toBe( aDependencies[ sName ]);
    }
    expect( aKit.fbSatisfied( aMarker )).toBe( true );
    expect( aKit.fbSatisfied( aPassed )).toBe( true );

    expect( faObsLists( aModel, aAnalysis )).toEqual({
      bObs: true,
      ...aObservations
    });
    expect( faObserve ).toHaveBeenCalledTimes( 2 );
  }
);

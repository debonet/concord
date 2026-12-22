"use strict";

const { fzSidObservation } = require( "../scripts/query-observation.js" );
const {
  fvsKindForLines, fvaBlockForKind, fvtSpanForText, fbInSpan
} = require( "../../module-df1928771e9f36ba/artifact-model/scripts/artifact-markdown-structure.js" );
const { fvnLineStart, fnLineAt, fsWords } = require(
  "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js"
);
const { fsTypeLine } = require( "../../module-df1928771e9f36ba/artifact-model/scripts/artifact-reference-syntax.js" );

const aServices = {
  faModelForReader: ( reader ) => ({
    aObsInput: reader.faObservationInput(),
    vaSpecParsed: [],
    aParseCache: {},
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Set(),
    aLines: { vaCheck: [] }
  }),
  faRoots: () => ({ fbSatisfied: () => false }),
  fasIdProved: () => new Set(),
  aObservationAnalysis: {
    fvsKindForLines,
    fvaBlockForKind,
    fvtSpanForText,
    fbInSpan,
    fvnLineStart,
    fnLineAt,
    fsWords,
    fsTypeLine,
    fvsClassForFile: ( sPath, sText ) => new Array( sText.length ).fill( "c" )
  }
};

// @proves s-hj6k2p
// @proves s-g0kwig
/* {#ut-19yx4c} */ test( "writes one selected observation result and returns success", () => {
  const reader = {
    sDirRoot: ".",
    aConfig: { nImplementationIdentityVersion: 1 },
    fvaSpec: () => [],
    fvaTest: () => [],
    faFilesRead: () => ({ vaGuided: [], vaCiter: [], vaSideBad: [] }),
    fvaRecord: () => [],
    fbExists: () => false,
    faObservationInput: () => ({
      sPathObs: "observations.md",
      sTextObs: "# Observations\n\n## {#o-ab1234} Entry title\n",
      vaRules: [],
      vaCode: []
    })
  };
  let sOut = "";
  let sErr = "";

  const cExit = fzSidObservation(
    reader, "o-ab1234",
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; },
    aServices
  );

  expect( cExit ).toBe( 0 );
  expect( sOut ).toBe( [
    "observations.md:3  o-ab1234  Entry title",
    "status: open",
    ""
  ].join( "\n" ));
  expect( sErr ).toBe( "" );
});

// @proves s-g0kwig
/* {#ut-u1ywx1} */ test( "reports a missing observation id through the error writer", () => {
  const reader = {
    sDirRoot: ".",
    aConfig: { nImplementationIdentityVersion: 1 },
    fvaSpec: () => [],
    fvaTest: () => [],
    faFilesRead: () => ({ vaGuided: [], vaCiter: [], vaSideBad: [] }),
    fvaRecord: () => [],
    fbExists: () => false,
    faObservationInput: () => ({
      sPathObs: "observations.md",
      sTextObs: "# Observations\n",
      vaRules: [],
      vaCode: []
    })
  };
  let sOut = "";
  let sErr = "";

  const cExit = fzSidObservation(
    reader, "o-missing",
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; },
    aServices
  );

  expect( cExit ).toBe( 1 );
  expect( sOut ).toBe( "" );
  expect( sErr ).toBe( "query: no observation entry holds o-missing\n" );
});

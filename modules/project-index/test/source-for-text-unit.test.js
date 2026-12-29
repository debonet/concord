// @spec modules/concord-core/specs/test-source-parser.md
"use strict";

const { faTestSourceParser } = require( "../scripts/test-source-parser.js" );
const { fvnLineStart, fnLineAt } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);

const faParser = () => faTestSourceParser({
  ftMaskForPath: ( sText ) => [
    sText.replace( /[^\n]/g, " " ),
    new Set(Array.from( sText.matchAll( /\/\//g ), ( aMatch ) => aMatch.index ))
  ],
  fvnLineStart,
  faLanguageForPath: () => ({
    faHeader: () => ({ nLineCode: 1, nLineDoc: 0 }),
    freCallWrapper: () => /wrappedTest/,
    fvaTestUnit: () => [],
    ftComments: ({ sText }) => [
      Array.from( sText.matchAll( /\/\//g ), ( aMatch ) => aMatch.index ),
      Array.from( sText.matchAll( /\/\*/g ), ( aMatch ) => aMatch.index )
    ]
  }),
  fnLineAt,
  aFormLink: { reText: /^\s*@proves/, reLine: /^\s*\$\$\$CONCORD\$\$\$ @proves +([^\s]+)\s*$/, reLoose: /@proves\s+([^\s]+)/, bGuard: false },
  aFormGuard: { reText: /^\s*@guards/, reLine: /^\s*\$\$\$CONCORD\$\$\$ @guards +([^\s]+)\s*$/, reLoose: /@guards\s+([^\s]+)/, bGuard: true },
  aFormImplements: { reText: /^\s*@implements/, reLine: /^\s*\$\$\$CONCORD\$\$\$ @implements +([^\s]+)\s*$/, reLoose: /@implements\s+([^\s]+)/, bGuard: false },
  fvaRegionScope: ( vaRef ) => vaRef,
  reRunLine: /^\s*\$\$\$CONCORD\$\$\$ @test-wrapper/,
  reOwnerText: /^\s*@spec/,
  reOwnerLine: /^\s*\$\$\$CONCORD\$\$\$ @spec\s+(\S+)\s*$/,
  reLinkPart: /^\s*\$\$\$CONCORD\$\$\$ @proves\s+(\S+)\s+part=(\S+)\s*$/,
  vtKindMisplacedInTest: [],
  fsPosix: ( sPath ) => sPath.replaceAll( "\\", "/" )
});

// @proves s-91a6up
/* {#ut-3chgp4} */ test( "source preparation applies the injected language reader", () => {
  const { faSourceForText } = faParser();
  const sText = [
    "// @test-wrapper wrappedTest",
    "const wrappedTest = test;",
    ""
  ].join( "\n" );
  const aJavaScript = faSourceForText(
    sText, "test/example.test.js"
  );
  expect( aJavaScript.aHeader.nLineCode ).toBe( 1 );
  expect( aJavaScript.reCallWrapper ).toBeInstanceOf( RegExp );
  expect( aJavaScript.reCallWrapper.source ).toContain( "wrappedTest" );
  expect( aJavaScript.sMasked ).toBe( sText.replace( /[^\n]/g, " " ));
  expect( aJavaScript.asnComment.size ).toBe( 1 );
});

// @proves s-91a6up
// @proves s-1acspc
// @proves s-qnds10
/* {#ut-3gf0yh} */ test( "parses owner and raw link records without resolving relationships", () => {
  const aParser = faParser();
  const aParsed = aParser.faParseTest({
    sPath: "test/example.test.js",
    sText: "// @spec specs/missing.md\n"
      + "// @proves s-missing\n"
  });

  expect( aParsed.vaOwner ).toMatchObject([
    { sPathOwner: "specs/missing.md", sPlace: "file" }
  ]);
  expect( aParsed.vaLink ).toMatchObject([
    { sId: "s-missing", bWell: true }
  ]);
  expect( aParsed.vaLink[ 0 ]).not.toHaveProperty( "aTarget" );
  expect( aParsed.vaLink[ 0 ]).not.toHaveProperty( "aCall" );
});

// @proves s-c2m7vx
// @proves s-k5n8rw
/* {#ut-f37zbw} */ test( "test parse retains identity, proof, and implementation records", () => {
  const aParser = faParser();
  const vaOverlayDirective = [{ nLine: 1, sText: "@proves s-abcdef" }];
  const vnLineMap = [ null, 1, 2, 3 ];
  const aParsed = aParser.faParseTest({
    sPath: "test/example.test.js",
    sSideProblem: "sidecar warning",
    bSide: true,
    sPathSidecar: "test/example.test.js.concord",
    sTextSidecar: "sidecar diff",
    sTextTarget: "target source",
    vaOverlayDirective,
    vnLineMap,
    sText: "// @proves s-abcdef\n"
      + "// @implements s-fedcba\n"
      + "/* {#ut-abc123} */ test( 'works', () => {} );\n"
  });
  expect( aParsed ).toMatchObject({
    sPath: "test/example.test.js",
    sText: "// @proves s-abcdef\n"
      + "// @implements s-fedcba\n"
      + "/* {#ut-abc123} */ test( 'works', () => {} );\n",
    sSideProblem: "sidecar warning",
    bSide: true,
    sPathSidecar: "test/example.test.js.concord",
    sTextSidecar: "sidecar diff",
    sTextTarget: "target source",
    vaOverlayDirective,
    vnLineMap,
    vaTestIdentity: [ expect.objectContaining({ sId: "ut-abc123" }) ],
    vaLink: [ expect.objectContaining({ sId: "s-abcdef" }) ],
    vaImplements: [ expect.objectContaining({ sId: "s-fedcba" }) ],
    vaGuard: [],
    vaOwner: []
  });
  expect( aParsed.vaLink[ 0 ].nLine ).toBe( 1 );
  expect( aParsed.vaImplements[ 0 ].nLine ).toBe( 2 );
  expect( aParsed.vaTestIdentity[ 0 ].nLine ).toBe( 3 );
});

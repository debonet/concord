"use strict";

const { faTestSourceParser } = require(
  "../scripts/test-source-parser.js"
);
const { fvnLineStart, fnLineAt } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);
const { aFormGuard, aFormLink } = require(
  "../scripts/test-directive-syntax.js"
);
const { aFormImplements } = require(
  "../scripts/implementation-directive-syntax.js"
);
const { fvaRegionScope: fvaScopeForImplementation } = require(
  "../scripts/implementation-region-index.js"
);

const fvaIdentityRegionScope = ( vaRef ) => vaRef;
const faTestSource = (
  sPath, sText, fvaRegionScope = fvaIdentityRegionScope
) => {
  const aLanguage = {
    faHeader: () => ({ nLineCode: 0, nLineDoc: 0 }),
    freCallWrapper: () => null,
    fsDirectiveLine: ( sLine ) => sLine,
    fbDirectiveGapLine: () => false,
    ftComments: ({ sText: sSource }) => {
      const vnLine = [];
      const vnBlock = [];
      for( const aMatch of sSource.matchAll(/^\s*\/\/.*$/gm)){
        vnLine.push( aMatch.index + aMatch[ 0 ].indexOf( "//" ));
      }
      for( const aMatch of sSource.matchAll(/\/\*[\s\S]*?\*\//g)){
        vnBlock.push( aMatch.index );
      }
      return [ vnLine, vnBlock ];
    },
    fvaTestUnit: ( aSource ) => {
      const vaCall = [];
      const reJsCall = /\b(describe|test|it)\s*\(\s*(["'])(.*?)\2/g;
      if( !sPath.endsWith( ".rs" )){
        for( const vs of aSource.sText.matchAll( reJsCall )){
          vaCall.push({
            sKind: vs[ 1 ] === "describe" ? "describe" : "test",
            sName: vs[ 3 ], nStart: vs.index,
            nLine: aSource.sText.slice( 0, vs.index ).split( "\n" ).length
          });
        }
      }
      else{
        for( const vs of aSource.sText.matchAll(/\bmod\s+(\w+)\s*\{/g)){
          vaCall.push({
            sKind: "describe", sName: vs[ 1 ], nStart: vs.index,
            nLine: aSource.sText.slice( 0, vs.index ).split( "\n" ).length
          });
        }
        for( const vs of aSource.sText.matchAll(/#\[test\]\s*fn\s+(\w+)\s*\(/g)){
          vaCall.push({
            sKind: "test", sName: vs[ 1 ], nStart: vs.index,
            nLine: aSource.sText.slice( 0, vs.index ).split( "\n" ).length
          });
        }
      }
      return vaCall.sort(( aA, aB ) => aA.nStart - aB.nStart );
    }
  };
  const ftMaskForPath = ( sSource ) => {
    const asnComment = new Set();
    const vsLine = sSource.split( "\n" );
    let nOffset = 0;
    for( const sLine of vsLine ){
      const nComment = sLine.indexOf( "//" );
      if( nComment >= 0 && !sLine.slice( 0, nComment ).includes( "\"" )){
        asnComment.add( nOffset + nComment );
      }
      nOffset += sLine.length + 1;
    }
    const vch = sSource.split( "" );
    asnComment.forEach(( nStart ) => {
      const nEndLine = sSource.indexOf( "\n", nStart );
      const nEndBlock = sSource.indexOf( "*/", nStart );
      const nEnd = sSource.startsWith( "/*", nStart )
        ? ( nEndBlock < 0 ? sSource.length : nEndBlock + 2 )
        : ( nEndLine < 0 ? sSource.length : nEndLine );
      for( let n = nStart; n < nEnd; n++ ){
        if( vch[ n ] !== "\n" ){ vch[ n ] = " ";}
      }
    });
    return [ vch.join( "" ), asnComment ];
  };
  const aParser = faTestSourceParser({
    ftMaskForPath,
    fvnLineStart,
    faLanguageForPath: () => aLanguage,
    fnLineAt,
    aFormLink,
    aFormGuard,
    aFormImplements,
    fvaRegionScope,
    reRunLine: /^\s*\$\$\$CONCORD\$\$\$\s*@(?:spec|proves|guards|implements)/,
    reOwnerText: /^\s*@spec/,
    reOwnerLine: /^\s*\$\$\$CONCORD\$\$\$ @spec +(\S+\.md)\s*$/,
    reLinkPart: /^\s*\$\$\$CONCORD\$\$\$ @(?:proves|guards) +(\S+?)\s+part=(\S*)/,
    vtKindMisplacedInTest: [
      [ "tested-by", /^\s*@tested-by/, /@tested-by\s+(\S+)/ ],
      [ "checks", /^\s*@checks/, /@checks\s+(\S+)/ ]
    ],
    fsPosix: ( sPathInput ) => sPathInput.replaceAll( "\\", "/" )
  });
  return aParser.faParseTest({ sPath, sText });
};

// @proves s-c2m7vx
// @proves s-92n8cv
// @proves s-eawgvu
// @proves s-bnd048
// @proves s-62b8ec
/* {#ut-kzjkmk} */ test( "parses comment links while test names remain ordinary text", () => {
  const sText = [
    "// @proves s-abc123@1234567",
    "test(\"s-def456 is only a test name\", () => {});",
    "const value = \"// @guards s-fff999@0000000\";",
    "/* @guards s-eee888@0000000 */",
    "// @guards s-ghi789@abcdef0",
    "test(\"a second test\", () => {});",
    "// @tested-by test/other.test.js",
    "// @checks i-jkl012@0102030",
    ""
  ].join( "\n" );
  const aParsed = faTestSource( "test/parser.test.js", sText );

  expect( aParsed.vaCall.map(( aCall ) => aCall.sName)).toEqual([
    "s-def456 is only a test name", "a second test"
  ]);
  expect( aParsed.vaLink.map(( aLink ) => aLink.sId )).toEqual([ "s-abc123" ]);
  expect( aParsed.vaLink[ 0 ].nLine ).toBe( 1 );
  expect( aParsed.vaGuard.map(( aGuard ) => aGuard.sId )).toEqual([ "s-ghi789" ]);
  expect( aParsed.vaGuard[ 0 ].nLine ).toBe( 5 );
  expect( aParsed.vaRefMisplaced.map(( aRef ) => [ aRef.sKind, aRef.nLine ]))
    .toEqual([ [ "tested-by", 7 ], [ "checks", 8 ] ]);
});

// @proves s-pyfix1
/* {#ut-psen3t} */ test( "directive comment openers are canonicalized before strict parsing", () => {
  const sText = [
    "// @proves s-abc123@1234567",
    "test(\"works\", () => {});",
    ""
  ].join( "\n" );
  const aParsed = faTestSource( "test/parser.test.js", sText );
  expect( aParsed.vaLink.map(( aLink ) => aLink.sId )).toEqual([ "s-abc123" ]);
  expect( aParsed.sText ).toBe( sText );
});

// @proves s-fiabr2
// @proves s-k3nucf
// @proves s-c2m7vx
// @proves s-92n8cv
/* {#ut-data8a} */ test( "parses test and implementation links in a Rust test file outside src", () => {
  const sText = [
    "// @spec specs/a.md",
    "// @proves s-abc123@1234567",
    "#[test]",
    "fn rust_example() {}",
    "mod nested {",
    "  // @implements s-abc123@1234567",
    "  #[test]",
    "  fn nested_example() {}",
    "}",
    ""
  ].join( "\n" );
  const aParsed = faTestSource( "elsewhere/rust.test.rs", sText );

  expect( aParsed.vaCall.map(( aCall ) => [ aCall.sKind, aCall.sName ])).toEqual([
    [ "test", "rust_example" ], [ "describe", "nested" ],
    [ "test", "nested_example" ]
  ]);
  expect( aParsed.vaLink.map(( aLink ) => aLink.sId )).toEqual([ "s-abc123" ]);
  expect( aParsed.vaLink[ 0 ].nLine ).toBe( 2 );
  expect( aParsed.vaImplements.map(( aLink ) => aLink.sId )).toEqual([
    "s-abc123"
  ]);
  expect( aParsed.vaImplements[ 0 ].nLine ).toBe( 6 );
});

// @proves s-c2m7vx
// @proves s-92n8cv
/* {#ut-fdwrt2} */ test( "keeps test implementations region-scoped and reports misplaced links", () => {
  const sText = [
    "// @proves s-abc123@1234567",
    "test(\"prover\", () => {});",
    "  // @proves s-def456@1234567",
    "  test(\"nested prover\", () => {});",
    "// @proves s-ghi789@1234567",
    "test(\"replacement prover\", () => {});",
    "// @guards s-abc123@1234567",
    "test(\"guard\", () => {});",
    "  // @guards s-def456@1234567",
    "  test(\"nested guard\", () => {});",
    "// @guards s-ghi789@1234567",
    "test(\"replacement guard\", () => {});",
    "// @implements s-abc123@1234567",
    "test(\"implementation region\", () => {});",
    "// @tested-by test/another.test.js",
    "// @checks i-def456@abcdef0",
    ""
  ].join( "\n" );
  const aParsed = faTestSource( "test/implementation.test.js", sText );

  expect( aParsed.vaLink.map(( aLink ) => [
    aLink.sId
  ])).toEqual([ [ "s-abc123" ], [ "s-def456" ], [ "s-ghi789" ] ]);
  expect( aParsed.vaLink.map(( aLink ) => aLink.nLine )).toEqual([ 1, 3, 5 ]);
  expect( aParsed.vaGuard.map(( aGuard ) => [
    aGuard.sId
  ])).toEqual([ [ "s-abc123" ], [ "s-def456" ], [ "s-ghi789" ] ]);
  expect( aParsed.vaImplements.map(( aLink ) => [
    aLink.sId
  ])).toEqual([ [ "s-abc123" ] ]);
  expect( aParsed.vaRefMisplaced.map(( aRef ) => [ aRef.sKind, aRef.nLine ]))
    .toEqual([ [ "tested-by", 15 ], [ "checks", 16 ] ]);
});

// @proves s-44d684
/* {#ut-8yxyvr} */ test(
  "test parsing preserves active proof groups across indentation",
  () => {
    const sText = [
      "// @proves s-outer1",
      "test(\"outer\", () => {});",
      "  // @proves s-nested",
      "  test(\"nested\", () => {});",
      "// @proves s-newer1",
      "test(\"replacement\", () => {});",
      ""
    ].join( "\n" );
    const aParsed = faTestSource(
      "test/indented.test.js", sText, fvaScopeForImplementation
    );
    const fvaAtLine = ( nLine ) => aParsed.vaLink
      .filter(( aLink ) => (
        aLink.nSourceStartLine <= nLine && nLine < aLink.nSourceEndLine
      ))
      .map(( aLink ) => aLink.sId );

    expect( fvaAtLine( 2 )).toEqual([ "s-outer1" ]);
    expect( fvaAtLine( 4 )).toEqual([ "s-outer1", "s-nested" ]);
    expect( fvaAtLine( 6 )).toEqual([ "s-newer1" ]);
  }
);

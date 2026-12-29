"use strict";

const fCreateTypeScript = require( "../modules/language-readers/scripts/languages/typescript.js" );

// @proves s-z7g07z
/* {#it-j3l780} */ test( "TypeScript ignores directive comments inside JSX expressions", () => {
  const aReader = fCreateTypeScript({
    fsPosix: ( sPath ) => sPath,
    fvaMisplacedForFile: () => [],
    reImplementsText: /@implements\b/,
    reImplementsLine: /^\s*\$\$\$CONCORD\$\$\$ @implements [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
    reTestedByText: /@tested-by\b/,
    reTestedByLine: /^\s*\$\$\$CONCORD\$\$\$ @tested-by \S+\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /@checks\b/,
    reChecksLine: /^\s*\$\$\$CONCORD\$\$\$ @checks [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reChecksLoose: /@checks\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/
  });
  const sText = [
    "const view = <Panel>{",
    "  /* @implements s-aaaaaa@1234567 */",
    "  null",
    "}</Panel>;",
    "// @implements s-bbbbbb@7654321",
    "// @tested-by #ut-abcdef",
    "// @checks i-cccccc@9876543",
    ""
  ].join( "\n" );

  expect( aReader.fvaCodeReference({
    sPath: "src/view.tsx", sText
  }).map(({ nLine, sKind, sTarget, sStamp, bWell }) => (
    { nLine, sKind, sTarget, sStamp, bWell }
  ))).toEqual([
    {
      nLine: 5, sKind: "implements", sTarget: "s-bbbbbb",
      sStamp: "7654321", bWell: true
    },
    {
      nLine: 6, sKind: "tested-by", sTarget: "#ut-abcdef",
      sStamp: "", bWell: true
    },
    {
      nLine: 7, sKind: "checks", sTarget: "i-cccccc",
      sStamp: "9876543", bWell: true
    }
  ]);
});

// @proves s-z7g07z
/* {#it-836a43} */ test( "TypeScript code references ignore comments inside JSX expressions", () => {
  const aReader = fCreateTypeScript({
    fsPosix: ( sPath ) => sPath,
    fvaMisplacedForFile: () => [],
    reImplementsText: /@implements\b/,
    reImplementsLine: /^\s*\$\$\$CONCORD\$\$\$ @implements [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
    reTestedByText: /@tested-by\b/,
    reTestedByLine: /^\s*\$\$\$CONCORD\$\$\$ @tested-by \S+\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /@checks\b/,
    reChecksLine: /^\s*\$\$\$CONCORD\$\$\$ @checks [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reChecksLoose: /@checks\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/
  });
  const vaReference = aReader.fvaCodeReference({
    sPath: "src/view.tsx",
    sText: "const view = <Panel>{/* @implements s-hidden@1234567 */}</Panel>;\n"
      + "// @implements s-visible@7654321\n"
  });

  expect( vaReference ).toHaveLength( 1 );
  expect( vaReference[ 0 ].nLine ).toBe( 2 );
});

/* {#it-ljh6s6} */ test( "TypeScript forwards follows records to its reader dependency", () => {
  const aReader = fCreateTypeScript({
    fvaFollowsForCommentReader: ( aFile ) => [{ sPath: aFile.sPath }]
  });
  const aFile = { sPath: "src/view.ts", sText: "// @follows s-aaaaaa" };

  expect( aReader.fvaFollows( aFile )).toEqual([
    { sPath: "src/view.ts" }
  ]);
});

// @proves s-4a649q
/* {#it-hntc7u} */ test( "TypeScript reader returns line and block comment offsets", () => {
  const aReader = fCreateTypeScript({});
  const sText = "// @spec specs/example.md\n/* @proves s-aaaaaa */\n";
  const aFile = { sPath: "src/view.ts", sText };

  expect( aReader.ftComments( aFile )).toEqual([
    [ 0 ], [ sText.indexOf( "/* @proves" ) ]
  ]);
});

// @proves s-4a649q
/* {#it-7b9r5w} */ test( "TypeScript comment offsets use original source positions", () => {
  const aReader = fCreateTypeScript({});
  const sText = [
    "type Box<T> = { value: T };",
    'const value: Box<string> = { value: "// string" };',
    "// comment",
    "/* block comment */",
    ""
  ].join( "\n" );

  expect( aReader.ftComments({ sPath: "src/value.ts", sText })).toEqual([
    [ sText.indexOf( "// comment" ) ], [ sText.indexOf( "/* block comment */" ) ]
  ]);
});

// @proves s-qkq11z
/* {#it-u4arre} */ test( "TypeScript reader recognizes test wrappers", () => {
  const aReader = fCreateTypeScript({
    ftCommentAt: () => [ 1, 0, "@test-wrapper makeTest" ]
  });
  const aSource = { asnComment: new Set([ 0 ]) };
  const aHeader = { nLineCode: 3, nLineDoc: 0 };
  const reWrapper = aReader.freCallWrapper( aSource, aHeader );

  expect( reWrapper.test( "makeTest()" )).toBe( true );
});

// @proves s-qkq11z
/* {#it-vzcgcu} */ test( "TypeScript reader recognizes the declared test wrapper", () => {
  const aReader = fCreateTypeScript({
    ftCommentAt: () => [ 1, 0, "@test-wrapper makeTest" ]
  });
  const reWrapper = aReader.freCallWrapper(
    { asnComment: new Set([ 0 ]) }, { nLineCode: 3, nLineDoc: 0 }
  );

  expect( reWrapper.test( "makeTest()" )).toBe( true );
});

// @proves s-rv4wbq
/* {#it-qg6d76} */ test( "TypeScript source reading accepts directives from line comments", () => {
  const aSource = fCreateTypeScript({}).faSource(
    "// @implements s-aaaaaa@1234567\nconst value = 1;\n", "src/value.ts"
  );

  expect( aSource.asnComment ).toEqual(new Set([ 0 ]));
});

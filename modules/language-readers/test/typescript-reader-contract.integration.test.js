"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );
const path = require( "path" );

// @proves s-k9xdwy
/* {#it-lcwcqq} */ test( "TypeScript reader exposes the language module contract", () => {
  const aReader = fCreateTypeScript({});

  expect( aReader.sName ).toBe( "typescript" );
  expect( aReader.vsExtension ).toEqual([ ".ts", ".tsx" ]);
  expect( aReader.vsTestSuffix ).toEqual([ "ts", "tsx" ]);
  expect( aReader.fbHasTestFiles()).toBe( true );
  for( const sOperation of [
    "faSource", "faHeader", "fvaTestUnit", "fsNormal", "fvsClass",
    "fvaNamedFunction", "fvaCodeReference", "fvaFollows", "ftComments",
    "freCallWrapper", "fInsertTestIdentity"
  ]){
    expect( typeof aReader[ sOperation ]).toBe( "function" );
  }
});

// @proves s-6iteu3
// @proves s-xp3ei7
/* {#it-mbwo8m} */ test( "TypeScript reader advertises both source file extensions", () => {
  expect( fCreateTypeScript({}).vsExtension ).toEqual([ ".ts", ".tsx" ]);
});

// @proves s-6iteu3
// @proves s-xp3ei7
/* {#it-87ban3} */ test( "TypeScript reader advertises .ts and .tsx source files", () => {
  expect( fCreateTypeScript({}).vsExtension ).toEqual([ ".ts", ".tsx" ]);
});

// @proves s-ghis6o
/* {#it-51q6bz} */ test( "TypeScript reader advertises .ts and .tsx test suffixes", () => {
  expect( fCreateTypeScript({}).vsTestSuffix ).toEqual([ "ts", "tsx" ]);
});

// @proves s-z7g07z
// @proves s-lwbls1
/* {#it-kg1eto} */ test( "TypeScript source reading masks JSX comments but recognizes directives outside JSX", () => {
  const aReader = fCreateTypeScript({});
  const sText = [
    'const view = <Panel title="a // b">text \' // {value}</Panel>;',
    "// @implements s-bbbbbb@7654321",
    "const value: number = 1;",
    ""
  ].join( "\n" );
  const aSource = aReader.faSource( sText, "src/view.tsx" );

  expect( aSource.asnComment ).toEqual(new Set([
    sText.indexOf( "// @implements" )
  ]));
  expect( aSource.sMasked ).toHaveLength( sText.length );
  expect( aSource.sMasked ).toContain( "const value         = 1;" );
  expect( aSource.sMasked ).not.toContain( "@implements s-aaaaaa" );
  expect( aSource.sMasked ).not.toContain( "@implements s-bbbbbb" );
});

// The original source-group scope covered this unit too.
// @proves s-z7g07z
// @proves s-lwbls1
/* {#it-1ymk5x} */ test( "TypeScript comment and directive operations follow JavaScript rules", () => {
  const aReader = fCreateTypeScript({
    fsPosix: ( sPath ) => path.posix.normalize( sPath ),
    fvaMisplacedForFile: () => [],
    fvaFollowsForCommentReader: ( aFile ) => [{ sPath: aFile.sPath }],
    ftCommentAt: () => [ 1, 0, "@test-wrapper makeTest" ],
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
    "const view = <Panel>{/* @implements s-aaaaaa@0000000 */}</Panel>;",
    "// @implements s-bbbbbb@7654321",
    "// @tested-by #ut-abcdef",
    "// @checks i-cccccc@9876543",
    ""
  ].join( "\n" );
  const aFile = { sPath: "src/view.tsx", sText };
  const vaReference = aReader.fvaCodeReference( aFile );

  expect( vaReference.map(({ nLine, sKind, sTarget }) => [ nLine, sKind, sTarget ]) )
    .toEqual([
      [ 2, "implements", "s-bbbbbb" ],
      [ 3, "tested-by", "#ut-abcdef" ],
      [ 4, "checks", "i-cccccc" ]
    ]);
  expect( aReader.ftComments( aFile )[ 1 ]).toContain(
    sText.indexOf( "/* @implements" )
  );
  expect( aReader.fvaFollows( aFile )).toEqual([{ sPath: aFile.sPath }]);
  const reWrapper = aReader.freCallWrapper({ asnComment: new Set([ 0 ]) }, {
    nLineCode: 3, nLineDoc: 0
  });
  expect( reWrapper ).toEqual( expect.any( RegExp ));
  expect( reWrapper.test( "makeTest()" )).toBe( true );
});

// @proves s-6iteu3
// @proves s-xp3ei7
/* {#it-o60fxp} */ test( "TypeScript reading enables JSX syntax only for .tsx paths", () => {
  const sJsx = "const view = <p />;";
  expect( fCreateTypeScript.faProgramForPath( sJsx, "src/view.tsx" )).not.toBeNull();
  expect( fCreateTypeScript.faProgramForPath( sJsx, "src/view.ts" )).toBeNull();
  expect( fCreateTypeScript.faProgramForPath(
    "const value: string = 'value';", "src/value.ts"
  )).not.toBeNull();
  expect( fCreateTypeScript.faProgramForPath(
    "const value: string = 'value';", "src/value.js"
  )).toBeNull();
});

// @proves s-6iteu3
/* {#it-fr5n0x} */ test( "TypeScript JSX parsing is selected by the .tsx suffix", () => {
  const sJsx = "const view = <p />;";
  expect( fCreateTypeScript.faProgramForPath( sJsx, "src/view.tsx" )).not.toBeNull();
  expect( fCreateTypeScript.faProgramForPath( sJsx, "src/view.ts" )).toBeNull();
});

// @proves s-6iteu3
/* {#it-ckxgb5} */ test( "TypeScript parser accepts JSX source at a .tsx path", () => {
  const sSource = "const view = <p />;";
  expect( fCreateTypeScript.faProgramForPath( sSource, "src/view.tsx" ))
    .not.toBeNull();
  expect( fCreateTypeScript.faProgramForPath( sSource, "src/view.ts" ))
    .toBeNull();
});

"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const {
  sPathConcord, faCanonicalMapArgs, fzCleanMapCache, fsConcordJson
} = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "language-readings-unit-" + process.pid
);
const asTextForId = {
  "s-lng002": "A rule nothing here proves.",
  "s-lng003": "A rule the last test proves."
};
const fsHash = ( sText ) => crypto.createHash( "sha1" )
  .update( sText, "utf8" ).digest( "hex" ).slice( 0, 7 );
const fsRef = ( sId ) => sId + "@" + fsHash( asTextForId[ sId ]);
const fsLink = ( sId ) => "// @proves " + fsRef( sId );
const sSpec = [
  "# A", "", "## API", "",
  ...Object.keys( asTextForId ).map(( sId ) => (
    "* {#" + sId + "} " + asTextForId[ sId ]
  )),
  ""
].join( "\n" );

const fWriteFile = ( sPathRel, sBody ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sBody );
};

const fWriteTree = ( vsLanguage, asBodyForPath ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteFile( "concord.json", fsConcordJson({ languages: vsLanguage }));
  fWriteFile( "specs/a.md", sSpec );
  Object.entries( asBodyForPath ).forEach(([ sPathRel, sBody ]) => (
    fWriteFile( sPathRel, sBody )
  ));
};

const faRun = ( vsArg ) => {
  fzCleanMapCache( sDirFixture );
  const aResult = spawnSync( sPathConcord, faCanonicalMapArgs( vsArg ), {
    cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024
  });
  return { cExit: aResult.status, sStdout: aResult.stdout, sStderr: aResult.stderr };
};

const fsReport = () => faRun( [] ).sStdout;
const fsUnlinked = () => fsReport().match( /Unlinked tests: \d+ of \d+/ )?.[ 0 ];
const fvsProver = ( sId ) => faRun([ "--sid", sId ]).sStdout.split( "\n" )
  .slice( 1 )
  .filter(( sLine ) => sLine !== "" && !sLine.startsWith( "no link names" ))
  .map(( sLine ) => sLine.split( "  " ).slice( 0, 2 ).join( "  " ));

const fsJsxInside = () => [
  "const eText = <div>",
  fsLink( "s-lng002" ),
  "test( \"in text\", fDone );",
  "</div>;",
  "const eAttr = <p title=\"",
  fsLink( "s-lng002" ),
  "test( 'in attribute', fDone );",
  "\">x</p>;",
  "",
  fsLink( "s-lng003" ),
  "test( \"after\", () => {} );",
  ""
].join( "\n" );

afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));

// @proves s-9guyrl
/* {#ut-uevt7a} */ test( "language-readings — a .js file is read with no JSX, so what JSX "
  + "would hide is read there", () => {
  fWriteTree([ "javascript" ], { "test/x.test.js": fsJsxInside() });
  expect( fvsProver( "s-lng002" )).toEqual([
    "test/x.test.js:2  lines 3-5",
    "test/x.test.js:6  lines 7-9"
  ]);
  expect( fsUnlinked()).toBe( "Unlinked tests: 0 of 3" );
});

// @proves s-ovyl2e
/* {#ut-ap0yzl} */ test( "JavaScript source masking preserves literals and reports only comments", () => {
  const fJavaScript = require( "../scripts/languages/javascript" );
  const sSource = "const s = \"/* string */\"; // line comment\n"
    + "const escaped = \"a\\\" b\";\n"
    + "const template = `raw // text ${({ value: \"}\" /* nested */ }).value}`;\n"
    + "const re = /[/][*]/g;\n"
    + "function f(){ return /[/][*]/g; }\n"
    + "const n = (x) / 2; // division comment\n"
    + "/* block comment */\n";
  const [ sMasked, asnComment, vnBlockComment ] =
    fJavaScript.ftMaskForSource( sSource );
  expect( sMasked ).toHaveLength( sSource.length );
  expect( sMasked.slice( sSource.indexOf( "/* string */" ),
    sSource.indexOf( "/* string */" ) + "/* string */".length )).toMatch( /^\s+$/ );
  expect( sMasked.slice( sSource.indexOf( "// line comment" ),
    sSource.indexOf( "\n" ) )).toMatch( /^\s+$/ );
  expect( asnComment ).toEqual(new Set([
    sSource.indexOf( "// line comment" ),
    sSource.indexOf( "// division comment" )
  ]));
  expect( vnBlockComment ).toEqual([
    sSource.indexOf( "/* nested */" ), sSource.indexOf( "/* block comment */" )
  ]);
  expect( sMasked.slice( sSource.indexOf( "/* nested */" ),
    sSource.indexOf( "/* nested */" ) + "/* nested */".length )).toMatch( /^\s+$/ );
  expect( sMasked.slice( sSource.indexOf( "/* block comment */" ),
    sSource.indexOf( "/* block comment */" ) + "/* block comment */".length ))
    .toMatch( /^\s+$/ );
  const vsClass = fJavaScript.fvsClassForReading(
    fJavaScript.faReadingForPath( sSource, "src/file.js" )
  );
  expect( vsClass[ sSource.indexOf( "/* string */" )]).toBe( "l" );
  expect( vsClass[ sSource.indexOf( "// line comment" )]).toBe( "m" );
  expect( vsClass[ sSource.indexOf( "/* nested */" )]).toBe( "m" );
  expect( vsClass[ sSource.indexOf( "return" )]).toBe( "c" );
  expect( vsClass[ sSource.indexOf( "a\\\" b" )]).toBe( "l" );
  expect( fJavaScript.ftMaskForSource( "/^a$/.test( sValue );" )[ 0 ] )
    .toBe( "/   /.test( sValue );" );
  const sUnclosedQuote = "const s = \"open\n// this is now code comment\n";
  expect( fJavaScript.ftMaskForSource( sUnclosedQuote )[ 1 ]).toEqual(new Set([
    sUnclosedQuote.indexOf( "// this" )
  ]));
  expect( fJavaScript.ftMaskForSource( "const s = \"open\\" )[ 0 ] )
    .toHaveLength( "const s = \"open\\".length );
  const sRegexAfterControl = "if (ok) /[/*]/.test(x);\n"
    + "// @implements s-abc123@1234567\nconst y = 1;\n";
  expect( fJavaScript.ftMaskForSource( sRegexAfterControl )[ 1 ]).toEqual(
    new Set([ sRegexAfterControl.indexOf( "// @implements" ) ])
  );
});

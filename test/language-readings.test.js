"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const { sPathSpecMap, fsConcordJson } = require( "./concord-fixture.js" );
const {
  asLanguageName, faReaders, faProgramForPath, ftMaskRust, fvsClassRust, fnRustBlockEnd,
  fvaCallForRust, fvaNamedFunctionForPath
} = require( "../scripts/languages" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "language-readings-" + process.pid
);

const sTitleFollowsBad = "guidance references that do not resolve or are stale";
const sTitleCodeRefBad = "malformed, unresolved or stale code references";
const sTitleLinkBad = "link lines that do not resolve";
const sTitleNoImplementation = "statements with no implementation link";
const sTitleNoTestedBy = "implementation files with no test link";
const sTitleNoCode = "interactive checks with no implementation link";
const sTitleOwnerBad = "owner lines that do not resolve";

// @proves s-rh750h@cc70238
// @proves s-p54hx2@dfa5570
// @proves s-k9xdwy@0bf1515
// @proves s-3fzgrr@cc19c25
// @proves s-nl54ky@df0ac52
// @proves s-5sx69i@8713b08
/* {#t-tybit5} */ test( "language readings — each language has one registered reader with the "
  + "common operations", () => {
  const fStub = new Proxy({}, { get: () => () => ({}) });
  const maReader = faReaders( fStub );
  expect( Array.from( maReader.keys() )).toEqual( asLanguageName );
  expect( asLanguageName ).toEqual([
    "javascript", "typescript", "css", "html", "rust", "bash"
  ]);
  expect( faProgramForPath( "plain text", "README.md" )).toBe( null );
  const aRustModule = require( "../scripts/languages/rust" );
  expect( ftMaskRust ).toBe( aRustModule.ftMaskRust );
  expect( fvsClassRust ).toBe( aRustModule.fvsClassRust );
  expect( fnRustBlockEnd ).toBe( aRustModule.fnRustBlockEnd );
  expect( fvaCallForRust ).toBe( aRustModule.fvaCallForRust );
  const sInvalidJsx = "const = ; <div />";
  const fJavascript = require( "../scripts/languages/javascript" );
  expect( fJavascript.faProgramForPath( sInvalidJsx, "src/bad.jsx" )).toBe( null );
  jest.doMock( "../scripts/languages/javascript", () => () => ({ sName: "no-path-reader" }));
  try {
    jest.isolateModules(() => {
      const aRegistry = require( "../scripts/languages" );
      expect( aRegistry.faProgramForPath( "plain text", "README.md" )).toBe( null );
    });
  }
  finally {
    jest.dontMock( "../scripts/languages/javascript" );
  }
  expect( fJavascript.faReadingForPath( sInvalidJsx, "src/bad.jsx" )).toMatchObject({
    sSource: sInvalidJsx, sBlanked: sInvalidJsx, vsJsx: null
  });
  for( const aReader of maReader.values() ){
    for( const sOperation of [
      "faSource", "faHeader", "fvaTestUnit", "fsNormal", "fvsClass",
      "fvaNamedFunction", "fvaCodeReference", "fvaFollows", "ftComments",
      "freCallWrapper"
    ]){
      expect( typeof aReader[ sOperation ]).toBe( "function" );
    }
  }
  const aReadersForBehavior = faReaders({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass }),
    fsNormal: ( sText ) => sText.trim().replace( /\s+/g, " " )
  });
  const aCss = aReadersForBehavior.get( "css" );
  const sCss = "/* note */ .x { content: \"/* literal */\"; }\n";
  const aCssNormal = aCss.fsNormal( "src/page.css", sCss );
  expect( aCssNormal.sText ).toBe( sCss );
  expect( aCssNormal.vsClass[ sCss.indexOf( "note" )]).toBe( "m" );
  expect( aCssNormal.vsClass[ sCss.indexOf( "literal" )]).toBe( "l" );
  expect( aCss.fvsClass( "src/page.css", sCss )).toEqual( aCssNormal.vsClass );
  expect( aCss.ftComments({ sText: sCss })).toEqual([
    [], [ sCss.indexOf( "/* note */" ) ]
  ]);
  expect( aCss.faHeader()).toEqual({ nLineCode: Infinity, nLineDoc: 0 });
  expect( aCss.faSource( sCss )).toEqual({
    sMasked: sCss, asnComment: new Set()
  });
  expect( aCss.fvaTestUnit({})).toEqual( [] );
  expect( aCss.fbHasTestFiles()).toBe( false );
  expect( aCss.freCallWrapper()).toBe( null );
  expect( aCss.fbDirectiveGapLine()).toBe( false );
  const sCssEscaped = ".x { content: 'a\\' /* still a string */ tail'; }"
    + " /* actual comment */";
  const vsCssEscapedClass = aCss.fvsClass( "src/page.css", sCssEscaped );
  expect( vsCssEscapedClass[ sCssEscaped.indexOf( "/* still a string */" )])
    .toBe( "l" );
  expect( vsCssEscapedClass[ sCssEscaped.indexOf( "/* actual comment */" )])
    .toBe( "m" );
  expect( aCss.ftComments({ sText: sCssEscaped })).toEqual([
    [], [ sCssEscaped.indexOf( "/* actual comment */" ) ]
  ]);
  const sCssAdjacentComments = "/* first *//* second */";
  expect( aCss.ftComments({ sText: sCssAdjacentComments })).toEqual([
    [], [ 0, sCssAdjacentComments.indexOf( "/* second */" ) ]
  ]);
  const sCssUnclosedComment = "a { color: red; } /* open";
  expect( aCss.fvsClass( "src/page.css", sCssUnclosedComment ).slice(
    sCssUnclosedComment.indexOf( "/*" )
  )).toEqual( Array( "/* open".length ).fill( "m" ));
  const aCssWithDelegation = faReaders({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass }),
    fsPosix: ( sPath ) => path.posix.normalize( sPath ),
    fvaFollowsForCommentReader: ( aFile ) => [{ sPath: aFile.sPath, sTarget: "g-css" }],
    fvaMisplacedForFile: () => [],
    reImplementsText: /@implements\b/,
    reImplementsLine: /^\s*\/\* @implements \S+ \*\/\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
    reTestedByText: /@tested-by\b/,
    reTestedByLine: /^\s*\/\* @tested-by \S+ \*\/\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /@checks\b/,
    reChecksLine: /^\s*\/\* @checks \S+ \*\/\s*$/,
    reChecksLoose: /@checks\s+(\S+)/
  }).get( "css" );
  expect( aCssWithDelegation.fvaCodeReference({
    sPath: "src/page.css", sText: "/* @implements s-aaaaaa@1234567 */"
  })).toEqual([expect.objectContaining({
    sPath: "src/page.css", sKind: "implements", sTarget: "s-aaaaaa",
    sStamp: "1234567", bWell: true
  })]);
  expect( aCssWithDelegation.fvaCodeReference({
    sPath: "src/page.css",
    sText: "// @implements s-aaaaaa@1234567\n.x { color: red; }"
  })).toEqual([]);
  expect( aCssWithDelegation.fvaCodeReference({
    sPath: "src/page.css",
    sText: "/*\n * @implements s-aaaaaa@1234567\n */"
  })).toEqual([]);
  expect( aCssWithDelegation.fvaFollows({ sPath: "src/page.css" })).toEqual([
    { sPath: "src/page.css", sTarget: "g-css" }
  ]);
  const aBash = aReadersForBehavior.get( "bash" );
  const sBashClassified = "echo 'literal' # comment\n";
  expect( aBash.fvsClass( "src/tool.sh", sBashClassified )
    [ sBashClassified.indexOf( "literal" )]).toBe( "l" );
  const aTypescript = aReadersForBehavior.get( "typescript" );
  expect( aTypescript.fInsertTestIdentity(
    "test( \"does a thing\", () => {} );", { nStart: 0 }, "t-abc123"
  )).toBe( "/* {#t-abc123} */ test( \"does a thing\", () => {} );" );
  const sTs = "const s: string = \"literal\"; // comment\n";
  expect( aTypescript.fvsClass( "src/file.ts", sTs )[ sTs.indexOf( "literal" )])
    .toBe( "l" );
  expect( aTypescript.fbDirectiveGapLine()).toBe( false );
  const aRust = aReadersForBehavior.get( "rust" );
  expect( aRust.fInsertTestIdentity(
    "fn does_a_thing() {}", { nStart: 0 }, "t-abc123"
  )).toBe( "/* {#t-abc123} */ fn does_a_thing() {}" );
  const sRust = "fn f() { let s = \"literal\"; // comment\n}";
  expect( aRust.fvsClass( "src/file.rs", sRust )[ sRust.indexOf( "literal" )])
    .toBe( "l" );
});

// @proves s-5sx69i@8713b08
/* {#t-zkm850} */ test( "language readers return named declarations in source order", () => {
  const maReader = faReaders( new Proxy({}, { get: () => () => ({}) }));
  const sJavaScript = "const outer = () => { function inner() {} };\n"
    + "class Worker { run() {} }\n";
  const vaJavaScript = fvaNamedFunctionForPath( sJavaScript, "src/work.js" );
  expect( vaJavaScript ).toEqual([
    expect.objectContaining({ sName: "outer", nStartLine: 1, nEndLine: 1 }),
    expect.objectContaining({ sName: "inner", nStartLine: 1, nEndLine: 1 }),
    expect.objectContaining({ sName: "run", nStartLine: 2, nEndLine: 2 })
  ]);
  expect( maReader.get( "javascript" ).fvaNamedFunction({
    sPath: "src/work.js", sText: sJavaScript
  })).toEqual( vaJavaScript );
  const sTypeScript = "export function run(): void {}";
  expect( fvaNamedFunctionForPath( "export function run(): void {}", "src/run.ts" ))
    .toEqual([ expect.objectContaining({ sName: "run", nStartLine: 1 }) ]);
  expect( maReader.get( "typescript" ).fvaNamedFunction({
    sPath: "src/run.ts", sText: sTypeScript
  })).toEqual( fvaNamedFunctionForPath( sTypeScript, "src/run.ts" ));
  const sRust = "fn run() {}";
  expect( fvaNamedFunctionForPath( sRust, "src/run.rs" ))
    .toEqual([ expect.objectContaining({ sName: "run", nStartLine: 1 }) ]);
  expect( maReader.get( "rust" ).fvaNamedFunction({
    sPath: "src/run.rs", sText: sRust
  })).toEqual( fvaNamedFunctionForPath( sRust, "src/run.rs" ));
  const sBash = "run() { echo ready; }";
  expect( fvaNamedFunctionForPath( sBash, "src/run.sh" ))
    .toEqual([ expect.objectContaining({ sName: "run", nStartLine: 1 }) ]);
  expect( maReader.get( "bash" ).fvaNamedFunction({
    sPath: "src/run.sh", sText: sBash
  })).toEqual( fvaNamedFunctionForPath( sBash, "src/run.sh" ));
  const sCss = ".box { color: red; }";
  expect( fvaNamedFunctionForPath( sCss, "src/page.css" ))
    .toEqual([]);
  expect( maReader.get( "css" ).fvaNamedFunction({
    sPath: "src/page.css", sText: sCss
  })).toEqual([]);
  const sHtml = "<p>Hello</p>";
  expect( fvaNamedFunctionForPath( sHtml, "src/page.html" ))
    .toEqual([]);
  expect( maReader.get( "html" ).fvaNamedFunction({
    sPath: "src/page.html", sText: sHtml
  })).toEqual([]);
  expect( fvaNamedFunctionForPath( "function nope() {}", "README.md" ))
    .toEqual([]);
});

// @proves s-ycwj4o@7836a5a
// @proves s-vdv2uu@f887856
// @proves s-3rt4nj@342991c
// @proves s-55ezqi@e87348e
// @proves s-9fk6j3@6bac58d
// @proves s-g76ukd@a892552
// @proves s-qqyciz@cfdb477
// @proves s-3oxidy@1ccac2e
// @proves s-k9xdwy@0bf1515
// @proves s-mfkc16@10c3218
// @proves s-yrnp5s@45c5adb
// @proves s-6zwub7@97f2dd5
/* {#t-k0wnno} */ test( "language-readings — Bash shebang files, comments, directives and suite units",
() => {
  const sHereDocument = "cat <<'EOF'\n# not a directive\nEOF\n"
    + "# @implements s-lng005@0000000\n";
  const [ , vnCommentBash ] = require( "../scripts/languages/bash" )
    .ftMaskBash( sHereDocument );
  expect( vnCommentBash ).toEqual([ sHereDocument.lastIndexOf( "#" ) ]);
  const sHereString = "cat <<< \"$s_input\"\n# @implements s-lng005@0000000\necho done\n";
  const [ , vnCommentHereString ] = require( "../scripts/languages/bash" )
    .ftMaskBash( sHereString );
  expect( vnCommentHereString ).toEqual([ sHereString.indexOf( "#" ) ]);
  const fMaskBash = require( "../scripts/languages/bash" ).ftMaskBash;
  const aMap = require( "../scripts/spec-map" );
  const aBashReader = faReaders({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass }),
    fsPosix: path.posix.normalize,
    fvnLineStart: aMap.fvnLineStart,
    fnLineAt: aMap.fnLineAt,
    fvaMisplacedForFile: () => [],
    reImplementsText: /^\s*@implements\b/,
    reImplementsLine: /^\s*\/\/ @implements +\S+\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
    reTestedByText: /^\s*@tested-by\b/,
    reTestedByLine: /^\s*\/\/ @tested-by +(\S+)\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /^\s*@checks\b/,
    reChecksLine: /^\s*\/\/ @checks +(\S+)\s*$/,
    reChecksLoose: /@checks\s+(\S+)/
  }).get( "bash" );
  const sQuoted = "printf '%s' $'escaped \\' # still literal'\n"
    + "printf \"%s\" \"escaped \\\" # still literal\"\n"
    + "printf '%s' \\\#not-a-comment\n"
    + "# a real comment";
  const [ sQuotedMasked, vnQuotedComment, aQuotedRanges ] = fMaskBash( sQuoted );
  expect( vnQuotedComment ).toEqual([ sQuoted.lastIndexOf( "#" ) ]);
  expect( aQuotedRanges.vtLiteral.map(([ nStart, nEnd ]) => (
    sQuoted.slice( nStart, nEnd )
  ))).toContain( "$'escaped \\' # still literal'" );
  expect( aQuotedRanges.vtLiteral.map(([ nStart, nEnd ]) => (
    sQuoted.slice( nStart, nEnd )
  ))).toContain( "\"escaped \\\" # still literal\"" );
  expect( sQuotedMasked.slice( sQuoted.lastIndexOf( "#" ))).toMatch( /^\s*$/ );
  const sTabHereDoc = "cat <<-EOF\n\t# body text\n\tEOF\n# after body\n";
  const [ sTabHereDocMasked, vnTabHereDocComment, aTabHereDocRanges ] =
    fMaskBash( sTabHereDoc );
  expect( vnTabHereDocComment ).toEqual([ sTabHereDoc.lastIndexOf( "#" ) ]);
  expect( aTabHereDocRanges.vtLiteral.map(([ nStart, nEnd ]) => (
    sTabHereDoc.slice( nStart, nEnd )
  )).some(( sLiteral ) => sLiteral.includes( "\t# body text\n" ))).toBe( true );
  expect( sTabHereDocMasked.slice( sTabHereDoc.lastIndexOf( "#" ))).toMatch( /^\s*$/ );
  const sUnclosedHereDoc = "cat <<'END'\n# body text\n";
  const [ sUnclosedMasked, vnUnclosedComment, aUnclosedRanges ] =
    fMaskBash( sUnclosedHereDoc );
  expect( vnUnclosedComment ).toEqual( [] );
  expect( aUnclosedRanges.vtLiteral.map(([ nStart, nEnd ]) => (
    sUnclosedHereDoc.slice( nStart, nEnd )
  ))).toContain( "# body text\n" );
  expect( sUnclosedMasked.split( "\n" )[ 1 ]).toBe(
    " ".repeat( "# body text".length )
  );
  const sEmptyHereDoc = "cat <<EOF\nEOF\n";
  expect( fMaskBash( sEmptyHereDoc )[ 2 ].vtLiteral ).toEqual([[ 10, 13 ]]);
  expect( fMaskBash( "cat <<EOF\n" )[ 2 ].vtLiteral ).toEqual( [] );
  const sBadDelimiter = "cat << ;\n# this is a comment\n";
  expect( fMaskBash( sBadDelimiter )[ 1 ] ).toEqual([ sBadDelimiter.indexOf( "#" ) ]);
  const sContinuedComment = "echo \\\n# comment after continued word\n";
  expect( fMaskBash( sContinuedComment )[ 1 ]).toEqual([
    sContinuedComment.indexOf( "#" )
  ]);
  for( const sOperator of [ "<<E\"OF\"", "<<E\\OF" ]){
    const sQuotedDelimiter = `cat ${sOperator}\nbody text\nEOF\n# after body\n`;
    expect( fMaskBash( sQuotedDelimiter )[ 1 ]).toEqual([
      sQuotedDelimiter.lastIndexOf( "#" )
    ]);
  }
  const sConcatenatedDelimiter = "cat <<E\"O\"\\F\nbody\nEOF\n# after body\n";
  expect( fMaskBash( sConcatenatedDelimiter )[ 1 ]).toEqual([
    sConcatenatedDelimiter.lastIndexOf( "#" )
  ]);
  const sCrLfHereDoc = "cat <<E\\\r\nOF\r\nbody\r\nEOF\r\n# after body\r\n";
  expect( fMaskBash( sCrLfHereDoc )[ 1 ]).toEqual([
    sCrLfHereDoc.lastIndexOf( "#" )
  ]);
  const sCrLfReference = "#!/usr/bin/env bash\r\n"
    + "# @implements s-abc123@1234567\r\necho ok\r\n";
  const aCrLfSource = aBashReader.faSource( sCrLfReference );
  const nCrLfDirective = sCrLfReference.indexOf( "# @implements" );
  const atCrLfComment = fMaskBash( sCrLfReference )[ 2 ].vtComment[ 0 ];
  expect( aCrLfSource.sMasked ).toHaveLength( sCrLfReference.length );
  expect( aCrLfSource.asnComment.has( nCrLfDirective )).toBe( true );
  expect( sCrLfReference.slice( ...atCrLfComment )).toBe(
    "# @implements s-abc123@1234567\r"
  );
  expect( aBashReader.fvaCodeReference({
    sPath: "src/tool.sh", sText: sCrLfReference
  })).toEqual([ expect.objectContaining({
    nLine: 2, sKind: "implements", sTarget: "s-abc123",
    sStamp: "1234567"
  }) ]);
  const sArithmeticShift = "value=$((1 << 2))\n# after arithmetic\n";
  expect( fMaskBash( sArithmeticShift )[ 1 ]).toEqual([
    sArithmeticShift.indexOf( "#" )
  ]);
  const sCRLFContinuedDelimiter = "cat <<E\\\r\nOF\nbody\nEOF\n# after body\n";
  expect( fMaskBash( sCRLFContinuedDelimiter )[ 1 ]).toEqual([
    sCRLFContinuedDelimiter.indexOf( "#" )
  ]);
  const sCommandArithmeticShift = "(( value = 1 << 2 ))\n# after arithmetic\n";
  expect( fMaskBash( sCommandArithmeticShift )[ 1 ]).toEqual([
    sCommandArithmeticShift.indexOf( "#" )
  ]);
  const sClassified = "echo 'literal' # comment\n";
  const aNormal = aBashReader.fsNormal( "src/tool.sh", sClassified );
  expect( aNormal.sText ).toBe( sClassified );
  expect( aNormal.vsClass[ sClassified.indexOf( "literal" )]).toBe( "l" );
  expect( aNormal.vsClass[ sClassified.indexOf( "# comment" )]).toBe( "m" );
  expect( aBashReader.fvnExecutableLine(
    "if true; then\n  echo ok \\\n  done\nfi\nrun() {\n  echo nested\n}\n"
  )).toEqual([ 1, 2, 6 ]);
  expect( aBashReader.freCallWrapper()).toBe( null );
  expect( aBashReader.fbDirectiveGapLine()).toBe( false );
  fWriteTree([ "bash" ], {
    "src/tool": [
      "#!/usr/bin/env bash",
      "# @implements " + fsRef( "s-lng005" ),
      "# @tested-by test/run_tests.sh",
      "printf '%s\\n' 'literal # is not a comment'",
      ""
    ].join( "\n" ),
    "src/here-string.sh": [
      "#!/usr/bin/env bash",
      "# @tested-by test/run_tests.sh",
      "cat <<< \"$s_input\"",
      "# @implements " + fsRef( "s-lng005" ),
      "printf '%s\\n' 'body-scoped implementation'",
      ""
    ].join( "\n" ),
    "test/run_tests.sh": [
      "#!/usr/bin/env bash",
      "# @spec specs/a.md",
      "# @proves " + fsRef( "s-lng001" ),
      "# @proves " + fsRef( "s-lng005" ),
      "printf '%s\\n' 'run suite'",
      ""
    ].join( "\n" ),
    "test/stubs/tool.sh": "#!/bin/sh\n# a helper, not a suite\n"
  });
  fs.chmodSync( path.join( sDirFixture, "src/tool" ), 0o755 );
  const sOut = fsReport();
  expect( fvsProver( "s-lng001" )).toEqual([ "test/run_tests.sh:3  lines 5-5" ]);
  expect( fvsLineInSection( sOut, sTitleNoImplementation )).not.toContain(
    expect.stringContaining( "s-lng005" )
  );
  expect( fvsLineInSection( sOut, sTitleNoTestedBy )).toEqual( [] );
  expect( faRun([ "--sid", "s-lng005" ]).sStdout ).toContain(
    "src/here-string.sh"
  );
  expect( fvsLineInSection( sOut, sTitleCodeRefBad )).toEqual( [] );
  expect( fsUnlinked()).toBe( "Unlinked tests: 0 of 1" );
  const aAssign = faRun([ "--assign" ]);
  expect( aAssign.cExit ).toBe( 0 );
  expect( aAssign.sStdout ).toMatch( /^test\/run_tests\.sh:5  t-[a-z0-9]{6}$/m );
  expect( fs.readFileSync(
    path.join( sDirFixture, "test/run_tests.sh" ), "utf8"
  )).toContain( "printf '%s\\n' 'run suite' # {#" );
  expect( fsReport()).toContain( "test identity marker problems (0)" );
});

// @proves s-ycwj4o@7836a5a
// @proves s-yrnp5s@45c5adb
// @proves s-6zwub7@97f2dd5
// @proves s-k3nfhj@45aa33f
// @proves s-55ezqi@e87348e
// @proves s-9fk6j3@6bac58d
// @proves s-1cabsl@c392ae5
// @proves s-g76ukd@a892552
/* {#t-hua4fu} */ test( "Bash reader recognizes executable paths, identities, and coverage traces", () => {
  const aBashModule = require( "../scripts/languages/bash" );
  const aBash = faReaders({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass }),
    fvaFollowsForCommentReader: ( aFile ) => [ aFile ],
    fvnLineStart: ( vsLine ) => {
      let nOffset = 0;
      return vsLine.map(( sLine ) => {
        const nStart = nOffset;
        nOffset += sLine.length + 1;
        return nStart;
      });
    },
    fnLineAt: ( vnStart, nOffset ) => vnStart.findLastIndex(( n ) => n <= nOffset ),
    fsPosix: ( sPath ) => path.posix.normalize( sPath ),
    reImplementsText: /@implements\b/,
    reImplementsLine: /^\s*#\s*@implements\s+\S+$/,
    reImplementsLoose: /@implements\s+(\S+)/,
    reTestedByText: /@tested-by\b/,
    reTestedByLine: /^\s*#\s*@tested-by\s+\S+$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /@checks\b/,
    reChecksLine: /^\s*#\s*@checks\s+\S+$/,
    reChecksLoose: /@checks\s+(\S+)/,
    fvaMisplacedForFile: () => []
  }).get( "bash" );

  expect( aBash.fbHasTestFiles()).toBe( true );
  expect( aBash.fbCanReadPath( "src/tool.sh", "" )).toBe( true );
  expect( aBash.fbCanReadPath( "src/tool", "#!/usr/bin/env bash\necho ok" )).toBe( true );
  expect( aBash.fbIsTestPath( "test/tool.test.bash" )).toBe( true );
  expect( aBash.fbIsTestPath( "test/helper.sh" )).toBe( false );
  expect( aBashModule.fbCanReadPath( "src/tool.sh", "" )).toBe( true );
  expect( aBashModule.fbCanReadPath( "src/tool.bash", "" )).toBe( true );
  expect( aBashModule.fbCanReadPath( "src/tool", "#!/usr/bin/env bash\necho ok" )).toBe( true );
  expect( aBashModule.fbCanReadPath( "src/tool", "#!/bin/sh\necho ok" )).toBe( false );
  expect( aBashModule.fbIsTestPath( "test/run_tests.sh" )).toBe( true );
  for( const sPath of [
    "test/tool.test.sh", "test/test_tool.sh", "test/tool_test.sh"
  ]){
    expect( aBashModule.fbIsTestPath( sPath )).toBe( true );
  }
  expect( aBashModule.fbIsTestPath( "test/helper.sh" )).toBe( false );

  expect( aBash.faHeader({
    vsLineMasked: [ "#!/bin/bash", "", "echo ready" ],
    vsLine: [ "#!/bin/bash", "", "echo ready" ]
  })).toEqual({ nLineCode: 2, nLineDoc: 0 });
  expect( aBash.faHeader({ vsLineMasked: [ "#!/bin/bash" ], vsLine: [ "#!/bin/bash" ] }))
    .toEqual({ nLineCode: 1, nLineDoc: 0 });
  expect( aBash.fvaTestUnit({ sPath: "test/helper.sh" })).toEqual( [] );
  expect( aBash.fvaTestUnit({
    sPath: "test/helper.sh", bExplicitTest: true,
    aHeader: { nLineCode: 1 }, vnLineStart: [ 0, 12 ],
    sText: "#!/bin/bash\necho ready\n"
  })).toHaveLength( 1 );
  expect( aBash.fvaTestUnit({
    sPath: "test/run_tests.sh", aHeader: { nLineCode: 1 },
    vnLineStart: [ 0, 12 ], sText: "#!/bin/bash\necho ready\n"
  })).toEqual([{
    sKind: "test", sName: "run_tests", sBody: "echo ready\n",
    nStart: 12, nEnd: 23, nLine: 1, nIdentityLine: 2
  }]);
  const aNoLineStart = aBash.fvaTestUnit({
    sPath: "test/foo.test.bash", aHeader: { nLineCode: 5 },
    vnLineStart: [], sText: "#!/bin/bash\necho ready"
  });
  expect( aNoLineStart[ 0 ].nStart ).toBe( "#!/bin/bash\necho ready".length );
  expect( aNoLineStart[ 0 ].sBody ).toBe( "" );
  expect( aBash.fInsertTestIdentity(
    "echo ready\n", { nStart: 0 }, "t-abc123"
  )).toBe( "echo ready # {#t-abc123}\n" );
  expect( aBash.fInsertTestIdentity(
    "echo ready", { nStart: 0 }, "t-abc123"
  )).toBe( "echo ready # {#t-abc123}" );
  const sContinued = "printf '%s\\n' \\\n  ready\nprintf 'next\\n'\n";
  const aLogicalCall = aBash.fvaTestUnit({
    sPath: "test/run_tests.sh", aHeader: { nLineCode: 0 },
    vnLineStart: [ 0 ], sText: sContinued
  })[ 0 ];
  expect( aLogicalCall.nIdentityLine ).toBe( 2 );
  const sCrLfContinued = "printf '%s\\n' \\\r\n  ready\r\nprintf 'next\\n'\r\n";
  const aCrLfLogicalCall = aBash.fvaTestUnit({
    sPath: "test/run_tests.sh", aHeader: { nLineCode: 0 },
    vnLineStart: [ 0 ], sText: sCrLfContinued
  })[ 0 ];
  expect( aCrLfLogicalCall.nIdentityLine ).toBe( 2 );
  expect( aBash.fInsertTestIdentity(
    sCrLfContinued, aCrLfLogicalCall, "t-abc123"
  )).toBe( "printf '%s\\n' \\\r\n  ready # {#t-abc123}\r\nprintf 'next\\n'\r\n" );
  const sWithIdentity = aBash.fInsertTestIdentity(
    sContinued, aLogicalCall, "t-abc123"
  );
  expect( sWithIdentity ).toBe(
    "printf '%s\\n' \\\n  ready # {#t-abc123}\nprintf 'next\\n'\n"
  );
  const aBeforeIdentity = spawnSync(
    "bash", [ "-c", sContinued ], { encoding: "utf8" }
  );
  const aAfterIdentity = spawnSync(
    "bash", [ "-c", sWithIdentity ], { encoding: "utf8" }
  );
  expect( aBeforeIdentity.status ).toBe( 0 );
  expect( aAfterIdentity.status ).toBe( 0 );
  expect( aAfterIdentity.stdout ).toBe( aBeforeIdentity.stdout );
  const sQuoted = "printf '%s\\n' 'first\nsecond'\nprintf 'next\\n'\n";
  const aQuotedCall = aBash.fvaTestUnit({
    sPath: "test/run_tests.sh", aHeader: { nLineCode: 0 },
    vnLineStart: [ 0 ], sText: sQuoted
  })[ 0 ];
  const sQuotedWithIdentity = aBash.fInsertTestIdentity(
    sQuoted, aQuotedCall, "t-abc123"
  );
  expect( aQuotedCall.nIdentityLine ).toBe( 2 );
  expect( sQuotedWithIdentity ).toBe(
    "printf '%s\\n' 'first\nsecond' # {#t-abc123}\nprintf 'next\\n'\n"
  );
  const aQuotedBefore = spawnSync(
    "bash", [ "-c", sQuoted ], { encoding: "utf8" }
  );
  const aQuotedAfter = spawnSync(
    "bash", [ "-c", sQuotedWithIdentity ], { encoding: "utf8" }
  );
  expect( aQuotedAfter.status ).toBe( 0 );
  expect( aQuotedAfter.stdout ).toBe( aQuotedBefore.stdout );
  expect( aBash.faSource( "# comment\necho ready\n" ).asnComment ).toEqual(
    new Set([ 0 ])
  );
  expect( aBash.ftComments({ sText: "# comment\necho ready\n" })).toEqual([
    [ 0 ], []
  ]);
  expect( aBash.fsDirectiveLine( "# @implements s-lng005", 0 ) )
    .toBe( "// @implements s-lng005" );

  let nMisplacedLine = null;
  const aBashReferenceReader = faReaders({
    fvnLineStart: ( vsLine ) => {
      let nOffset = 0;
      return vsLine.map(( sLine ) => {
        const nStart = nOffset;
        nOffset += sLine.length + 1;
        return nStart;
      });
    },
    fnLineAt: ( vnStart, nOffset ) => vnStart.findLastIndex(( n ) => n <= nOffset ),
    fsPosix: ( sPath ) => path.posix.normalize( sPath ),
    reImplementsText: /^\s*@implements/,
    reImplementsLine: /^\s*\/\/ @implements +[a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/,
    reTestedByText: /^\s*@tested-by/,
    reTestedByLine: /^\s*\/\/ @tested-by +\S+\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /^\s*@checks/,
    reChecksLine: /^\s*\/\/ @checks +\S+\s*$/,
    reChecksLoose: /@checks\s+(\S+)/,
    fvaMisplacedForFile: ( aFile, nLineCode ) => {
      nMisplacedLine = nLineCode;
      return [];
    }
  }).get( "bash" );
  const aReferenceFile = {
    sPath: "src/tool.sh",
    sText: "#!/bin/bash\n# @implements s-lng005@abcdef0\n"
      + "# @tested-by test/run_tests.sh\n# @checks i-lng008\necho ready\n"
      + "# @implements\n"
  };
  expect( aBashReferenceReader.fvaCodeReference( aReferenceFile )).toEqual([
    {
      sPath: "src/tool.sh", nLine: 2, sKind: "implements",
      sTarget: "s-lng005", sStamp: "abcdef0", bWell: true,
      sText: "# @implements s-lng005@abcdef0"
    }, {
      sPath: "src/tool.sh", nLine: 3, sKind: "tested-by",
      sTarget: "test/run_tests.sh", sStamp: "", bWell: true,
      sText: "# @tested-by test/run_tests.sh"
    }, {
      sPath: "src/tool.sh", nLine: 4, sKind: "checks",
      sTarget: "i-lng008", sStamp: "", bWell: true,
      sText: "# @checks i-lng008"
    }, {
      sPath: "src/tool.sh", nLine: 6, sKind: "implements",
      sTarget: "", sStamp: "", bWell: false,
      sText: "# @implements"
    }
  ]);
  expect( nMisplacedLine ).toBe( 4 );

  const maTrace = aBashModule.fvaTraceBash(
    "__CONCORD_COV__src/tool.sh:2__ hit\n"
      + "__CONCORD_COV__src/tool.sh:2__ again\n"
      + "__CONCORD_COV__src/tool.sh:5__ hit\n"
      + "not a trace\n",
    "/project"
  );
  expect( Array.from( maTrace, ([ sPath, vnLine ]) => [ sPath, Array.from( vnLine ) ]) )
    .toEqual([[ path.resolve( "/project", "src/tool.sh" ), [ 2, 5 ] ]]);
  expect( aBash.fvaFollows({ sPath: "src/tool.sh" })).toEqual([
    { sPath: "src/tool.sh" }
  ]);
});

const fsHash = ( sText ) => (
  crypto.createHash( "sha1" ).update( sText, "utf8" ).digest( "hex" )
    .slice( 0, 7 )
);

const asTextForId = {
  "s-lng001": "A rule the test files prove.",
  "s-lng002": "A rule nothing here proves.",
  "s-lng003": "A rule the last test proves.",
  "s-lng004": "A rule the group proves.",
  "s-lng005": "A rule the page implements.",
  "s-lng006": "A rule no well-formed reference implements.",
  "g-lng007": "Write it this way.",
  "i-lng008": "**Do:** open the page. **Look for:** a box."
};

const fsAttrForId = ( sId ) => sId.startsWith( "g-" ) ? " for=fixer" : "";

const sSpec = [ "# A", "", "## API", "" ]
  .concat( Object.keys( asTextForId ).map(( sId ) => (
    "* {#" + sId + fsAttrForId( sId ) + "} " + asTextForId[ sId ]
  )), [ "" ])
  .join( "\n" );

const fsRef = ( sId ) => sId + "@" + fsHash( asTextForId[ sId ]);
const fsLink = ( sId ) => "// @proves " + fsRef( sId );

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
  const aResult = spawnSync( sPathSpecMap, vsArg, {
    cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024
  });
  return {
    cExit: aResult.status,
    sStdout: aResult.stdout,
    sStderr: aResult.stderr
  };
};

const fvsLineInSection = ( sOut, sTitle ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( sLine ) => (
    sLine.startsWith( sTitle + " (" )
  ));
  if( nStart < 0 ){ return null;}
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nStart && !sLine.startsWith( "  " )
  ));
  return vsLine.slice( nStart + 1, nEnd ).map(( sLine ) => sLine.trim());
};

const fsReport = () => faRun( [] ).sStdout;

const fsUnlinked = () => {
  const vsGroup = fsReport().match( /Unlinked tests: \d+ of \d+/ );
  return vsGroup === null ? null : vsGroup[ 0 ];
};

const fvsProver = ( sId ) => faRun([ "--sid", sId ]).sStdout.split( "\n" )
  .slice( 1 )
  .filter(( sLine ) => sLine !== "" && !sLine.startsWith( "no link names" ))
  .map(( sLine ) => sLine.split( "  " ).slice( 0, 2 ).join( "  " ));

const fvsCiter = () => faRun([ "--guidance" ]).sStdout.split( "\n" )
  .filter(( sLine ) => sLine.startsWith( "    " ))
  .map(( sLine ) => sLine.trim());

const fsStatus = ( sId ) => {
  const vsGroup = faRun([ "--sid", sId ]).sStdout.match( /status: (\w+)/ );
  return vsGroup === null ? null : vsGroup[ 1 ];
};

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

const fsTestLinked = ( sName ) => [
  fsLink( "s-lng001" ),
  "test( \"" + sName + "\", () => {} );",
  ""
].join( "\n" );

// @proves s-wthfms@d2c5ecd
// @proves s-dnog08@9cf98f5
describe( "language-readings — the JavaScript reading's files", () => {
  // @proves s-5un01z@b74caaa
  // @proves s-3oxidy@1ccac2e
  /* {#t-co7hbp} */ test( "test files end .test.js, .test.mjs, .test.cjs or .test.jsx and are "
    + "read as a .test.js file is, and a .jsx file is read for guidance, "
    + "PAIRED with a .ts test file and a .jsx helper, which are no test "
    + "files", () => {
    fWriteTree([ "javascript" ], {
      "test/a.test.js": fsTestLinked( "js" ),
      "test/b.test.mjs": [
        "// @spec specs/a.md",
        "",
        fsLink( "s-lng001" ),
        "describe( \"group\", () => {",
        "  test( \"mjs\", () => {} );",
        "});",
        ""
      ].join( "\n" ),
      "test/c.test.cjs": fsTestLinked( "cjs" ),
      "test/d.test.jsx": fsTestLinked( "jsx" ),
      "test/e.test.ts": fsTestLinked( "ts" ),
      "test/f.jsx": fsTestLinked( "helper" ),
      "src/g.jsx": "// @follows " + fsRef( "g-lng007" )
        + "\nexport const e = <p>it's</p>;\n"
    });
    expect( fvsProver( "s-lng001" )).toEqual([
      "test/a.test.js:1  lines 2-2",
      "test/b.test.mjs:3  lines 4-6",
      "test/c.test.cjs:1  lines 2-2",
      "test/d.test.jsx:1  lines 2-2"
    ]);
    expect( fsUnlinked()).toBe( "Unlinked tests: 0 of 4" );
    expect( fvsCiter()).toContain( "src/g.jsx:1  current" );
  });
});

// @proves s-qap8tu@d02b68f
// @proves s-3mnehj@681e132
// @proves s-qkq11z@1273ca2
// @proves s-3oxidy@1ccac2e
/* {#t-gzmspd} */ test( "language-readings — TypeScript test files, directives, groups and "
  + "test modifiers use the JavaScript reading", () => {
  fWriteTree([ "typescript" ], {
    "test/a.test.ts": [
      "// @spec specs/a.md",
      "// @proves " + fsRef( "s-lng001" ),
      "describe.each([ 1 ])(\"group %i\", ( n ) => {",
      "  test.only(\"typescript\", () => { void n; });",
      "});",
      ""
    ].join( "\n" ),
    "test/b.test.tsx": [
      "// @spec specs/a.md",
      "// @proves " + fsRef( "s-lng001" ),
      "it.skip(\"tsx case\", () => {});",
      ""
    ].join( "\n" ),
    "test/not-a-test.ts": "test( \"helper\", () => {} );\n"
  });
  expect( fvsProver( "s-lng001" )).toEqual([
    "test/a.test.ts:2  lines 3-5",
    "test/b.test.tsx:2  lines 3-3"
  ]);
  expect( fsUnlinked()).toBe( "Unlinked tests: 0 of 2" );
  expect( fvsLineInSection( fsReport(), sTitleOwnerBad )).toEqual( [] );
});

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

const vtJsxFile = [
  [ "test/x.test.jsx", [ "javascript" ]],
  [ "test/x.test.tsx", [ "typescript" ]]
];

// @proves s-lwbls1@62d3bb8
describe( "language-readings — JSX text and attribute strings are literals",
() => {
  /* {#t-23ulxx} */ test.each( vtJsxFile )( "in %s, a link line and a test call inside JSX "
    + "text or a JSX attribute string are not read", ( sPath, vsLanguage ) => {
    fWriteTree( vsLanguage, { [ sPath ]: fsJsxInside() });
    expect( fvsProver( "s-lng002" )).toEqual( [] );
    expect( fvsProver( "s-lng003" )).toEqual([ sPath + ":10  lines 11-11" ]);
    expect( fsUnlinked()).toBe( "Unlinked tests: 0 of 1" );
  });

  const vtElement = [
    [ "an apostrophe in text", "<p>Don't stop</p>" ],
    [ "a quote in text", "<p>Say \"hi</p>" ],
    [ "// in text", "<p>see http://a.b</p>" ],
    [ "a backtick in text", "<p>Press ` to start</p>" ],
    [ "/* in text", "<p>Match src/*.js</p>" ],
    [ "a backslash ending an attribute string", "<p title=\"C:\\\">x</p>" ]
  ];

  /* {#t-qwv03p} */ test.each( vtElement )( "PAIRED: %s opens no literal and no comment, and "
    + "a proof group with no replacement extends through end of file",
  ( sWhat, sElement ) => {
    fWriteTree([ "javascript" ], {
      "test/x.test.jsx": [
        fsLink( "s-lng004" ),
        "describe( \"group\", () => " + sElement + " );",
        "",
        "const e = " + sElement + ";",
        "",
        fsLink( "s-lng003" ),
        "test( \"after\", () => {} );",
        "",
        "test( \"outside\", () => {} );",
        ""
      ].join( "\n" )
    });
    expect( fvsProver( "s-lng003" )).toEqual([
      "test/x.test.jsx:6  lines 7-9"
    ]);
    expect( fsUnlinked()).toBe( "Unlinked tests: 0 of 2" );
  });
});

// @proves s-z7g07z@6db8f99
/* {#t-tlx6r6} */ test( "language-readings — a comment in a JSX expression container is a "
  + "block comment, so no directive in it is read, PAIRED with the link line "
  + "after it, which is", () => {
  fWriteTree([ "javascript" ], {
    "test/x.test.jsx": [
      "const e = <div>",
      "  {/* @spec specs/b.md */}",
      "  {/*",
      fsLink( "s-lng002" ),
      "test( \"in comment\", fDone );",
      "  */}",
      "</div>;",
      "",
      fsLink( "s-lng003" ),
      "test( \"after\", () => {} );",
      ""
    ].join( "\n" )
  });
  const sOut = fsReport();
  expect( fvsLineInSection( sOut, sTitleOwnerBad )).toEqual( [] );
  expect( fvsProver( "s-lng002" )).toEqual( [] );
  expect( fvsProver( "s-lng003" )).toEqual([
    "test/x.test.jsx:9  lines 10-10"
  ]);
  expect( fsUnlinked()).toBe( "Unlinked tests: 0 of 1" );
});

// @proves s-9guyrl@067706f
/* {#t-uevt7a} */ test( "language-readings — a .js file is read with no JSX, so what JSX "
  + "would hide is read there", () => {
  fWriteTree([ "javascript" ], { "test/x.test.js": fsJsxInside() });
  expect( fvsProver( "s-lng002" )).toEqual([
    "test/x.test.js:2  lines 3-5",
    "test/x.test.js:6  lines 7-9"
  ]);
  expect( fsUnlinked()).toBe( "Unlinked tests: 0 of 3" );
});

const fsChecked = ( sBody ) => (
  "// @checks " + fsRef( "i-lng008" ) + "\n" + sBody + "\n"
);

const vtJsxNormal = [
  [ "src/v.jsx", [ "javascript" ]],
  [ "src/v.tsx", [ "typescript" ]]
];

// @proves s-rolffo@1dccf9b
describe( "language-readings — JSX normalisation", () => {
  /* {#t-4yes45} */ test.each( vtJsxNormal )( "in %s, a hand check passed stays passed when "
    + "only a run of whitespace in JSX text changes, PAIRED with whitespace "
    + "removed from JSX text, a changed attribute string's whitespace and a "
    + "changed word, each of which makes it stale", ( sPath, vsLanguage ) => {
    const fsElement = ( sTitle, sText ) => (
      "export const e = <p title=\"" + sTitle + "\">" + sText + "</p>;"
    );
    fWriteTree( vsLanguage, {
      [ sPath ]: fsChecked( fsElement( "a  b", "Hello ,  world" ))
    });
    expect( faRun([ "--pass", "i-lng008" ]).cExit ).toBe( 0 );
    expect( fsStatus( "i-lng008" )).toBe( "passed" );
    [
      [ "a  b", "Hello ,\n    world", "passed" ],
      [ "a  b", "Hello, world", "stale" ],
      [ "a b", "Hello ,  world", "stale" ],
      [ "a  b", "Hello ,  there", "stale" ]
    ].forEach(([ sTitle, sText, sStatus ]) => {
      fWriteFile( sPath, fsChecked( fsElement( sTitle, sText )));
      expect( fsStatus( "i-lng008" )).toBe( sStatus );
    });
  });
});

const vsLanguageHtml = [ "javascript", "html" ];

// @proves s-nachij@b9de24b
// @proves s-uhmyhr@5d69172
// @proves s-z28ucn@585ecdf
// @proves s-qb233y@6930374
describe( "language-readings — the HTML reading's files", () => {
  const sFollows = "<!-- @follows " + fsRef( "g-lng007" ) + " -->";
  const sPage = [
    sFollows,
    "<!-- @spec specs/b.md -->",
    "<!-- " + fsLink( "s-lng002" ).slice( 3 ) + " -->",
    "<script>",
    fsLink( "s-lng002" ),
    "test( \"in html\", fDone );",
    "</script>",
    fsLink( "s-lng002" ),
    "test( \"bare\", fDone );",
    ""
  ].join( "\n" );
  const asTree = {
    "src/a.html": sFollows + "\n<p>x</p>\n",
    "src/b.htm": sFollows + "\n<p>x</p>\n",
    "test/page.html": sPage,
    "test/page.test.html": sPage
  };

  // @proves s-5un01z@b74caaa
  /* {#t-8d97xl} */ test( ".html and .htm files are read for guidance, in a suite's directory "
    + "too, and none is a test file", () => {
    fWriteTree( vsLanguageHtml, asTree );
    expect( fvsCiter()).toEqual([
      "src/a.html:1  current",
      "src/b.htm:1  current",
      "test/page.html:1  current",
      "test/page.test.html:1  current"
    ]);
    expect( fvsProver( "s-lng002" )).toEqual( [] );
    expect( fvsLineInSection( fsReport(), sTitleOwnerBad )).toEqual( [] );
    expect( fsUnlinked()).toBe( "Unlinked tests: 0 of 0" );
    const aHtmlReader = faReaders(
      new Proxy({}, { get: () => () => ({}) })
    ).get( "html" );
    expect( aHtmlReader.fbHasTestFiles()).toBe( false );
    expect( aHtmlReader.faHeader({ sText: "<!-- note -->\n<!DOCTYPE html>\n<p>x</p>" }))
      .toEqual({ nLineCode: 2, nLineDoc: 0 });
    expect( aHtmlReader.faSource( sPage )).toEqual({
      sMasked: "", asnComment: new Set()
    });
    const aHtmlNormalReader = faReaders({
      fsNormal: ( sText ) => sText.replace( /\s+/g, " " ).trim()
    }).get( "html" );
    expect( aHtmlNormalReader.fsNormal(
      "src/page.html", "<!-- first --><p> text </p><!-- second -->"
    )).toBe( "<p> text </p>" );
    expect( aHtmlReader.fvaTestUnit({})).toEqual( [] );
    expect( aHtmlReader.ftComments({ sText: sPage })).toEqual([ [], [] ]);
    expect( aHtmlReader.freCallWrapper()).toBe( null );
    expect( aHtmlReader.fbDirectiveGapLine()).toBe( false );
  });

  /* {#t-wje6u6} */ test( "PAIRED: with html undeclared, no HTML file is read", () => {
    fWriteTree([ "javascript" ], asTree );
    expect( fvsCiter()).toEqual( [] );
  });
});

// @proves s-tn4ty4@2ce57be
// @proves s-1j5z4y@58afac8
// @proves s-2jld9b@f37640f
// @proves s-5un01z@b74caaa
/* {#t-slw7gw} */ test( "language-readings — an HTML comment is read outside script and style "
  + "content and attribute values, on any line, PAIRED with directives in "
  + "each of those, which are not", () => {
  const sBad = "@follows g-lng007@0000000";
  fWriteTree( vsLanguageHtml, {
    "src/p.html": [
      "<!DOCTYPE html>",
      "<!-- @follows " + fsRef( "g-lng007" ) + " -->",
      "<html>",
      "<body data-x=\"<!-- " + sBad + " -->\" data-y='<!-- " + sBad + " -->'>",
      "<script>",
      "// " + sBad,
      "const s = \"<!-- " + sBad + " -->\";",
      "</script>",
      "<style>",
      "/* " + sBad + " */",
      ".a { content: \"<!-- " + sBad + " -->\"; }",
      "</style>",
      "<p>text <!-- " + sBad + " --></p>",
      "  <!-- @follows g-lng007@1111111 -->",
      "</body>",
      "</html>",
      ""
    ].join( "\n" )
  });
  const vsBad = fvsLineInSection( fsReport(), sTitleFollowsBad );
  expect( vsBad ).toEqual([
    expect.stringMatching( /^src\/p\.html:13 {2}g-lng007 {2}\(malformed\)$/ ),
    expect.stringMatching(
      /^src\/p\.html:14 {2}g-lng007 {2}stale {2}recorded 1111111 /
    )
  ]);
  expect( fvsCiter()).toContain( "src/p.html:2  current" );
  const aHtmlReader = faReaders(
    new Proxy({}, { get: () => () => ({}) })
  ).get( "html" );
  const aHtmlModule = require( "../scripts/languages/html" );
  const sMarkup = "<!DOCTYPE html><div title=\">\"><!-- outside -->"
    + "<script>const s = \"<!-- script text -->\";</script>"
    + "<style>/* style text */</style>< 3><!-- final -->";
  const aScannedMarkup = aHtmlModule.faHtmlForText( sMarkup );
  expect( aScannedMarkup.vtDoctype.map(([ nStart, nEnd ]) => (
    sMarkup.slice( nStart, nEnd )
  ))).toEqual([ "<!DOCTYPE html>" ]);
  expect( aScannedMarkup.vtComment.map(([ nStart, nEnd ]) => (
    sMarkup.slice( nStart, nEnd )
  ))).toEqual([ "<!-- outside -->", "<!-- final -->" ]);
  expect( aHtmlModule.faHtmlForText( "<script><!-- raw until eof -->" )
    .vtComment ).toEqual( [] );
  expect( aHtmlModule.faHtmlForText( "plain text with no tags" ).vtComment )
    .toEqual( [] );
  expect( aHtmlModule.faHtmlForText( "<3 <" ).vtComment ).toEqual( [] );
  expect( aHtmlReader.faHeader({ sText: "<!-- only a comment -->\n<!DOCTYPE html>" }))
    .toEqual({ nLineCode: Infinity, nLineDoc: 0 });
  const sClassedHtml = "<!-- note --> <p title=\"<!-- literal -->\">text</p>";
  const vsClass = aHtmlReader.fvsClass( "src/page.html", sClassedHtml );
  expect( vsClass[ sClassedHtml.indexOf( "note" )]).toBe( "m" );
  expect( vsClass[ sClassedHtml.indexOf( "literal" )]).toBe( "c" );
});

// @proves s-2jld9b@f37640f
// @proves s-zney60@13f1359
// @proves s-qb233y@6930374
// @proves s-7tlfzo@6deec61
// @proves s-dkjdl0@511a833
// @proves s-gkhfa4@3deac5b
describe( "language-readings — HTML code references", () => {
  /* {#t-fxm9f7} */ test( "one-line comments above or below the doctype in the header are "
    + "directives for the whole file, PAIRED with one sharing its line and "
    + "one spanning lines, which are malformed, and later ones are valid "
    + "scoped links", () => {
    fWriteTree( vsLanguageHtml, {
      "test/a.test.js": [
        fsLink( "s-lng005" ), "test( \"proves\", () => {} );", ""
      ].join( "\n" ),
      "src/h.html": [
        "<!-- @implements " + fsRef( "s-lng005" ) + " -->",
        "<!DOCTYPE html>",
        "<!-- @tested-by test/a.test.js -->",
        "  <!-- @checks " + fsRef( "i-lng008" ) + " -->",
        "<!-- @implements " + fsRef( "s-lng006" ) + " --> <!-- second -->",
        "<!-- @implements",
        "     " + fsRef( "s-lng006" ) + " -->",
        "<html><!-- @implements " + fsRef( "s-lng006" ) + " -->",
        "<!-- @implements " + fsRef( "s-lng006" ) + " -->",
        "</html>",
        "<!-- @tested-by test/a.test.js -->",
        "<!-- @checks " + fsRef( "i-lng008" ) + " -->",
        ""
      ].join( "\n" )
    });
    const sOut = fsReport();
    const vsCodeRefBad = fvsLineInSection( sOut, sTitleCodeRefBad );
    expect( vsCodeRefBad ).toEqual([
      expect.stringMatching( /^src\/h\.html:5 .*\(malformed\)$/ ),
      expect.stringMatching( /^src\/h\.html:6 .*\(malformed\)$/ ),
      expect.stringMatching( /^src\/h\.html:8 .*\(malformed\)$/ )
    ]);
    const vsNoImplementation = fvsLineInSection( sOut, sTitleNoImplementation );
    expect( vsNoImplementation.some(( s ) => s.includes( "s-lng006" )))
      .toBe( false );
    expect( vsNoImplementation.some(( s ) => s.includes( "s-lng005" )))
      .toBe( false );
    expect( fvsLineInSection( sOut, sTitleNoTestedBy )).toEqual( [] );
    expect( fvsLineInSection( sOut, sTitleNoCode )).toEqual( [] );

    const aHtmlDirect = faReaders({
      fsPosix: ( sPath ) => path.posix.normalize( sPath ),
      fvnLineStart: ( vsLine ) => {
        let nLineStart = 0;
        return vsLine.map(( sLine ) => {
          const nStart = nLineStart;
          nLineStart += sLine.length + 1;
          return nStart;
        });
      },
      fnLineAt: ( vnStart, nOffset ) => vnStart.findLastIndex(( n ) => n <= nOffset ),
      fvaMisplacedForFile: () => [],
      reImplementsText: /@implements\b/,
      reImplementsLine: /^\s*<!-- @implements \S+ -->\s*$/,
      reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
      reTestedByText: /@tested-by\b/,
      reTestedByLine: /^\s*<!-- @tested-by \S+ -->\s*$/,
      reTestedByLoose: /@tested-by\s+(\S+)/,
      reChecksText: /@checks\b/,
      reChecksLine: /^\s*<!-- @checks \S+ -->\s*$/,
      reChecksLoose: /@checks\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
      reFollowsText: /@follows\b/,
      reFollowsLine: /^\s*<!-- @follows \S+ -->\s*$/,
      reFollowsLoose: /@follows\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/
    }).get( "html" );
    const sHtmlRefs = [
      "<!-- @implements s-abc123@1234567 -->",
      "<div><!-- @tested-by test/a.test.js --></div>",
      "<!-- @checks -->",
      "<!-- @checks i-abc123@1234567 -->",
      "<!-- @follows g-abc123@7654321 -->",
      "<!-- @implements",
      "  s-abc123@1234567 -->",
      "<!-- @follows g-abc123@7654321"
    ].join( "\n" );
    const vaHtmlRef = aHtmlDirect.fvaCodeReference({
      sPath: "src/page.html", sText: sHtmlRefs
    });
    expect( vaHtmlRef ).toEqual([
      expect.objectContaining({
        sKind: "implements", sTarget: "s-abc123", sStamp: "1234567",
        bWell: true
      }),
      expect.objectContaining({
        sKind: "tested-by", sTarget: "test/a.test.js", bWell: false
      }),
      expect.objectContaining({ sKind: "checks", sTarget: "", bWell: false }),
      expect.objectContaining({
        sKind: "checks", sTarget: "i-abc123", sStamp: "1234567", bWell: true
      }),
      expect.objectContaining({
        sKind: "implements", sTarget: "s-abc123", sStamp: "1234567", bWell: false
      })
    ]);
    expect( aHtmlDirect.fvaFollows({
      sPath: "src/page.html", sText: sHtmlRefs
    })).toEqual([
      expect.objectContaining({
        sPath: "src/page.html", sId: "g-abc123", sHash: "7654321",
        bWell: true
      }),
      expect.objectContaining({
        sPath: "src/page.html", sId: "g-abc123", sHash: "7654321",
        bWell: false
      })
    ]);
  });
});

// @proves s-jqqjjj@cfe7b54
// @proves s-z6r8qu@bc64f8c
// @proves s-p069rs@d53d867
// @proves s-m7xrlq@a850adb
// @proves s-trdu1m@34986f1
// @proves s-wut129@714b56a
// @proves s-846yjd@fa50804
// @proves s-n4r9dw@4bcc808
// @proves s-op9bak@ecaff86
// @proves s-8tx2ob@ba817e4
// @proves s-5un01z@b74caaa
// @proves s-rkbz86@59f60c9
// @proves s-k6leed@80135a4
describe( "language-readings — the Rust reading", () => {
  // @proves s-rdpnaf@73910e3
  // @proves s-k9xdwy@0bf1515
  // @proves s-3oxidy@1ccac2e
  /* {#t-xjngq2} */ test( "Rust test attributes, nested modules and links are read, while "
    + "comments, literals and wrapper declarations follow Rust rules", () => {
    const sHash = fsHash( asTextForId[ "s-lng001" ]);
    fWriteTree([ "rust" ], {
      "test/rust.test.rs": [
        "// @spec specs/a.md",
        "// @proves s-lng001@" + sHash,
        "#[test]",
        "fn rust_unit() {}",
        "// @spec specs/a.md",
        "// @proves s-lng001@" + sHash,
        "mod nested {",
        "  #[tokio::test]",
        "  async fn async_unit() {}",
        "  /// @proves s-lng002@0000000",
        "  #[test]",
        "  fn doc_comment_is_not_a_link() {}",
        "}",
        "const S: &str = r#\"// @proves s-lng002@0000000\"#;",
        "/* outer /* @proves s-lng002@0000000 */ inner */",
        "const C: char = '/';",
        ""
      ].join( "\n" )
    });
    expect( fvsProver( "s-lng001" )).toEqual([
      "test/rust.test.rs:2  lines 3-5",
      "test/rust.test.rs:6  lines 7-16"
    ]);
    expect( fvsProver( "s-lng002" )).toEqual( [] );
    expect( fvsLineInSection( fsReport(), sTitleLinkBad )).toEqual( [] );
    expect( fsUnlinked()).toBe( "Unlinked tests: 0 of 3" );

    fWriteTree([ "rust" ], {
      "test/rust-owner.test.rs": [
        "#![allow(dead_code)]",
        "// @spec specs/a.md",
        "/// documented test unit",
        "#[test]",
        "fn rust_owner_unit() {}",
        ""
      ].join( "\n" )
    });
    expect( fvsLineInSection( fsReport(), sTitleOwnerBad )).toEqual( [] );
  });

  // @proves s-p069rs@d53d867
  // @proves s-wut129@714b56a
  // @proves s-trdu1m@34986f1
  // @proves s-n4r9dw@4bcc808
  // @proves s-zrjuk3@760428d
  // @proves s-k9xdwy@0bf1515
  /* {#t-fifuae} */ test( "Rust readers mask nested comments and literals and find only test items", () => {
    const aRust = require( "../scripts/languages/rust.js" );
    const sText = [
      'let raw = r##"// raw"##;',
      'let rawByte = br#"/* raw byte */"#;',
      'let byte = b"escaped \\" // string";',
      "let character = '\\'';",
      "let lifetime = &'a str;",
      "// @implements s-lng001@0000000",
      "/// @implements s-lng002@0000000",
      "/* outer /* @implements s-lng003@0000000 */ inner */",
      "/*! @implements s-lng004@0000000 */",
      ""
    ].join( "\n" );
    const [ sMasked, vnLine, vnBlock, aRanges ] = aRust.ftMaskRust( sText );
    expect( vnLine ).toEqual([ sText.indexOf( "// @implements" )]);
    expect( vnBlock ).toEqual([
      sText.indexOf( "/* outer" )
    ]);
    expect( sMasked.length ).toBe( sText.length );
    [ "r##\"// raw\"##", "br#\"/* raw byte */\"#", "b\"escaped \\\" // string\"",
      "'\\''" ].forEach(( sLiteral ) => {
      const nStart = sText.indexOf( sLiteral );
      expect( aRanges.vtLiteral ).toContainEqual([
        nStart, nStart + sLiteral.length
      ]);
      expect( sMasked.slice( nStart, nStart + sLiteral.length ) )
        .toBe( " ".repeat( sLiteral.length ));
    });
    expect( sMasked.slice( sText.indexOf( "// @implements" ),
      sText.indexOf( "// @implements" ) + "// @implements s-lng001@0000000".length
    )).toBe( " ".repeat( "// @implements s-lng001@0000000".length ));

    const sSource = [
      "mod outer {",
      "  #[test]",
      "  fn sync_case() { let s = \"}\"; }",
      "  #[test]",
      "  #[ignore]",
      "  fn stacked_case() {}",
      "  #[tokio::test]",
      "  async unsafe fn async_case() {}",
      "  #[test]",
      "  let not_a_function = 1;",
      "}",
      "mod external;",
      "  #[test]",
      "  fn unfinished() {",
      "macro_rules! fake { () => { #[test] fn macro_fake() {} mod fake_mod {} } }",
      "fake! { #[test] fn invocation_fake() {} mod invocation_mod {} }",
      ""
    ].join( "\n" );
    const sSourceMasked = aRust.ftMaskRust( sSource )[ 0 ];
    const aSource = {
      sText: sSource,
      sMasked: sSourceMasked,
      vnLineStart: sSource.split( "\n" ).map(( _sLine, nLine, vsLine ) => (
        vsLine.slice( 0, nLine ).reduce(( n, sLine ) => n + sLine.length + 1, 0 )
      ))
    };
    const fnLineAt = ( vnLineStart, nOffset ) => (
      vnLineStart.findIndex(( nStart, n ) => (
        nOffset < ( vnLineStart[ n + 1 ] ?? Infinity )
      ))
    );
    const vaCall = aRust.fvaCallForRust( aSource, fnLineAt );
    expect( vaCall.map(({ sKind, sName }) => [ sKind, sName ])).toEqual([
      [ "describe", "outer" ],
      [ "test", "sync_case" ],
      [ "test", "stacked_case" ],
      [ "test", "async_case" ],
      [ "test", "unfinished" ]
    ]);
    expect( vaCall[ 3 ].nLine ).toBe( 7 );
    expect( vaCall[ 1 ].sBody ).toContain( 'let s = "}";' );

    expect( aRust.fnRustBlockEnd( "{ { value } }tail", 0 )).toBe( 13 );
    expect( aRust.fnRustBlockEnd( "no block", 0 )).toBe( 8 );

    const f = {
      fvnLineStart: ( vsLine ) => vsLine.map(( _sLine, nLine ) => (
        vsLine.slice( 0, nLine )
          .reduce(( n, sLine ) => n + sLine.length + 1, 0 )
      )),
      fnLineAt: ( vnLineStart, nOffset ) => vnLineStart.findIndex(( _n, n ) => (
        nOffset < ( vnLineStart[ n + 1 ] ?? Infinity )
      )),
      fsPosix: ( sPath ) => path.posix.normalize( sPath ),
      fvaMisplacedForFile: ( _aFile, nLineCode ) => [{ nLineCode }]
    };
    const sCode = [
      "// @implements s-aaaaaa@abcdef0",
      "// @tested-by test/a.rs",
      "// @checks i-bbbbbb@123abcd",
      "// @implements malformed",
      "fn f() {}",
      ""
    ].join( "\n" );
    const vaReference = aRust.fvaCodeReferenceForRust({
      sPath: "src/../src/a.rs", sText: sCode
    }, f );
    expect( vaReference.slice( 0, 4 )).toMatchObject([
      { sPath: "src/a.rs", nLine: 1, sKind: "implements",
        sTarget: "s-aaaaaa", sStamp: "abcdef0", bWell: true },
      { sPath: "src/a.rs", nLine: 2, sKind: "tested-by",
        sTarget: "test/a.rs", bWell: true },
      { sPath: "src/a.rs", nLine: 3, sKind: "checks",
        sTarget: "i-bbbbbb", sStamp: "123abcd", bWell: true },
      { sPath: "src/a.rs", nLine: 4, sKind: "implements",
        sTarget: "", sStamp: "", bWell: false }
    ]);
    expect( vaReference[ 4 ]).toEqual({ nLineCode: 4 });

    const aReader = aRust({
      ...f,
      fsCodeNormal: ( s, vsClass ) => ({ s, vsClass }),
      fvaFollowsForCommentReader: ( aFile ) => [{ sPath: aFile.sPath }],
      fnLineAt: f.fnLineAt
    });
    expect( aReader.faHeader({
      vsLine: [ "// note", "fn f() {}" ],
      vsLineMasked: [ "        ", "fn f() {}" ]
    })).toEqual({ nLineCode: 1, nLineDoc: 0 });
    expect( aReader.fbHasTestFiles()).toBe( true );
    expect( aReader.freCallWrapper()).toBe( null );
    expect( aReader.fbDirectiveGapLine( "/// documentation" )).toBe( true );
    expect( aReader.fbDirectiveGapLine( "// ordinary comment" )).toBe( false );
    expect( aReader.faSource( sText ).asnComment ).toEqual(new Set([
      sText.indexOf( "// @implements" ), sText.indexOf( "/* outer" )
    ]));
    expect( aReader.fsNormal( "src/lib.rs", sText ).vsClass[
      sText.indexOf( "r##\"// raw\"##" )
    ]).toBe( "l" );
    expect( aReader.fvsClass( "src/lib.rs", sText )[
      sText.indexOf( "// @implements" )
    ]).toBe( "m" );
    expect( aReader.fvaTestUnit( aSource ).map(({ sKind, sName }) => [ sKind, sName ]))
      .toEqual( vaCall.map(({ sKind, sName }) => [ sKind, sName ]));
    expect( aReader.fvaCodeReference({ sPath: "src/a.rs", sText: sCode }) )
      .toMatchObject( vaReference );
    expect( aReader.fvaFollows({ sPath: "src/a.rs" })).toEqual([
      { sPath: "src/a.rs" }
    ]);
    expect( aReader.ftComments({ sPath: "src/lib.rs", sText })).toEqual([
      vnLine, vnBlock
    ]);
    expect( aReader.fInsertTestIdentity(
      "#[test]\nfn test_case() {}", { nStart: 8 }, "t-abc123"
    )).toBe( "#[test]\n/* {#t-abc123} */ fn test_case() {}" );
  });
});

// @proves s-rv4wbq@86ed5ff
// @proves s-2l6ys1@d966d32
// @proves s-01nsp8@5e482e6
// @proves s-23wmhe@454713f
// @proves s-3m6dwj@e7b4c8e
/* {#t-u2xynh} */ test( "language-readings — implementation files of each reading use its "
  + "comment syntax, PAIRED with a directive in a string and in an "
  + "attribute value, which are not read", () => {
  const fsImpl = ( sId ) => "@implements " + fsRef( sId );
  fWriteTree([ "javascript", "css", "html" ], {
    "src/a.js": "// " + fsImpl( "s-lng001" ) + "\nconst s = \"// "
      + fsImpl( "s-lng002" ) + "\";\n",
    "src/b.css": "/* " + fsImpl( "s-lng003" ) + " */\n.a { content: \"/* "
      + fsImpl( "s-lng002" ) + " */\"; }\n",
    "src/c.html": "<!-- " + fsImpl( "s-lng004" ) + " -->\n<p title=\"<!-- "
      + fsImpl( "s-lng002" ) + " -->\">x</p>\n"
  });
  const sOut = fsReport();
  const vsNoImplementation = fvsLineInSection( sOut, sTitleNoImplementation )
    .map(( s ) => s.split( "  " )[ 1 ]);
  expect( vsNoImplementation ).toContain( "s-lng002" );
  [ "s-lng001", "s-lng003", "s-lng004" ].forEach(( sId ) => (
    expect( vsNoImplementation ).not.toContain( sId )
  ));
  expect( fvsLineInSection( sOut, sTitleCodeRefBad )).toEqual( [] );
});

// @proves s-k9xdwy@0bf1515
/* {#t-ap0yzl} */ test( "JavaScript source masking preserves literals and reports only comments", () => {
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

// @proves s-lwbls1@62d3bb8
// @proves s-z7g07z@6db8f99
// @proves s-9guyrl@067706f
// @proves s-nl54ky@df0ac52
// @proves s-rolffo@1dccf9b
// @proves s-wthfms@d2c5ecd
// @proves s-tgl5ly@78940ef
// @proves s-rh750h@cc70238
/* {#t-nynzyr} */ test( "JavaScript JSX parsing returns source ranges and preserves non-JSX files", () => {
  const fJavaScript = require( "../scripts/languages/javascript" );
  for( const sExtension of [ ".js", ".mjs", ".cjs", ".jsx" ]){
    expect( fJavaScript.fbCanReadPath( "src/file" + sExtension )).toBe( true );
  }
  expect( fJavaScript.fbCanReadPath(
    "bin/concord", "#!/usr/bin/env node"
  )).toBe( true );
  expect( fJavaScript.fbCanReadPath( "bin/tool", "#!/bin/sh" )).toBe( false );
  expect( fJavaScript.fbCanReadPath( "src/file.ts" )).toBe( false );
  const sJsx = "<Card title=\"a  b\">{value}text ' // </Card>";
  const aProgram = fJavaScript.faProgramForPath( sJsx, "src/card.jsx" );
  expect( aProgram ).not.toBeNull();
  const aReading = fJavaScript.faReadingForPath( sJsx, "src/card.jsx" );
  expect( aReading.sSource ).toBe( sJsx );
  expect( aReading.sBlanked ).toHaveLength( sJsx.length );
  expect( aReading.vsJsx ).toHaveLength( sJsx.length );
  expect( aReading.vsJsx[ sJsx.indexOf( "text" )]).toBe( "j" );
  expect( aReading.vsJsx[ sJsx.indexOf( "title" )]).toBe( "t" );
  expect( aReading.vsJsx[ sJsx.indexOf( "a  b" )]).toBe( "s" );
  const vsJsxClass = fJavaScript.fvsClassForReading( aReading );
  expect( vsJsxClass[ sJsx.indexOf( "text" )]).toBe( "j" );
  expect( vsJsxClass[ sJsx.indexOf( "value" )]).toBe( "c" );
  expect( fJavaScript.fvsClassForReading({
    sBlanked: "abc", vsJsx: [ null, "t" ]
  })).toEqual([ "c", "c", "c" ]);
  expect( fJavaScript.faProgramForPath( "const x = <div />", "src/file.js" ))
    .toBeNull();
  expect( fJavaScript.faReadingForPath( "const x = <div />", "src/file.js" ))
    .toMatchObject({ sBlanked: "const x = <div />", vsJsx: null });
  expect( fJavaScript.faProgramForPath( "const = <div />", "src/bad.jsx" ))
    .toBeNull();
  expect( fJavaScript.faReadingForPath( "const = <div />", "src/bad.jsx" ))
    .toMatchObject({ sBlanked: "const = <div />", vsJsx: null });
  expect( fJavaScript.ftRangeJsx(
    { type: "JSXClosingFragment", start: 4, end: 7 }, null
  )).toEqual([ 4, 7, "t" ]);
  expect( fJavaScript.ftRangeJsx(
    { type: "JSXText", start: 4, end: 7 }, null
  )).toEqual([ 4, 7, "j" ]);
  expect( fJavaScript.ftRangeJsx(
    { type: "StringLiteral", start: 4, end: 7 }, { type: "JSXAttribute" }
  )).toEqual([ 4, 7, "s" ]);
  expect( fJavaScript.ftRangeJsx(
    { type: "JSXExpressionContainer", start: 4, end: 9 }, null
  )).toEqual([ 5, 8, null ]);
  expect( fJavaScript.ftRangeJsx(
    { type: "Identifier", start: 4, end: 7 }, null
  )).toBeNull();
  expect( fJavaScript.fvsKindForJsx( 6, [[ 1, 3, "j" ], [ 4, 6, "s" ]] ))
    .toEqual([ null, "j", "j", null, "s", "s" ]);
  expect( fJavaScript.fsBlankedForRanges(
    "a\r\nbc", [[ 1, 4 ]]
  )).toBe( "a\r\n c");
});

// @proves s-pjx54j@88fdbba
// @proves s-k9xdwy@0bf1515
/* {#t-ijy839} */ test( "JavaScript readers parse directives, test calls, wrappers, and headers", () => {
  const aJavaScript = require( "../scripts/languages/javascript" );
  let nHeaderEnd = null;
  const fForReader = {
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass }),
    fsPosix: ( sPath ) => path.posix.normalize( sPath ),
    fvaMisplacedForFile: ( aFile, nLineHeaderEnd ) => {
      nHeaderEnd = nLineHeaderEnd;
      return [];
    },
    fvaFollowsForCommentReader: ( aFile ) => [{ sPath: aFile.sPath }],
    fvaCallForRe: ( aSource, reCall, bWrapper ) => (
      bWrapper ? aSource.vaWrapped : aSource.vaRegular
    ),
    ftCommentAt: ( aSource, nComment ) => (
      [ nComment, 0, aSource.asTextForComment.get( nComment ) ]
    ),
    fnLineAt: ( vnStart, nOffset ) => vnStart.findLastIndex(( n ) => n <= nOffset ),
    reImplementsText: /@implements\b/,
    reImplementsLine: /^\s*\/\/ @implements [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
    reTestedByText: /@tested-by\b/,
    reTestedByLine: /^\s*\/\/ @tested-by \S+\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /@checks\b/,
    reChecksLine: /^\s*\/\/ @checks [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reChecksLoose: /@checks\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/
  };
  const aReader = aJavaScript( fForReader );
  expect( aReader.fbHasTestFiles()).toBe( true );
  expect( aReader.fbDirectiveGapLine()).toBe( false );
  const sDirectives = [
    "#!/usr/bin/env node", "// @implements s-abc123@1234567", "",
    "const x = 1;", "// @tested-by test/a.test.js",
    "/* @checks i-abc123@7654321 */", "// @implements missing",
    "/* @implements s-abc123@1234567", " */"
  ].join( "\n" );
  const vaReference = aReader.fvaCodeReference({
    sPath: "src/main.js", sText: sDirectives
  });
  expect( nHeaderEnd ).toBe( 3 );
  expect( vaReference ).toEqual([
    expect.objectContaining({
      sPath: "src/main.js", nLine: 2, sKind: "implements",
      sTarget: "s-abc123", sStamp: "1234567", bWell: true
    }),
    expect.objectContaining({
      nLine: 5, sKind: "tested-by", sTarget: "test/a.test.js", bWell: true
    }),
    expect.objectContaining({
      nLine: 6, sKind: "checks", sTarget: "i-abc123", sStamp: "7654321",
      bWell: true
    }),
    expect.objectContaining({ nLine: 7, sKind: "implements", bWell: false }),
    expect.objectContaining({
      nLine: 8, sKind: "implements", sTarget: "s-abc123", bWell: false
    })
  ]);
  const aHeaderSource = {
    sText: "/** @jest-environment node */\n\nconst x = 1;",
    vsLineMasked: [ "", "", "const x = 1;" ],
    vnLineStart: [ 0, 30, 31 ]
  };
  expect( aReader.faHeader( aHeaderSource )).toEqual({
    nLineCode: 2, nLineDoc: 1
  });
  expect( aReader.faHeader({
    sText: "// ordinary comment\nconst x = 1;",
    vsLineMasked: [ "", "const x = 1;" ], vnLineStart: [ 0, 20 ]
  })).toEqual({ nLineCode: 1, nLineDoc: 0 });
  expect( aReader.faHeader({ sText: "", vsLineMasked: [], vsLine: [], vnLineStart: [] }))
    .toEqual({ nLineCode: 0, nLineDoc: 0 });
  const aSource = {
    reCallWrapper: /(?<![\w$.])(my\$wrapper)(?=\s*\()/g,
    vaRegular: [{ nStart: 12 }, { nStart: 4 }],
    vaWrapped: [{ nStart: 9 }]
  };
  expect( aReader.fvaTestUnit( aSource )).toEqual([
    { nStart: 4 }, { nStart: 9 }, { nStart: 12 }
  ]);
  expect( aReader.fvaTestUnit({ ...aSource, reCallWrapper: null })).toEqual([
    { nStart: 4 }, { nStart: 12 }
  ]);
  const aWrapperSource = {
    asnComment: new Set([ 1, 2, 3, 4, 5 ]),
    asTextForComment: new Map([
      [ 1, "@test-wrapper my$wrapper" ], [ 2, "@test-wrapper describe" ],
      [ 3, "@test-wrapper my$wrapper" ], [ 4, "@test-wrapper bad-name" ],
      [ 5, "@test-wrapper outside" ]
    ])
  };
  const reWrapper = aReader.freCallWrapper(
    aWrapperSource, { nLineCode: 5, nLineDoc: 1 }
  );
  expect( "my$wrapper()" ).toMatch( reWrapper );
  expect( "describe()" ).not.toMatch( reWrapper );
  expect( "myXwrapper()" ).not.toMatch( reWrapper );
  expect( aReader.freCallWrapper(
    { asnComment: new Set(), asTextForComment: new Map() },
    { nLineCode: 5, nLineDoc: 1 }
  )).toBeNull();
  expect( aReader.fvaFollows({ sPath: "src/main.js" })).toEqual([
    { sPath: "src/main.js" }
  ]);
  expect( aReader.fInsertTestIdentity(
    "test( \"x\", f );", { nStart: 0 }, "t-abc123"
  )).toBe( "/* {#t-abc123} */ test( \"x\", f );" );
  const sSource = "const s = \"literal\"; // line\n/* block */";
  expect( aReader.faSource( sSource, "src/a.js" ).asnComment )
    .toEqual(new Set([ sSource.indexOf( "// line" ) ]));
  expect( aReader.fsNormal( "src/a.js", sSource )).toMatchObject({
    sText: sSource
  });
  expect( aReader.fvsClass( "src/a.js", sSource )[
    sSource.indexOf( "literal" )
  ]).toBe( "l" );
  expect( aReader.ftComments({ sPath: "src/a.js", sText: sSource })[ 1 ])
    .toEqual([ sSource.indexOf( "/* block */" ) ]);
});

// @proves s-rv4wbq@86ed5ff
// @proves s-zrjuk3@760428d
// @proves s-tghouh@f811aec
// @proves s-bqioq5@e78161a
// @proves s-dkjdl0@511a833
/* {#t-1fmsk6} */ test( "language-readings — Rust implementation, tested-by and checks "
  + "groups work in the body", () => {
  const sImpl = fsRef( "s-lng005" );
  const sCheck = fsRef( "i-lng008" );
  const sSpecLink = "// @proves " + fsRef( "s-lng005" );
  fWriteTree([ "rust" ], {
    "src/r.rs": [
      "// @implements " + sImpl,
      "// @tested-by test/rust.test.rs",
      "// @checks " + sCheck,
      "/// @implements s-lng006@0000000",
      "#![allow(dead_code)]",
      "// @implements s-lng006@0000000",
      "fn page() {",
      "  let s = r#\"// @implements s-lng006@0000000\"#;",
      "}",
      "// @implements s-lng006@0000000",
      "// @tested-by test/rust.test.rs",
      "// @checks " + sCheck,
      ""
    ].join( "\n" ),
    "test/rust.test.rs": [
      "// @spec specs/a.md",
      sSpecLink,
      "#[test]",
      "fn implementation_is_checked() {}",
      ""
    ].join( "\n" )
  });
  const sOut = fsReport();
  const vsCodeRefBad = fvsLineInSection( sOut, sTitleCodeRefBad );
  expect( vsCodeRefBad ).toEqual([
    expect.stringMatching( /^src\/r\.rs:6 .*stale hash/ ),
    expect.stringMatching( /^src\/r\.rs:10 .*stale hash/ )
  ]);
  expect( fvsLineInSection( sOut, sTitleNoTestedBy )).toEqual( [] );
  expect( fvsLineInSection( sOut, sTitleNoCode )).toEqual( [] );
  expect( fvsLineInSection( sOut, sTitleNoImplementation )
    .map(( s ) => s.split( "  " )[ 1 ])).toContain( "s-lng006" );
});

// @proves s-tghouh@f811aec
/* {#t-jzl074} */ test( "language-readings — malformed Rust implementation references are "
  + "reported in their source file", () => {
  fWriteTree([ "rust" ], {
    "src/bad.rs": "// @implements s-lng005@NOT-A-HASH\nfn bad() {}\n"
  });
  expect( fvsLineInSection( fsReport(), sTitleCodeRefBad )).toEqual([
    expect.stringMatching( /^src\/bad\.rs:1 .*\(malformed\)$/ )
  ]);
});

// @proves s-tghouh@f811aec
/* {#t-xcwnkh} */ test( "language-readings — inline code references are reported as misplaced", () => {
  fWriteTree([ "javascript" ], {
    "src/inline.js": "const value = 1; // @implements "
      + fsRef( "s-lng005" ) + "\n"
  });
  expect( fvsLineInSection( fsReport(), sTitleCodeRefBad )).toEqual([
    expect.stringMatching( /^src\/inline\.js:1 .*@implements .* \(misplaced\)$/ )
  ]);
});

// @proves s-tghouh@f811aec
/* {#t-9jwv28} */ test( "language-readings — an implementation reference to a non-statement is rejected", () => {
  fWriteTree([ "javascript" ], {
    "src/wrong.js": "// @implements " + fsRef( "g-lng007" ) + "\n"
      + "const value = 1;\n",
    "src/wrong-check.js": "// @implements " + fsRef( "i-lng008" ) + "\n"
      + "const value = 2;\n"
  });
  expect( fvsLineInSection( fsReport(), sTitleCodeRefBad )).toEqual(
    expect.arrayContaining([
    expect.stringMatching( /^src\/wrong\.js:1 .*names a line of type guidance/ ),
    expect.stringMatching( /^src\/wrong-check\.js:1 .*names a line of type interactive check/ )
  ])
  );
});

// @proves s-4hsltb@ebe272b
/* {#t-sbdyq2} */ test( "language-readings — an implementation with no tested-by line is listed", () => {
  fWriteTree([ "javascript" ], {
    "src/untested.js": "// @implements " + fsRef( "s-lng001" ) + "\n"
      + "const value = 1;\n",
    "test/a.test.js": [
      "// @spec specs/a.md",
      fsLink( "s-lng001" ),
      "test( \"proves the rule\", () => {} );",
      ""
    ].join( "\n" )
  });
  fWriteFile( "specs/a.md", [
    "# A",
    "",
    "Statement ids: complete",
    "",
    "## API",
    "",
    "* {#s-lng001} " + asTextForId[ "s-lng001" ],
    ""
  ].join( "\n" ));
  expect( fvsLineInSection( fsReport(), sTitleNoTestedBy )).toContain(
    "src/untested.js"
  );
});

// @proves s-me9dys@227966a
/* {#t-2g90a3} */ test( "language-readings — TypeScript type-only syntax is erased when "
  + "checking a hand-checked file", () => {
  const fsTypeSource = ( sSpace ) => fsChecked(
    "const amount" + sSpace + ": number = 1;\nexport { amount };"
  );
  fWriteTree([ "typescript" ], { "src/checked.ts": fsTypeSource( " " ) });
  expect( faRun([ "--pass", "i-lng008" ]).cExit ).toBe( 0 );
  expect( fsStatus( "i-lng008" )).toBe( "passed" );
  fWriteFile( "src/checked.ts", fsTypeSource( "" ));
  expect( fsStatus( "i-lng008" )).toBe( "passed" );
  fWriteFile( "src/checked.ts", fsChecked(
    "const amount: number = 2;\nexport { amount };"
  ));
  expect( fsStatus( "i-lng008" )).toBe( "stale" );
});

// @proves s-k9xdwy@0bf1515
// @proves s-qap8tu@d02b68f
// @proves s-3mnehj@681e132
// @proves s-me9dys@227966a
// @proves s-mnq4ul@c5692ee
// @proves s-z7g07z@6db8f99
/* {#t-5hln8r} */ test( "TypeScript reader erases type syntax and preserves runtime and TSX content", () => {
  const fTypeScript = require( "../scripts/languages/typescript" );
  const aReader = fTypeScript({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass }),
    fsPosix: ( sPath ) => path.posix.normalize( sPath ),
    fvaMisplacedForFile: () => [],
    fvaFollowsForCommentReader: ( aFile ) => [{ sPath: aFile.sPath }],
    fvaCallForRe: ( aSource, _reCall, bWrapper ) => (
      bWrapper ? [] : aSource.vaRegular
    ),
    ftCommentAt: () => [ 0, 0, "" ],
    fnLineAt: ( vnStart, nOffset ) => vnStart.findLastIndex(( n ) => n <= nOffset ),
    reImplementsText: /@implements\b/,
    reImplementsLine: /^\s*\/\/ @implements [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
    reTestedByText: /@tested-by\b/,
    reTestedByLine: /^\s*\/\/ @tested-by \S+\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /@checks\b/,
    reChecksLine: /^\s*\/\/ @checks \S+\s*$/,
    reChecksLoose: /@checks\s+(\S+)/
  });
  expect( fTypeScript.fbCanReadPath( "src/types.ts" )).toBe( true );
  expect( fTypeScript.fbCanReadPath( "src/view.tsx" )).toBe( true );
  expect( fTypeScript.fbCanReadPath( "src/view.jsx" )).toBe( false );
  expect( aReader.sName ).toBe( "typescript" );
  expect( aReader.vsExtension ).toEqual([ ".ts", ".tsx" ]);
  expect( aReader.vsTestSuffix ).toEqual([ "ts", "tsx" ]);
  expect( aReader.fbHasTestFiles()).toBe( true );
  expect( fTypeScript.faProgramForPath( "type Value = string;", "src/value.js" ))
    .toBeNull();
  expect( fTypeScript.faProgramForPath( "const = ;", "src/bad.ts" )).toBeNull();
  expect( fTypeScript.faReadingForPath( "const = ;", "src/bad.ts" ))
    .toMatchObject({ sSource: "const = ;", sBlanked: "const = ;", vsJsx: null });

  const sTypes = [
    'import type { Other } from "./other";',
    'export type * from "./star";',
    'export { type ErasedFirst, RuntimeMiddle, type ErasedLast } from "./triplet";',
    "interface User { id: number }",
    "type UserId = string;",
    "declare function loadUser( id: UserId ): User;",
    "declare class RemoteUser { id: number; }",
    "const amount: number = 1;",
    "const erased = amount as number;",
    "const checked = amount satisfies number;",
    "const asserted = <number>amount;",
    "const nonNull = amount!;",
    "const generic = loadUser<User>;",
    'export type { ExportedType } from "./types";',
    'export { type OnlyFirst, type OnlySecond } from "./types-only";',
    'export { type ErasedSpecifier, RuntimeExport } from "./module";',
    'export { RuntimeStart, type ErasedTail } from "./mixed";',
    'export { RuntimeBefore, type ErasedRunFirst, type ErasedRunSecond, RuntimeAfter } from "./mixed-run";',
    "namespace Runtime { export const value = 1; }",
    'import Foo = require("./foo");',
    'import type TypeOnly = require("./types");'
  ].join( "\n" );
  const aReading = fTypeScript.faReadingForPath( sTypes, "src/types.ts" );
  expect( aReading.sSource ).toContain( "const amount" );
  for( const sTypeOnly of [
    "Other", "interface User", "type UserId", "declare function",
    "declare class", ": number", " as number", " satisfies number",
    "<number>", "!;", "<User>"
  ]){
    expect( aReading.sSource ).not.toContain( sTypeOnly );
  }
  expect( aReading.sSource ).toContain( "namespace Runtime" );
  expect( aReading.sSource ).not.toContain( "ExportedType" );
  expect( aReading.sSource ).not.toContain( "./types-only" );
  expect( aReading.sSource ).not.toContain( "OnlyFirst" );
  expect( aReading.sSource ).not.toContain( "OnlySecond" );
  expect( aReading.sSource ).not.toContain( "./star" );
  expect( aReading.sSource ).not.toContain( "ErasedSpecifier" );
  expect( aReading.sSource ).not.toContain( "ErasedTail" );
  expect( aReading.sSource ).not.toContain( "ErasedFirst" );
  expect( aReading.sSource ).not.toContain( "ErasedLast" );
  expect( aReading.sSource ).not.toContain( "ErasedRunFirst" );
  expect( aReading.sSource ).not.toContain( "ErasedRunSecond" );
  expect( aReading.sSource ).toContain( "RuntimeExport" );
  expect( aReading.sSource ).toContain( "RuntimeStart" );
  expect( aReading.sSource ).toContain( "RuntimeMiddle" );
  expect( aReading.sSource ).toContain( "RuntimeBefore" );
  expect( aReading.sSource ).toContain( "RuntimeAfter" );
  expect( aReading.sSource ).toContain( 'import Foo = require("./foo")' );
  expect( aReading.sSource ).not.toContain( "TypeOnly" );
  expect( aReader.fsNormal( "src/types.ts", sTypes ).sText )
    .toBe( aReading.sSource );
  expect( aReader.faSource( sTypes, "src/types.ts" ).sMasked )
    .toHaveLength( aReading.sBlanked.length );
  expect( aReader.faSource( sTypes, "src/types.ts" ).sMasked )
    .toContain( "import Foo = require(" );
  expect( aReader.faHeader({
    sText: "/** @jest-environment node */\n\nconst value = 1;",
    vsLineMasked: [ "", "", "const value = 1;" ],
    vnLineStart: [ 0, 30, 31 ]
  })).toEqual({ nLineCode: 2, nLineDoc: 1 });
  expect( aReader.fvaCodeReference({
    sPath: "src/a.ts",
    sText: "// @implements s-abc123@1234567\nconst value: number = 1;"
  })).toEqual([expect.objectContaining({
    sPath: "src/a.ts", nLine: 1, sKind: "implements",
    sTarget: "s-abc123", sStamp: "1234567", bWell: true
  })]);
  expect( aReader.fvsClass( "src/types.ts", sTypes )).toHaveLength( sTypes.length );
  expect( aReader.fvaTestUnit({ vaRegular: [{ nStart: 5 }], reCallWrapper: null }))
    .toEqual([{ nStart: 5 }]);
  expect( aReader.fInsertTestIdentity(
    "test( 'typed', f );", { nStart: 0 }, "t-abc123"
  )).toBe( "/* {#t-abc123} */ test( 'typed', f );" );
  expect( aReader.fvaFollows({ sPath: "src/types.ts" })).toEqual([
    { sPath: "src/types.ts" }
  ]);
  expect( aReader.ftComments({ sPath: "src/types.ts", sText: "// note" })[ 0 ])
    .toEqual([ 0 ]);
  expect( aReader.freCallWrapper({ asnComment: new Set() }, {
    nLineCode: 0, nLineDoc: 0
  })).toBeNull();
  expect( aReader.fbDirectiveGapLine()).toBe( false );

  const sTsx = "const view = <p title=\"a  b\">hello   world\r\n</p>;";
  const aTsx = fTypeScript.faReadingForPath( sTsx, "src/view.tsx" );
  expect( aTsx.vsJsx[ sTsx.indexOf( "hello" )]).toBe( "j" );
  expect( aTsx.vsJsx[ sTsx.indexOf( "a  b" )]).toBe( "s" );
  expect( aTsx.sBlanked ).toContain( "\r\n" );
  expect( aReader.fsNormal( "src/view.tsx", sTsx ).vsClass[
    sTsx.indexOf( "hello" )
  ]).toBe( "j" );
  const sTsxComment = [
    "const view = <p>{",
    "  /* @implements s-abc123@1234567",
    "   */",
    "  null",
    "}</p>;",
    "// @implements s-def456@7654321",
    ""
  ].join( "\r\n" );
  const nTsxComment = sTsxComment.indexOf( "/* @implements" );
  expect( aReader.ftComments({ sPath: "src/view.tsx", sText: sTsxComment })[ 1 ])
    .toContain( nTsxComment );
  expect( aReader.fvaCodeReference({
    sPath: "src/view.tsx", sText: sTsxComment
  })).toEqual([expect.objectContaining({
    nLine: 6, sKind: "implements", sTarget: "s-def456", sStamp: "7654321"
  })]);
  expect( aReader.fvaCodeReference({
    sPath: "src/clean.tsx", sText: "const view = <p />;"
  })).toEqual([]);
  expect( aReader.fvaCodeReference({
    sPath: "src/bad.tsx",
    sText: "const = ;\n// @implements s-abc123@1234567"
  })).toEqual([expect.objectContaining({
    nLine: 2, sTarget: "s-abc123", sStamp: "1234567"
  })]);
});

// @proves s-1a9ecj@2117295
/* {#t-9fg8qv} */ test( "language-readings — Rust normalisation removes comments and "
  + "whitespace-only edits but preserves code changes", () => {
  const fsRust = ( sBody ) => fsChecked( sBody );
  fWriteTree([ "rust" ], {
    "src/checked.rs": fsRust( "fn amount() { let count = 1; }" )
  });
  expect( faRun([ "--pass", "i-lng008" ]).cExit ).toBe( 0 );
  fWriteFile( "src/checked.rs", fsRust(
    "// a comment\nfn  amount ( ) { let count=1; }"
  ));
  expect( fsStatus( "i-lng008" )).toBe( "passed" );
  fWriteFile( "src/checked.rs", fsRust(
    "// a comment\nfn  amount ( ) { let count=2; }"
  ));
  expect( fsStatus( "i-lng008" )).toBe( "stale" );
});

// @proves s-zsxa7g@af4b09e
// @proves s-3bftr3@3529be7
describe( "language-readings — HTML normalisation", () => {
  const fsPage = ( sBody ) => (
    "<!-- @checks " + fsRef( "i-lng008" ) + " -->\n<!DOCTYPE html>\n" + sBody
  );
  const sBody = "<p title=\"a  b\">Hello   world</p>\n"
    + "<script>var s = \"<!-- k -->\";</script>\n";
  const vtEdit = [
    [ "comments added and whitespace reflowed", "passed",
      "<!-- a note --><p  title=\"a b\">Hello\n world</p>\n"
        + "<script>var s = \"<!-- k -->\";</script>\n<!-- end -->\n" ],
    [ "a word changed", "stale",
      "<p title=\"a  b\">Hello   there</p>\n"
        + "<script>var s = \"<!-- k -->\";</script>\n" ],
    [ "a comment-like string in a script changed", "stale",
      "<p title=\"a  b\">Hello   world</p>\n"
        + "<script>var s = \"<!-- j -->\";</script>\n" ]
  ];

  // @proves s-1j5z4y@58afac8
  /* {#t-lqm8i3} */ test( "HTML raw-text elements only end at a complete closing tag name", () => {
    const fHtml = require( "../scripts/languages/html" );
    expect( fHtml.faHtmlForText(
      "<script>const s = 1;</scripture><!-- still in raw text -->"
    ).vtComment ).toEqual([]);
    expect( fHtml.faHtmlForText(
      "<script>const s = 1;</script><!-- outside -->"
    ).vtComment ).toHaveLength( 1 );
  });

  /* {#t-mg9k2a} */ test.each( vtEdit )( "a hand check passed is, with %s, %s", (
    sWhat, sStatus, sBodyNew
  ) => {
    fWriteTree( vsLanguageHtml, { "src/p.html": fsPage( sBody ) });
    expect( faRun([ "--pass", "i-lng008" ]).cExit ).toBe( 0 );
    expect( fsStatus( "i-lng008" )).toBe( "passed" );
    fWriteFile( "src/p.html", fsPage( sBodyNew ));
    expect( fsStatus( "i-lng008" )).toBe( sStatus );
  });
});

// @proves s-9ho983@29e4110
// @proves s-obz7rg@4fcc16d
// @proves s-dkjdl0@511a833
// @proves s-0n3sm5@d016ebd
/* {#t-5jqrjz} */ test( "language-readings — a Rust test's @implements stands in the run "
  + "above its test attribute and counts for its statement, PAIRED with one "
  + "after a blank line", () => {
  fWriteTree([ "rust" ], {
    "test/rust.test.rs": [
      "// @spec specs/a.md",
      "",
      "// @spec specs/a.md",
      fsLink( "s-lng001" ),
      "// @implements " + fsRef( "s-lng001" ),
      "#[test]",
      "fn implements_and_proves() {}",
      "// @implements " + fsRef( "s-lng003" ),
      "",
      fsLink( "s-lng003" ),
      "#[test]",
      "fn proves_only() {}",
      ""
    ].join( "\n" )
  });
  const sOut = fsReport();
  const vsNoImplementation = fvsLineInSection( sOut, sTitleNoImplementation )
    .map(( s ) => s.split( "  " )[ 1 ]);
  expect( vsNoImplementation ).not.toContain( "s-lng001" );
  expect( vsNoImplementation ).not.toContain( "s-lng003" );
  expect( fvsLineInSection( sOut, sTitleOwnerBad )).toEqual( [] );
  expect( fvsLineInSection( sOut, sTitleCodeRefBad )).toEqual( [] );
});

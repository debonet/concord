"use strict";

const fs = require( "fs" );
const path = require( "path" );
const childProcess = require( "child_process" );
const {
  sDirRepo, fsDirTree, faRun, fsDiagnostics, fvsSection, faSnapshot, fnLineOf,
  fsText, fWriteMeasurement, faFileMeasured, fvsCandidateLines, fsLineFor,
  frScoreFor, fvsPathCandidate, fRemoveFixtures
} = require( "../../../test/link-propose-fixture.js" );
const { faFactsForFile } = require( "../scripts/link-propose-source.js" );
const { LoadGraph } = require( "../scripts/link-propose-evidence.js" );

const sSpecAlpha = [
  "# Alpha",
  "",
  "## Sums",
  "",
  "* {#s-aaaaa1} Alpha adds two numbers with `fzSum`.",
  "* {#s-aaaaa2} Alpha doubles a number with `fzDouble`.",
  "* {#s-aaaaa3} Alpha never fails.",
  "",
  "## Page",
  "",
  "* {#s-bbbbb1} The page shows the `banner` class.",
  ""
].join( "\n" );

const sSpecBeta = [
  "# Beta",
  "",
  "## Rules",
  "",
  "* {#s-ccccc1} Beta keeps a `fzCount` of calls.",
  ""
].join( "\n" );

const aasFileBase = {
  "specs/alpha.md": sSpecAlpha,
  "specs/beta.md": sSpecBeta,
  "src/sum.js": [
    "\"use strict\";",
    "const { fzHelp } = require( \"./help.js\" );",
    "const fzSum = ( zA, zB ) => fzHelp( zA + zB );",
    "module.exports = { fzSum };",
    ""
  ].join( "\n" ),
  "src/help.js": [
    "\"use strict\";",
    "const fzHelp = ( z ) => z;",
    "module.exports = { fzHelp };",
    ""
  ].join( "\n" ),
  "src/double.js": [
    "\"use strict\";",
    "const fzDouble = ( z ) => z * 2;",
    "module.exports = { fzDouble };",
    ""
  ].join( "\n" ),
  "src/count.js": [
    "\"use strict\";",
    "let fzCount = 0;",
    "module.exports = { fzCount };",
    ""
  ].join( "\n" ),
  "src/page.css": ".banner { color: red; }\n",
  "src/unrelated.js": "module.exports = 1;\n",
  "test/sum.test.js": [
    "// @proves @@s-aaaaa1",
    "test( \"sums\", () => {",
    "  expect( require( \"../src/sum.js\" ).fzSum( 1, 2 )).toBe( 3 );",
    "});",
    ""
  ].join( "\n" ),
  "test/double.test.js": [
    "const { fzDouble } = require( \"../src/double.js\" );",
    "// @proves @@s-aaaaa2",
    "test( \"doubles\", () => {",
    "  expect( fzDouble( 2 )).toBe( 4 );",
    "});",
    ""
  ].join( "\n" ),
  "test/page.test.js": [
    "const fs = require( \"fs\" );",
    "// @proves @@s-bbbbb1",
    "test( \"page\", () => {",
    "  expect( fs.readFileSync( \"src/page.css\", \"utf8\" ))",
    "    .toContain( \"banner\" );",
    "});",
    ""
  ].join( "\n" )
};

// @proves s-kb99wj
// @proves s-055024
// @proves s-x28dlo
// @proves s-ebmvdj
/* {#it-31ege5} */ test( "link evidence extracts supported imports and declarations from source languages", () => {
  const sScript = [
    'import value, { other as fImported } from "./imported.js";',
    'export * from "./exported.js";',
    'const fRequired = require( "./required.js" );',
    'const fDynamic = import( "./dynamic.js" );',
    'const fWithOptions = import( "./with-options.js", { with: { type: "json" } } );',
    'const { named: fNamed, ...fRest } = source;',
    'const [ fFirst, , ...fTail ] = values;',
    'const fArrow = ( x ) => x;',
    'const fNamedExpression = function fInner() {};',
    'const fAnonymousClass = class {};',
    'class fClass { fMethod(){} [fComputed](){} fProperty = 1; }',
    'const sPlain = `plain template text`;',
    'const sInterpolated = `text ${value}`;',
    '// hidden comment text',
    ''
  ].join( "\n" );
  const aScript = faFactsForFile( "src/facts.js", sScript );
  expect( aScript.vsSpecifier ).toEqual(expect.arrayContaining([
    "./imported.js", "./exported.js", "./required.js", "./dynamic.js"
  ]));
  expect( aScript.vsSpecifier ).not.toContain( "./with-options.js" );
  expect( Array.from( aScript.asDefine )).toEqual(expect.arrayContaining([
    "fRequired", "fDynamic", "fWithOptions", "fNamed",
    "fRest", "fFirst", "fTail", "fArrow", "fNamedExpression", "fInner",
    "fAnonymousClass", "fClass", "fMethod", "fProperty"
  ]));
  expect( aScript.vsLiteral ).toContain( "plain template text" );
  expect( aScript.vsLiteral ).not.toContain( "text " );
  expect( aScript.sCode ).not.toContain( "hidden comment text" );

  const aTypeScript = faFactsForFile(
    "src/typed.ts", 'import value from "./typed-dep.js";\n'
      + "const fTyped = value as string;\n"
  );
  expect( aTypeScript.vsSpecifier ).toContain( "./typed-dep.js" );
  expect( aTypeScript.asDefine.has( "fTyped" )).toBe( true );

  const aTsx = faFactsForFile(
    "src/view.tsx", 'import React from "react";\n'
      + "const fView = () => <main />;\n"
  );
  expect( aTsx.vsSpecifier ).toContain( "react" );
  expect( aTsx.asDefine.has( "fView" )).toBe( true );

  const aPatterns = faFactsForFile(
    "src/patterns.js", "const { fDefault = 1 } = source;\n"
  );
  expect( aPatterns.asDefine.has( "fDefault" )).toBe( true );

  const aBroken = faFactsForFile(
    "src/broken.js", "const = 1; // comment\nconst fVisible = 2;\n", {
      ftMaskForPath: ( sText ) => [
        sText.replace( /\/\/ comment[^\n]*/, "" ), new Set()
      ]
    }
  );
  expect( aBroken.sCode ).not.toContain( "comment" );
  expect( aBroken.sCode ).toContain( "fVisible" );
  expect( aBroken.vsSpecifier ).toEqual([]);

  expect( faFactsForFile(
    "src/page.css", "/* css comment */ .banner { color: red; }"
  ).sCode ).not.toContain( "css comment" );
  expect( faFactsForFile(
    "src/page.html", "<!-- html comment --><main>content</main>"
  ).sCode ).not.toContain( "html comment" );
  const sRust = "// rust comment\nfn main(){ let s = \"visible\"; }";
  const aRustLanguage = {
    fvsClass: ( sPath, sText ) => {
      const vsClass = Array( sText.length ).fill( "c" );
      const nStart = sText.indexOf( "// rust comment" );
      for( let n = nStart; n < sText.indexOf( "\n" ); n++ ){
        vsClass[ n ] = "m";
      }
      return vsClass;
    }
  };
  expect( faFactsForFile(
    "src/page.rs", sRust, { faLanguageForPath: () => aRustLanguage }
  ).sCode ).toContain( "visible" );
  expect( faFactsForFile(
    "src/page.rs", sRust, { faLanguageForPath: () => aRustLanguage }
  ).sCode ).not.toContain( "rust comment" );
  expect( faFactsForFile(
    "src/page.txt", "plain text"
  )).toMatchObject({ vsSpecifier: [], vsLiteral: [] });
});

const fsDirBase = ( aasExtra ) => fsDirTree({ ...aasFileBase, ...aasExtra });

const fvsIdContext = ( sOut ) => sOut.split( "\n" )
  .filter(( sLine ) => /^# [a-z]-[a-z0-9]{6} hash=/.test( sLine ))
  .map(( sLine ) => sLine.slice( 2, 10 ));

afterAll( fRemoveFixtures );

// @proves s-39kb2j
// @proves s-ae8jdy
/* {#it-cse67v} */ test( "link-propose — with no argument it proposes for every unlinked "
  + "statement of the project, and with a spec path for that spec's", () => {
  const sDir = fsDirBase();
  const aAll = faRun( sDir, []);
  expect( aAll.z ).toBe( 0 );
  expect( fvsIdContext( aAll.sOut )).toEqual([
    "s-aaaaa1", "s-aaaaa2", "s-aaaaa3", "s-bbbbb1", "s-ccccc1"
  ]);
  const vsLine = aAll.sOut.split( "\n" );
  const nContext = vsLine.findIndex(( s ) => s.startsWith( "# s-aaaaa1 hash=" ));
  expect( vsLine[ nContext + 1 ]).toMatch( /^\? s-aaaaa1 hash=/ );
  expect( vsLine[ nContext + 2 ]).toMatch( /^\? s-aaaaa1 hash=/ );
  expect( vsLine[ nContext + 3 ]).toMatch( /^# s-aaaaa2 hash=/ );
  const aBeta = faRun( sDir, [ "specs/beta.md" ]);
  expect( aBeta.z ).toBe( 0 );
  expect( fvsIdContext( aBeta.sOut )).toEqual([ "s-ccccc1" ]);
});

// @proves s-2e67f1
/* {#it-6jars1} */ test( "link-propose — the statements it covers are exactly those concord "
  + "lists as having no implementation link, with or without a spec "
  + "path", () => {
  const sDir = fsDirBase({
    "src/sum.js": "// @implements @@s-aaaaa1\n" + aasFileBase[ "src/sum.js" ]
  });
  [[], [ "specs/alpha.md" ]].forEach(( vsArg ) => {
    const vsListed = fvsSection(
      fsDiagnostics( sDir, vsArg ), "statements with no implementation link"
    ).map(( sLine ) => sLine.split( /\s+/ )[ 1 ]);
    expect( vsListed.length ).toBeGreaterThan( 1 );
    expect( fvsIdContext( faRun( sDir, vsArg ).sOut )).toEqual( vsListed );
  });
  expect( fvsIdContext( faRun( sDir, []).sOut )).not.toContain( "s-aaaaa1" );
});

// @proves s-ms5aa9
// @proves s-l8ny53
/* {#it-sn90ef} */ test( "link-propose — --top limits the candidates per statement, and "
  + "without it at most 5 are printed", () => {
  const aasExtra = {};
  [ "a", "b", "c", "d", "e", "f", "g" ].forEach(( s ) => {
    aasExtra[ "src/k" + s + ".js" ] = "module.exports = \"fzCount\";\n";
  });
  const sDir = fsDirBase( aasExtra );
  expect( fvsCandidateLines( faRun( sDir, []).sOut, "s-ccccc1" ).length )
    .toBe( 5 );
  expect( fvsCandidateLines(
    faRun( sDir, [ "--top", "2" ]).sOut, "s-ccccc1"
  ).length ).toBe( 2 );
  expect( fvsCandidateLines(
    faRun( sDir, [ "--top", "20" ]).sOut, "s-ccccc1"
  ).length ).toBe( 8 );
  expect( fvsCandidateLines(
    faRun( sDir, [ "--file", "src/kg.js", "--top", "1" ]).sOut, "s-ccccc1"
  ).length ).toBe( 1 );
});

// @proves s-xtahx4
/* {#it-348jrm} */ test( "link-propose — a run with arguments it cannot use maps nothing, "
  + "prints its usage to stderr and exits 2", () => {
  const sDir = fsDirBase();
  const aBefore = faSnapshot( sDir );
  [
    [ "--bogus" ],
    [ "specs/alpha.md", "specs/beta.md" ],
    [ "--file", "src/sum.js", "specs/alpha.md" ],
    [ "specs/alpha.md", "--apply", "confirm.txt" ],
    [ "--tested-by", "--top", "2" ],
    [ "--evaluate", "--top", "2" ],
    [ "--apply", "confirm.txt", "--top", "2" ],
    [ "--top" ],
    [ "--top", "0" ],
    [ "--top", "two" ],
    [ "--file" ],
    [ "--apply" ]
  ].forEach(( vsArg ) => {
    const aRun = faRun( sDir, vsArg );
    expect([ vsArg, aRun.z ]).toEqual([ vsArg, 2 ]);
    expect( aRun.sOut ).toBe( "" );
    expect( aRun.sErr ).toMatch( /^usage: concord link-propose/ );
  });
  expect( faSnapshot( sDir )).toEqual( aBefore );
});

// @proves s-8f0ac6
// @proves s-g1tzs3
/* {#it-6jlvg7} */ test( "link-propose — a candidate is always an implementation file, and "
  + "a file with no evidence for a statement is never its candidate", () => {
  const sDir = fsDirBase({
    "other/count.js": "module.exports = \"fzCount\";\n",
    "test/helper-count.js": "module.exports = \"fzCount\";\n"
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fvsPathCandidate( sOut, "s-ccccc1" )).toEqual([ "src/count.js" ]);
  expect( sOut ).not.toContain( "src/unrelated.js" );
  expect( fvsPathCandidate( sOut, "s-aaaaa2" )).toEqual([ "src/double.js" ]);
});

// @proves s-ozip2w
// @proves s-2e76bt
/* {#it-221ow7} */ test( "link-propose — loads counts the proving test files that load a "
  + "file directly, and reaches those that load it through a chain", () => {
  const sDir = fsDirBase({
    "test/sum-two.test.js": [
      "const { fzSum } = require( \"../src/sum.js\" );",
      "const fzHelp = require( \"./helper.js\" );",
      "// @proves @@s-aaaaa1",
      "test( \"sums again\", () => { expect( fzSum( 2, 2 )).toBe( 4 ); });",
      ""
    ].join( "\n" ),
    "test/helper.js": "module.exports = require( \"../src/help.js\" );\n"
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fsLineFor( sOut, "s-aaaaa1", "src/sum.js" )).toContain( " loads=2" );
  expect( fsLineFor( sOut, "s-aaaaa1", "src/sum.js" ))
    .not.toContain( "reaches=" );
  expect( fsLineFor( sOut, "s-aaaaa1", "src/help.js" ))
    .toContain( " reaches=2" );
  expect( fsLineFor( sOut, "s-aaaaa1", "src/help.js" ))
    .not.toContain( "loads=" );
});

// @proves s-ebmvdj
/* {#it-taq57l} */ test( "link-propose — files of other languages load nothing, so nothing "
  + "is reached through a stylesheet", () => {
  const sDir = fsDirBase({
    "src/base.css": ".banner { margin: 0; }\n",
    "src/page.css": "@import \"./base.css\";\n.banner { color: red; }\n",
    "test/page.test.js": [
      "// @proves @@s-bbbbb1",
      "test( \"page\", () => { require( \"../src/page.css\" ); });",
      ""
    ].join( "\n" )
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fsLineFor( sOut, "s-bbbbb1", "src/page.css" ))
    .toContain( " loads=1" );
  expect( fsLineFor( sOut, "s-bbbbb1", "src/base.css" ))
    .not.toContain( "reaches=" );
});

// @proves s-epo23m
// @proves s-4j3efn
/* {#it-snp54d} */ test( "link-propose — mentions counts proving test files holding a literal "
  + "naming the file's path or a tail no other file ends with", () => {
  const sDir = fsDirBase({
    "src/a/shared.css": ".x {}\n",
    "src/b/shared.css": ".y {}\n",
    "src/b/only.css": ".z {}\n",
    "test/page.test.js": [
      "// @proves @@s-bbbbb1",
      "test( \"page\", () => {",
      "  [ \"src/page.css\", \"only.css\", \"./shared.css\" ].forEach(",
      "    ( s ) => s );",
      "});",
      ""
    ].join( "\n" )
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fsLineFor( sOut, "s-bbbbb1", "src/page.css" ))
    .toContain( " mentions=1" );
  expect( fsLineFor( sOut, "s-bbbbb1", "src/b/only.css" ))
    .toContain( " mentions=1" );
  expect( fvsPathCandidate( sOut, "s-bbbbb1" )).not.toContain(
    "src/a/shared.css"
  );
});

// @proves s-055024
// @proves s-x28dlo
/* {#it-4da09a} */ test( "link-propose — defines names the statement's terms a script "
  + "declares, and names the terms found in a file outside its "
  + "comments", () => {
  const sDir = fsDirBase({
    "src/call.js": "module.exports = ( x ) => x.fzCount;\n",
    "src/note.js": "// fzCount is kept elsewhere\nmodule.exports = 2;\n"
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fsLineFor( sOut, "s-ccccc1", "src/count.js" ))
    .toContain( " defines=fzCount" );
  expect( fsLineFor( sOut, "s-ccccc1", "src/call.js" ))
    .toContain( " names=fzCount" );
  expect( fvsPathCandidate( sOut, "s-ccccc1" )).not.toContain( "src/note.js" );
  expect( fsLineFor( sOut, "s-bbbbb1", "src/page.css" ))
    .toContain( " names=banner" );
});

// @proves s-kb99wj
/* {#it-gvh3s9} */ test( "link evidence confines resolved paths to readable, non-ignored project "
  + "files and returns empty text when a dependency vanishes", () => {
  const sDir = fsDirTree({
    "src/ignored/target.js": "module.exports = 1;\n"
  });
  const graph = new LoadGraph( sDir, [ "ignored" ], new Map());
  const sPathOutside = path.join(
    path.dirname( sDir ), "outside-" + path.basename( sDir ) + ".js"
  );
  const sPathOutsideLink = path.join( sDir, "src", "outside-link.js" );
  const sPathIgnoredLink = path.join( sDir, "src", "ignored-link.js" );
  fs.writeFileSync( sPathOutside, "module.exports = 1;\n" );
  fs.symlinkSync( sPathOutside, sPathOutsideLink );
  fs.symlinkSync(
    path.join( sDir, "src", "ignored", "target.js" ), sPathIgnoredLink
  );
  fs.mkdirSync( path.join( sDir, "test" ), { recursive: true });
  fs.writeFileSync( path.join( sDir, "test", "count.test.js" ), [
    "// @proves @@s-ccccc1",
    'test( "loads", () => {',
    '  require( "../src/outside-link.js" );',
    '  require( "../src/ignored-link.js" );',
    "});", ""
  ].join( "\n" ));
  expect( graph.fsText( "src/not-there.js" )).toBe( "" );
  expect( graph.fsPathFresh( path.join( sDir, "src" ), "./not-there.js" ))
    .toBe( null );
  expect( graph.fsPathProject( sPathOutsideLink )).toBe( null );
  expect( graph.fsPathFresh(
    path.join( sDir, "src" ), "./outside-link.js"
  )).toBe( null );
  expect( graph.fsPathProject( sPathIgnoredLink )).toBe( null );
  expect( graph.fsPathFresh(
    path.join( sDir, "src" ), "./ignored-link.js"
  )).toBe( null );
  const sOut = faRun( sDir, []).sOut;
  expect( fvsPathCandidate( sOut, "s-ccccc1" ))
    .not.toContain( "src/outside-link.js" );
  expect( fvsPathCandidate( sOut, "s-ccccc1" ))
    .not.toContain( "src/ignored-link.js" );
  fs.writeFileSync( path.join( sDir, "src", "..foo.js" ), "module.exports=1;" );
  expect( graph.fsPathProject( path.join( sDir, "src", "..foo.js" )))
    .toBe( "src/..foo.js" );
  expect( graph.fsPathProject( path.join( sDir, "..", "outside.js" )))
    .toBe( null );
  expect( graph.fsPathProject( path.join( sDir, "src", "not-there.js" )))
    .toBe( null );
  expect( graph.fsPathProject( path.dirname( sDir ))).toBe( null );
  expect( graph.fsPathProject(
    path.join( sDir, "src", "ignored", "target.js" )
  )).toBe( null );
});

// @proves s-0f78mr
/* {#it-7nrpmy} */ test( "link-propose reads spec path pointers against the project file tree", () => {
  const sDir = fsDirTree({
    ...aasFileBase,
    "specs/pointer.md": [
      "# Pointers", "", "## Included", "",
      "* {#p-eeeeee >specs/beta.md} The beta spec is included.", ""
    ].join( "\n" )
  });
  const aRun = faRun( sDir, []);
  expect( aRun.z ).toBe( 0 );
  expect( fsDiagnostics( sDir, [])).not.toContain( "no such file or directory" );
});

// @proves s-nx74d5
// @proves s-a92xug
/* {#it-zmesxo} */ test( "link-propose — sibling counts the other statements under the same "
  + "heading that the file implements", () => {
  const sDir = fsDirBase({
    "src/double.js": "// @implements @@s-aaaaa1\n// @implements @@s-aaaaa2\n"
      + aasFileBase[ "src/double.js" ]
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fsLineFor( sOut, "s-aaaaa3", "src/double.js" ))
    .toContain( " sibling=2" );
  expect( fvsPathCandidate( sOut, "s-bbbbb1" )).not.toContain(
    "src/double.js"
  );
});

// @proves s-nx74d5
// @proves s-a92xug
/* {#it-cznk7i} */ test( "link-propose — sibling evidence groups markers with no heading under the "
  + "same spec path", () => {
  const sDir = fsDirTree({
    ...aasFileBase,
    "specs/no-heading.md": [
      "* {#s-bare01} A first unheaded statement.",
      "* {#s-bare02} A second unheaded statement.", ""
    ].join( "\n" ),
    "src/unheaded.js": "// @implements @@s-bare01\nmodule.exports = 1;\n"
  });
  expect( fsLineFor(
    faRun( sDir, []).sOut, "s-bare02", "src/unheaded.js"
  )).toContain( " sibling=1" );
});

// @proves s-ffxkxt
// @proves s-h6zcx6
// @proves s-n1ht3r
/* {#it-47l5u1} */ test( "link-propose — evaluation follows a root's conclusions to rank the "
  + "implementing file", () => {
  const sDir = fsDirTree({
    "specs/rooted.md": [
      "# Rooted", "",
      "* {#s-root01} The broad requirement.",
      "* {#s-mid001 <s-root01} The first intermediate conclusion.",
      "* {#s-mid002 <s-root01} The second intermediate conclusion.",
      "* {#s-child1 <s-mid001,s-mid002} The specific behavior.", ""
    ].join( "\n" ),
    "src/child.js": "// @implements @@s-root01\nmodule.exports = { fzChild: 1 };\n",
    "test/child.test.js": [
      "// @proves @@s-child1",
      'test( "child", () => {',
      '  expect( require( "../src/child.js" ).fzChild ).toBe( 1 );',
      "});", ""
    ].join( "\n" )
  });
  expect( faRun( sDir, [ "--evaluate" ]).sOut ).toContain(
    "s-root01  src/child.js 1"
  );
});

// @proves s-kbxici
// @proves s-qzz9rq
/* {#it-1mhv1c} */ test( "link-propose — a file holding a stale reference to the statement "
  + "carries stale and ranks first", () => {
  const sDir = fsDirBase({
    "src/unrelated.js": "// @implements s-aaaaa1@0000000\nmodule.exports = 1;\n"
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fvsPathCandidate( sOut, "s-aaaaa1" )[ 0 ]).toBe( "src/unrelated.js" );
  expect( fsLineFor( sOut, "s-aaaaa1", "src/unrelated.js" ))
    .toContain( " stale=0000000" );
});

// @proves s-b1ftta
// @proves s-qy3hrx
/* {#it-30f81o} */ test( "link-propose — executes counts the proving tests that execute a "
  + "line of the file in the last measurement", () => {
  const sTest = [
    "// @proves @@s-ccccc1",
    "test( \"counts one\", () => {",
    "  expect( 1 ).toBe( 1 );",
    "});",
    "// @proves @@s-ccccc1",
    "test( \"counts two\", () => {",
    "  expect( 2 ).toBe( 2 );",
    "});",
    ""
  ].join( "\n" );
  const sDir = fsDirBase({ "test/count.test.js": sTest });
  fWriteMeasurement( sDir, {
    vaUnit: [
      { sPathTest: "test/count.test.js", sName: null, vnLineFrame: []},
      { sPathTest: "test/count.test.js", sName: "counts one",
        vnLineFrame: [ fnLineOf( sTest, "expect( 1 )" ) ]},
      { sPathTest: "test/count.test.js", sName: "counts two",
        vnLineFrame: [ fnLineOf( sTest, "expect( 2 )" ) ]}
    ],
    aFile: faFileMeasured( sDir, [ "src/count.js", "src/help.js" ]),
    vaRegion: [
      { sPath: "src/count.js", nFirst: 2, nLast: 2, vnUnit: [ 1, 2 ]},
      { sPath: "src/help.js", nFirst: 2, nLast: 2, vnUnit: [ 2 ]},
      { sPath: "src/help.js", nFirst: 3, nLast: 3, vnUnit: []}
    ]
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fsLineFor( sOut, "s-ccccc1", "src/count.js" ))
    .toContain( " executes=1" );
  expect( fsLineFor( sOut, "s-ccccc1", "src/help.js" ))
    .toContain( " executes=1" );
});

// @proves s-b1ftta
// @proves s-qy3hrx
/* {#it-78vx0o} */ test( "link-propose — file-granularity measurements attribute executed code to "
  + "the tests in the file", () => {
  const sTest = [
    "// @proves @@s-ccccc1",
    'test( "counts", () => { expect( 1 ).toBe( 1 ); });',
    ""
  ].join( "\n" );
  const sDir = fsDirBase({ "test/count.test.js": sTest });
  fWriteMeasurement( sDir, {
    sGranularity: "file",
    vaUnit: [{ sPathTest: "test/count.test.js", sName: null, vnLineFrame: []}],
    aFile: faFileMeasured( sDir, [ "src/count.js" ]),
    vaRegion: [{ sPath: "src/count.js", nFirst: 2, nLast: 2, vnUnit: [ 0 ]}]
  });
  expect( fsLineFor( faRun( sDir, []).sOut, "s-ccccc1", "src/count.js" ))
    .toContain( " executes=1" );
});

// @proves s-b1ftta
// @proves s-qy3hrx
/* {#it-lxe678} */ test( "link-propose — setup execution without a test-call frame falls back to "
  + "the calls in that test file", () => {
  const sTest = [
    "beforeEach( () => {",
    '  require( "../src/count.js" );',
    "});",
    "// @proves @@s-ccccc1",
    'test( "counts", () => { expect( 1 ).toBe( 1 ); });',
    ""
  ].join( "\n" );
  const sDir = fsDirBase({ "test/count.test.js": sTest });
  fWriteMeasurement( sDir, {
    vaUnit: [{ sPathTest: "test/count.test.js", sName: "counts",
      vnLineFrame: [ fnLineOf( sTest, "require(" )]}],
    aFile: faFileMeasured( sDir, [ "src/count.js" ]),
    vaRegion: [{ sPath: "src/count.js", nFirst: 2, nLast: 2, vnUnit: [ 0 ]}]
  });
  expect( fsLineFor( faRun( sDir, []).sOut, "s-ccccc1", "src/count.js" ))
    .toContain( " executes=1" );
});

// @proves s-i4ogyf
// @proves s-aj3ymw
/* {#it-gfjuhf} */ test( "link-propose — with no readable measurement, or for a file changed "
  + "since it, no candidate carries executes", () => {
  const sTest = [
    "// @proves @@s-ccccc1",
    "test( \"counts\", () => {",
    "  expect( 1 ).toBe( 1 );",
    "});",
    ""
  ].join( "\n" );
  const sDir = fsDirBase({ "test/count.test.js": sTest });
  const aMeasurement = {
    vaUnit: [{ sPathTest: "test/count.test.js", sName: "counts",
      vnLineFrame: [ 3 ]}],
    aFile: faFileMeasured( sDir, [ "src/count.js", "src/help.js" ]),
    vaRegion: [
      { sPath: "src/count.js", nFirst: 2, nLast: 2, vnUnit: [ 0 ]},
      { sPath: "src/help.js", nFirst: 2, nLast: 2, vnUnit: [ 0 ]}
    ]
  };
  fWriteMeasurement( sDir, aMeasurement );
  fs.appendFileSync( path.join( sDir, "src/help.js" ), "// changed\n" );
  const aFresh = faRun( sDir, []);
  expect( fsLineFor( aFresh.sOut, "s-ccccc1", "src/count.js" ))
    .toContain( " executes=1" );
  expect( fvsPathCandidate( aFresh.sOut, "s-ccccc1" ))
    .not.toContain( "src/help.js" );
  fs.writeFileSync(
    path.join( sDir, "tmp", "spec-coverage", "measurement.json" ), "{ nope"
  );
  const aBad = faRun( sDir, []);
  expect( aBad.z ).toBe( 0 );
  expect( aBad.sOut ).not.toContain( "executes=" );
  fWriteMeasurement( sDir, {
    vaUnit: [],
    aFile: faFileMeasured( sDir, [ "src/count.js" ]),
    vaRegion: [{ sPath: "src/count.js", nFirst: 2, nLast: 2, vnUnit: [ 0 ]}]
  });
  const aBadUnitIndex = faRun( sDir, []);
  expect( aBadUnitIndex.z ).toBe( 0 );
  expect( aBadUnitIndex.sOut ).not.toContain( "executes=" );
  fWriteMeasurement( sDir, {
    vaUnit: [ null ],
    aFile: faFileMeasured( sDir, [ "src/count.js" ]),
    vaRegion: [{ sPath: "src/count.js", nFirst: 2, nLast: 2, vnUnit: [ 0 ]}]
  });
  const aBadNestedUnit = faRun( sDir, []);
  expect( aBadNestedUnit.z ).toBe( 0 );
  expect( aBadNestedUnit.sOut ).not.toContain( "executes=" );
  fWriteMeasurement( sDir, {
    vaUnit: [{ sPathTest: "test/count.test.js", sName: "counts",
      vnLineFrame: [ 3 ]}],
    aFile: faFileMeasured( sDir, [ "src/count.js" ]),
    vaRegion: [ null ]
  });
  const aBadNestedRegion = faRun( sDir, []);
  expect( aBadNestedRegion.z ).toBe( 0 );
  expect( aBadNestedRegion.sOut ).not.toContain( "executes=" );
  fs.rmSync( path.join( sDir, "tmp", "spec-coverage" ), { recursive: true });
  const aNone = faRun( sDir, []);
  expect( aNone.z ).toBe( 0 );
  expect( aNone.sOut ).not.toContain( "executes=" );
  expect( fsLineFor( aNone.sOut, "s-ccccc1", "src/count.js" ))
    .toContain( " defines=fzCount" );
});

// @proves s-qhnsu3
// @proves s-qzbfo6
/* {#it-ebq2bg} */ test( "link-propose — scores run from 0 to 1 with two decimals, highest "
  + "first and ties by path, and two runs print the same", () => {
  const sDir = fsDirBase({
    "src/zz.js": "module.exports = \"fzCount\";\n",
    "src/aa.js": "module.exports = \"fzCount\";\n",
    "src/mm.js": "module.exports = \"fzCount\";\n"
  });
  const sOut = faRun( sDir, []).sOut;
  expect( faRun( sDir, []).sOut ).toBe( sOut );
  const vsLine = fvsCandidateLines( sOut, "s-ccccc1" );
  const vrScore = vsLine.map(( sLine ) => sLine.split( " " )[ 4 ]);
  vrScore.forEach(( sScore ) => {
    expect( sScore ).toMatch( /^[01]\.\d\d$/ );
    expect( Number( sScore )).toBeLessThanOrEqual( 1 );
  });
  expect( vrScore.map( Number )).toEqual(
    vrScore.map( Number ).slice().sort(( rA, rB ) => rB - rA )
  );
  expect( fvsPathCandidate( sOut, "s-ccccc1" )).toEqual([
    "src/count.js", "src/aa.js", "src/mm.js", "src/zz.js"
  ]);
  expect( frScoreFor( sOut, "s-ccccc1", "src/aa.js" ))
    .toBe( frScoreFor( sOut, "s-ccccc1", "src/zz.js" ));
});

// @proves s-2f5c83
/* {#it-ssni3n} */ test( "link-propose — a candidate carrying one more evidence item than "
  + "another scores at least as high", () => {
  const sDir = fsDirBase({
    "src/zload.js": "module.exports = \"fzCount\";\n",
    "src/aname.js": "module.exports = \"fzCount\";\n",
    "test/count.test.js": [
      "// @proves @@s-ccccc1",
      "test( \"counts\", () => { require( \"../src/zload.js\" ); });",
      ""
    ].join( "\n" )
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fsLineFor( sOut, "s-ccccc1", "src/zload.js" ))
    .toMatch( / loads=1 names=fzCount$/ );
  expect( fsLineFor( sOut, "s-ccccc1", "src/aname.js" ))
    .toMatch( / [0-9.]+ names=fzCount$/ );
  expect( frScoreFor( sOut, "s-ccccc1", "src/zload.js" ))
    .toBeGreaterThanOrEqual( frScoreFor( sOut, "s-ccccc1", "src/aname.js" ));
  const vsPath = fvsPathCandidate( sOut, "s-ccccc1" );
  expect( vsPath.indexOf( "src/zload.js" ))
    .toBeLessThan( vsPath.indexOf( "src/aname.js" ));
});

const fsLoader = ( vsPath ) => vsPath.map(( sPath ) => (
  "  require( \"../src/" + sPath + "\" );"
)).join( "\n" );

const fsTestLoading = ( sId, vsPath ) => [
  "// @proves @@" + sId,
  "test( \"loads\", () => {",
  fsLoader( vsPath ),
  "});",
  ""
].join( "\n" );

const sSpecDelta = [
  "# Delta", "", "## Ranks", "",
  "* {#s-eeeee1} Delta ranks its files.",
  "* {#s-eeeee2} Delta shares one file.",
  ""
].join( "\n" );

// @proves s-9ttbgh
/* {#it-bdi3ow} */ test( "link-propose — of two candidates loaded by as many test files, the "
  + "one whose test files load fewer files scores higher", () => {
  const sDir = fsDirTree({
    "specs/delta.md": sSpecDelta,
    "src/abroad.js": "module.exports = 1;\n",
    "src/b1.js": "module.exports = 1;\n",
    "src/b2.js": "module.exports = 1;\n",
    "src/b3.js": "module.exports = 1;\n",
    "src/zspecific.js": "module.exports = 1;\n",
    "test/broad.test.js": fsTestLoading(
      "s-eeeee1", [ "abroad.js", "b1.js", "b2.js", "b3.js" ]
    ),
    "test/specific.test.js": fsTestLoading( "s-eeeee1", [ "zspecific.js" ])
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fsLineFor( sOut, "s-eeeee1", "src/zspecific.js" ))
    .toMatch( / loads=1$/ );
  expect( fsLineFor( sOut, "s-eeeee1", "src/abroad.js" ))
    .toMatch( / loads=1$/ );
  const vsPath = fvsPathCandidate( sOut, "s-eeeee1" );
  expect( vsPath[ 0 ]).toBe( "src/zspecific.js" );
  expect( frScoreFor( sOut, "s-eeeee1", "src/zspecific.js" ))
    .toBeGreaterThan( frScoreFor( sOut, "s-eeeee1", "src/abroad.js" ));
});

// @proves s-kuxzw7
/* {#it-bhp207} */ test( "link-propose — of two candidates with equal counts, the one fewer "
  + "statements' proving tests touch scores higher", () => {
  const sDir = fsDirTree({
    "specs/delta.md": sSpecDelta,
    "src/ashared.js": "module.exports = 1;\n",
    "src/zalone.js": "module.exports = 1;\n",
    "test/both.test.js": fsTestLoading(
      "s-eeeee1", [ "ashared.js", "zalone.js" ]
    ),
    "test/shared.test.js": fsTestLoading( "s-eeeee2", [ "ashared.js" ])
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fsLineFor( sOut, "s-eeeee1", "src/zalone.js" ))
    .toMatch( / loads=1$/ );
  expect( fsLineFor( sOut, "s-eeeee1", "src/ashared.js" ))
    .toMatch( / loads=1$/ );
  expect( fvsPathCandidate( sOut, "s-eeeee1" )[ 0 ]).toBe( "src/zalone.js" );
});

// @proves s-wn8kvy
// @proves s-3iaiek
/* {#it-vbjepo} */ test( "link-propose — a direct load outranks an indirect one, and a "
  + "declared term outranks the same term merely named", () => {
  const sDir = fsDirTree({
    "specs/delta.md": sSpecDelta + "* {#s-eeeee3} Delta uses `fzRank`.\n",
    "src/aindirect.js": "module.exports = 1;\n",
    "src/zdirect.js": "module.exports = require( \"./aindirect.js\" );\n",
    "src/anamed.js": "module.exports = ( x ) => x.fzRank;\n",
    "src/zdeclared.js": "const fzRank = 1;\nmodule.exports = 2;\n",
    "test/direct.test.js": fsTestLoading( "s-eeeee1", [ "zdirect.js" ])
  });
  const sOut = faRun( sDir, []).sOut;
  expect( fsLineFor( sOut, "s-eeeee1", "src/zdirect.js" ))
    .toMatch( / loads=1$/ );
  expect( fsLineFor( sOut, "s-eeeee1", "src/aindirect.js" ))
    .toMatch( / reaches=1$/ );
  expect( fvsPathCandidate( sOut, "s-eeeee1" )[ 0 ]).toBe( "src/zdirect.js" );
  expect( fsLineFor( sOut, "s-eeeee3", "src/zdeclared.js" ))
    .toMatch( / defines=fzRank$/ );
  expect( fsLineFor( sOut, "s-eeeee3", "src/anamed.js" ))
    .toMatch( / names=fzRank$/ );
  expect( fvsPathCandidate( sOut, "s-eeeee3" )[ 0 ]).toBe( "src/zdeclared.js" );
});

// @proves s-fbr7pr
/* {#it-mbi45k} */ test( "link-propose — a file whose path holds whitespace is never a "
  + "candidate and is named once on stderr", () => {
  const sDir = fsDirBase({
    "src/my count.js": "const fzCount = 1;\nmodule.exports = fzCount;\n"
  });
  const aRun = faRun( sDir, []);
  expect( aRun.sOut ).not.toContain( "my count" );
  expect( aRun.sErr.split( "\n" ).filter(( s ) => s.includes( "my count" )))
    .toHaveLength( 1 );
});

// @proves s-wr76ai
// @proves s-ffxkxt
// @proves s-h6zcx6
// @proves s-n1ht3r
// @proves s-gizegg
/* {#it-z0nm2n} */ test( "link-propose — --evaluate ranks each linked statement's files as "
  + "if its own references were absent and reports how many rank within "
  + "1, 3 and 5", () => {
  const aasExtra = {
    "src/sum.js": "// @implements @@s-aaaaa1\n// @implements @@s-aaaaa3\n"
      + aasFileBase[ "src/sum.js" ],
    "src/unrelated.js": "// @implements @@s-aaaaa2\nmodule.exports = 1;\n",
    "src/count.js": "// @implements @@s-ccccc1\n"
      + "module.exports = \"fzCount\";\n"
  };
  [ 1, 2, 3, 4, 5, 6 ].forEach(( n ) => {
    aasExtra[ "src/a" + n + ".js" ] = "module.exports = \"fzCount\";\n";
  });
  const sDir = fsDirBase( aasExtra );
  const aRun = faRun( sDir, [ "--evaluate" ]);
  expect( aRun.z ).toBe( 0 );
  expect( aRun.sOut.split( "\n" )).toEqual([
    "s-aaaaa1  src/sum.js 1",
    "s-aaaaa2  src/unrelated.js missed",
    "s-aaaaa3  src/sum.js 1",
    "s-ccccc1  src/count.js 7",
    "Evaluated: 4 statements",
    "Top 1: 2 (50.0%)",
    "Top 3: 2 (50.0%)",
    "Top 5: 2 (50.0%)",
    "Missed: 1 (25.0%)",
    ""
  ]);
  const aBeta = faRun( sDir, [ "--evaluate", "specs/beta.md" ]);
  expect( aBeta.sOut.split( "\n" ).slice( 0, 2 )).toEqual([
    "s-ccccc1  src/count.js 7", "Evaluated: 1 statements"
  ]);
});

// @proves s-k5ttgk
// @proves s-u56cnv
// @proves s-x0jvzk
// @proves s-hydx73
/* {#it-kakong} */ test( "link-propose — proposal, --file and --evaluate runs write nothing "
  + "and no run starts a process", () => {
  const sDir = fsDirBase();
  fWriteMeasurement( sDir, { vaUnit: [], aFile: {}, vaRegion: []});
  const aBefore = faSnapshot( sDir );
  const vsName = [
    "spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync",
    "fork"
  ];
  const vxSpy = vsName.map(( sName ) => jest.spyOn( childProcess, sName ));
  jest.isolateModules(() => {
    const { fzMain } = require( "../scripts/link-propose.js" );
    [[], [ "specs/alpha.md" ], [ "--file", "src/sum.js" ], [ "--evaluate" ],
      [ "--tested-by" ]].forEach(( vsArg ) => fzMain(
      vsArg, sDir, () => {}, () => {}
    ));
  });
  vxSpy.forEach(( xSpy ) => {
    expect( xSpy ).not.toHaveBeenCalled();
    xSpy.mockRestore();
  });
  const aAfter = faSnapshot( sDir );
  Object.keys( aAfter ).forEach(( sPath ) => {
    if( !sPath.startsWith( "src/" )){
      expect([ sPath, aAfter[ sPath ]]).toEqual([ sPath, aBefore[ sPath ]]);
    }
  });
  const sDirRead = fsDirBase();
  const aRead = faSnapshot( sDirRead );
  [[], [ "--file", "src/sum.js" ], [ "--evaluate" ]].forEach(( vsArg ) => (
    faRun( sDirRead, vsArg )
  ));
  expect( faSnapshot( sDirRead )).toEqual( aRead );
});

// @proves s-8qvv6k
// @proves s-ner018
/* {#it-h9ez22} */ test( "link-propose — a missing or bad concord.json, an unknown spec, an "
  + "unknown implementation file and an unreadable confirm file exit "
  + "2", () => {
  const sDir = fsDirBase();
  [
    [ "specs/none.md" ], [ "--file", "src/none.js" ],
    [ "--file", "test/sum.test.js" ], [ "--apply", "none.txt" ]
  ].forEach(( vsArg ) => {
    const aRun = faRun( sDir, vsArg );
    expect([ vsArg, aRun.z, aRun.sOut ]).toEqual([ vsArg, 2, "" ]);
    expect( aRun.sErr ).toMatch( /^link-propose: / );
  });
  fs.writeFileSync( path.join( sDir, "concord.json" ), "{ nope" );
  expect( faRun( sDir, []).z ).toBe( 2 );
  fs.rmSync( path.join( sDir, "concord.json" ));
  const aMissing = faRun( sDir, []);
  expect( aMissing.z ).toBe( 2 );
  expect( aMissing.sErr ).toContain( "concord.json" );
  expect( fsText( sDir, "src/sum.js" )).toBe( aasFileBase[ "src/sum.js" ]);
});

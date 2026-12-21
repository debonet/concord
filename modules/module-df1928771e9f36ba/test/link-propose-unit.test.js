"use strict";

const fs = require( "fs" );
const path = require( "path" );
const childProcess = require( "child_process" );
const {
  sDirRepo, fsDirTree, faRun, fsDiagnostics, fvsSection, fWriteMeasurement,
  fvsCandidateLines, fsLineFor, fvsPathCandidate, fRemoveFixtures
} = require( "../../../test/link-propose-fixture.js" );
const { faFactsForFile } = require( "../scripts/link-propose-source.js" );
const { LoadGraph } = require( "../scripts/link-propose-evidence.js" );
const { faArgs, fWarnSpaced, fzExitForRefused } = require( "../scripts/link-propose.js" );

const sSpecAlpha = [
  "# Alpha", "", "## Sums", "",
  "* {#s-aaaaa1} Alpha adds two numbers with `fzSum`.",
  "* {#s-aaaaa2} Alpha doubles a number with `fzDouble`.",
  "* {#s-aaaaa3} Alpha never fails.", "", "## Page", "",
  "* {#s-bbbbb1} The page shows the `banner` class.", ""
].join( "\n" );

const sSpecBeta = [
  "# Beta", "", "## Rules", "",
  "* {#s-ccccc1} Beta keeps a `fzCount` of calls.", ""
].join( "\n" );

const aasFileBase = {
  "specs/alpha.md": sSpecAlpha,
  "specs/beta.md": sSpecBeta,
  "src/sum.js": [
    "\"use strict\";",
    "const { fzHelp } = require( \"./help.js\" );",
    "const fzSum = ( zA, zB ) => fzHelp( zA + zB );",
    "module.exports = { fzSum };", ""
  ].join( "\n" ),
  "src/help.js": [
    "\"use strict\";", "const fzHelp = ( z ) => z;",
    "module.exports = { fzHelp };", ""
  ].join( "\n" ),
  "src/double.js": [
    "\"use strict\";", "const fzDouble = ( z ) => z * 2;",
    "module.exports = { fzDouble };", ""
  ].join( "\n" ),
  "src/count.js": [
    "\"use strict\";", "let fzCount = 0;",
    "module.exports = { fzCount };", ""
  ].join( "\n" ),
  "src/page.css": ".banner { color: red; }\n",
  "src/unrelated.js": "module.exports = 1;\n",
  "test/sum.test.js": [
    "// @proves @@s-aaaaa1",
    "test( \"sums\", () => {",
    "  expect( require( \"../src/sum.js\" ).fzSum( 1, 2 )).toBe( 3 );",
    "});", ""
  ].join( "\n" ),
  "test/double.test.js": [
    "const { fzDouble } = require( \"../src/double.js\" );",
    "// @proves @@s-aaaaa2",
    "test( \"doubles\", () => {",
    "  expect( fzDouble( 2 )).toBe( 4 );", "});", ""
  ].join( "\n" ),
  "test/page.test.js": [
    "const fs = require( \"fs\" );",
    "// @proves @@s-bbbbb1",
    "test( \"page\", () => {",
    "  expect( fs.readFileSync( \"src/page.css\", \"utf8\" ))",
    "    .toContain( \"banner\" );", "});", ""
  ].join( "\n" )
};

const fsDirBase = ( aasExtra ) => fsDirTree({ ...aasFileBase, ...aasExtra });

const fvsIdContext = ( sOut ) => sOut.split( "\n" )
  .filter(( sLine ) => /^# [a-z]-[a-z0-9]{6} hash=/.test( sLine ))
  .map(( sLine ) => sLine.slice( 2, 10 ));

afterAll( fRemoveFixtures );

// @proves s-1harch
/* {#ut-2neylp} */ test( "link-propose names each whitespace path once", () => {
  const vsErr = [];
  fWarnSpaced({ vsPathImpl: [
    "src/has space.js", "src/has space.js", "src/plain.js", "src/other\tfile.js"
  ]}, ( sText ) => vsErr.push( sText ));
  expect( vsErr ).toEqual([
    "link-propose: src/has space.js is never proposed: its path holds whitespace\n",
    "link-propose: src/other\tfile.js is never proposed: its path holds whitespace\n"
  ]);
});

// @proves s-3smw7c
/* {#ut-rwrp3l} */ test( "link-propose exits nonzero exactly when a line was refused", () => {
  expect( fzExitForRefused( 0 )).toBe( 0 );
  expect( fzExitForRefused( 1 )).toBe( 1 );
  expect( fzExitForRefused( 12 )).toBe( 1 );
});

// @proves s-ebmvdj
/* {#ut-x26e4x} */ test( "link evidence does not load files of other languages", () => {
  const vaFile = [
    [ "src/page.css", '@import "./base.css"; .banner { color: red; }' ],
    [ "src/page.html", '<script src="./page.js"></script>' ],
    [ "src/page.rs", "use crate::base; mod page;" ],
    [ "src/page.json", '{ "import": "./page.js" }' ]
  ];

  for( const [ sPath, sText ] of vaFile ){
    expect( faFactsForFile( sPath, sText )).toMatchObject({
      vsSpecifier: [], vaLoad: [], vsLiteral: [], asDefine: new Set()
    });
  }
  expect( faFactsForFile( "src/broken.js", "import {" )).toMatchObject({
    vsSpecifier: [], vaLoad: [], vsLiteral: [], asDefine: new Set()
  });
});

// @proves s-x28dlo
/* {#ut-1aq94v} */ test( "script name evidence excludes comments but retains source text", () => {
  const sSource = [
    'const sVisible = "visible phrase";', "// hidden phrase", ""
  ].join( "\n" );
  const aFacts = faFactsForFile( "src/names.js", sSource );

  expect( aFacts.sCode ).toContain( "sVisible" );
  expect( aFacts.sCode ).toContain( "visible phrase" );
  expect( aFacts.sCode ).not.toContain( "hidden phrase" );
});

// @proves s-58lkl7
// @proves s-c744tt
// @proves s-zrgt7e
/* {#ut-9xgb38} */ test( "link-propose — the command under bin acts on the project in its "
  + "working directory", () => {
  const sDir = fsDirBase();
  const sPathBin = path.join( sDirRepo, "bin", "link-propose" );
  const sSource = fs.readFileSync( sPathBin, "utf8" );
  expect( fs.statSync( sPathBin ).mode & 0o111 ).not.toBe( 0 );
  expect( sSource.split( "\n" )[ 0 ]).toBe( "#!/usr/bin/env node" );

  const aRun = childProcess.spawnSync(
    sPathBin, [], { cwd: sDir, encoding: "utf8" }
  );
  expect( aRun.status ).toBe( 0 );
  expect( aRun.stdout ).toBe( faRun( sDir, []).sOut );
  expect( aRun.stderr ).toBe( "" );
  expect( aRun.stdout ).toContain( "src/sum.js" );

  const aBadArgs = childProcess.spawnSync(
    sPathBin, [ "--bogus" ], { cwd: sDir, encoding: "utf8" }
  );
  expect( aBadArgs.status ).toBe( 2 );
  expect( aBadArgs.stdout ).toBe( "" );
  expect( aBadArgs.stderr ).toMatch( /^usage: concord link-propose/ );
});

// @proves s-tlgm8e
/* {#ut-vocss7} */ test( "link-propose — --file prints every statement the file is a "
  + "candidate for, whatever its rank, with that file as the only "
  + "candidate line", () => {
  const sDir = fsDirBase();
  expect( fvsPathCandidate( faRun( sDir, [ "--top", "1" ]).sOut, "s-aaaaa1" ))
    .toEqual([ "src/sum.js" ]);
  const aRun = faRun( sDir, [ "--file", "src/help.js" ]);
  expect( aRun.z ).toBe( 0 );
  expect( fvsIdContext( aRun.sOut )).toEqual([ "s-aaaaa1" ]);
  expect( aRun.sOut.split( "\n" ).filter(( s ) => s.startsWith( "?" )))
    .toEqual([ fsLineFor( aRun.sOut, "s-aaaaa1", "src/help.js" )]);
  expect( faRun( sDir, [ "--file", "src/unrelated.js" ]).sOut )
    .not.toMatch( /^\?/m );
});

// @proves s-xtahx4
/* {#ut-9os4j7} */ test( "link-propose argument parser rejects unsupported argument sequences", () => {
  [
    [ "--bogus" ],
    [ "specs/alpha.md", "specs/beta.md" ],
    [ "--file", "src/sum.js", "specs/alpha.md" ],
    [ "specs/alpha.md", "--apply", "confirm.txt" ],
    [ "--tested-by", "--top", "2" ],
    [ "--evaluate", "--top", "2" ],
    [ "--apply", "confirm.txt", "--top", "2" ],
    [ "--top" ], [ "--top", "0" ], [ "--top", "two" ],
    [ "--file" ], [ "--apply" ]
  ].forEach(( vsArg ) => expect([ vsArg, faArgs( vsArg )]).toEqual([
    vsArg, null
  ]));
});

// @proves s-kb99wj
/* {#ut-mdgm6o} */ test( "link-propose — a load is a literal require, dynamic import, import "
  + "or export-from declaration, resolved as Node resolves it, a package "
  + "inside the project included", () => {
  const sDir = fsDirBase({
    "specs/gamma.md": [
      "# Gamma", "", "## Loads", "",
      "* {#s-ddddd1} Gamma loads its parts.", ""
    ].join( "\n" ),
    "src/la.js": "module.exports = 1;\n",
    "src/lb.mjs": "export const z = 1;\n",
    "src/lc.mjs": "export const z = 2;\n",
    "src/ld.mjs": "export const z = 3;\n",
    "src/pkgdir/package.json":
      "{ \"name\": \"fixpkg\", \"main\": \"main.js\" }\n",
    "src/pkgdir/main.js": "module.exports = 4;\n",
    "src/lnot.js": "module.exports = 5;\n",
    "test/gamma.test.js": [
      "import { z } from \"../src/lb.mjs\";",
      "export { z as zC } from \"../src/lc.mjs\";",
      "const sName = \"../src/lnot.js\";",
      "// @proves @@s-ddddd1",
      "test( \"loads\", async () => {",
      "  require( \"../src/la.js\" );",
      "  await import( \"../src/ld.mjs\" );",
      "  require( sName );",
      "  require( \"../src/lnot.js\", 2 );",
      "  require( \"fixpkg\" );", "});", ""
    ].join( "\n" )
  });
  fs.mkdirSync( path.join( sDir, "node_modules" ));
  fs.symlinkSync(
    path.join( sDir, "src", "pkgdir" ),
    path.join( sDir, "node_modules", "fixpkg" )
  );
  const sOut = faRun( sDir, [ "specs/gamma.md" ]).sOut;
  expect( fvsPathCandidate( sOut, "s-ddddd1" ).sort()).toEqual([
    "src/la.js", "src/lb.mjs", "src/lc.mjs", "src/ld.mjs",
    "src/pkgdir/main.js"
  ]);
  fvsCandidateLines( sOut, "s-ddddd1" ).forEach(( sLine ) => (
    expect( sLine ).toContain( " loads=1" )
  ));
  const sDirConditional = fsDirBase({
    "src/conditional/package.json": JSON.stringify({
      name: "conditional-pkg",
      exports: {
        ".": {
          import: "./import.mjs",
          require: "./require.cjs"
        }
      }
    }) + "\n",
    "src/conditional/import.mjs": "export const z = 5;\n",
    "src/conditional/require.cjs": "module.exports = 6;\n",
    "test/load.test.js": [
      'import "conditional-pkg";',
      'require( "conditional-pkg" );', ""
    ].join( "\n" )
  });
  fs.mkdirSync( path.join( sDirConditional, "node_modules" ));
  fs.symlinkSync(
    path.join( sDirConditional, "src", "conditional" ),
    path.join( sDirConditional, "node_modules", "conditional-pkg" )
  );
  const graph = new LoadGraph( sDirConditional, [], new Map());
  expect( Array.from( graph.fasLoad( "test/load.test.js" )).sort()).toEqual([
    "src/conditional/import.mjs", "src/conditional/require.cjs"
  ]);
});

// @proves s-x28dlo
/* {#ut-lc7a4p} */ test( "link-propose — names evidence percent-encodes whitespace, commas and "
  + "percent signs so it stays one proposal field", () => {
  const sDir = fsDirTree({
    "specs/terms.md": [
      "# Terms", "", "## Names", "",
      '* {#s-ddddd2} The file contains the phrase "rare phrase, 100%".', ""
    ].join( "\n" ),
    "src/rare.js": 'module.exports = "rare phrase, 100%";\n',
    "test/terms.test.js": [
      "// @proves @@s-ddddd2",
      'test( "phrase", () => { expect( true ).toBe( true ); });', ""
    ].join( "\n" )
  });
  const sLine = fsLineFor( faRun( sDir, []).sOut, "s-ddddd2", "src/rare.js" );
  expect( sLine ).toContain( "names=rare%20phrase%2C%20100%25" );
  expect( sLine ).not.toMatch( / names=[^ ]* [^ ]/ );
});

// @proves s-1ihvga
// @proves s-ae8jdy
// @proves s-577ckm
// @proves s-f19xqa
// @proves s-2m8vjr
/* {#ut-bh0h29} */ test( "link-propose — a proposal is plain text of context lines and "
  + "unconfirmed candidate lines, closed by a count line", () => {
  const sOut = faRun( fsDirBase(), []).sOut;
  const vsLine = sOut.replace( /\n$/, "" ).split( "\n" );
  vsLine.filter(( sLine ) => sLine.startsWith( "?" )).forEach(( sLine ) => {
    expect( sLine ).toMatch(
      /^\? s-[a-z0-9]{6} hash=[0-9a-f]{7} \S+ [01]\.\d\d(?: \S+)+$/
    );
    expect( sLine ).not.toMatch( /s-[a-z0-9]{6}@[0-9a-f]{7}/ );
  });
  expect( vsLine.filter(( s ) => s.startsWith( "?" )).length )
    .toBeGreaterThan( 0 );
  const nContext = vsLine.findIndex(( s ) => s.startsWith( "# s-aaaaa1 hash=" ));
  expect( vsLine[ nContext ]).toMatch( /^# s-aaaaa1 hash=[0-9a-f]{7} / );
  expect( vsLine[ nContext + 1 ]).toMatch( /^\? s-aaaaa1 hash=/ );
  expect( vsLine[ nContext + 2 ]).toMatch( /^\? s-aaaaa1 hash=/ );
  expect( vsLine[ nContext + 3 ]).toMatch( /^# s-aaaaa2 hash=/ );
  expect( vsLine[ vsLine.length - 1 ])
    .toBe( "# Proposals: 5 statements, 4 with candidates, 1 without" );
});

// @proves s-lnre2x
/* {#ut-z4gh4a} */ test( "link-propose — the first line names the measurement read, with its "
  + "granularity and revision, or says none was read", () => {
  const sDir = fsDirBase();
  expect( faRun( sDir, []).sOut.split( "\n" )[ 0 ])
    .toBe( "# coverage: none read" );
  fWriteMeasurement( sDir, { vaUnit: [], aFile: {}, vaRegion: []});
  expect( faRun( sDir, []).sOut.split( "\n" )[ 0 ])
    .toBe( "# coverage: test granularity, revision abc1234" );
});

// @proves s-2m8vjr
// @proves s-ibre86
// @proves s-48f05a
/* {#ut-2cgz9d} */ test( "link-propose — each statement opens with a context line giving its "
  + "id, hash, place, untested and none words and its whole text", () => {
  const sDir = fsDirTree({ ...aasFileBase });
  const sOut = faRun( sDir, []).sOut;
  const vsContext = sOut.split( "\n" ).filter(( s ) => /^# s-/.test( s ));
  expect( vsContext[ 0 ]).toMatch( new RegExp(
    "^# s-aaaaa1 hash=[0-9a-f]{7} specs/alpha.md:5 "
    + "Alpha adds two numbers with `fzSum`\\.$"
  ));
  expect( vsContext[ 2 ]).toMatch( new RegExp(
    "^# s-aaaaa3 hash=[0-9a-f]{7} specs/alpha.md:7 untested none "
    + "Alpha never fails\\.$"
  ));
  expect( vsContext[ 4 ]).toMatch(
    /^# s-ccccc1 hash=[0-9a-f]{7} specs\/beta.md:5 untested Beta keeps/
  );
});

"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { fzSplitParts } = require( "../../../test/migration-test-api.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-ca36ms
// @proves s-ukzuiq
// @proves s-j52fzc
// @proves s-5fldjm
// @proves s-iwko4c
// @proves s-4y7ukm
// @proves s-f023bd
/* {#ut-biyid2} */ test( "splits valid statements while preserving invalid lists and reports writes", () => {
  const sRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-split-command-unit-" )
  );
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fWriteConcord( sRoot, {
      name: "Split fixture",
      spec_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "specs", "src", "test" ],
      ignored_directories: [],
      record_file: "test/interactive-passes.jsonl"
    });
    const sPathSpec = path.join( sRoot, "specs", "split.md" );
    fs.writeFileSync( sPathSpec, [
      "# Part lists",
      "",
      "* {#s-split1 <arch parts=alpha,beta probe} A behavior.",
      "* {#s-? parts=alpha,beta} A placeholder stays unchanged.",
      "* {#s-split2 parts=Bad,beta} An invalid list stays unchanged.",
      ""
    ].join( "\n" ));
    const sCodeBefore = "// @implements s-split1@" + fsHashForText( "A behavior." )
      + "\nconst behavior = true;\n";
    const sPathCode = path.join( sRoot, "src", "feature.js" );
    fs.writeFileSync( sPathCode, sCodeBefore );
    const sPathTest = path.join( sRoot, "test", "feature.test.js" );
    fs.writeFileSync( sPathTest, [
      "// @proves s-split1 part=alpha",
      "test( \"alpha behavior\", () => {} );",
      ""
    ].join( "\n" ));

    const aContext = faContextModel( sRoot );
    expect( aContext.sProblem ).toBeNull();
    const vaOut = [];
    const vaErr = [];
    const cExit = fzSplitParts( aContext.reader,
      ( sText ) => vaOut.push( sText ), ( sText ) => vaErr.push( sText ));

    expect( cExit ).toBe( 1 );
    const vsOutput = vaOut.join( "" ).trim().split( "\n" );
    expect( vsOutput ).toHaveLength( 4 );
    expect( vsOutput ).toEqual(expect.arrayContaining([
      expect.stringMatching( /^specs\/split\.md:\d+  s-[a-z0-9]{6}  s-split1  alpha$/ ),
      expect.stringMatching( /^specs\/split\.md:\d+  s-[a-z0-9]{6}  s-split1  beta$/ ),
      "src/feature.js:1  s-split1  by hand",
      expect.stringMatching( /^test\/feature\.test\.js:1  s-split1 -> s-[a-z0-9]{6}$/ )
    ]));
    const asId = new Set( vsOutput.slice( 0, 2 ).map(( sLine ) => (
      sLine.split( " " )[ 2 ]
    )));
    expect( asId.size ).toBe( 2 );
    const sAlphaId = vsOutput.find(( sLine ) => sLine.endsWith( " alpha" ))
      .split( " " )[ 2 ];
    expect( fs.readFileSync( sPathTest, "utf8" )).toBe([
      "// @proves " + sAlphaId,
      "test( \"alpha behavior\", () => {} );",
      ""
    ].join( "\n" ));
    expect( vaErr.join( "" )).toContain( "on a placeholder" );
    expect( vaErr.join( "" )).toContain( "not two or more distinct labels" );
    const sAfter = fs.readFileSync( sPathSpec, "utf8" );
    expect( sAfter ).toContain( "* {#s-split1 <arch probe} A behavior." );
    expect( sAfter ).toMatch( /\{#s-[a-z0-9]{6} surface=alpha probe\}/ );
    expect( sAfter ).toMatch( /\{#s-[a-z0-9]{6} surface=beta probe\}/ );
    expect( sAfter ).toContain( "* {#s-? parts=alpha,beta} A placeholder stays unchanged." );
    expect( sAfter ).toContain(
      "* {#s-split2 parts=Bad,beta} An invalid list stays unchanged."
    );
    expect( fs.readFileSync( sPathCode, "utf8" )).toBe( sCodeBefore );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-gy5mqc
/* {#ut-flud8t} */ test( "does not write or emit output when nothing is eligible to split", () => {
  const sRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-split-command-noop-unit-" )
  );
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fWriteConcord( sRoot, {
      name: "Split no-op fixture",
      spec_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "specs", "test" ],
      ignored_directories: [],
      record_file: "test/interactive-passes.jsonl"
    });
    const sPathSpec = path.join( sRoot, "specs", "plain.md" );
    const sBefore = "# Plain spec\n\n* {#s-plain1} An ordinary statement.\n";
    fs.writeFileSync( sPathSpec, sBefore );

    const aContext = faContextModel( sRoot );
    expect( aContext.sProblem ).toBeNull();
    const vaOut = [];
    const vaErr = [];
    expect( fzSplitParts( aContext.reader,
      ( sText ) => vaOut.push( sText ), ( sText ) => vaErr.push( sText )
    )).toBe( 0 );
    expect( vaOut.join( "" )).toBe( "" );
    expect( vaErr.join( "" )).toBe( "" );
    expect( fs.readFileSync( sPathSpec, "utf8" )).toBe( sBefore );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-rlipti
/* {#ut-0ha4pj} */ test( "exits successfully after processing only valid part lists", () => {
  const sRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-split-command-valid-unit-" )
  );
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fWriteConcord( sRoot, {
      name: "Valid split fixture",
      spec_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "specs", "src", "test" ],
      ignored_directories: []
    });
    const sPathSpec = path.join( sRoot, "specs", "split.md" );
    fs.writeFileSync( sPathSpec, [
      "# Valid part list",
      "",
      "* {#s-valid1 <arch parts=alpha,beta probe} A behavior.",
      ""
    ].join( "\n" ));
    const sPathCode = path.join( sRoot, "src", "feature.js" );
    fs.writeFileSync( sPathCode,
      "// @implements s-valid1@" + fsHashForText( "A behavior." )
        + "\nconst behavior = true;\n"
    );

    const aContext = faContextModel( sRoot );
    expect( aContext.sProblem ).toBeNull();
    const vaOut = [];
    const vaErr = [];
    expect( fzSplitParts( aContext.reader,
      ( sText ) => vaOut.push( sText ), ( sText ) => vaErr.push( sText )
    )).toBe( 0 );
    expect( vaErr.join( "" )).toBe( "" );
    expect( vaOut.join( "" )).toContain( "  alpha\n" );
    expect( vaOut.join( "" )).toContain( "  beta\n" );
    expect( fs.readFileSync( sPathSpec, "utf8" )).toMatch(
      /surface=alpha[\s\S]*surface=beta/
    );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );

const {
  sPathConcord: sPathScript, fzCleanCache,
  fWriteConcord, fsWithoutConcordTiming
} = require(
  "./concord-fixture.js"
);
const { faModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/relationship-index.js" );
const { faContextModel } = require(
  "../modules/module-df1928771e9f36ba/project-index/scripts/project-relationship-context.js"
);
const { IdMinter } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/artifact-id-minting.js" );
const { fvaTestIdentityBad } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/test-identity-analysis.js" );
const { fvaNoUnitCoverage } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/unit-coverage-analysis.js" );
const { fsCompletenessLine } = require( "../modules/module-df1928771e9f36ba/scripts/diagnostic-completeness.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "concord-fixture-" + process.pid
);

const faReaderForFixture = ( aConfig ) => {
  const aReader = faContextModel(
    sDirFixture, { bUseParseCache: false }
  ).reader;
  Object.assign( aReader.aConfig, aConfig );
  return aReader;
};

const sSpecAlpha = [
  "# Alpha",
  "",
  "Some prose naming `alpha-not-a-case-id` in passing.",
  "",
  "A rule that is fenced. REQUIRED —",
  "`alpha-beta-delta`: the rule holds.",
  "",
  "## Required cases",
  "",
  "* `alpha-beta-gamma` — the bullet case holds.",
  "",
  "## Error Handling",
  "",
  "* `alpha-after-section-id` — not a case, outside the section.",
  ""
].join( "\n" );

const sSpecBeta = [
  "# Beta",
  "",
  "## Required Cases — the beta rules",
  "",
  "* **`beta-bold-case-id`.** The bold bullet case holds.",
  ""
].join( "\n" );

const sTestCarrying = [
  "// @spec specs/alpha.md",
  "// @spec specs/beta/beta.md",
  "describe( \"alpha-beta-gamma — the bullet case\", () => {",
  "  test( \"holds\", () => {} );",
  "} );",
  "test( \"alpha-beta-epsilon — names no listed case\", () => {} );",
  "test( \"plain words lead this name\", () => {} );",
  "test( \x60beta-bold-case-id: the bold case\x60, () => {} );",
  ""
].join( "\n" );

const sSpecGamma = [
  "# Gamma",
  "",
  "## Required cases",
  "",
  "* `gamma-each-table-id` — a table-driven case holds.",
  "* `gamma-quoted-lead-id` — a case whose name quotes its id holds.",
  ""
].join( "\n" );

const sTestGamma = [
  "// @spec specs/gamma.md",
  "test.each([",
  "  [ \"a (paren\", 1 ],",
  "  [ \"b\", 2 ]",
  "])( \"gamma-each-table-id (%s): holds\", () => {} );",
  "it( \"`gamma-quoted-lead-id`: holds\", () => {} );",
  ""
].join( "\n" );

const fWriteFixture = ( sPathRel, sBody ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sBody );
};

const faRun = ( vsArg, sDirCwd, aOptions = {}) => {
  const sCwd = sDirCwd || sDirFixture;
  if( !aOptions.bSkipClean ){
    fzCleanCache( sCwd );
  }
  const vsCommandArg = vsArg;
  const sIntegrityPath = path.join( sCwd, ".concord", "specification-hashes.json" );
  if( !aOptions.bSkipIntegrityBootstrap
    && vsCommandArg[ 0 ] !== "remap" && !fs.existsSync( sIntegrityPath )){
    const vaSource = [];
    const fSnapshot = ( sDir ) => fs.readdirSync( sDir, { withFileTypes: true })
      .forEach(( aEntry ) => {
        const sPath = path.join( sDir, aEntry.name );
        if( aEntry.isDirectory() ){
          if( aEntry.name !== ".concord" ){ fSnapshot( sPath ); }
          return;
        }
        const sRel = path.relative( sCwd, sPath );
        if( sRel !== path.join( ".concord", "specification-hashes.json" )){
          vaSource.push([ sRel, fs.readFileSync( sPath ) ]);
        }
      });
    fSnapshot( sCwd );
    spawnSync(
      process.execPath, [ sPathScript, "remap" ],
      { cwd: sCwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    );
    vaSource.forEach(([ sRel, sContents ]) => {
      const sPath = path.join( sCwd, sRel );
      fs.mkdirSync( path.dirname( sPath ), { recursive: true });
      fs.writeFileSync( sPath, sContents );
    });
    fzCleanCache( sCwd );
  }
  const aResult = spawnSync(
    process.execPath,
    [ sPathScript ].concat( vsCommandArg ),
    { cwd: sCwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aResult.status,
    sOut: aResult.stdout + fsWithoutConcordTiming( aResult.stderr ),
    sStdout: aResult.stdout
  };
};

const sPathSpecRel = path.join( "specs", "alpha.md" );

beforeEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  fWriteFixture( sPathSpecRel, sSpecAlpha );
  fWriteFixture( path.join( "specs", "beta", "beta.md" ), sSpecBeta );
  fWriteFixture( path.join( "specs", "gamma.md" ), sSpecGamma );
  fWriteFixture( path.join( "test", "gamma.test.js" ), sTestGamma );
  fWriteFixture( path.join( "test", "alpha.test.js" ), sTestCarrying );
});

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

const sTestPlainNames = [
  "// @spec specs/alpha.md",
  "// @spec specs/beta/beta.md",
  "describe( \"a block of plain words\", () => {",
  "  test( \"holds\", () => {} );",
  "} );",
  "test( \"a second plain name\", () => {} );",
  "test( \"plain words lead this name\", () => {} );",
  "test( \x60a third plain name\x60, () => {} );",
  ""
].join( "\n" );

const sTestKebabModel = [
  "// @spec specs/gamma.md",
  "test( \"claude-opus-4-8 maps to its window\", () => {} );",
  "test( \"legacy-name-here — an unrelated old name\", () => {} );",
  "it( \"gamma-each-table-id, gamma-quoted-lead-id: both\", () => {} );",
  ""
].join( "\n" );

const sTestPlainModel = [
  "// @spec specs/gamma.md",
  "test( \"a model maps to its window\", () => {} );",
  "test( \"an unrelated old name\", () => {} );",
  "it( \"both of them\", () => {} );",
  ""
].join( "\n" );

const fvaRunForNames = ( sTestAlpha, sTestModel ) => {
  fWriteFixture( path.join( "test", "alpha.test.js" ), sTestAlpha );
  fWriteFixture( path.join( "test", "model.test.js" ), sTestModel );
  return [ [ "diagnostics" ], [ "diagnostics", sPathSpecRel ],
    [ "diagnostics", path.join( "specs", "gamma.md" ) ] ]
    .map(( vsArg ) => faRun( vsArg ));
};

const reNameList = /case ids?|orphan|kebab|carried|listing spec/i;

describe( "test names carry nothing", () => {
  // @proves s-62b8ec
  // @proves s-ns2gme
  // @proves s-l9g0ah
  /* {#it-brbxfb} */ test( "kebab-case, backticked and comma-run names beside a Required list "
    + "give the same output and exit as plain names, PAIRED with those "
    + "plain names", () => {
    const vaRunKebab = fvaRunForNames( sTestCarrying, sTestKebabModel );
    const vaRunPlain = fvaRunForNames( sTestPlainNames, sTestPlainModel );
    vaRunKebab.forEach(( aRun, n ) => {
      expect( aRun.sOut ).toBe( vaRunPlain[ n ].sOut );
      expect( aRun.cExit ).toBe( vaRunPlain[ n ].cExit );
      expect( aRun.sOut ).not.toMatch( reNameList );
      expect( aRun.sOut ).not.toMatch( /alpha-beta|claude-opus|legacy-name/ );
    });
    expect( vaRunKebab.map(( aRun ) => aRun.cExit )).toEqual([ 0, 0, 0 ]);
  });
});

describe( "a spec path", () => {
  /* {#it-z8cfb7} */ test( "given absolute is the same spec as given relative", () => {
    const aRunRel = faRun( [ "diagnostics", sPathSpecRel ] );
    const aRunAbs = faRun( [ "diagnostics", path.join( sDirFixture, sPathSpecRel ) ] );
    expect( aRunAbs.sOut ).toBe( aRunRel.sOut );
    expect( aRunAbs.cExit ).toBe( aRunRel.cExit );
  });

  // @proves s-1fwxnq
  /* {#it-0sj1jf} */ test( "that does not exist exits non-zero", () => {
    const aRun = faRun( [ "diagnostics", path.join( "specs", "absent.md" ) ] );
    expect( aRun.cExit ).not.toBe( 0 );
  });
});

describe( "unterminated test syntax", () => {
  // @proves s-cwbb50
  /* {#it-vmvsre} */ test( "a test name with no closing quote is scanned without inventing a name", () => {
    fWriteFixture( path.join( "test", "unterminated-name.test.js" ), [
      "// @spec specs/alpha.md",
      "test( \"alpha-beta-gamma — an unterminated name, () => {} );",
      ""
    ].join( "\n" ));
    const aRun = faRun(["diagnostics"]);
    expect( aRun.cExit ).toBe( 0 );
    expect( aRun.sOut ).not.toContain( "unterminated name" );
  });

  // @proves s-k9c32y
  /* {#it-63rc3z} */ test( "an unterminated bracket group is masked through end of test source", () => {
    fWriteFixture( path.join( "test", "unterminated-group.test.js" ), [
      "// @spec specs/alpha.md",
      "test.each([ [ \"alpha-beta-gamma\", 1 ] )( \"table case\", () => {} );",
      "test( \"this follows the unclosed group\", () => {} );",
      ""
    ].join( "\n" ));
    const aRun = faRun(["diagnostics"]);
    expect( aRun.cExit ).toBe( 0 );
    expect( aRun.sOut ).not.toContain( "this follows the unclosed group" );
  });
});

describe( "tree entries and worklist paths", () => {
  // @proves s-2l6ys1
  /* {#it-zej257} */ test( "implementation file paths are sorted and non-file entries are ignored", () => {
    fWriteFixture( "src/z.js", "const z = 1;\n" );
    fWriteFixture( "src/a.js", "const a = 1;\n" );
    fs.symlinkSync( "/dev/null", path.join( sDirFixture, "src", "special" ));
    const reader = faReaderForFixture({
      vsLanguage: [ "javascript" ], vsDirRead: [ "src" ],
      vsDirIgnored: [], vaSuite: []
    });
    expect( reader.fsKind( "src/special" )).toBeNull();
    expect( reader.fvsPathFile( "src" )).toEqual([ "src/a.js", "src/z.js" ]);
    expect( faModel({ vaSpec: [], vaTest: [] }).vaCodeRef ).toEqual([]);
  });

  // @proves s-2l6ys1
  /* {#it-ozztbt} */ test( "implementation file discovery rejects unreadable, unsupported and unstatable paths", () => {
    fWriteFixture( "src/read.txt", "#!/bin/bash\n" );
    fWriteFixture( "src/unsupported.txt", "ordinary text\n" );
    const reader = faReaderForFixture({
      vsLanguage: [ "bash" ], vsDirRead: [ "src" ], vsDirIgnored: [],
      vaSuite: [], dirs_specs: [ "specs" ], dirs_intents: [],
      dirs_guidance: []
    });
    const fOpenSync = fs.openSync;
    const aOpen = jest.spyOn( fs, "openSync" ).mockImplementation(( sPath, ...vaArg ) => (
      path.basename( sPath ) === "read.txt"
        ? (() => { throw new Error( "simulated unreadable source" ); })()
        : fOpenSync( sPath, ...vaArg )
    ));
    try{
      expect( reader.faFilesRead().vaGuided ).toEqual([]);
    }
    finally {
      aOpen.mockRestore();
    }

    fWriteFixture( "src/readable", "#!/bin/bash\necho ready\n" );
    fs.chmodSync( path.join( sDirFixture, "src/readable" ), 0o755 );
    const fStatSync = fs.statSync;
    const aStat = jest.spyOn( fs, "statSync" ).mockImplementation(( sPath, ...vaArg ) => (
      path.resolve( sPath ) === path.join( sDirFixture, "src/readable" )
        ? (() => { throw new Error( "simulated stat race" ); })()
        : fStatSync( sPath, ...vaArg )
    ));
    try{
      expect( reader.faFilesRead().vaGuided ).toEqual([]);
    }
    finally {
      aStat.mockRestore();
    }
  });

  // @proves s-j8ahje
  // @proves s-rrjuyz
  /* {#it-b3gw0p} */ test( "collection targets report child declaration and spec-directory problems", () => {
    fWriteConcord( sDirFixture );
    fs.mkdirSync( path.join( sDirFixture, "packages", "alpha", "other" ),
      { recursive: true });
    fWriteConcord( path.join( sDirFixture, "packages", "alpha" ), {
      spec_directories: [ "other" ]
    });
    const aReader = faReaderForFixture({
      dirs_specs: [ "specs" ], vsDirIgnored: []
    });
    expect( aReader.fvaSpecCollection( "packages/*/specs/" )).toEqual({
      vsPath: [],
      sReason: "child project does not declare the collection spec directory"
    });

    fs.rmSync( path.join( sDirFixture, "packages", "alpha" ), {
      recursive: true, force: true
    });
    fs.mkdirSync( path.join( sDirFixture, "packages", "alpha", "specs" ),
      { recursive: true });
    fWriteConcord( path.join( sDirFixture, "packages", "alpha" ));
    expect( aReader.fvaSpecCollection( "packages/*/specs/" )).toEqual({
      vsPath: [],
      sReason: "matched child project has no .md spec file"
    });
  });

  // @proves s-khw3hm
  /* {#it-87es18} */ test( "recording a check also validates its spec pointer targets", () => {
    fWriteFixture( "specs/pointers.md", [
      "# Pointer targets",
      "",
      "## API",
      "",
      "* {#p-abc123 >specs/missing.md} Points to an absent spec.",
      "* {#i-check1 >src/a.js} **Do:** open it. **Look for:** a box.",
      ""
    ].join( "\n" ));
    const aRun = faRun([ "query", "--pass", "i-check1" ]);
    expect( aRun.cExit ).toBe( 0 );
  });
});

describe( "motive supersession metadata", () => {
  const fModelForSupersession = ( vaMotive, vaSupersession ) => {
    const maNewForOld = new Map( vaSupersession.map(( aEntry ) => [
      aEntry.superseded, aEntry.by
    ]));
    const sText = vaMotive.map(( sId ) => (
      `> {#${sId}${maNewForOld.has( sId )
        ? " superseded-by=" + maNewForOld.get( sId ) : ""}} ${sId}\n`
    )).join( "" );
    return faModel({
      sDirRoot: sDirFixture,
      vaSpec: [{ sPath: "intent/supersession.md", sText }],
      vaTest: []
    });
  };

  // @proves s-06hocw
  // @proves s-m46ilp
  // @proves s-bzlx4r
  // @proves s-sxksqw
  /* {#it-x0ohf0} */ test( "valid chains resolve directly and retain their terminal motive", () => {
    const aModel = fModelForSupersession(
      [ "m-aaaaaa", "m-bbbbbb", "m-cccccc" ], [
        { superseded: "m-aaaaaa", by: "m-bbbbbb" },
        { superseded: "m-bbbbbb", by: "m-cccccc" }
      ]
    );
    expect( aModel.vaSupersession.map(( aEntry ) => [
      aEntry.sOld, aEntry.sNew
    ])).toEqual([
      [ "m-aaaaaa", "m-bbbbbb" ], [ "m-bbbbbb", "m-cccccc" ]
    ]);
    expect( aModel.vaSupersessionBad ).toEqual([]);
  });

  // @proves s-bzlx4r
  // @proves s-sxksqw
  /* {#it-gaoaym} */ test( "invalid, ambiguous and cyclic motive references are rejected", () => {
    const aMalformed = faModel({
      sDirRoot: sDirFixture,
      vaSpec: [{ sPath: "intent/supersession.md",
        sText: "> {#m-aaaaaa superseded-by=m-?} Blue\n" }],
      vaTest: []
    });
    expect( aMalformed.vaSupersessionBad[ 0 ].sReason ).toMatch( /superseded-by/ );

    const aUnresolved = fModelForSupersession(
      [ "m-aaaaaa" ], [{ superseded: "m-aaaaaa", by: "m-ffffff" }]
    );
    expect( aUnresolved.vaSupersession ).toEqual([]);
    expect( aUnresolved.vaSupersessionBad[ 0 ].sReason )
      .toMatch( /replacement motive does not resolve/ );

    const aSelf = fModelForSupersession(
      [ "m-aaaaaa" ], [{ superseded: "m-aaaaaa", by: "m-aaaaaa" }]
    );
    expect( aSelf.vaSupersessionBad[ 0 ].sReason )
      .toMatch( /cannot supersede itself/ );

    const aNonMotive = fModelForSupersession(
      [ "m-aaaaaa", "s-bbbbbb" ], [
        { superseded: "m-aaaaaa", by: "s-bbbbbb" }
      ]
    );
    expect( aNonMotive.vaSupersessionBad[ 0 ].sReason )
      .toMatch( /replacement reference is not a motive/ );

    const aAmbiguous = fModelForSupersession(
      [ "m-aaaaaa", "m-aaaaaa", "m-bbbbbb" ], [
        { superseded: "m-aaaaaa", by: "m-bbbbbb" }
      ]
    );
    expect( aAmbiguous.vaSupersessionBad[ 0 ].sReason )
      .toMatch( /superseded motive is ambiguous/ );

    const aDuplicate = faModel({
      sDirRoot: sDirFixture,
      vaSpec: [{ sPath: "intent/supersession.md", sText:
        "> {#m-aaaaaa superseded-by=m-bbbbbb superseded-by=m-cccccc} Blue\n"
          + "> {#m-bbbbbb} Red\n> {#m-cccccc} Green\n"
      }],
      vaTest: []
    });
    expect( aDuplicate.vaSupersession ).toEqual([]);
    expect( aDuplicate.vaSupersessionBad ).toHaveLength( 1 );

    const aCycle = fModelForSupersession(
      [ "m-aaaaaa", "m-bbbbbb", "m-cccccc" ], [
        { superseded: "m-aaaaaa", by: "m-bbbbbb" },
        { superseded: "m-bbbbbb", by: "m-cccccc" },
        { superseded: "m-cccccc", by: "m-bbbbbb" }
      ]
    );
    expect( aCycle.vaSupersession ).toEqual([]);
    expect( aCycle.vaSupersessionBad ).toHaveLength( 3 );
    const aWrongType = faModel({
      sDirRoot: sDirFixture,
      vaSpec: [{ sPath: "intent/supersession.md", sText:
        "* {#s-aaaaaa superseded-by=m-bbbbbb} A statement.\n* {#m-bbbbbb} Red\n"
      }],
      vaTest: []
    });
    expect( aWrongType.vaSupersessionBad[ 0 ].sReason ).toMatch( /only be carried by a motive/ );
    fWriteFixture( "specs/supersession.md",
      "> {#m-bad001 superseded-by=m-missing} Blue\n" );
    const aGate = faRun([ "validate" ]);
    expect( aGate.cExit ).not.toBe( 0 );
    expect( aGate.sOut ).toMatch( /\(37\).*specs\/supersession\.md/ );
  });

  // @proves s-2xqt09
  // @proves s-g5pdw8
  /* {#it-casgad} */ test( "validation requires removing obsolete specs and addressing their links", () => {
    fs.rmSync( sDirFixture, { recursive: true, force: true });
    fWriteConcord( sDirFixture, {
      spec_directories: [ "specs" ],
      intent_directories: [ "intent" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "src", "test" ],
      ignored_directories: [ "node_modules" ]
    });
    const sOldSpecText = "Make it blue.";
    const sNewSpecText = "Make it red.";
    fWriteFixture( "intent/motives.md", [
      "> {#m-old001 superseded-by=m-new001} Make it blue.",
      "> {#m-new001} Make it red.", ""
    ].join( "\n" ));
    fWriteFixture( "specs/old.md", fsSpecStmt( "Old", [
      `* {#s-spec01 <m-old001@${fsHash( sOldSpecText )}} ${sOldSpecText}`
    ], true ));
    const fWriteLinks = ( sId, sHash, sOwnerPath ) => {
      fWriteFixture( "src/service.js", [
        `// @implements ${sId}@${sHash}`,
        "// @tested-by #ut-unit01",
        "module.exports = true;", ""
      ].join( "\n" ));
      fWriteFixture( "test/service.test.js", [
        `// @spec ${sOwnerPath}`,
        fsLink( sId, sHash ),
        "/* {#ut-unit01} */ test( \"service behavior\", () => {} );", ""
      ].join( "\n" ));
    };
    fWriteLinks( "s-spec01", fsHash( sOldSpecText ), "specs/old.md" );
    const aObsolete = faRun([ "validate" ]);
    expect( aObsolete.cExit ).toBe( 1 );
    expect( aObsolete.sOut ).toMatch( /\(44\) specs\/old\.md/ );
    const aGate = faRun([ "validate" ]);
    expect( aGate.cExit ).toBe( 1 );
    expect( aGate.sOut ).toMatch( /\(44\) specs\/old\.md/ );

    fs.unlinkSync( path.join( sDirFixture, "specs", "old.md" ));
    const aDangling = faRun([ "validate" ]);
    expect( aDangling.cExit ).toBe( 1 );
    expect( aDangling.sOut ).toMatch( /\(8\).*s-spec01/ );
    expect( aDangling.sOut ).toMatch( /\(33\).*s-spec01/ );

    fWriteFixture( "specs/new.md", fsSpecStmt( "New", [
      `* {#s-spec02 <m-new001@${fsHash( sNewSpecText )}} ${sNewSpecText}`
    ], true ));
    fWriteLinks( "s-spec02", fsHash( sNewSpecText ), "specs/new.md" );
    faRun([ "remap" ]);
    const aRetargeted = faRun([ "validate" ]);
    expect( aRetargeted.cExit ).toBe( 1 );
    expect( aRetargeted.sOut ).not.toMatch( /\(8\).*s-spec02/ );
    expect( aRetargeted.sOut ).toContain( "no accepted module map" );
    expect( aRetargeted.sOut ).toContain( "project declares no runtime coverage" );
  });

  // @proves s-nx9ksh
  /* {#it-ntlra4} */ test( "supersession query reports the full chain and current terminal motive", () => {
    fWriteFixture( "specs/supersession.md", [
      "> {#m-vv0001 superseded-by=m-vv0002} Blue behavior.",
      "> {#m-vv0002 superseded-by=m-vv0003} Red behavior.",
      "> {#m-vv0003} Green behavior.",
      "* {#s-vv0004} A specification statement.",
      ""
    ].join( "\n" ));
    const aRun = faRun([ "query", "--supersession", "m-vv0001" ]);
    assert.strictEqual( aRun.cExit, 0, aRun.sOut );
    expect( aRun.sStdout ).toContain( "m-vv0001  specs/supersession.md:1  superseded by  m-vv0002" );
    expect( aRun.sStdout ).toContain( "m-vv0002  specs/supersession.md:2  superseded by  m-vv0003" );
    expect( aRun.sStdout ).toContain( "current motive: m-vv0003  specs/supersession.md:3" );
    const aOld = faRun([ "query", "--sid", "m-vv0001" ]);
    const aNew = faRun([ "query", "--root", "m-vv0002" ]);
    expect( aOld.sStdout ).toContain( "superseded by  m-vv0002" );
    expect( aNew.sStdout ).toContain( "supersedes  m-vv0001" );
    const aWrongType = faRun([ "query", "--supersession", "s-vv0004" ]);
    expect( aWrongType.cExit ).not.toBe( 0 );
    expect( aWrongType.sOut ).toMatch( /is a line of type statement/ );
  });
});

const fWriteTree = ( asBodyForPath ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  const asBody = { ...asBodyForPath };
  const asStatement = new Map();
  Object.entries( asBody ).filter(([ sPath, sText ]) => (
    sPath.startsWith( "specs/" ) && /Statement ids: complete/.test( sText )
  )).forEach(([ sPath, sText ]) => {
    sText.split( "\n" ).forEach(( sLine ) => {
      const vsMarker = sLine.match(
        /^\s*\*\s+\{#(s-[a-z0-9]{6})(?: [^}]*)?\}\s*(.*)$/
      );
      if( vsMarker !== null ){
        asStatement.set( vsMarker[ 1 ], fsHash( vsMarker[ 2 ].trim()));
      }
    });
  });
  const amTestsForStatement = new Map();
  Object.entries( asBody ).filter(([ sPath ]) => (
    /(?:^|\/)test\/.*\.test\.[cm]?js$/.test( sPath )
  )).forEach(([ sPath, sText ]) => {
    Array.from( sText.matchAll(
      /^\s*\/\/ @proves (s-[a-z0-9]{6})\s*$/gm
    ))
      .filter(( vsLink ) => asStatement.has( vsLink[ 1 ]))
      .forEach(( vsLink ) => {
        const vsPath = amTestsForStatement.get( vsLink[ 1 ]) || [];
        amTestsForStatement.set( vsLink[ 1 ], vsPath.concat( sPath ));
      });
  });
  if( amTestsForStatement.size > 0 ){
    const vsCode = Array.from( amTestsForStatement.keys()).map(( sId ) => (
      "// @implements " + sId
    ));
    const vsTests = Array.from( new Set(
      Array.from( amTestsForStatement.values()).flat()
    )).map(( sPath ) => "// @tested-by " + sPath );
    asBody[ "src/concord-fixture.js" ] = vsCode.concat( vsTests )
      .concat([ "const fixture = true;", "" ]).join( "\n" );
  }
  Object.entries( asBody ).forEach(( [ sPathRel, sBody ] ) => (
    fWriteFixture( sPathRel, sBody )
  ));
};

const fvsIdInSection = ( sOut, sTitle ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( sLine ) => sLine.startsWith( sTitle ));
  if( nStart < 0 ){ return null;}
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nStart && !sLine.startsWith( "  " )
  ));
  return vsLine.slice( nStart + 1, nEnd )
    .map(( sLine ) => sLine.trim().split( /\s+/ )[ 0 ])
    .sort();
};

const sPathSpecMarker = path.join( "specs", "marker.md" );
const sPathTestMarker = path.join( "test", "marker.test.js" );

const fsSpecMarker = ( vsBullet, sLineRequired ) => [
  "# Marker",
  "",
  "Statement ids: complete",
  "",
  "## API",
  "",
  "* {#s-mkaaa0} The marker rule holds.",
  "",
  sLineRequired,
  ""
].concat( vsBullet, [ "" ]).join( "\n" );

const vsBulletMarkerLead = [
  "* {#s-mkaaa1} `marker-plain-lead-id` — the plain case holds.",
  "* {#s-mkaaa2 <arch} `marker-root-lead-id` — the root case holds.",
  "* {#s-mkaaa3} **`marker-bold-lead-id`.** The bold case holds."
];

const fsTestMarker = () => [ "// @spec specs/marker.md" ].concat(
  [
    [ "s-mkaaa0", "The marker rule holds." ],
    [ "s-mkaaa1", "`marker-plain-lead-id` — the plain case holds." ],
    [ "s-mkaaa2", "`marker-root-lead-id` — the root case holds." ],
    [ "s-mkaaa3", "**`marker-bold-lead-id`.** The bold case holds." ]
  ].map(( t ) => fsLink( t[ 0 ], fsHash( t[ 1 ]))),
  [ "test( \"proves every marker rule\", () => {} );", "" ]
).join( "\n" );

describe( "a bullet under a Required heading", () => {
  // @proves s-ilmml1
  // @proves s-b1flmr
  /* {#it-dsrdgm} */ test( "is an ordinary statement whose marker covers the backticked token, "
    + "PAIRED with an unmarked one, a completeness failure", () => {
    [ "## Required cases", "### Required: the manager", "Required cases:" ]
      .forEach(( sLineRequired ) => {
        fWriteTree({
          [ sPathSpecMarker ]: fsSpecMarker(
            vsBulletMarkerLead, sLineRequired
          ),
          [ sPathTestMarker ]: fsTestMarker()
        });
        const aRun = faRun( [ "diagnostics", sPathSpecMarker ]);
        expect( fvsLineInSection( aRun.sOut, sTitleComplete )).toEqual( [] );
        expect( fvsLineInSection( aRun.sOut, sTitleUnproved )).toEqual( [] );
        expect( aRun.sOut ).not.toMatch( reNameList );
        expect( aRun.cExit ).toBe( 0 );
        expect( fsHashRun( "s-mkaaa1" )).toBe(
          fsHash( "`marker-plain-lead-id` — the plain case holds." )
        );
        fWriteFixture( sPathSpecMarker, fsSpecMarker(
          vsBulletMarkerLead.concat(
            "* `marker-bare-id` — the unmarked case holds."
          ),
          sLineRequired
        ));
        const aRunBare = faRun( [ "diagnostics", sPathSpecMarker ]);
        const vsFail = fvsLineInSection( aRunBare.sOut, sTitleComplete );
        expect( vsFail ).toEqual([
          expect.stringMatching( /^specs\/marker\.md:14 .*marker-bare-id/ )
        ]);
        expect( aRunBare.cExit ).not.toBe( 0 );
    });
  });
});

const sTitleNoOwner = "test files with no owner line";
const sTitleUnresolved = "owner lines that do not resolve";

const fvsLineInSection = ( sOut, sTitle ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( sLine ) => sLine.startsWith( sTitle ));
  if( nStart < 0 ){ return null;}
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nStart && !sLine.startsWith( "  " )
  ));
  return vsLine.slice( nStart + 1, nEnd ).map(( sLine ) => sLine.trim());
};

const fsSpecOwner = ( sTitle, vsId ) => [
  "# " + sTitle,
  "",
  "## Required cases",
  ""
].concat(
  vsId.map(( sId ) => "* `" + sId + "` — the case holds." ),
  [ "" ]
).join( "\n" );

const sPathSpecA = path.join( "specs", "a.md" );
const sPathSpecB = path.join( "specs", "b.md" );
const sPathTestOne = path.join( "test", "one.test.js" );
const sPathTestTwo = path.join( "test", "two.test.js" );
const sTestAlphaOne = "test( \"alpha-one-case — holds\", () => {} );\n";

describe( "a declared spec directory", () => {
  // @proves s-98jxk4
  // @proves s-3pkw1n
  /* {#it-sasp7a} */ test( "holds the specs owner lines name and --assign rewrites, PAIRED "
    + "with a spec outside every declared directory, which no owner line "
    + "names and whose placeholder stays", () => {
    const sSpecOutside = fsSpecStmt( "B", [ "* {#s-?} An undeclared rule." ]);
    fWriteTree({
      "spec/a.md": fsSpecStmt( "A", [ "* {#s-?} A declared rule." ]),
      "specs/b.md": sSpecOutside,
      [ sPathTestOne ]: [
        "// @spec spec/a.md", "// @spec specs/b.md", sTestAlphaOne
      ].join( "\n" )
    });
    fWriteConcord( sDirFixture, { spec_directories: [ "spec" ]});
    expect( fvsLineInSection( faRun( ["diagnostics"] ).sOut, sTitleUnresolved )).toEqual(
      [ "test/one.test.js:2  // @spec specs/b.md  (no such spec)" ]
    );
    const aAssignRun = faRun( [ "remap" ]);
    expect( aAssignRun.cExit ).toBe( 0 );
    const fsRead = ( sPathRel ) => fs.readFileSync(
      path.join( sDirFixture, sPathRel ), "utf8"
    );
    expect( fsRead( "spec/a.md" )).toMatch(
      /\{#s-[a-z0-9]{6}\} A declared rule\./
    );
    expect( fsRead( "specs/b.md" )).toBe( sSpecOutside );
  });
});

// @proves s-98jxk4
// @proves s-3pkw1n
describe( "concord-owner-file-missing — a file with no owner line", () => {
  /* {#it-t1e0hg} */ test( "is named and an owned file is not, PAIRED with an @spec inside a "
    + "block comment, which owns nothing", () => {
    const sTestPlain = "test( \"plain words\", () => {} );\n";
    fWriteTree({
      [ sPathSpecA ]: fsSpecOwner( "A", [] ),
      [ sPathTestOne ]: "// @spec specs/a.md\n" + sTestPlain,
      [ sPathTestTwo ]: sTestPlain
    });
    const aRun = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRun.sOut, sTitleNoOwner )).toEqual(
      [ sPathTestTwo ]
    );
    expect( aRun.cExit ).toBe( 0 );
    fWriteTree({
      [ sPathSpecA ]: fsSpecOwner( "A", [] ),
      [ sPathTestOne ]: "// @spec specs/a.md\n" + sTestPlain,
      [ sPathTestTwo ]: "/** @spec specs/a.md */\n" + sTestPlain
    });
    const aRunBlock = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunBlock.sOut, sTitleNoOwner )).toEqual(
      [ sPathTestTwo ]
    );
    expect( fvsLineInSection( aRunBlock.sOut, sTitleUnresolved )).toEqual(
      []
    );
    expect( aRunBlock.cExit ).toBe( 0 );
  });
});

// @proves s-0abyvp
// @proves s-te9wza
describe( "concord-helper-file-ignored — a file not named *.test.js", () => {
  /* {#it-lmsxuc} */ test( "is read for nothing, PAIRED with it renamed *.test.js, which is "
    + "then read", () => {
    const sHelper = [
      "// @proves s-nosuch@abcdef0",
      "test( \"helper call\", () => {} );",
      ""
    ].join( "\n" );
    const fWriteHelper = ( sName ) => fWriteTree({
      [ sPathSpecA ]: fsSpecOwner( "A", [] ),
      [ path.join( "test", "a.test.js" ) ]:
        "// @spec specs/a.md\ntest( \"plain words\", () => {} );\n",
      [ path.join( "test", sName ) ]: sHelper
    });
    fWriteHelper( "ftHelper.js" );
    const aRun = faRun( ["diagnostics"] );
    expect( aRun.sOut ).not.toMatch( /ftHelper/ );
    expect( aRun.sOut ).toMatch( /^Unlinked tests: 1 of 1$/m );
    expect( aRun.cExit ).toBe( 0 );
    fWriteHelper( "ftHelper.test.js" );
    const aRunTest = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunTest.sOut, sTitleNoOwner )).toEqual(
      [ "test/ftHelper.test.js" ]
    );
    expect( fvsLineInSection( aRunTest.sOut, sTitleLinkBad )).toEqual(
      [ expect.stringMatching( /^test\/ftHelper\.test\.js:1 / ) ]
    );
    expect( aRunTest.sOut ).toMatch( /^Unlinked tests: 2 of 2$/m );
  });
});

// @proves s-f8wslg
// @proves s-5c8nup
// @proves s-emy98y
// @proves s-76vj6d
// @proves s-te9wza
// @proves s-dnog08
describe( "concord-test-files — configured directories and explicit paths", () => {
  /* {#it-ybezs2} */ test(
    "uses test_directories instead of suite directories, includes explicit "
      + "files, and deduplicates them", () => {
    const sText = "The selected test files are discovered.";
    const sHash = fsHash( sText );
    const sLink = fsLink( "s-frm002", sHash );
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-frm002} " + sText
      ], true ),
      "test/from-suite.test.js": [
        "// @spec specs/a.md", sLink,
        "test( \"suite test\", () => {} );", ""
      ].join( "\n" ),
      "spec-tests/standard.test.js": [
        "// @spec specs/a.md", sLink,
        "test( \"directory test\", () => {} );", ""
      ].join( "\n" ),
      "test/helpers/helper.js": [
        "// @spec specs/a.md", sLink,
        "describe( \"explicit group\", () => {",
        "  test( \"explicit test\", () => {} );",
        "});", ""
      ].join( "\n" )
    });
    fWriteConcord( sDirFixture, {
      test_directories: [ "spec-tests" ],
      read_directories: [ "src", "scripts", "test", "spec-tests" ],
      test_files: [
        "spec-tests/standard.test.js", "test/helpers/helper.js"
      ]
    });
    const aRun = faRun([ "query", "--sid", "s-frm002" ]);
    expect( aRun.cExit ).toBe( 0 );
    expect( aRun.sStdout.match( /spec-tests\/standard\.test\.js/g ))
      .toHaveLength( 1 );
    expect( aRun.sStdout.match( /test\/helpers\/helper\.js/g ))
      .toHaveLength( 1 );
    expect( aRun.sStdout ).not.toContain( "test/from-suite.test.js" );
    expect( aRun.cExit ).toBe( 0 );
  });
});

// @proves s-bnkk62
// @proves s-3pkw1n
describe( "concord-owner-header-placement — a header owner line", () => {
  /* {#it-vepkio} */ test( "after a jest docblock and above 'use strict' owns the file, "
    + "PAIRED with one after a require and a blank line, misplaced", () => {
    const sTestDocblock = [
      "/**",
      " * @jest-environment jsdom",
      " */",
      "// @spec specs/a.md",
      "'use strict';",
      sTestAlphaOne
    ].join( "\n" );
    const sTestLate = [
      "'use strict';",
      "const fs = require( \"fs\" );",
      "// @spec specs/a.md",
      "",
      "describe( \"plain words\", () => {} );",
      ""
    ].join( "\n" );
    fWriteTree({
      [ sPathSpecA ]: fsSpecOwner( "A", [ "alpha-one-case" ]),
      [ sPathTestOne ]: sTestDocblock,
      [ sPathTestTwo ]: sTestLate
    });
    const aRun = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRun.sOut, sTitleNoOwner )).toEqual(
      [ sPathTestTwo ]
    );
    const vsUnresolved = fvsLineInSection( aRun.sOut, sTitleUnresolved );
    expect( vsUnresolved ).toHaveLength( 1 );
    expect( vsUnresolved[ 0 ]).toMatch(
      new RegExp( "^" + sPathTestTwo + ":3 .*// @spec specs/a\\.md" )
    );
    expect( aRun.cExit ).toBe( 0 );
  });
});

// @proves s-pslzjw
// @proves s-3pkw1n
describe( "concord-owner-block-replaces — a block owner line", () => {
  /* {#it-wxi8qo} */ test( "replaces the file's owners inside its describe, PAIRED with the "
    + "file owner's test moved inside, which b then owns and a does not",
  () => {
    const fsTestBlock = ( sInside, sOutside ) => [
      "// @spec specs/a.md",
      "'use strict';",
      "// @spec specs/b.md",
      "describe( \"block of b\", () => {",
      "  test( \"inner test\", () => {} );",
      sInside + "} );",
      sOutside
    ].join( "\n" );
    const sTestOuter = "test( \"outer test\", () => {} );\n";
    const aBodyForSpec = {
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-oba001} Rule a." ], true ),
      [ sPathSpecB ]: fsSpecStmt( "B", [ "* {#s-obb001} Rule b." ], true )
    };
    const fvsNameFailing = ( sPathSpec ) => fvsLineInSection(
      faRun( [ "diagnostics", sPathSpec ]).sOut, sTitleComplete
    ).map(( sLine ) => sLine.replace( /^.*proves nothing: /, "" ));
    fWriteTree({
      ...aBodyForSpec, [ sPathTestOne ]: fsTestBlock( "", sTestOuter )
    });
    expect( fvsLineInSection( faRun( ["diagnostics"] ).sOut, sTitleUnresolved )).toEqual(
      []
    );
    expect( fvsNameFailing( sPathSpecA )).toEqual([ "outer test" ]);
    expect( fvsNameFailing( sPathSpecB )).toEqual([ "inner test" ]);
    fWriteTree({
      ...aBodyForSpec,
      [ sPathTestOne ]: fsTestBlock( "  " + sTestOuter, "" )
    });
    expect( fvsNameFailing( sPathSpecA )).toEqual( [] );
    expect( fvsNameFailing( sPathSpecB )).toEqual(
      [ "inner test", "outer test" ]
    );
  });
});

// @proves s-3pkw1n
describe( "concord-owner-stale-path-fails — an owner line naming no spec",
  () => {
    /* {#it-h84tw1} */ test( "fails the path run and is named by the full run, PAIRED with it "
      + "re-aimed at an existing spec", () => {
      const fsTestStale = ( sPathOwner ) => (
        "// @spec specs/a.md\n// @spec " + sPathOwner + "\n" + sTestAlphaOne
      );
      const aBodyForSpec = {
        [ sPathSpecA ]: fsSpecOwner( "A", [ "alpha-one-case" ]),
        [ sPathSpecB ]: fsSpecOwner( "B", [] )
      };
      fWriteTree({
        ...aBodyForSpec, [ sPathTestOne ]: fsTestStale( "specs/gone.md" )
      });
      const aRunPath = faRun( [ "diagnostics", sPathSpecA ] );
      expect( fvsLineInSection( aRunPath.sOut, sTitleUnresolved )).toEqual(
        [ sPathTestOne + ":2  // @spec specs/gone.md  (no such spec)" ]
      );
      expect( aRunPath.cExit ).not.toBe( 0 );
      const aRunAll = faRun( ["diagnostics"] );
      expect( aRunAll.sOut ).toMatch( /:2 {2}\/\/ @spec specs\/gone\.md/ );
      expect( aRunAll.cExit ).toBe( 0 );
      fWriteTree({
        ...aBodyForSpec, [ sPathTestOne ]: fsTestStale( "specs/b.md" )
      });
      const aRunAimed = faRun( [ "diagnostics", sPathSpecA ] );
      expect( fvsLineInSection( aRunAimed.sOut, sTitleUnresolved )).toEqual(
        []
      );
      expect( aRunAimed.cExit ).toBe( 0 );
    });
  }
);

// @proves s-3pkw1n
describe( "concord-owner-scope-other-file — the path run's files", () => {
  /* {#it-d7phtz} */ test( "leave out a file naming neither the spec nor its ids, PAIRED with "
    + "the full run naming that file's stale line", () => {
    fWriteTree({
      [ sPathSpecA ]: fsSpecOwner( "A", [ "alpha-one-case" ]),
      [ sPathTestOne ]: "// @spec specs/a.md\n" + sTestAlphaOne,
      [ sPathTestTwo ]: (
        "// @spec specs/gone.md\ntest( \"plain words\", () => {} );\n"
      )
    });
    const aRunPath = faRun( [ "diagnostics", sPathSpecA ] );
    expect( aRunPath.sOut ).not.toMatch( /two\.test\.js/ );
    expect( aRunPath.cExit ).toBe( 0 );
    const aRunAll = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunAll.sOut, sTitleUnresolved )).toEqual(
      [ sPathTestTwo + ":1  // @spec specs/gone.md  (no such spec)" ]
    );
    expect( aRunAll.cExit ).toBe( 0 );
  });
});

const sTitleMarker = "malformed markers and duplicate ids";
const sTitleUnproved = "statements no test proves";
const sTitleLinkBad = "link lines that do not resolve";
const sTitleStale = "stale links";
const sTitleComplete = "completeness failures";
const sTitleRemovable = "removable owner lines";
const sTitlePlaceholder = "placeholders";
const sLineComplete = "Statement ids: complete";

const fsHash = ( sText ) => (
  crypto.createHash( "sha1" ).update( sText, "utf8" ).digest( "hex" )
    .slice( 0, 7 )
);

const fsSpecStmt = ( sTitle, vsBody, bComplete ) => [
  "# " + sTitle,
  ""
].concat(
  bComplete ? [ sLineComplete, "" ] : [],
  [ "## API", "" ],
  vsBody,
  [ "" ]
).join( "\n" );

const fsLink = ( sId ) => "// @proves " + sId;

const fsHashRun = ( sId ) => faRun( [ "query", "--hash", sId ]).sStdout.trim();
const fsTestUnit = ( sPath, nLine ) => "tu-" + crypto.createHash( "sha256" )
  .update(`${sPath}:L${nLine}-L${nLine}:1`, "utf8" ).digest( "hex" ).slice( 0, 8 );

// @proves s-2vgnq6
// @proves s-tdw4gj
/* {#it-ghfc68} */ test( "a pending statement implemented by code is listed as a status conflict", () => {
  const sText = "A planned rule must not yet be implemented.";
  fWriteTree({
    [ sPathSpecA ]: fsSpecStmt( "A", [
      "* {#s-pnd001 not-yet-implemented} " + sText
    ], true ),
    "src/pending.js": "// @implements s-pnd001@" + fsHash( sText )
      + "\nconst pending = true;\n"
  });
  const sOut = faRun(["diagnostics"]).sOut;
  expect( fvsLineInSection( sOut, "not-yet-implemented status conflicts" ))
    .toEqual([ expect.stringContaining( "src/pending.js" ) ]);
  const sOutSpec = faRun([ "diagnostics", sPathSpecA ]).sOut;
  expect( faRun([ "diagnostics", sPathSpecA ]).cExit ).not.toBe( 0 );
  expect( fvsLineInSection(
    sOutSpec, "not-yet-implemented status conflicts"
  )).toEqual([ expect.stringContaining( "src/pending.js" ) ]);
});

// @proves s-i6rjuw
// @proves s-tdw4gj
/* {#it-530igc} */ test( "a pending statement without code is identified in the missing-implementation list and passes its spec run", () => {
  const sText = "A pending rule is intentionally not implemented.";
  fWriteTree({
    [ sPathSpecA ]: fsSpecStmt( "A", [
      "* {#s-pnd002 not-yet-implemented} " + sText
    ], true )
  });
  const aRun = faRun( [ "diagnostics", sPathSpecA ]);
  expect( fvsLineInSection(
    aRun.sOut, "statements with no implementation link"
  )).toEqual([
    "specs/a.md:7  s-pnd002  not-yet-implemented"
  ]);
  expect( fvsIdInSection( aRun.sOut, sTitleUnproved )).toEqual([ "s-pnd002" ]);
  expect( aRun.cExit ).toBe( 0 );
});

// @proves s-6gfnun
/* {#it-wavb0v} */ test( "the statement query labels a stale implementation reference", () => {
  const sText = "The stale implementation reference is reported.";
  fWriteTree({
    "specs/a.md": fsSpecStmt( "A", [ `* {#s-state1} ${sText}` ], true ),
    "src/state.js": "// @implements s-state1@0000000\nconst state = true;\n"
  });
  expect( faRun([ "query", "--sid", "s-state1" ]).sOut )
    .toContain( "src/state.js:1  lines 1-2  s-state1  stale hash" );
});

// @proves s-d4b5k9
/* {#it-g49cdd} */ test( "a file-wide test-unit link must prove every implemented statement", () => {
  const sOne = "The first implemented rule holds.";
  const sTwo = "The second implemented rule holds.";
  const sOneHash = fsHash( sOne );
  const sTwoHash = fsHash( sTwo );
  const sTestPath = "test/all.test.js";
  const sUnit = fsTestUnit( sTestPath, 4 );
  const fWriteProject = ( vsProof ) => fWriteTree({
    "specs/a.md": [
      "# A", "", sLineComplete, "", "## API", "",
      `* {#s-cod001} ${sOne}`, `* {#s-cod002} ${sTwo}`, ""
    ].join( "\n" ),
    [ sTestPath ]: [
      "// @spec specs/a.md",
      fsLink( "s-cod001", sOneHash ),
      vsProof.includes( "s-cod002" )
        ? fsLink( "s-cod002", sTwoHash )
        : "// test intentionally omits the second proof",
      "test( \"checks the linked rules\", () => {} );", ""
    ].join( "\n" ),
    "src/a.js": [
      `// @implements s-cod001@${sOneHash}`,
      `// @implements s-cod002@${sTwoHash}`,
      `// @tested-by ${sTestPath}#${sUnit}`,
      "const implementation = true;", ""
    ].join( "\n" )
  });
  fWriteProject([ "s-cod001" ]);
  let aReport = faRun(["diagnostics"]);
  expect( fvsLineInSection(
    aReport.sOut, "malformed, unresolved or stale code references"
  )).toEqual([ expect.stringContaining(
    "named test unit does not prove every statement implemented by this file"
  ) ]);
  fWriteProject([ "s-cod001", "s-cod002" ]);
  aReport = faRun(["diagnostics"]);
  expect( fvsLineInSection(
    aReport.sOut, "malformed, unresolved or stale code references"
  )).toEqual([]);
});

// @proves s-qln1ta
// @proves s-eel840
// @proves s-ilmml1
describe( "concord-stmt-hash-normalised — the text hash", () => {
  /* {#it-x2za6w} */ test( "is the SHA-1 of the normalised text, PAIRED with a rewrap, a "
    + "changed word and a second marker", () => {
    const sPathSpec = path.join( "specs", "h.md" );
    const fWriteBody = ( vsBody ) => fWriteTree({
      [ sPathSpec ]: fsSpecStmt( "H", vsBody, false )
    });
    fWriteBody([ "* {#s-aaaaa1} The `fooBar` call returns  \"x\"." ]);
    const aRun = faRun( [ "query", "--hash", "s-aaaaa1" ]);
    const sHashWhole = fsHash( "The `fooBar` call returns \"x\"." );
    expect( aRun.sStdout ).toBe( sHashWhole + "\n" );
    expect( aRun.cExit ).toBe( 0 );
    fWriteBody([
      "* {#s-aaaaa1} The `fooBar` call",
      "    returns \"x\"."
    ]);
    expect( fsHashRun( "s-aaaaa1" )).toBe( sHashWhole );
    fWriteBody([ "* {#s-aaaaa1} The `fooBar` call yields \"x\"." ]);
    expect( fsHashRun( "s-aaaaa1" )).not.toBe( sHashWhole );
    fWriteBody([
      "* {#s-aaaaa1} The `fooBar` call. {#s-aaaaa2} It returns \"x\"."
    ]);
    expect( fsHashRun( "s-aaaaa1" )).toBe( fsHash( "The `fooBar` call." ));
    expect( fsHashRun( "s-aaaaa2" )).toBe( fsHash( "It returns \"x\"." ));
  });
});

// @proves s-gry2es
// @proves s-emmdvh
// @proves s-b8vvpd
// @proves s-8yzzoh
describe( "concord-stmt-marker-forms — a marker", () => {
  /* {#it-wgmsvs} */ test( "is malformed in each bad form, PAIRED with ids in a code span and "
    + "a fenced block, which are no markers", () => {
    const sPathSpec = path.join( "specs", "m.md" );
    fWriteTree({
      [ sPathSpec ]: fsSpecStmt( "M", [
        "* {#s-abcde} Five characters.",
        "* {#s-abCdef} An uppercase letter.",
        "",
        "### A heading {#s-abcdef}",
        "",
        "### Another {#s-?}",
        "",
        "* {#s-bbbbb1} {#s-bbbbb2} Directly before another.",
        "* A trailing marker {#s-ccccc1}",
        "* Label first {#s-ddddd1} then text."
      ], false )
    });
    const aRunPath = faRun( [ "diagnostics", sPathSpec ]);
    const vsMalformed = fvsLineInSection( aRunPath.sOut, sTitleMarker );
    expect( vsMalformed ).toHaveLength( 6 );
    [ 5, 6, 8, 10, 12, 13 ].forEach(( nLine ) => {
      expect( vsMalformed.some(( sLine ) => (
        sLine.startsWith( "specs/m.md:" + nLine + " " )
      ))).toBe( true );
    });
    expect( aRunPath.cExit ).not.toBe( 0 );
    expect( fsHashRun( "s-ddddd1" )).toBe( fsHash( "then text." ));
    expect( fsHashRun( "s-bbbbb2" )).toBe(
      fsHash( "Directly before another." )
    );
    expect( faRun( ["diagnostics"] ).cExit ).toBe( 0 );
    fWriteTree({
      [ sPathSpec ]: fsSpecStmt( "M", [
        "* A rule naming `{#s-eeeee1}` in a span.",
        "",
        "```text",
        "{#s-eeeee2}",
        "```"
      ], false )
    });
    const aRunCode = faRun( [ "diagnostics", sPathSpec ]);
    expect( fvsLineInSection( aRunCode.sOut, sTitleMarker )).toEqual( [] );
    expect( faRun( [ "query", "--hash", "s-eeeee1" ]).cExit ).not.toBe( 0 );
    expect( faRun( [ "query", "--hash", "s-eeeee2" ]).cExit ).not.toBe( 0 );
    expect( aRunCode.cExit ).toBe( 0 );
  });
});

const sTitleUnclosed = "unclosed fences";

const fbReadRun = ( sId ) => faRun( [ "query", "--hash", sId ]).cExit === 0;

describe( "concord-fence-codespan-wrap — a fence", () => {
  // @proves s-ytmdql
  // @proves s-pwxuov
  // @proves s-mm67bx
  /* {#it-fcd4cr} */ test( "after a code span wrapped onto a line opening with a fence's "
    + "characters is still read, in a later section, as a marker and a "
    + "placeholder, PAIRED with the line outside a span, a backtick line "
    + "inside it and an unmatched backtick", () => {
    const sPathSpec = path.join( "specs", "m.md" );
    const fWriteBody = ( vsBody ) => fWriteTree({
      [ sPathSpec ]: fsSpecStmt( "M", vsBody, false )
    });
    fWriteBody([
      "* {#s-fen001} Before.",
      "",
      "~~~text",
      "{#s-fen002} Inside the fence.",
      "~~~",
      "",
      "* {#s-fen003} After the fence."
    ]);
    const aRunOutside = faRun( [ "diagnostics", sPathSpec ]);
    expect( fbReadRun( "s-fen002" )).toBe( false );
    expect( fsHashRun( "s-fen003" )).toBe( fsHash( "After the fence." ));
    expect( fvsLineInSection( aRunOutside.sOut, sTitleUnclosed )).toEqual( [] );
    fWriteBody([
      "~~~",
      "```",
      "{#s-fen004} Inside.",
      "```",
      "~~~",
      "",
      "* {#s-fen005} After."
    ]);
    expect( fbReadRun( "s-fen004" )).toBe( false );
    expect( fbReadRun( "s-fen005" )).toBe( true );
    fWriteBody([
      "* A rule with a stray ` backtick",
      "~~~",
      "{#s-fen006} Inside the fence.",
      "~~~",
      "* {#s-fen007} After, naming `x`."
    ]);
    const aRunStray = faRun( [ "diagnostics", sPathSpec ]);
    expect( fbReadRun( "s-fen006" )).toBe( false );
    expect( fsHashRun( "s-fen007" )).toBe( fsHash( "After, naming `x`." ));
    expect( fvsLineInSection( aRunStray.sOut, sTitleUnclosed )).toEqual( [] );
    fWriteTree({
      [ sPathSpec ]: fsSpecStmt( "M", [
        "* {#s-fff001} A later marked rule."
      ], false )
    });
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    fWriteFixture( sPathSpec, fsSpecStmt( "M", [
        "* A rule naming `~~~ask <panel/>",
        "  ~~~` wrapped onto two lines.",
        "",
        "## Later",
        "",
        "* {#s-?} A later placeholder rule.",
        "* {#s-fff001} A later marked rule."
      ], false ));
    const aRunPath = faRun( [ "diagnostics", sPathSpec ]);
    const vsPlaceholder = fvsLineInSection( aRunPath.sOut, sTitlePlaceholder );
    expect( vsPlaceholder ).toHaveLength( 1 );
    expect( vsPlaceholder[ 0 ].startsWith( "specs/m.md:10 " )).toBe( true );
    expect( fvsLineInSection( aRunPath.sOut, sTitleMarker )).toEqual( [] );
    expect( fsHashRun( "s-fff001" )).toBe( fsHash( "A later marked rule." ));
    expect( fvsLineInSection( aRunPath.sOut, sTitleUnclosed )).toEqual( [] );
    expect( aRunPath.cExit ).toBe( 0 );
  });

  // @proves s-w2msh4
  // @proves s-jg7ill
  /* {#it-zx549b} */ test( "opens on three or more backticks or tildes whatever follows, and "
    + "closes only on a run of its character at least as long with nothing "
    + "after it", () => {
    const sPathSpec = path.join( "specs", "c.md" );
    const fWriteBody = ( vsBody ) => fWriteTree({
      [ sPathSpec ]: fsSpecStmt( "C", vsBody, false )
    });
    fWriteBody([
      "~~~text {#s-cls001} on the opening line",
      "{#s-cls002} Inside.",
      "~~~ not a close",
      "~~",
      "```",
      "  ~~~~  ",
      "",
      "* {#s-cls003} After.",
      "",
      "> ~~~ a quoted line",
      "",
      "* {#s-cls004} After the quote."
    ]);
    const aRun = faRun( [ "diagnostics", sPathSpec ]);
    expect( fbReadRun( "s-cls001" )).toBe( false );
    expect( fbReadRun( "s-cls002" )).toBe( false );
    expect( fsHashRun( "s-cls003" )).toBe( fsHash( "After." ));
    expect( fsHashRun( "s-cls004" )).toBe( fsHash( "After the quote." ));
    expect( fvsLineInSection( aRun.sOut, sTitleUnclosed )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, sTitleMarker )).toEqual( [] );
    fWriteBody([
      "````",
      "```",
      "{#s-cls005} Inside.",
      "`````",
      "",
      "* {#s-cls006} After."
    ]);
    expect( fbReadRun( "s-cls005" )).toBe( false );
    expect( fbReadRun( "s-cls006" )).toBe( true );
  });
});

describe( "concord-unclosed-fence-fails — an unclosed fence", () => {
  // @proves s-du4nns
  // @proves s-cov7pg
  // @proves s-vcpu9h
  /* {#it-n8crnv} */ test( "is named and fails its spec's run, PAIRED with a clean spec's run "
    + "and the fence closed", () => {
    const sPathU = path.join( "specs", "u.md" );
    const sPathV = path.join( "specs", "v.md" );
    const vsBodyU = [
      "* {#s-unc001} Before.",
      "",
      "~~~text",
      "{#s-unc002} Inside."
    ];
    const fWriteU = ( vsBody ) => fWriteTree({
      [ sPathU ]: fsSpecStmt( "U", vsBody, false ),
      [ sPathV ]: fsSpecStmt( "V", [ "* {#s-unc003} A rule." ], false )
    });
    fWriteU( vsBodyU );
    const aRunU = faRun( [ "diagnostics", sPathU ]);
    expect( fvsLineInSection( aRunU.sOut, sTitleUnclosed )).toEqual(
      [ "specs/u.md:7  ~~~text" ]
    );
    expect( aRunU.cExit ).not.toBe( 0 );
    const aRunAll = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunAll.sOut, sTitleUnclosed )).toEqual(
      [ "specs/u.md:7  ~~~text" ]
    );
    expect( aRunAll.cExit ).toBe( 0 );
    const aRunV = faRun( [ "diagnostics", sPathV ]);
    expect( fvsLineInSection( aRunV.sOut, sTitleUnclosed )).toEqual( [] );
    expect( aRunV.cExit ).toBe( 0 );
    fWriteU( vsBodyU.concat([ "~~~" ]));
    const aRunClosed = faRun( [ "diagnostics", sPathU ]);
    expect( fvsLineInSection( aRunClosed.sOut, sTitleUnclosed )).toEqual( [] );
    expect( aRunClosed.cExit ).toBe( 0 );
  });
});

// @proves s-mijuu3
// @proves s-dnhtza
// @proves s-2nx55n
// @proves s-kzyb2a
// @proves s-b8vvpd
describe( "concord-stmt-duplicate-id — an id marked twice", () => {
  /* {#it-hjo5nz} */ test( "is reported at both places and resolves nowhere, PAIRED with an "
    + "id no spec marks", () => {
    const sTextDup = "The duplicated rule holds.";
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-dup001} " + sTextDup ]),
      [ sPathSpecB ]: fsSpecStmt( "B", [ "* {#s-dup001} " + sTextDup ]),
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        fsLink( "s-dup001", fsHash( sTextDup )),
        "test( \"plain words\", () => {} );",
        ""
      ].join( "\n" )
    });
    [ sPathSpecA, sPathSpecB ].forEach(( sPathSpec ) => {
      const aRun = faRun( [ "diagnostics", sPathSpec ]);
      const vsDup = fvsLineInSection( aRun.sOut, sTitleMarker );
      expect( vsDup ).toHaveLength( 2 );
      expect( vsDup.join( "\n" )).toMatch( /specs\/a\.md:5 / );
      expect( vsDup.join( "\n" )).toMatch( /specs\/b\.md:5 / );
      expect( aRun.cExit ).not.toBe( 0 );
    });
    const vsLinkBad = fvsLineInSection( faRun( ["diagnostics"] ).sOut, sTitleLinkBad );
    expect( vsLinkBad ).toHaveLength( 1 );
    expect( vsLinkBad[ 0 ]).toMatch( /^test\/one\.test\.js:2 / );
    [ "--hash", "--sid", "--candidates" ].forEach(( sFlag ) => {
      const aRun = faRun( [ "query", sFlag, "s-dup001" ]);
      expect( aRun.sStdout ).toBe( "" );
      expect( aRun.cExit ).not.toBe( 0 );
    });
    const aRunNone = faRun( [ "query", "--hash", "s-zzzzz9" ]);
    expect( aRunNone.sStdout ).toBe( "" );
    expect( aRunNone.cExit ).not.toBe( 0 );
  });
});

const sTextLink = "The link rule holds.";
const sSpecLinkComplete = fsSpecStmt(
  "A", [ "* {#s-lnk001} " + sTextLink ], true
);

// @proves s-eawgvu
// @proves s-44d684
describe( "concord-link-placement — a link line", () => {
  /* {#it-vewy0s} */ test( "a proof group crosses blank lines and ignores block comments, "
    + "PAIRED with an unrelated invalid block-comment marker", () => {
    const sLink = fsLink( "s-lnk001", fsHash( sTextLink ));
    fWriteTree({
      [ sPathSpecA ]: sSpecLinkComplete,
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        "'use strict';",
        sLink,
        "describe( \"block\", () => {",
        "  test( \"inner one\", () => {} );",
        "  test( \"inner two\", () => {} );",
        "} );",
        ""
      ].join( "\n" ),
      [ sPathTestTwo ]: [
        "// @spec specs/a.md",
        "'use strict';",
        "// @spec specs/a.md",
        sLink,
        "test( \"between\", () => {} );",
        ""
      ].join( "\n" )
    });
    const aRun = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRun.sOut, sTitleLinkBad )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, sTitleComplete )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, sTitleUnproved )).toEqual( [] );
    expect( aRun.cExit ).toBe( 0 );
    fWriteTree({
      [ sPathSpecA ]: sSpecLinkComplete,
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        "'use strict';",
        sLink,
        "",
        "test( \"after blank\", () => {} );",
        "/* @proves s-lnk001@0000000 */",
        "test( \"after block comment\", () => {} );",
        ""
      ].join( "\n" )
    });
    const aRunBad = faRun( [ "diagnostics", sPathSpecA ]);
    const vsLinkBad = fvsLineInSection( aRunBad.sOut, sTitleLinkBad );
    expect( vsLinkBad ).toEqual( [] );
    expect( aRunBad.sOut ).not.toMatch( /0000000/ );
    expect( aRunBad.cExit ).toBe( 0 );
  });
});

const sTextWrapper = "The wrapper rule holds.";
const sSpecWrapper = fsSpecStmt( "A", [ "* {#s-wrp001} " + sTextWrapper ]);
const sLinkWrapper = fsLink( "s-wrp001", fsHash( sTextWrapper ));
const sLineWrapper = "// @test-wrapper testHost";
const fsTestWrapper = ( vsHeader, vsBody ) => vsHeader.concat(
  [ "\"use strict\";", "const testHost = test;" ], vsBody, [ "" ]
).join( "\n" );
const vsBodyWrapped = [
  sLinkWrapper,
  "testHost( \"alpha-beta-gamma: the wrapped \" + \"call\", () => {} );"
];
const reLinkMisplaced = /^test\/one\.test\.js:\d+ .*\(misplaced\)$/;

describe( "concord-declared-wrapper-counts — a declared wrapper", () => {
  // @proves s-8xr9d5
  // @proves s-0nmcwv
  // @proves s-b01rqk
  /* {#it-ic8ws4} */ test( "call is a test that a link proves and that is counted and owned, "
    + "PAIRED with the wrapper line removed and moved to a second file",
  () => {
    fWriteTree({
      [ sPathSpecA ]: sSpecWrapper,
      [ sPathTestOne ]: fsTestWrapper(
        [ "// @spec specs/a.md", sLineWrapper ], vsBodyWrapped
      )
    });
    const aRun = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRun.sOut, sTitleLinkBad )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, sTitleUnproved )).toEqual( [] );
    expect( aRun.sOut ).toMatch( /^Unlinked tests: 0 of 1$/m );
    expect( aRun.cExit ).toBe( 0 );
    expect( faRun( [ "query", "--sid", "s-wrp001" ]).sStdout ).toMatch(
      /test\/one\.test\.js:5  lines 6-6  \S+  current/
    );
    const fExpectNoTest = () => {
      const aRunBare = faRun( [ "diagnostics", sPathSpecA ]);
      const vsLinkBad = fvsLineInSection( aRunBare.sOut, sTitleLinkBad );
      expect( vsLinkBad ).toEqual( [] );
      expect( aRunBare.cExit ).toBe( 0 );
    };
    fWriteTree({
      [ sPathSpecA ]: sSpecWrapper,
      [ sPathTestOne ]: fsTestWrapper(
        [ "// @spec specs/a.md" ], vsBodyWrapped
      )
    });
    fExpectNoTest();
    fWriteTree({
      [ sPathSpecA ]: sSpecWrapper,
      [ sPathTestOne ]: fsTestWrapper(
        [ "// @spec specs/a.md" ], vsBodyWrapped
      ),
      [ sPathTestTwo ]: fsTestWrapper(
        [ "// @spec specs/a.md", sLineWrapper ],
        [ "testHost( \"plain words\", () => {} );" ]
      )
    });
    fExpectNoTest();
  });

  // @proves s-pjx54j
  // @proves s-8xr9d5
  // @proves s-b01rqk
  /* {#it-80opte} */ test( "line below the header declares nothing, PAIRED with a declared "
    + "wrapper whose first argument is no string literal", () => {
    fWriteTree({
      [ sPathSpecA ]: sSpecWrapper,
      [ sPathTestOne ]: fsTestWrapper(
        [ "// @spec specs/a.md" ], [ sLineWrapper ].concat( vsBodyWrapped )
      )
    });
    const aRunBelow = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunBelow.sOut, sTitleLinkBad )).toEqual( [] );
    expect( aRunBelow.cExit ).toBe( 0 );
    fWriteTree({
      [ sPathSpecA ]: sSpecWrapper,
      [ sPathTestOne ]: fsTestWrapper(
        [ "// @spec specs/a.md", "  //   @test-wrapper   testHost  " ],
        [
          "const sName = \"alpha-beta-gamma: by a variable\";",
          sLinkWrapper,
          "testHost( sName, () => {} );"
        ]
      )
    });
    const aRunVar = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunVar.sOut, sTitleLinkBad )).toEqual( [] );
    expect( aRunVar.sOut ).toMatch( /^Unlinked tests: 0 of 0$/m );
    fWriteTree({
      [ sPathSpecA ]: sSpecWrapper,
      [ sPathTestOne ]: fsTestWrapper(
        [ "// @spec specs/a.md", "  //   @test-wrapper   testHost  " ],
        [ sLinkWrapper, "testHost( makeName(), () => {} );" ]
      )
    });
    const aRunComputed = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunComputed.sOut, sTitleLinkBad )).toEqual( [] );
    expect( aRunComputed.sOut ).toMatch( /^Unlinked tests: 0 of 0$/m );
    fWriteTree({
      [ sPathSpecA ]: sSpecWrapper,
      [ sPathTestOne ]: fsTestWrapper(
        [ "// @spec specs/a.md", "  //   @test-wrapper   testHost  " ],
        vsBodyWrapped
      )
    });
    expect( faRun( [ "diagnostics", sPathSpecA ]).cExit ).toBe( 0 );
  });
});

// @proves s-e287lm
// @proves s-b8vvpd
// @proves s-emmdvh
// @proves s-eawgvu
describe( "concord-link-malformed-fails — an unresolved link", () => {
  /* {#it-ivbhsh} */ test( "fails the path run, PAIRED with both lines corrected", () => {
    const sText = "The rule holds.";
    const fsTest = ( sLinkFirst, sLinkSecond ) => [
      "// @spec specs/a.md",
      sLinkFirst,
      "test( \"first\", () => {} );",
      sLinkSecond,
      "test( \"second\", () => {} );",
      ""
    ].join( "\n" );
    const sSpec = fsSpecStmt( "A", [ "* {#s-mal001} " + sText ]);
    fWriteTree({
      [ sPathSpecA ]: sSpec,
      [ sPathTestOne ]: fsTest(
        "// @proves s-nosuch", "// @proves s-missing2"
      )
    });
    const aRunPath = faRun( [ "diagnostics", sPathSpecA ], null, { bSkipIntegrityBootstrap: true });
    const vsLinkBad = fvsLineInSection( aRunPath.sOut, sTitleLinkBad );
    expect( vsLinkBad ).toHaveLength( 2 );
    expect( vsLinkBad[ 0 ]).toMatch( /^test\/one\.test\.js:2 / );
    expect( vsLinkBad[ 1 ]).toMatch( /^test\/one\.test\.js:4 / );
    expect( aRunPath.cExit ).not.toBe( 0 );
    expect( faRun( ["diagnostics"] ).cExit ).toBe( 0 );
    const sLink = "// @proves s-mal001";
    fWriteTree({
      [ sPathSpecA ]: sSpec, [ sPathTestOne ]: fsTest( sLink, sLink )
    });
    const aRunFixed = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunFixed.sOut, sTitleLinkBad )).toEqual( [] );
    expect( aRunFixed.cExit ).toBe( 0 );
  });
});

describe( "concord-test-implementation-type — a test implementation reference", () => {
  // @proves s-5i9gec
  // @proves s-e6klm5
  // @proves s-wmc3ut
  /* {#it-23tlbh} */ test( "an implementation reference in a test file cannot name an interactive check", () => {
    const sCheck = "**Do:** check the screen. **Look for:** the expected result.";
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#i-iv0001} " + sCheck ]),
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        "// @implements i-iv0001@" + fsHash( sCheck ),
        'test( "the rule", () => {} );',
        ""
      ].join( "\n" )
    });
    const vsBad = fvsLineInSection(
      faRun( ["diagnostics"] ).sOut, "malformed, unresolved or stale code references"
    );
    expect( vsBad ).toHaveLength( 1 );
    expect( vsBad[ 0 ]).toContain( "names a line of type interactive check (i)" );
  });
});

// @proves s-b8vvpd
// @proves s-emmdvh
describe( "specification link migration", () => {
  /* {#it-xlxix8} */ test( "a legacy stamped link is diagnosed until remap removes its suffix", () => {
    const fWrite = ( sHash ) => fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-stl001} The stale rule." ]),
      [ sPathSpecB ]: fsSpecOwner( "B", [] ),
      [ sPathTestOne ]: [
        "// @spec specs/b.md",
        "// @proves s-stl001@" + sHash,
        "test( \"plain words\", () => {} );",
        ""
      ].join( "\n" )
    });
    fWrite( "0000000" );
    const aRun = faRun( [ "diagnostics", sPathSpecA ]);
    const vsStale = fvsLineInSection( aRun.sOut, sTitleStale );
    expect( vsStale ).toHaveLength( 1 );
    expect( vsStale[ 0 ]).toMatch( /^test\/one\.test\.js:2 / );
    expect( vsStale[ 0 ]).toMatch( /s-stl001/ );
    expect( vsStale[ 0 ]).toMatch( /legacy stamped specification link/ );
    expect( aRun.cExit ).not.toBe( 0 );
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( sDirFixture, sPathTestOne ), "utf8" ))
      .toContain( "// @proves s-stl001" );
    const aRunFixed = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunFixed.sOut, sTitleStale )).toEqual( [] );
    expect( aRunFixed.cExit ).toBe( 0 );
  });
});

const sTitleStaleSibling = "other specs' stale links in this spec's test files";

// @proves s-5vv5ht
// @proves s-nudxy0
describe( "concord-link-stale-sibling-listed — a stale link to another "
  + "spec's statement", () => {
  /* {#it-ti5uob} */ test( "is listed under its own heading until remap removes its suffix", () => {
    const fWrite = ( sHash ) => fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-sib001} The sibling rule." ]),
      [ sPathSpecB ]: fsSpecOwner( "B", [ "bee-sib-one" ]),
      [ sPathTestOne ]: [
        "// @spec specs/b.md",
        "// @proves s-sib001@" + sHash,
        "test( \"bee-sib-one — holds\", () => {} );",
        ""
      ].join( "\n" )
    });
    fWrite( "0000000" );
    const aRunB = faRun( [ "diagnostics", sPathSpecB ]);
    const vsSibling = fvsLineInSection( aRunB.sOut, sTitleStaleSibling );
    expect( vsSibling ).toHaveLength( 1 );
    expect( vsSibling[ 0 ]).toMatch( /^test\/one\.test\.js:2 / );
    expect( vsSibling[ 0 ]).toMatch( /lines 3-3/ );
    expect( vsSibling[ 0 ]).toMatch( /s-sib001/ );
    expect( vsSibling[ 0 ]).toMatch( /specs\/a\.md/ );
    expect( vsSibling[ 0 ]).toMatch( /legacy stamped specification link/ );
    expect( fvsLineInSection( aRunB.sOut, sTitleStale )).toEqual( [] );
    expect( aRunB.cExit ).toBe( 0 );
    const aRunA = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunA.sOut, sTitleStale )).toHaveLength( 1 );
    expect( aRunA.cExit ).not.toBe( 0 );
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    const aRunBFixed = faRun( [ "diagnostics", sPathSpecB ]);
    expect( fvsLineInSection( aRunBFixed.sOut, sTitleStaleSibling )).toEqual( [] );
    expect( aRunBFixed.cExit ).toBe( 0 );
  });
});

// @proves s-emmdvh
// @proves s-b8vvpd
// @proves s-tv24sx
describe( "concord-unproved-statement-reported — a statement", () => {
  /* {#it-4pf28d} */ test( "is named and passes, PAIRED with the spec made complete, which "
    + "fails", () => {
    const sPathSpec = path.join( "specs", "u.md" );
    const vsBody = [ "* {#s-unp001} The unproved rule holds." ];
    fWriteTree({ [ sPathSpec ]: fsSpecStmt( "U", vsBody, false ) });
    const aRun = faRun( [ "diagnostics", sPathSpec ]);
    expect( fvsIdInSection( aRun.sOut, sTitleUnproved )).toEqual(
      [ "s-unp001" ]
    );
    expect( aRun.cExit ).toBe( 0 );
    fWriteTree({ [ sPathSpec ]: fsSpecStmt( "U", vsBody, true ) });
    expect( faRun( [ "diagnostics", sPathSpec ]).cExit ).not.toBe( 0 );
  });
});

const sPathSpecC = path.join( "specs", "c.md" );

// @proves s-tv24sx
// @proves s-u2lhta
describe( "concord-complete-unmarked-fails — a complete spec", () => {
  /* {#it-x3ckhj} */ test( "fails on unmarked text, PAIRED with the text marked and every "
    + "exempt form left unmarked, and with the line moved down", () => {
    const vsExempt = [
      "| a | table row |",
      "",
      "```text",
      "unmarked code",
      "```",
      "",
      "* The forms are:"
    ];
    const vsTail = [
      "",
      "## Dependencies",
      "",
      "* Unmarked dependency.",
      ""
    ];
    const fsSpec = ( vsApi, vsHead ) => [ "# C", "" ].concat(
      vsHead,
      [ "## Purpose", "", "Unmarked purpose prose.", "", "## API", "" ],
      vsApi,
      vsTail
    ).join( "\n" );
    const vsHeadComplete = [ sLineComplete, "" ];
    const sTest = [
      "// @spec specs/c.md",
      fsLink( "s-cmp001", fsHash( "The marked rule holds." )),
      fsLink( "s-cmp002", fsHash( "The second rule holds." )),
      fsLink( "s-cmp003", fsHash( "The labelled rule holds." )),
      "test( \"cmp-case-one-id — holds\", () => {} );",
      ""
    ].join( "\n" );
    const vsApiBad = [
      "* {#s-cmp001} The marked rule holds.",
      "* An unmarked rule holds.",
      "* **Label.** {#s-cmp003} The labelled rule holds."
    ];
    fWriteTree({
      [ sPathSpecC ]: fsSpec( vsApiBad, vsHeadComplete ),
      [ sPathTestOne ]: sTest
    });
    const aRun = faRun( [ "diagnostics", sPathSpecC ]);
    const vsFail = fvsLineInSection( aRun.sOut, sTitleComplete );
    expect( vsFail ).toHaveLength( 2 );
    expect( vsFail[ 0 ]).toMatch( /An unmarked rule/ );
    expect( vsFail[ 1 ]).toMatch( /Label/ );
    expect( aRun.cExit ).not.toBe( 0 );
    fWriteTree({
      [ sPathSpecC ]: fsSpec( [
        "* {#s-cmp001} The marked rule holds.",
        "* {#s-cmp002} The second rule holds.",
        "* {#s-cmp003} The labelled rule holds.",
        ""
      ].concat( vsExempt ), vsHeadComplete ),
      [ sPathTestOne ]: sTest
    });
    const aRunMarked = faRun( [ "diagnostics", sPathSpecC ]);
    expect( fvsLineInSection( aRunMarked.sOut, sTitleComplete )).toEqual( [] );
    expect( fvsLineInSection( aRunMarked.sOut, sTitleUnproved )).toEqual( [] );
    expect( aRunMarked.cExit ).toBe( 0 );
    fWriteTree({
      [ sPathSpecC ]: fsSpec(
        vsApiBad, [ "A paragraph first.", "", sLineComplete, "" ]
      ),
      [ sPathTestOne ]: sTest
    });
    const aRunMoved = faRun( [ "diagnostics", sPathSpecC ]);
    expect( fvsLineInSection( aRunMoved.sOut, sTitleComplete )).toEqual( [] );
  });
});

// @proves s-u2lhta
describe( "concord-complete-unproving-test-fails — a complete spec's test",
  () => {
    /* {#it-fsbn7r} */ test( "proving nothing is named whatever its name opens with, PAIRED "
      + "with a link added, after which none is", () => {
      const sText = "The proved rule holds.";
      const sSpec = fsSpecStmt( "P", [
        "* {#s-prv001} " + sText,
        "",
        "## Required cases",
        "",
        "* {#s-prv002} `prv-case-one-id` — the case holds."
      ], true );
      const fsTest = ( bLinked ) => {
        const vsProof = bLinked ? [
          fsLink( "s-prv001", fsHash( sText )),
          fsLink( "s-prv002", fsHash( "`prv-case-one-id` — the case holds." ))
        ] : [];
        return [
          "// @spec specs/p.md",
          ...vsProof,
          "test( \"first\", () => {} );",
          ...vsProof,
          "test( \"second\", () => {} );",
          ...vsProof,
          "test( \"third\", () => {} );",
          ""
        ].join( "\n" );
      };
      const sPathSpec = path.join( "specs", "p.md" );
      fWriteTree({ [ sPathSpec ]: sSpec, [ sPathTestOne ]: fsTest( false ) });
      const aRun = faRun( [ "diagnostics", sPathSpec ]);
      expect( fvsLineInSection( aRun.sOut, sTitleComplete ).length )
        .toBeGreaterThan( 0 );
      expect( aRun.sOut ).toMatch( /^Unlinked tests: 3 of 3$/m );
      expect( aRun.cExit ).not.toBe( 0 );
      fWriteTree({
        [ sPathSpec ]: sSpec,
        [ sPathTestOne ]: fsTest( true )
      });
      const aRunLinked = faRun( [ "diagnostics", sPathSpec ]);
      expect( fvsLineInSection( aRunLinked.sOut, sTitleComplete )).toEqual(
        []
      );
      expect( aRunLinked.cExit ).toBe( 0 );
    });
  }
);

const sTitleUnlinked = "test files with unlinked tests";

// @proves s-tvuwev
// @proves s-ggaonb
// @proves s-zvzlp8
describe( "concord-unlinked-tests-counted — the unlinked tests", () => {
  /* {#it-t8jrlw} */ test( "are counted per file once, whatever their owners or names, PAIRED "
    + "with links added, after which none is", () => {
    const sText = "The first rule holds.";
    const sLink = fsLink( "s-unl001", fsHash( sText ));
    const fsTest = ( bLinked ) => [
      "// @spec specs/a.md",
      "// @spec specs/b.md",
      "test( \"plain words\", () => {} );",
      "test( \"also plain\", () => {} );",
      sLink,
      "/* {#ut-plc001} */ test( \"linked\", () => {} );",
      ""
    ].join( "\n" );
    const aBodyForSpec = {
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-unl001} " + sText ], true ),
      [ sPathSpecB ]: fsSpecStmt( "B", [
        "* {#s-unl002} The second rule holds."
      ], true )
    };
    fWriteTree({ ...aBodyForSpec, [ sPathTestOne ]: fsTest( false ) });
    const aRun = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRun.sOut, sTitleUnlinked )).toEqual(
      [ "test/one.test.js  2" ]
    );
    expect( aRun.sOut ).toMatch( /^Unlinked tests: 2 of 3$/m );
    expect( fvsLineInSection( aRun.sOut, sTitleComplete ).length )
      .toBeGreaterThan( 0 );
    expect( aRun.cExit ).toBe( 0 );
    fWriteTree({ ...aBodyForSpec, [ sPathTestOne ]: [
      "// @spec specs/a.md", "// @spec specs/b.md", sLink,
      "test( \"first\", () => {} );", sLink,
      "test( \"second\", () => {} );", sLink,
      "test( \"third\", () => {} );", ""
    ].join( "\n" ) });
    const aRunLinked = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunLinked.sOut, sTitleUnlinked )).toEqual( [] );
    expect( aRunLinked.sOut ).toMatch( /^Unlinked tests: 0 of 3$/m );
  });

  /* {#it-y9pbvy} */ test( "with a spec path are counted over that spec's test files only, "
    + "never changing the exit code", () => {
    fWriteTree({
      [ sPathSpecA ]: fsSpecOwner( "A", [] ),
      [ sPathSpecB ]: fsSpecOwner( "B", [] ),
      [ sPathTestOne ]: "// @spec specs/a.md\ntest( \"one\", () => {} );\n",
      [ sPathTestTwo ]: "// @spec specs/b.md\n"
        + "test( \"two\", () => {} );\ntest( \"three\", () => {} );\n"
    });
    const aRunAll = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunAll.sOut, sTitleUnlinked )).toEqual(
      [ "test/two.test.js  2", "test/one.test.js  1" ]
    );
    expect( aRunAll.sOut ).toMatch( /^Unlinked tests: 3 of 3$/m );
    const aRunA = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunA.sOut, sTitleUnlinked )).toEqual(
      [ "test/one.test.js  1" ]
    );
    expect( aRunA.sOut ).toMatch( /^Unlinked tests: 1 of 1$/m );
    expect( aRunA.cExit ).toBe( 0 );
  });
});

// @proves s-s7wgz7
// @proves s-n7deu7
// @proves s-emmdvh
describe( "concord-derived-owner-removable — a fully linked file", () => {
  /* {#it-cq6dwi} */ test( "takes its owners from its links alone, PAIRED with one link "
    + "removed, after which the owner line decides", () => {
    const sText = "The derived rule holds.";
    const sLink = fsLink( "s-drv001", fsHash( sText ));
    const fsTest = ( sLinkFirst ) => [
      "// @spec specs/b.md",
      sLinkFirst,
      "test( \"alpha-one-case — holds\", () => {} );",
      sLink,
      "test( \"plain words\", () => {} );",
      ""
    ].join( "\n" );
    const aBodyForSpec = {
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-drv001} " + sText ], true ),
      [ sPathSpecB ]: fsSpecStmt( "B", [ "* {#s-drv002} Rule b." ], true )
    };
    const fvsNameFailing = ( sPathSpec ) => fvsLineInSection(
      faRun( [ "diagnostics", sPathSpec ]).sOut, sTitleComplete
    ).map(( sLine ) => sLine.replace( /^.*proves nothing: /, "" ));
    fWriteTree({ ...aBodyForSpec, [ sPathTestOne ]: fsTest( sLink ) });
    const aRun = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRun.sOut, sTitleNoOwner )).toEqual( [] );
    const vsRemovable = fvsLineInSection( aRun.sOut, sTitleRemovable );
    expect( vsRemovable ).toHaveLength( 1 );
    expect( vsRemovable[ 0 ]).toMatch( /^test\/one\.test\.js:1\b/ );
    expect( aRun.cExit ).toBe( 0 );
    expect( fvsNameFailing( sPathSpecA )).toEqual( [] );
    expect( fvsNameFailing( sPathSpecB )).toEqual( [] );
    fWriteTree({ ...aBodyForSpec, [ sPathTestOne ]: fsTest( "" ) });
    const aRunCut = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunCut.sOut, sTitleRemovable )).toEqual( [] );
    expect( aRunCut.sOut ).toMatch( /^Unlinked tests: 1 of 2$/m );
    expect( fvsLineInSection( faRun( [ "diagnostics", sPathSpecB ]).sOut, sTitleComplete ) )
      .not.toEqual( [] );
  });
});

// @proves s-3pkw1n
describe( "concord-scope-includes-linked-file — the path run's files", () => {
  /* {#it-anttxs} */ test( "include a file linking the spec's statement, PAIRED with the link "
    + "removed", () => {
    const sText = "The scoped rule holds.";
    const fsTestTwo = ( sLink ) => [
      "// @spec specs/gone.md",
      sLink,
      "test( \"plain words\", () => {} );",
      ""
    ].join( "\n" );
    const aBody = {
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-scp001} " + sText,
        "",
        "## Required cases",
        "",
        "* `alpha-one-case` — the case holds."
      ]),
      [ sPathTestOne ]: "// @spec specs/a.md\n" + sTestAlphaOne
    };
    fWriteTree({
      ...aBody,
      [ sPathTestTwo ]: fsTestTwo( fsLink( "s-scp001", fsHash( sText )))
    });
    const aRun = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRun.sOut, sTitleUnresolved )).toEqual(
      [ sPathTestTwo + ":1  // @spec specs/gone.md  (no such spec)" ]
    );
    expect( aRun.cExit ).not.toBe( 0 );
    fWriteTree({ ...aBody, [ sPathTestTwo ]: fsTestTwo( "" ) });
    const aRunCut = faRun( [ "diagnostics", sPathSpecA ]);
    expect( aRunCut.sOut ).not.toMatch( /two\.test\.js/ );
    expect( aRunCut.cExit ).toBe( 0 );
  });
});

// @proves s-6gfnun
describe( "concord-sid-lists-links — the --sid query", () => {
  /* {#it-n2fxjh} */ test( "prints the marker and every link, the stale one marked, PAIRED "
    + "with a statement no test links", () => {
    const sText = "The listed rule holds.";
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-sid001} " + sText,
        "* {#s-sid002} Another rule holds."
      ]),
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        fsLink( "s-sid001", fsHash( sText )),
        "test( \"first test\", () => {} );",
        "// @proves s-sid001@0000000",
        "describe( \"second block\", () => {",
        "  test( \"inner\", () => {} );",
        "} );",
        ""
      ].join( "\n" )
    });
    const aRun = faRun( [ "query", "--sid", "s-sid001" ], null, { bSkipIntegrityBootstrap: true });
    const vsLine = aRun.sStdout.trim().split( "\n" );
    expect( vsLine ).toHaveLength( 3 );
    expect( vsLine[ 0 ]).toMatch( /^specs\/a\.md:5\b/ );
    expect( vsLine[ 1 ]).toMatch( /^test\/one\.test\.js:2  lines 3-3/ );
    expect( vsLine[ 1 ]).toBe(
      "test/one.test.js:2  lines 3-3  s-sid001  current"
    );
    expect( vsLine[ 1 ]).not.toMatch( /stale/ );
    expect( vsLine[ 2 ]).toMatch( /^test\/one\.test\.js:4  lines 5-7/ );
    expect( vsLine[ 2 ]).toMatch( /s-sid001.*stale/ );
    expect( aRun.cExit ).toBe( 0 );
    const aRunNone = faRun( [ "query", "--sid", "s-sid002" ], null, { bSkipIntegrityBootstrap: true });
    expect( aRunNone.sStdout ).toMatch( /^specs\/a\.md:6\b/ );
    expect( aRunNone.sStdout ).toMatch( /no link/ );
    expect( aRunNone.cExit ).toBe( 0 );
  });
});

// @proves s-ar1i87
// @proves s-u2lhta
// @proves s-b8vvpd
// @proves s-emmdvh
describe( "concord-placeholder-reported-not-failing — a placeholder", () => {
  /* {#it-yhdny5} */ test( "is named and passes, PAIRED with the spec made complete, which "
    + "fails on it", () => {
    const sText = "The linked rule holds.";
    const sPathSpec = path.join( "specs", "pl.md" );
    const vsBody = [
      "* {#s-plc001} " + sText,
      "* {#s-?} The placeholder rule holds."
    ];
    const sTest = [
      "// @spec specs/pl.md",
      fsLink( "s-plc001", fsHash( sText )),
      "/* {#ut-plc001} */ test( \"linked\", () => {} );",
      ""
    ].join( "\n" );
    const nLine = 6;
    fWriteTree({
      [ sPathSpec ]: fsSpecStmt( "P", [
        "* {#s-plc001} " + sText
      ], false ),
      [ sPathTestOne ]: sTest
    });
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    fWriteFixture( sPathSpec, fsSpecStmt( "P", vsBody, false ));
    const aRun = faRun( [ "diagnostics", sPathSpec ]);
    const vsPlace = fvsLineInSection( aRun.sOut, sTitlePlaceholder );
    expect( vsPlace ).toHaveLength( 1 );
    expect( vsPlace[ 0 ]).toMatch(
      new RegExp( "^specs/pl\\.md:" + nLine + " .*The placeholder rule" )
    );
    expect( fvsLineInSection( aRun.sOut, sTitleUnproved )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, sTitleMarker )).toEqual( [] );
    expect( aRun.cExit ).toBe( 0 );
    fWriteFixture( sPathSpec, fsSpecStmt( "P", vsBody, true ));
    const aRunComplete = faRun( [ "diagnostics", sPathSpec ]);
    const vsFail = fvsLineInSection( aRunComplete.sOut, sTitleComplete );
    expect( vsFail ).toHaveLength( 1 );
    expect( vsFail[ 0 ]).toMatch( /The placeholder rule/ );
    expect( aRunComplete.cExit ).not.toBe( 0 );
  });
});

// @proves s-pe5j7a
describe( "concord-assign-replaces-placeholders — --assign", () => {
  /* {#it-5qtr5n} */ test( "gives each placeholder a fresh id and changes nothing else, PAIRED "
    + "with a second run, which does nothing", () => {
    const sPathSpecSub = path.join( "specs", "sub", "b.md" );
    const sSpecA = fsSpecStmt( "A", [
      "* {#s-?} The first placeholder rule.",
      "* {#s-asg001} The marked rule.",
      "* A span `{#s-?}` stays.",
      "",
      "```text",
      "{#s-?}",
      "```"
    ]);
    const sSpecB = fsSpecStmt( "B", [
      "* {#s-?} The second placeholder rule.",
      "* {#s-?} The third placeholder rule."
    ]);
    fWriteTree({ [ sPathSpecA ]: sSpecA, [ sPathSpecSub ]: sSpecB });
    const aRun = faRun( [ "remap" ]);
    expect( aRun.cExit ).toBe( 0 );
    const vsLine = aRun.sStdout.trim().split( "\n" );
    expect( vsLine ).toHaveLength( 4 );
    expect( vsLine[ 3 ]).toMatch(
      /^\.concord\/specification-hashes\.json  recorded 4 statement hashes$/
    );
    const reLine = /^(specs\/[a-z/]+\.md):(\d+) {2}(s-[a-z0-9]{6}) {2}(.*)$/;
    const vtAssign = vsLine.slice( 0, 3 ).map(( sLine ) => sLine.match( reLine ));
    vtAssign.forEach(( t ) => expect( t ).not.toBeNull());
    expect( vtAssign.map(( t ) => t[ 1 ] + ":" + t[ 2 ])).toEqual(
      [ "specs/a.md:5", "specs/sub/b.md:5", "specs/sub/b.md:6" ]
    );
    expect( vtAssign[ 0 ][ 4 ]).toMatch( /^The first placeholder/ );
    expect( vtAssign[ 2 ][ 4 ]).toMatch( /^The third placeholder/ );
    const vsId = vtAssign.map(( t ) => t[ 3 ]);
    expect( new Set( vsId ).size ).toBe( 3 );
    expect( vsId ).not.toContain( "s-asg001" );
    const fsAssigned = ( sSpec, vt ) => {
      const vsSpecLine = sSpec.split( "\n" );
      vt.forEach(( t ) => {
        const n = Number( t[ 2 ]) - 1;
        vsSpecLine[ n ] = vsSpecLine[ n ].replace(
          "{#s-?}", "{#" + t[ 3 ] + "}"
        );
      });
      return vsSpecLine.join( "\n" );
    };
    const sReadA = () => fs.readFileSync(
      path.join( sDirFixture, sPathSpecA ), "utf8"
    );
    const sReadB = () => fs.readFileSync(
      path.join( sDirFixture, sPathSpecSub ), "utf8"
    );
    const sAfterA = fsAssigned( sSpecA, vtAssign.slice( 0, 1 ));
    const sAfterB = fsAssigned( sSpecB, vtAssign.slice( 1 ));
    expect( sReadA()).toBe( sAfterA );
    expect( sReadB()).toBe( sAfterB );
    expect( sAfterA ).toMatch( /`\{#s-\?\}`/ );
    expect( sAfterA ).toMatch( /\n\{#s-\?\}\n/ );
    const aRunAgain = faRun( [ "remap" ]);
    expect( aRunAgain.sStdout ).toBe( "" );
    expect( aRunAgain.cExit ).toBe( 0 );
    expect( sReadA()).toBe( sAfterA );
    expect( sReadB()).toBe( sAfterB );
  });

});

// @proves s-i6rjuw
// @proves s-sw5amm
// @proves s-e6klm5
// @proves s-tdw4gj
// @proves s-gpqy5p
// @proves s-4hsltb
// @proves s-s5f1o3
// @proves s-p5s17p
// @proves s-l2jw03
// @proves s-yyl1i0
/* {#it-54e11h} */ test( "the three-way report names missing statement links, unlinked code "
  + "and malformed code references, with whole-tree and spec-scoped exits",
() => {
  const sTextLinked = "The linked rule holds.";
  const sTextUnlinked = "The uncovered rule holds.";
  const sHashLinked = fsHash( sTextLinked );
  fWriteTree({
    "specs/a.md": [
      "# A", "", "Statement ids: complete", "", "## API", "",
      "* {#s-cod001} " + sTextLinked,
      "* {#s-cod002} " + sTextUnlinked,
      ""
    ].join( "\n" ),
    "test/a.test.js": [
      "// @spec specs/a.md",
      "// @proves s-cod001@" + sHashLinked,
      "test( \"proves the linked rule\", () => {} );",
      ""
    ].join( "\n" ),
    "src/unlinked.js": "const unlinked = true;\n",
    "src/bad.js": "// @tested-by test/missing.test.js\nconst bad = true;\n",
    "src/legacy.js": [
      "// @implements s-cod001@" + sHashLinked,
      "// @tested-by test/a.test.js",
      "function linked(){ return true; }", ""
    ].join( "\n" )
  });
  const aReport = faRun(["diagnostics"]);
  expect( aReport.cExit ).toBe( 0 );
  expect( fvsLineInSection(
    aReport.sOut, "statements with no implementation link"
  )).toEqual([ expect.stringContaining( "s-cod002" ) ]);
  expect( fvsIdInSection( aReport.sOut, sTitleUnproved )).toEqual([ "s-cod002" ]);
  expect( fvsLineInSection(
    aReport.sOut, "implementation files with no test link"
  )).toEqual([ "src/bad.js", "src/unlinked.js" ]);
  expect( fvsLineInSection(
    aReport.sOut, "legacy file-only tested-by links"
  )).toEqual(expect.arrayContaining([
    expect.stringContaining("src/legacy.js:2  lines 1-3  @tested-by test/a.test.js")
  ]));
  expect( fvsLineInSection(
    aReport.sOut, "implementation regions without a unit-test link"
  )).toEqual(expect.arrayContaining([
    expect.stringContaining("src/legacy.js:1  lines 1-3  @implements s-cod001")
  ]));
  expect( fvsLineInSection(
    aReport.sOut, "malformed, unresolved or stale code references"
  )).toEqual([
    "src/bad.js:1  lines 1-2  // @tested-by test/missing.test.js "
      + "(no such declared test file)"
  ]);
  expect( faRun([ "diagnostics", "specs/a.md" ]).cExit ).not.toBe( 0 );

  fWriteTree({
    "specs/a.md": fsSpecStmt( "A", [
      `* {#s-cod001} ${sTextLinked}`,
      `* {#s-cod002} ${sTextUnlinked}`
    ], true ),
    "test/a.test.js": [
      "// @spec specs/a.md",
      "// @proves s-cod002@" + fsHash( sTextUnlinked ),
      "test( \"proves a different statement\", () => {} );",
      ""
    ].join( "\n" ),
    "src/a.js": [
      "// @implements s-cod001@" + sHashLinked,
      "// @tested-by test/a.test.js",
      "const linked = true;",
      ""
    ].join( "\n" )
  });
  expect( fvsLineInSection(
    faRun(["diagnostics"]).sOut, "malformed, unresolved or stale code references"
  )).toEqual([ expect.stringContaining(
    "test proves no statement implemented in this region"
  ) ]);
});

// @proves s-wrdbhk
describe( "concord-candidates-ranked — the --candidates query", () => {
  /* {#it-igwhtx} */ test( "ranks the spec's tests by term alone, PAIRED with a test named "
    + "for a case, a test outside the spec and a test already linking the "
    + "statement", () => {
    const sText = "The `fooBar` call returns \"bazqux\".";
    fWriteTree({
      [ sPathSpecA ]: [
        "# A",
        "",
        "## Behaviour",
        "",
        "The rules below are fenced by `alpha-beta-gamma`.",
        "",
        "* {#s-cnd001} " + sText,
        "",
        "## Required cases",
        "",
        "* `alpha-beta-gamma` — the case holds.",
        ""
      ].join( "\n" ),
      [ sPathSpecB ]: fsSpecOwner( "B", [] ),
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        "test( \"names fooBar only\", () => {} );",
        "test( \"holds nothing\", () => {} );",
        "test( \"plain body\", () => {",
        "  const s = \"fooBar bazqux\";",
        "} );",
        "test( \"alpha-beta-gamma — holds\", () => {} );",
        fsLink( "s-cnd001", fsHash( sText )),
        "test( \"linked fooBar bazqux\", () => {} );",
        ""
      ].join( "\n" ),
      [ sPathTestTwo ]: [
        "// @spec specs/b.md",
        "test( \"outside fooBar bazqux\", () => {} );",
        ""
      ].join( "\n" )
    });
    const aRun = faRun( [ "query", "--candidates", "s-cnd001" ]);
    expect( aRun.cExit ).toBe( 0 );
    const vsLine = aRun.sStdout.trim().split( "\n" );
    const fnLineNamed = ( sName ) => vsLine.findIndex(( sLine ) => (
      sLine.includes( sName )
    ));
    expect( vsLine ).toHaveLength( 2 );
    expect( vsLine[ 0 ]).toMatch(
      /plain body {2}score 2 {2}terms: fooBar,bazqux$/
    );
    expect( vsLine[ 1 ]).toMatch(
      /names fooBar only {2}score 1 {2}terms: fooBar$/
    );
    expect( fnLineNamed( "alpha-beta-gamma — holds" )).toBe( -1 );
    expect( fnLineNamed( "holds nothing" )).toBe( -1 );
    expect( fnLineNamed( "outside" )).toBe( -1 );
    expect( fnLineNamed( "linked" )).toBe( -1 );
  });
});

const sTitleRootBad = "malformed root lists";
const sTitleRoot = "roots";
const sTitleArch = "statements rooted in arch";
const sTitleRederive = "re-derive: stale root references";
const sTitleUnstamped = "unstamped root references";
const vsTitleRoot = [
  sTitleRootBad, sTitleRoot, sTitleArch, sTitleRederive, sTitleUnstamped
];

const fWriteSpecs = ( avsBodyForPath, asExtra ) => fWriteTree({
  ...Object.fromEntries( Object.entries( avsBodyForPath ).map(
    ( [ sPathRel, vsBody ] ) => [
      sPathRel, fsSpecStmt( path.basename( sPathRel ), vsBody, false )
    ]
  )),
  ...( asExtra || {})
});

const fsTestLinking = ( sPathOwner, vtLink ) => [ "// @spec " + sPathOwner ]
  .concat( vtLink.flatMap(( t, n ) => [
    fsLink( t[ 0 ], fsHash( t[ 1 ])),
    "test( \"linked " + n + "\", () => {} );"
  ]), [ "" ])
  .join( "\n" );

// @proves s-l2muht
// @proves s-s0vyhy
// @proves s-v20yz5
// @proves s-y462l3
describe( "concord-root-list-forms — a marker's root list", () => {
  /* {#it-bl91kn} */ test( "is read in each form with nothing malformed, PAIRED with a root "
    + "list added or changed without changing the statement hash", () => {
    const sPathSpec = path.join( "specs", "f.md" );
    fWriteSpecs({ [ sPathSpec ]: [
      "* {#s-aaaaaa} Root one holds.",
      "* {#s-bbbbbb} Root two holds.",
      "* {#s-ccccc1 <s-aaaaaa} One root.",
      "* {#s-ccccc2 <s-aaaaaa,s-bbbbbb} Two roots.",
      "* {#s-ccccc3 <arch} An arch decision.",
      "* {#s-ccccc4 <s-aaaaaa} Stamped.",
      "* {#s-?r} A labelled root.",
      "* {#s-ccccc5 <s-?r} A label reference.",
      "* {#s-ccccc6 <arch,s-aaaaaa} Arch first.",
      "* {#s-ccccc7 <s-bbbbbb,arch} Arch last."
    ]});
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    const aRun = faRun( [ "diagnostics", sPathSpec ]);
    expect( fvsLineInSection( aRun.sOut, sTitleMarker )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, sTitleRootBad )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, sTitleRederive )).toEqual( [] );
    const sRoot = fvsLineInSection( aRun.sOut, sTitleRoot ).join( "\n" );
    [
      "s-ccccc1", "s-ccccc2", "s-ccccc4", "s-ccccc5", "s-ccccc6", "s-ccccc7"
    ].forEach(( sId ) => {
      expect( sRoot ).toMatch( new RegExp( "specs/f\\.md:\\d+ +" + sId ));
    });
    const sArch = fvsLineInSection( aRun.sOut, sTitleArch ).join( "\n" );
    expect( sArch ).toMatch( /s-ccccc3 +An arch decision/ );
    expect( sArch ).toMatch( /s-ccccc6 +Arch first\. +beside s-aaaaaa/ );
    expect( sArch ).toMatch( /s-ccccc7 +Arch last\. +beside s-bbbbbb/ );
    expect( aRun.cExit ).toBe( 0 );
    const sText = "The hashed rule holds.";
    const vsList = [
      "", " <arch", " <s-aaaaaa", " <s-aaaaaa",
      " <arch,s-aaaaaa"
    ];
    vsList.forEach(( sList ) => {
      fWriteSpecs({ [ sPathSpec ]: [
        "* {#s-aaaaaa} Root one holds.",
        "* {#s-ddddd1" + sList + "} " + sText
      ]});
      expect( fsHashRun( "s-ddddd1" )).toBe( fsHash( sText ));
    });
  });
});

// @proves s-6or7az
// @proves s-gq9hu3
// @proves s-lkfk0g
// @proves s-n8uc4k
// @proves s-sfuntg
describe( "concord-root-malformed-fails — a malformed root list", () => {
  const fvsSpecA = ( bFixed ) => [
    "* {#s-raaaa1} The root holds.",
    bFixed
      ? "* {#s-rbad01 <s-raaaa1} Names a statement."
      : "* {#s-rbad01 <s-nosuch} Names no statement.",
    "* {#s-rbad02 <s-" + ( bFixed ? "raaaa1" : "rbad02" ) + "} Itself.",
    "* {#s-rcyc01 <s-" + ( bFixed ? "raaaa1" : "rcyc02" ) + "} Cycle one.",
    "* {#s-rbad03 <" + ( bFixed ? "arch,s-raaaa1" : "arch,s-raaaa1,arch" )
      + "} Arch.",
    "* {#s-rbad04 <s-raaaa1" + ( bFixed ? "" : ",s-raaaa1" ) + "} Twice.",
    "* {#s-rbad05 <s-raaaa1@"
      + ( bFixed ? fsHash( "The root holds." ) : "abcdef" ) + "} Stamp.",
    "* {#s-rbad06 <s-?" + ( bFixed ? "one" : "none" ) + "} No label.",
    "* {#s-rbad07 <s-?" + ( bFixed ? "one" : "far" ) + "} Far label.",
    "* {#s-?" + ( bFixed ? "one" : "two" ) + "} Label one.",
    "* {#s-?two} Label two.",
    "* {#s-rbad08 <s-?two} Two-carried label.",
    "* {#s-rbad09 <s-rdup01} A duplicate id."
  ];
  const vsSpecB = [
    "* {#s-rcyc02 <s-rcyc01} Cycle two.",
    "* {#s-?far} A far placeholder.",
    "* {#s-rdup01} Duplicate one."
  ];
  const sPathSpecM = path.join( "specs", "m.md" );

  // @proves s-cn2j53
  // @proves s-9ab4xw
  /* {#it-ptykpo} */ test( "is reported for each fault and fails its spec, PAIRED with every "
    + "list corrected", () => {
    fWriteSpecs({
      [ sPathSpecA ]: fvsSpecA( false ),
      [ sPathSpecB ]: vsSpecB,
      [ sPathSpecM ]: [ "* {#s-rdup01} Duplicate two." ]
    });
    const aRunA = faRun( [ "diagnostics", sPathSpecA ]);
    const vsBadA = fvsLineInSection( aRunA.sOut, sTitleRootBad );
    const vnLineA = [ 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17 ];
    expect( vsBadA ).toHaveLength( vnLineA.length );
    vnLineA.forEach(( nLine ) => {
      expect( vsBadA.some(( sLine ) => (
        sLine.startsWith( "specs/a.md:" + nLine + " " )
      ))).toBe( true );
    });
    expect( fvsLineInSection( aRunA.sOut, sTitleMarker )).toEqual( [] );
    expect( aRunA.cExit ).not.toBe( 0 );
    const aRunB = faRun( [ "diagnostics", sPathSpecB ]);
    expect( fvsLineInSection( aRunB.sOut, sTitleRootBad )).toEqual(
      [ expect.stringMatching( /^specs\/b\.md:5 / ) ]
    );
    expect( aRunB.cExit ).not.toBe( 0 );
    const aRunAll = faRun( ["diagnostics"]);
    expect( fvsLineInSection( aRunAll.sOut, sTitleRootBad )).toHaveLength(
      vnLineA.length + 1
    );
    expect( fvsLineInSection( aRunAll.sOut, sTitleMarker ).join( "\n" ))
      .not.toMatch( /\(malformed\)/ );
    expect( aRunAll.cExit ).not.toBe( 0 );
    fWriteSpecs({
      [ sPathSpecA ]: fvsSpecA( true ), [ sPathSpecB ]: vsSpecB
    });
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    [ sPathSpecA, sPathSpecB ].forEach(( sPathSpec ) => {
      const aRun = faRun( [ "diagnostics", sPathSpec ]);
      expect( fvsLineInSection( aRun.sOut, sTitleRootBad )).toEqual( [] );
      expect( aRun.cExit ).toBe( 0 );
    });
  });
});

// @proves s-8haq5h
describe( "concord-root-optional-unreported — a statement with no root",
  () => {
    // @proves s-8zgyjt
    // @proves s-k3m72a
    /* {#it-2axdi1} */ test( "is never reported, PAIRED with one `<arch` statement, which only "
      + "the arch list names", () => {
      const sPathSpec = path.join( "specs", "o.md" );
      const vtStmt = [
        [ "s-opt001", "The first rule." ], [ "s-opt002", "The second rule." ]
      ];
      const fWrite = ( sList ) => fWriteTree({
        [ sPathSpec ]: fsSpecStmt( "O", [
          "* {#s-opt001} The first rule.",
          "* {#s-opt002" + sList + "} The second rule."
        ], true ),
        [ sPathTestOne ]: fsTestLinking( "specs/o.md", vtStmt )
      });
      fWrite( "" );
      const aRun = faRun( [ "diagnostics", sPathSpec ]);
      vsTitleRoot.forEach(( sTitle ) => {
        expect( fvsLineInSection( aRun.sOut, sTitle )).toEqual( [] );
      });
      expect( aRun.cExit ).toBe( 0 );
      fWrite( " <arch" );
      const aRunArch = faRun( [ "diagnostics", sPathSpec ]);
      vsTitleRoot.filter(( sTitle ) => sTitle !== sTitleArch )
        .forEach(( sTitle ) => {
          expect( fvsLineInSection( aRunArch.sOut, sTitle )).toEqual( [] );
        });
      const sArch = fvsLineInSection( aRunArch.sOut, sTitleArch ).join( "\n" );
      expect( sArch ).toMatch( /s-opt002/ );
      expect( sArch ).not.toMatch( /s-opt001/ );
      expect( aRunArch.cExit ).toBe( 0 );
    });
  }
);

// @proves s-gymqyq
// @proves s-6p2zp4
// @proves s-5i1owy
// @proves s-8fq5cn
describe( "concord-root-coverage-reported — a root's coverage", () => {
  // @proves s-fm2sqk
  /* {#it-ae4gs6} */ test( "counts its satisfied conclusions, PAIRED with an unproved "
    + "conclusion made a covered root", () => {
    const sPathSpecR = path.join( "specs", "r.md" );
    const sPathSpecC = path.join( "specs", "c.md" );
    const vsConc = [
      "* {#s-cov00a <s-cov001} A holds.",
      "* {#s-cov00b <s-cov001} B holds."
    ];
    const fWrite = ( vsMore, vtLink ) => fWriteTree({
      [ sPathSpecR ]: fsSpecStmt( "R", [ "* {#s-cov001} The root." ], false ),
      [ sPathSpecC ]: fsSpecStmt( "C", vsConc.concat( vsMore ), false ),
      [ sPathTestOne ]: fsTestLinking(
        "specs/c.md", [[ "s-cov00a", "A holds." ]].concat( vtLink )
      )
    });
    fWrite( [], [] );
    const aRun = faRun( ["diagnostics"] );
    const vsRoot = fvsLineInSection( aRun.sOut, sTitleRoot );
    expect( vsRoot ).toEqual([
      "specs/r.md:5  s-cov001",
      "specs/c.md:5  s-cov00a  satisfied",
      "specs/c.md:6  s-cov00b  unsatisfied",
      "1 of 2 satisfied"
    ]);
    const vsUnproved = fvsIdInSection( aRun.sOut, sTitleUnproved );
    expect( vsUnproved ).toContain( "s-cov00b" );
    expect( vsUnproved ).not.toContain( "s-cov001" );
    const aRunRoot = faRun( [ "diagnostics", sPathSpecR ]);
    expect( fvsLineInSection( aRunRoot.sOut, sTitleRoot )).toEqual([
      "specs/r.md:5  s-cov001",
      "specs/c.md:5  s-cov00a  satisfied",
      "specs/c.md:6  s-cov00b  unsatisfied",
      "1 of 2 satisfied"
    ]);
    expect( aRunRoot.cExit ).toBe( 0 );
    fWrite(
      [ "* {#s-cov00c <s-cov00b} C holds." ], [[ "s-cov00c", "C holds." ]]
    );
    const aRunCovered = faRun( ["diagnostics"] );
    const vsCovered = fvsLineInSection( aRunCovered.sOut, sTitleRoot );
    const nRoot = vsCovered.indexOf( "specs/r.md:5  s-cov001" );
    expect( vsCovered.slice( nRoot, nRoot + 4 )).toEqual([
      "specs/r.md:5  s-cov001",
      "specs/c.md:5  s-cov00a  satisfied",
      "specs/c.md:6  s-cov00b  satisfied",
      "covered"
    ]);
    expect( fvsIdInSection( aRunCovered.sOut, sTitleUnproved )).toEqual( [] );
  });
});

// @proves s-4qzv8p
// @proves s-cp0cte
describe( "concord-ruling-quote-unproved — a quote and an arch statement",
  () => {
    /* {#it-rwnyd2} */ test( "an underived quote and an unlinked arch statement are each "
      + "named and fail a complete spec, PAIRED with a proved conclusion "
      + "of the quote and the arch statement linked", () => {
      const sPathSpecQ = path.join( "specs", "q.md" );
      const sTextQuote = "RULING (CEO) 2026-10-09: \"quotes need tests\"";
      const vtLinkFirst = [[ "s-qar001", "The first arch rule." ]];
      const fWrite = ( vsMore, vtLink ) => fWriteTree({
        [ sPathSpecQ ]: fsSpecStmt( "Q", [
          "> {#m-qut001} " + sTextQuote,
          "",
          "* {#s-qar001 <arch} The first arch rule.",
          "* {#s-qar002 <arch} The second arch rule."
        ].concat( vsMore ), true ),
        [ sPathTestOne ]: fsTestLinking(
          "specs/q.md", vtLinkFirst.concat( vtLink )
        )
      });
      fWrite( [], [] );
      const aRun = faRun( [ "diagnostics", sPathSpecQ ]);
      expect( fvsIdInSection( aRun.sOut, sTitleUnproved )).toEqual(
        [ "s-qar002" ]
      );
      expect( fvsLineInSection( aRun.sOut, "underived motives" )).toEqual([
        expect.stringMatching( /^specs\/q\.md:\d+ .*m-qut001/ )
      ]);
      expect( aRun.cExit ).not.toBe( 0 );
      fWrite(
        [
          "* {#s-qcn001 <m-qut001"
            + "} The conclusion holds."
        ],
        [
          [ "s-qcn001", "The conclusion holds." ],
          [ "s-qar002", "The second arch rule." ]
        ]
      );
      const aRunProved = faRun( [ "diagnostics", sPathSpecQ ]);
      expect( fvsIdInSection( aRunProved.sOut, sTitleUnproved )).toEqual( [] );
      expect( fvsLineInSection( aRunProved.sOut, "underived motives" ))
        .toEqual( [] );
      expect( aRunProved.cExit ).toBe( 0 );
    });
  }
);

// @proves s-sfuntg
// @proves s-8wn2ou
// @proves s-1f2z8r
describe( "concord-root-arch-listed — the arch list", () => {
  // @proves s-8zgyjt
  /* {#it-nsyabp} */ test( "names each `<arch` statement grouped by spec, PAIRED with "
    + "`--root arch` printing the same list, and a mixed list named with "
    + "its reference", () => {
    const fWrite = ( vsMore ) => fWriteSpecs({
      [ sPathSpecA ]: [
        "* {#s-rul001} The ruling.",
        "* {#s-arc00a <arch} Arch in a.",
        "* {#s-rtd00a <s-rul001} Rooted in a."
      ],
      [ sPathSpecB ]: [
        "* {#s-arc00b <arch} Arch in b.",
        "* {#s-rtd00b <s-rul001} Rooted in b."
      ].concat( vsMore )
    });
    fWrite( [] );
    const aRun = faRun( ["diagnostics"] );
    const vsArch = [
      "specs/a.md", "6  s-arc00a  Arch in a.",
      "specs/b.md", "5  s-arc00b  Arch in b."
    ];
    expect( fvsLineInSection( aRun.sOut, sTitleArch )).toEqual( vsArch );
    expect( aRun.cExit ).toBe( 0 );
    const aRunArch = faRun( [ "query", "--root", "arch" ]);
    expect( fvsLineInSection( aRunArch.sStdout, sTitleArch )).toEqual( vsArch );
    expect( aRunArch.cExit ).toBe( 0 );
    fWrite( [ "* {#s-mix00b <arch,s-rul001} Partly his." ]);
    expect( fvsLineInSection( faRun( ["diagnostics"] ).sOut, sTitleArch )).toEqual(
      vsArch.concat([ "7  s-mix00b  Partly his.  beside s-rul001" ])
    );
    const vsRoot = faRun( [ "query", "--root", "s-rul001" ]).sStdout.split( "\n" )
      .map(( sLine ) => sLine.trim());
    expect( vsRoot ).toContain( "specs/b.md:7  s-mix00b  unsatisfied" );
  });
});

// @proves s-jie6z5
// @proves s-n8uc4k
describe( "concord-root-rederive-listed — specification immutability", () => {
  // @proves s-rnxbde
  // @proves s-7x4m2q
  // @proves s-3n9b5v
  /* {#it-4xsrvz} */ test( "remap strips legacy root hashes and rejects editing a rooted statement", () => {
    const sRootOld = "The root text holds.";
    const sRootNew = "The root text stands.";
    const fWrite = ( sRoot, sStamp ) => {
      fWriteFixture( sPathSpecA, fsSpecStmt( "a.md", [
        "* {#s-rdv001} " + sRoot
      ], false ));
      fWriteFixture( sPathSpecB, fsSpecStmt( "b.md", [
        "* {#s-rdv002 <s-rdv001"
          + ( sStamp === "" ? "" : "@" + sStamp ) + "} Derived."
      ], false ));
    };
    fWrite( sRootOld, fsHash( sRootOld ));
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( sDirFixture, sPathSpecB ), "utf8" ))
      .toContain( "<s-rdv001} Derived." );
    expect( fvsLineInSection( faRun( ["diagnostics"] ).sOut, sTitleRederive )).toEqual( [] );
    fWrite( sRootOld, "0000000" );
    const aStaleForRoot = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aStaleForRoot.sOut, sTitleRederive )).toEqual([
      expect.stringMatching( /^specs\/b\.md:\d+ .*s-rdv001/ )
    ]);
    const aStaleCarriedBySpec = faRun( [ "diagnostics", sPathSpecB ]);
    expect( fvsLineInSection(
      aStaleCarriedBySpec.sOut, sTitleRederive
    )).toEqual([
      expect.stringMatching( /^specs\/b\.md:\d+ .*s-rdv001/ )
    ]);
    expect( aStaleForRoot.cExit ).toBe( 0 );
    fWrite( sRootNew, "" );
    const aChanged = faRun( ["diagnostics"] );
    expect( aChanged.sOut ).toMatch( /immutable specification #s-rdv001 has changed/i );
    expect( fvsLineInSection( aChanged.sOut, sTitleRederive )).toEqual( [] );
    expect( aChanged.cExit ).not.toBe( 0 );
  });
});

// @proves s-p6t1zy
// @proves s-n8uc4k
// @proves s-sfuntg
describe( "concord-root-unstamped-listed — an unstamped reference", () => {
  // @proves s-88vyl6
  /* {#it-6gw50b} */ test( "is named by the full run, and the path run exits as without the "
    + "root list", () => {
    const fWrite = ( sList ) => fWriteSpecs({
      [ sPathSpecA ]: [ "* {#s-ust001} The root." ],
      [ sPathSpecB ]: [ "* {#s-ust002" + sList + "} The conclusion." ]
    });
    fWrite( "" );
    const cExitBare = faRun( [ "diagnostics", sPathSpecB ]).cExit;
    fWrite( " <s-ust001" );
    const aRun = faRun( ["diagnostics"] );
    const vsUnstamped = fvsLineInSection( aRun.sOut, sTitleUnstamped );
    expect( vsUnstamped ).toHaveLength( 1 );
    expect( vsUnstamped[ 0 ]).toMatch(
      /^specs\/b\.md:5 +s-ust002 .*s-ust001/
    );
    expect( aRun.cExit ).toBe( 0 );
    const aRunScoped = faRun( [ "diagnostics", sPathSpecB ]);
    expect( fvsLineInSection( aRunScoped.sOut, sTitleUnstamped )).toHaveLength( 1 );
    expect( aRunScoped.cExit ).toBe( cExitBare );
  });
});

// @proves s-q3b9vc
// @proves s-pe5j7a
describe( "concord-root-assign-stamps — --assign over root lists", () => {
  /* {#it-pnudln} */ test( "assigns, rewrites and stamps references, leaving stale stamps and "
    + "malformed lists, PAIRED with a second run, which does nothing", () => {
    const vsBody = [
      "* {#s-?r} The labelled root.",
      "* {#s-? <s-?r} The labelled conclusion.",
      "* {#s-ast001} An existing root.",
      "* {#s-ast002 <s-ast001} Unstamped.",
      "* {#s-ast003 <s-ast001@0000000} A stale stamp.",
      "* {#s-ast004 <s-nosuch} A malformed list."
    ];
    const sSpec = fsSpecStmt( "A", vsBody, false );
    fWriteTree({ [ sPathSpecA ]: sSpec });
    const aRun = faRun( [ "remap" ]);
    expect( aRun.cExit ).toBe( 0 );
    const vsOut = aRun.sStdout.trim().split( "\n" );
    expect( vsOut ).toHaveLength( 5 );
    const reAssign = /^specs\/a\.md:(\d+) {2}(s-[a-z0-9]{6}) {2}The /;
    const vtAssign = vsOut.slice( 0, 2 ).map(( s ) => s.match( reAssign ));
    expect( vtAssign.map(( t ) => t[ 1 ])).toEqual( [ "5", "6" ] );
    const [ sIdRoot, sIdConc ] = vtAssign.map(( t ) => t[ 2 ]);
    expect( sIdRoot ).not.toBe( sIdConc );
    expect( vsOut.slice( 2, 4 )).toEqual([
      "specs/a.md:6  " + sIdConc + "  <" + sIdRoot,
      "specs/a.md:9  s-ast003  <s-ast001"
    ]);
    expect( vsOut[ 4 ]).toMatch(
      /^\.concord\/specification-hashes\.json  recorded 6 statement hashes$/
    );
    const sAfter = fsSpecStmt( "A", [
      "* {#" + sIdRoot + "} The labelled root.",
      "* {#" + sIdConc + " <" + sIdRoot + "} The labelled conclusion.",
      "* {#s-ast001} An existing root.",
      "* {#s-ast002 <s-ast001} Unstamped.",
      "* {#s-ast003 <s-ast001} A stale stamp.",
      "* {#s-ast004 <s-nosuch} A malformed list."
    ], false );
    const sRead = () => fs.readFileSync(
      path.join( sDirFixture, sPathSpecA ), "utf8"
    );
    expect( sRead()).toBe( sAfter );
    const aRunAgain = faRun( [ "remap" ]);
    expect( aRunAgain.sStdout ).toBe( "" );
    expect( aRunAgain.cExit ).toBe( 0 );
    expect( sRead()).toBe( sAfter );
  });
});

// @proves s-1f2z8r
describe( "concord-root-query-lists — the --root query", () => {
  /* {#it-cxqrws} */ test( "prints a root's conclusions and count, PAIRED with a statement "
    + "that is no root and an unknown id", () => {
    fWriteSpecs(
      { [ sPathSpecA ]: [
        "* {#s-rq0001} The root.",
        "* {#s-rq0002 <s-rq0001} Proved.",
        "* {#s-rq0003 <s-rq0001} Unproved.",
        "* {#s-rq0004} A plain rule."
      ]},
      { [ sPathTestOne ]: fsTestLinking(
        "specs/a.md", [[ "s-rq0002", "Proved." ]]
      )}
    );
    const aRun = faRun( [ "query", "--root", "s-rq0001" ]);
    expect( aRun.sStdout.trim().split( "\n" )).toEqual([
      "specs/a.md:5  s-rq0001",
      "  specs/a.md:6  s-rq0002  satisfied",
      "  specs/a.md:7  s-rq0003  unsatisfied",
      "  1 of 2 satisfied"
    ]);
    expect( aRun.cExit ).toBe( 0 );
    const aRunPlain = faRun( [ "query", "--root", "s-rq0004" ]);
    expect( aRunPlain.sStdout ).toMatch( /no conclusions/ );
    expect( aRunPlain.cExit ).toBe( 0 );
    const aRunNone = faRun( [ "query", "--root", "s-zzzzzz" ]);
    expect( aRunNone.sStdout ).toBe( "" );
    expect( aRunNone.cExit ).not.toBe( 0 );
  });
});

// @proves s-hd60nn
describe( "concord-extra-path-refused — an extra spec path", () => {
  const sPathGamma = path.join( "specs", "gamma.md" );

  const fExpectRefused = ( vsArg ) => {
    const aRun = faRun( vsArg );
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStdout ).toBe( "" );
    expect( aRun.sOut ).toMatch( /usage: / );
  };

  /* {#it-45nxkd} */ test( "a second path, or a path beside a query form or --assign, maps "
    + "nothing and exits 2 with the usage line on stderr; PAIRED with one "
    + "path, which maps it", () => {
      fExpectRefused([ sPathSpecRel, sPathGamma ]);
      fExpectRefused([ "query", "--sid", "s-zzzzzz", sPathSpecRel ]);
      fExpectRefused([ "query", "--hash", "s-zzzzzz", sPathSpecRel ]);
      fExpectRefused([ "query", "--candidates", "s-zzzzzz", sPathSpecRel ]);
      fExpectRefused([ "query", "--root", "arch", sPathSpecRel ]);
      fExpectRefused([ "remap", sPathSpecRel ]);
      const aRun = faRun([ "diagnostics", sPathSpecRel ]);
      expect( aRun.sStdout ).toMatch( /^Unlinked tests: \d+ of \d+$/m );
      expect( aRun.cExit ).toBe( 0 );
    });
});

const sPathTestWeb = path.join(
  "packages", "web-client", "test", "w.test.js"
);

const fsLinkPart = ( sId, sHash, sPart ) => (
  fsLink( sId, sHash ) + " part=" + sPart
);

const fsTestLinks = ( vsOwner, vtLink ) => vsOwner
  .map(( sPathOwner ) => "// @spec " + sPathOwner )
  .concat( vtLink.flatMap(( tLink ) => [
    tLink[ 0 ], "test( \"" + tLink[ 1 ] + "\", () => {} );"
  ]), [ "" ])
  .join( "\n" );

const fvsReadTree = () => fs.readdirSync( sDirFixture, { recursive: true })
  .map(( sPathRel ) => path.join( sDirFixture, sPathRel ))
  .filter(( sPath ) => {
    const sPathRel = path.relative( sDirFixture, sPath );
    const sPathCache = path.join( "tmp", "concord", "cache" );
    return sPathRel !== path.join( "tmp", "concord", "cache.bin" )
      && !sPathRel.startsWith( sPathCache + path.sep );
  })
  .filter(( sPath ) => fs.statSync( sPath ).isFile())
  .sort()
  .map(( sPath ) => sPath + "\n" + fs.readFileSync( sPath, "utf8" ));

const sReSplit = /--split-parts splits it into derived statements/;

const fsTextDerived = ( sTextParent, sLabel ) => (
  sTextParent + " applied to the " + sLabel + "."
);

const fsHashDerived = ( sTextParent, sLabel ) => fsHash(
  fsTextDerived( sTextParent, sLabel )
);

describe( "a part list", () => {
  // @proves s-iwko4c
  // @proves s-4m6qz8
  // @proves s-x7m9qd
  /* {#it-9hy0dv} */ test( "on a marker of any type, in any form, is malformed and its (6) "
    + "entry says --split-parts splits it, the run with its spec failing, "
    + "PAIRED with the part lists removed, which leaves nothing in (6)",
  () => {
    const vsPart = [
      " parts=terminal,web", " <arch parts=terminal,web", " parts=web",
      " parts=Web,x"
    ];
    const fWrite = ( bParts ) => fWriteSpecs({ [ sPathSpecA ]: vsPart
      .map(( sParts, n ) => (
        "* {#s-pl000" + n + ( bParts ? sParts : "" ) + "} Rule pl " + n + "."
      ))
      .concat(
        "* {#p-pl0009 >specs/a.md" + ( bParts ? " parts=a,b" : "" )
        + "} A pointer.",
        "* {#s-pl0008} A rule with no part list."
      )});
    fWrite( true );
    const aRun = faRun( [ "diagnostics", sPathSpecA ]);
    const vsBad = fvsLineInSection( aRun.sOut, sTitleMarker );
    expect( vsBad.map(( sLine ) => sLine.split( " " )[ 0 ])).toEqual([
      "specs/a.md:5", "specs/a.md:6", "specs/a.md:7", "specs/a.md:8",
      "specs/a.md:9"
    ]);
    vsBad.forEach(( sLine ) => expect( sLine ).toMatch( sReSplit ));
    expect( aRun.cExit ).not.toBe( 0 );
    fWrite( false );
    const aRunNone = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunNone.sOut, sTitleMarker )).toEqual( [] );
    expect( aRunNone.cExit ).toBe( 0 );
  });
});

describe( "derived statements", () => {
  const sTextParent = "Every surface holds the rule.";
  const fasBodyDerived = ( vsLabelProved ) => ({
    [ sPathSpecA ]: fsSpecStmt( "A", [
      "* {#s-dv0000} " + sTextParent,
      "* {#s-dv0001 surface=terminal} {s-dv0000} applied to the terminal.",
      "* {#s-dv0002 <arch surface=web} {s-dv0000} applied to the web."
    ]),
    [ sPathTestOne ]: fsTestLinks( [], vsLabelProved
      .filter(( sLabel ) => sLabel === "terminal" )
      .map(( sLabel ) => [
        fsLink( "s-dv0001", fsHashDerived( sTextParent, sLabel )),
        "terminal arm"
      ])),
    [ sPathTestWeb ]: fsTestLinks( [], vsLabelProved
      .filter(( sLabel ) => sLabel === "web" )
      .map(( sLabel ) => [
        fsLink( "s-dv0002", fsHashDerived( sTextParent, sLabel )),
        "web arm"
      ]))
  });

  // @proves s-13qcjo
  // @proves s-ixasv4
  // @proves s-fm2sqk
  // @proves s-qmf2lg
  // @proves s-efoflb
  // @proves s-6p2zp4
  /* {#it-drbjys} */ test( "make their parent a root that is no unproved statement, each "
    + "conclusion shown with its surface, the root unsatisfied while one "
    + "is unproved, PAIRED with the missing one proved from the web suite, "
    + "which covers the root", () => {
    fWriteTree( fasBodyDerived([ "terminal" ]));
    const aRun = faRun( ["diagnostics"] );
    expect( fvsIdInSection( aRun.sOut, sTitleUnproved )).toEqual(
      [ "s-dv0002" ]
    );
    expect( fvsLineInSection( aRun.sOut, sTitleRoot )).toEqual([
      "specs/a.md:5  s-dv0000",
      "specs/a.md:6  s-dv0001  surface=terminal  satisfied",
      "specs/a.md:7  s-dv0002  surface=web  unsatisfied",
      "1 of 2 satisfied"
    ]);
    expect( faRun( [ "query", "--root", "s-dv0000" ]).sStdout ).toBe([
      "specs/a.md:5  s-dv0000",
      "  specs/a.md:6  s-dv0001  surface=terminal  satisfied",
      "  specs/a.md:7  s-dv0002  surface=web  unsatisfied",
      "  1 of 2 satisfied",
      ""
    ].join( "\n" ));
    fWriteTree( fasBodyDerived([ "terminal", "web" ]));
    const aRunBoth = faRun( ["diagnostics"] );
    expect( fvsIdInSection( aRunBoth.sOut, sTitleUnproved )).toEqual( [] );
    expect( fvsLineInSection( aRunBoth.sOut, sTitleRoot ))
      .toContain( "covered" );
  });

  // @proves s-nktt4y
  /* {#it-h48st6} */ test( "for one surface only leave no list, exit code or gate entry "
    + "naming the parent for another surface, PAIRED with the second "
    + "surface's statement written, which changes only its own lines", () => {
    const sSpecOne = fsSpecStmt( "A", [
      "* {#s-sm0000} A permission question is plain text.",
      "* {#s-sm0001 <arch surface=browser} {s-sm0000} applied to the browser."
    ]);
    fWriteTree({ [ sPathSpecA ]: sSpecOne });
    const aRunOne = faRun( ["diagnostics"] );
    const aRunPath = faRun( [ "diagnostics", sPathSpecA ], null, { bSkipIntegrityBootstrap: true });
    const aGate = faRun( [ "validate" ]);
    expect( aGate.cExit ).toBe( 1 );
    expect( aGate.sStdout ).toContain( "no accepted module map" );
    expect( aGate.sStdout ).toContain( "project declares no runtime coverage" );
    expect( aGate.sStdout ).not.toMatch( /s-sm0000/ );
    expect( aRunPath.cExit ).toBe( 0 );
    expect( aRunOne.sOut ).not.toMatch( /terminal|missing/ );
    fWriteTree({ [ sPathSpecA ]: sSpecOne + [
      "* {#s-sm0002 <arch surface=terminal} {s-sm0000} applied to the "
        + "terminal.",
      ""
    ].join( "\n" )});
    const aRunTwo = faRun( ["diagnostics"] );
    const vsAdded = aRunTwo.sOut.split( "\n" )
      .filter(( sLine ) => !aRunOne.sOut.split( "\n" ).includes( sLine ));
    vsAdded.forEach(( sLine ) => expect( sLine ).toMatch(
      /s-sm0002|^\S.*\(\d+\):$|^\s*\d+ of \d+|^Unlinked tests|^Completeness:/
    ));
    expect( vsAdded.some(( sLine ) => /s-sm0002/.test( sLine ))).toBe( true );
  });

  // @proves s-n4cy8b
  /* {#it-z62p02} */ test( "are each implemented whole: an @implements naming the parent "
    + "counts for none of them and (31) never names the root, PAIRED with "
    + "an @implements naming one of them, which removes only it", () => {
    const sImpl = ( vsRef ) => vsRef.concat(
      "// @tested-by test/one.test.js", "const x = 1;", ""
    ).join( "\n" );
    const asBody = fasBodyDerived([ "terminal", "web" ]);
    fWriteTree({
      ...asBody,
      "src/impl.js": sImpl([
        "// @implements s-dv0000@" + fsHash( sTextParent )
      ])
    });
    const aRun = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRun.sOut, sTitleNoImplementation )).toEqual(
      [ "specs/a.md:6  s-dv0001", "specs/a.md:7  s-dv0002" ]
    );
    fWriteTree({
      ...asBody,
      "src/impl.js": sImpl([
        "// @implements s-dv0001@" + fsHashDerived( sTextParent, "terminal" )
      ])
    });
    const aRunOne = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunOne.sOut, sTitleNoImplementation )).toEqual(
      [ "specs/a.md:7  s-dv0002" ]
    );
  });
});

// @proves s-lf00bp
describe( "a part link", () => {
  /* {#it-33k9ag} */ test( "is malformed and resolves nothing, its (8) entry saying "
    + "--split-parts splits it, the statement unproved and the run with "
    + "its spec failing, PAIRED with the same links whole, which resolve",
  () => {
    const sText = "The rule holds.";
    const sHash = fsHash( sText );
    const fWrite = ( bPart ) => fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-lr0001} " + sText ]),
      [ sPathTestOne ]: fsTestLinks( [ "specs/a.md" ], [
        [ bPart
          ? fsLinkPart( "s-lr0001", sHash, "cli" )
          : fsLink( "s-lr0001", sHash ), "cli" ],
        [ bPart
          ? fsLinkPart( "s-lr0001", "0000000", "web" ) + "  "
          : fsLink( "s-lr0001", "0000000" ), "web stale" ]
      ])
    });
    fWrite( true );
    const aRun = faRun( [ "diagnostics", sPathSpecA ]);
    const vsBad = fvsLineInSection( aRun.sOut, sTitleLinkBad );
    expect( vsBad ).toHaveLength( 2 );
    expect( vsBad[ 0 ]).toMatch( /^test\/one\.test\.js:2 .*part=cli/ );
    expect( vsBad[ 1 ]).toMatch( /^test\/one\.test\.js:4 .*part=web/ );
    vsBad.forEach(( sLine ) => expect( sLine ).toMatch( sReSplit ));
    expect( fvsLineInSection( aRun.sOut, sTitleStale )).toEqual( [] );
    expect( fvsIdInSection( aRun.sOut, sTitleUnproved )).toEqual(
      [ "s-lr0001" ]
    );
    expect( aRun.cExit ).not.toBe( 0 );
    fWrite( false );
    const aRunWhole = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunWhole.sOut, sTitleLinkBad )).toEqual( [] );
    expect( fvsLineInSection( aRunWhole.sOut, sTitleStale )).toEqual( [] );
    expect( fvsLineInSection( aRunWhole.sOut, sTitleUnproved )).toEqual( [] );
  });
});

// @proves s-lf00bp
describe( "a part link naming a statement with no part list", () => {
  /* {#it-ltnuu4} */ test( "lists no proposed part and owns no file, the file with no owner "
    + "line named in (3) and its test unlinked, PAIRED with the links "
    + "whole, after which the statement is proved", () => {
    const sText = "The `fooBar` rule holds.";
    const sHash = fsHash( sText );
    const fWrite = ( bPart ) => fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-pp0001} " + sText ]),
      [ sPathTestOne ]: fsTestLinks( [], [[
        bPart
          ? fsLinkPart( "s-pp0001", sHash, "terminal" )
          : fsLink( "s-pp0001", sHash ),
        "fooBar terminal arm"
      ]])
    });
    fWrite( true );
    const aRun = faRun( ["diagnostics"] );
    expect( aRun.sOut ).not.toMatch( /proposed/ );
    expect( fvsLineInSection( aRun.sOut, sTitleNoOwner )).toEqual(
      [ "test/one.test.js" ]
    );
    expect( fvsLineInSection( aRun.sOut, sTitleLinkBad ).join( "" ))
      .toMatch( sReSplit );
    expect( fvsLineInSection( aRun.sOut, sTitleUnlinked )).toEqual(
      [ "test/one.test.js  1" ]
    );
    expect( fvsIdInSection( aRun.sOut, sTitleUnproved )).toEqual(
      [ "s-pp0001" ]
    );
    fWrite( false );
    const aRunWhole = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunWhole.sOut, sTitleNoOwner )).toEqual( [] );
    expect( fvsLineInSection( aRunWhole.sOut, sTitleUnproved )).toEqual( [] );
  });
});

// @proves s-zybg31
// @proves s-b21zr4
// @proves s-hd60nn
// @proves s-6gfnun
describe( "--cross-suite and --sid over derived statements", () => {
  // @proves s-3oxidy
  /* {#it-snx3h6} */ test( "--sid gives each link's place, source range, hash and state with no "
    + "label, PAIRED with --cross-suite listing each statement linked "
    + "from two suites, a parent's derived statements apart, writing "
    + "nothing, and refusing a spec path", () => {
    const fsH = ( sId ) => fsHash( "Rule " + sId + "." );
    const vsId = [ "s-cs0001", "s-cs0002", "s-cs0003", "s-cs0004" ];
    const vsHashDerived = [ "terminal", "web" ].map(( sLabel ) => (
      fsHashDerived( "Rule s-cs0004.", sLabel )
    ));
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-cs0001} Rule s-cs0001.",
        "* {#s-cs0002} Rule s-cs0002.",
        "* {#s-cs0003} Rule s-cs0003.",
        "* {#s-cs0004} Rule s-cs0004.",
        "* {#s-cs0005 surface=terminal} {s-cs0004} applied to the terminal.",
        "* {#s-cs0006 surface=web} {s-cs0004} applied to the web."
      ]),
      [ sPathTestOne ]: fsTestLinks( [ "specs/a.md" ], [
        [ fsLink( vsId[ 0 ], fsH( vsId[ 0 ])), "t one" ],
        [ fsLink( vsId[ 1 ], fsH( vsId[ 1 ])), "t two" ],
        [ fsLink( vsId[ 2 ], fsH( vsId[ 2 ])), "t three" ],
        [ fsLink( "s-cs0005", vsHashDerived[ 0 ]), "t four" ]
      ]),
      [ sPathTestTwo ]: fsTestLinks( [ "specs/a.md" ], [
        [ fsLink( vsId[ 2 ], fsH( vsId[ 2 ])), "u three" ]
      ]),
      [ sPathTestWeb ]: fsTestLinks( [ "specs/a.md" ], [
        [ fsLink( vsId[ 1 ], fsH( vsId[ 1 ])), "w two" ],
        [ fsLink( "s-cs0006", vsHashDerived[ 1 ]), "w four" ]
      ])
    });
    const aRunSid = faRun( [ "query", "--sid", "s-cs0001" ]);
    expect( aRunSid.sStdout.trim().split( "\n" )).toEqual([
      "specs/a.md:5  s-cs0001  Rule s-cs0001.",
      "test/one.test.js:2  lines 3-3  s-cs0001  current"
    ]);
    expect( aRunSid.cExit ).toBe( 0 );
    faRun([ "remap" ]);
    const vsBefore = fvsReadTree();
    const aRunCross = faRun( [ "query", "--cross-suite" ]);
    expect( aRunCross.sStdout.trim().split( "\n" )).toEqual([
      "specs/a.md:6  s-cs0002",
      "  test/one.test.js:4",
      "  packages/web-client/test/w.test.js:2"
    ]);
    expect( aRunCross.cExit ).toBe( 0 );
    expect( fvsReadTree()).toEqual( vsBefore );
    const aRunRefused = faRun( [ "query", "--cross-suite", sPathSpecA ]);
    expect( aRunRefused.cExit ).toBe( 2 );
    expect( aRunRefused.sStdout ).toBe( "" );
    expect( aRunRefused.sOut ).toMatch( /usage: / );
  });
});

describe( "a surface flag", () => {
  // @proves s-s0x8ie
  // @proves s-m3nvmc
  // @proves s-gry2es
  /* {#it-fjgk6r} */ test( "is read after the root list and before the probe flag with "
    + "nothing malformed, and adding, changing or removing it keeps the "
    + "hash, PAIRED with the flag after the probe flag, which leaves the "
    + "marker unclosed", () => {
    const sTextParent = "Rule sf zero.";
    const fWrite = ( sMarker ) => fWriteSpecs({ [ sPathSpecA ]: [
      "* {#s-sf0000} " + sTextParent,
      "* {#s-sf0001" + sMarker + "} {s-sf0000} applied to the web."
    ]});
    [
      " <arch surface=web probe", " <arch surface=browser-2 probe",
      " <arch probe"
    ].forEach(( sMarker ) => {
      fWrite( sMarker );
      const aRun = faRun( [ "diagnostics", sPathSpecA ]);
      expect( fvsLineInSection( aRun.sOut, sTitleMarker )).toEqual( [] );
      expect( fvsLineInSection( aRun.sOut, sTitleRootBad )).toEqual( [] );
      expect( fsHashRun( "s-sf0001" )).toBe(
        fsHashDerived( sTextParent, "web" )
      );
      expect( faRun( [ "query", "--probes" ]).sStdout ).toBe(
        "specs/a.md:6  s-sf0001\n"
      );
    });
    fWrite( " probe surface=web" );
    expect( fvsLineInSection( faRun( [ "diagnostics", sPathSpecA ]).sOut, sTitleMarker ))
      .toEqual([ expect.stringMatching( /^specs\/a\.md:6 .*\(malformed\)$/ )]);
  });

  // @proves s-ni7ark
  // @proves s-xo5d9n
  /* {#it-bgnkkl} */ test( "is malformed on a statement with no inclusion, on a line of "
    + "another type, empty, in another form or with two labels, each in "
    + "(6), PAIRED with one well-formed label on a derived statement", () => {
    fWriteSpecs({ [ sPathSpecA ]: [
      "* {#s-sb0000} Rule sb zero.",
      "* {#s-sb0001 surface=web} No inclusion here.",
      "* {#p-sb0002 >specs/a.md surface=web} A pointer.",
      "* {#s-sb0003 surface=} {s-sb0000} applied to nothing.",
      "* {#s-sb0004 surface=Web} {s-sb0000} applied to the Web.",
      "* {#s-sb0005 surface=web,cli} {s-sb0000} applied to two.",
      "* {#s-sb0006 surface=web} {s-sb0000} applied to the web."
    ]});
    const vsBad = fvsLineInSection(
      faRun( [ "diagnostics", sPathSpecA ]).sOut, sTitleMarker
    );
    expect( vsBad.map(( sLine ) => sLine.split( " " )[ 0 ])).toEqual([
      "specs/a.md:6", "specs/a.md:7", "specs/a.md:8", "specs/a.md:9",
      "specs/a.md:10"
    ]);
    vsBad.forEach(( sLine ) => expect( sLine ).toMatch( /surface flag/ ));
  });
});

describe( "an inclusion", () => {
  // @proves s-3vhy40
  // @proves s-v20yz5
  // @proves s-y462l3
  // @proves s-8ej89k
  // @proves s-yallh6
  // @proves s-ixasv4
  /* {#it-pxa8dt} */ test( "names an s or m line by id, or by a label of its spec, anywhere "
    + "in a statement's text, PAIRED with the same characters in a code "
    + "span, a line of another type and unmarked text, which are plain "
    + "text", () => {
    fWriteSpecs({ [ sPathSpecA ]: [
      "> {#m-in0000} RULING (CEO): \"Hold it.\"",
      "",
      "* {#s-?rule} Rule in label.",
      "* {#s-in0001} Before {s-?rule} and {m-in0000} after.",
      "* {#s-in0002} Motive {m-in0000} kept.",
      "* {#s-in0003} A span `{s-in0001}` stays.",
      "* {#d-in0004} **Term in.** Means {s-zzzzzz}.",
      "",
      "Unmarked text {s-zzzzzz} here."
    ]});
    const aRun = faRun( ["diagnostics"], null, { bSkipIntegrityBootstrap: true });
    expect( fvsLineInSection( aRun.sOut, sTitleRootBad )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, "underived motives" )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, sTitleRoot )).toEqual( expect
      .arrayContaining([
        "specs/a.md:7  placeholder", "specs/a.md:5  m-in0000"
      ]));
    expect( fsHashRun( "s-in0001" )).toBe(
      fsHash( "Before Rule in label. and RULING (CEO): \"Hold it.\" after." )
    );
    expect( fsHashRun( "s-in0002" )).toBe(
      fsHash( "Motive RULING (CEO): \"Hold it.\" kept." )
    );
    expect( fsHashRun( "s-in0003" )).toBe(
      fsHash( "A span `{s-in0001}` stays." )
    );
    expect( fsHashRun( "d-in0004" )).toBe(
      fsHash( "**Term in.** Means {s-zzzzzz}." )
    );
  });

  // @proves s-y462l3
  /* {#it-yhaewn} */ test( "resolves a label only inside its own spec even when another spec "
    + "uses the same label", () => {
    fWriteSpecs({
      "specs/a.md": [
        "* {#s-?local} A's local placeholder.",
        "* {#s-?froma <s-?local} A's local reference."
      ],
      "specs/b.md": [
        "* {#s-?local} B's local placeholder.",
        "* {#s-?fromb <s-?local} B's local reference."
      ],
      "specs/c.md": [
        "* {#s-clc001 <s-?local} No local placeholder."
      ]
    });

    const aAssign = faRun([ "remap" ]);
    expect( aAssign.cExit ).toBe( 0 );
    [ "specs/a.md", "specs/b.md" ].forEach(( sPath ) => {
      const vsLine = fs.readFileSync(
        path.join( sDirFixture, sPath ), "utf8"
      ).split( "\n" );
      const vsPlaceholder = vsLine[ 4 ].match( /\{#(s-[a-z0-9]{6})\}/ );
      expect( vsPlaceholder ).not.toBeNull();
      expect( vsLine[ 5 ]).toContain( "<" + vsPlaceholder[ 1 ] + "}" );
    });
    expect( fs.readFileSync(
      path.join( sDirFixture, "specs/c.md" ), "utf8"
    )).toContain( "<s-?local}" );

    const aMap = faRun(["diagnostics"]);
    expect( fvsLineInSection( aMap.sOut, sTitleRootBad )).toEqual([
      expect.stringMatching( /^specs\/c\.md:5 / )
    ]);
  });

  // @proves s-bbaxpr
  // @proves s-ickx1f
  // @proves s-dbf45f
  /* {#it-9rreph} */ test( "in each malformed form is named in (13) with what is wrong, "
    + "leaving its marker well formed and its text as written, the gate "
    + "refusing only the one naming an id no marker holds, PAIRED with a "
    + "root list naming a parent, which is not malformed", () => {
    const vsBody = [
      "* {#s-mi0000} Rule mi zero.",
      "* {#s-mi0001} Short {s-abc} id.",
      "* {#s-mi0002} Stamped {s-mi0000@1234567} id.",
      "* {#s-mi0003} Pointer {p-mi0009} id.",
      "* {#p-mi0009 >specs/a.md} A pointer.",
      "* {#s-mi0004} Absent {s-zzzzzz} id.",
      "* {#s-mi0099} Dup one.",
      "* {#s-mi0099} Dup two.",
      "* {#s-mi0005} Twice {s-mi0099} id.",
      "* {#s-mi0006} Label {s-?nowhere} id.",
      "* {#s-mi0007} Own {s-mi0007} id.",
      "* {#s-mi0008 <s-mi0000} Also {s-mi0000} root.",
      "* {#s-mi0010} Cycle {s-mi0011} one.",
      "* {#s-mi0011} Cycle {s-mi0010} two.",
      "* {#s-mi0012} Unclosed {s-mi0000 here."
    ];
    fWriteSpecs({ [ sPathSpecA ]: vsBody });
    const aRun = faRun( ["diagnostics"] );
    const vsBad = fvsLineInSection( aRun.sOut, sTitleRootBad );
    expect( vsBad.map(( sLine ) => sLine.split( "  " )[ 0 ])).toEqual([
      6, 7, 8, 10, 13, 14, 15, 16, 17, 18, 19
    ].map(( nLine ) => "specs/a.md:" + nLine ));
    [
      "{s-abc}", "{s-mi0000@1234567}", "{p-mi0009}", "{s-zzzzzz}",
      "{s-mi0099}", "{s-?nowhere}", "{s-mi0007}", "{s-mi0000}",
      "{s-mi0011}", "{s-mi0010}", "{s-mi0000"
    ].forEach(( sWritten, n ) => {
      expect( vsBad[ n ].split( "  " )[ 1 ]).toBe( sWritten );
      expect( vsBad[ n ]).toMatch( /\(.+\)$/ );
    });
    expect( fvsLineInSection( aRun.sOut, sTitleMarker ).join( "\n" ))
      .not.toMatch( /mi00(?!99)/ );
    expect( fsHashRun( "s-mi0004" )).toBe( fsHash( "Absent {s-zzzzzz} id." ));
    const vsGate = faRun( [ "validate" ]).sStdout.split( "\n" )
      .filter(( sLine ) => sLine.startsWith( "(13)" ));
    expect( vsGate ).toEqual([ "(13) specs/a.md:10  {s-zzzzzz}  "
      + vsBad[ 3 ].replace( /^.*\{s-zzzzzz\} {2}/, "" ) ]);
  });

  // @proves s-n8uc4k
  // @proves s-9ab4xw
  /* {#it-dzjykg} */ test( "malformed, is named in (13) by its own spec's path run, which "
    + "exits non-zero, PAIRED with another spec's path run, which neither "
    + "names it nor fails", () => {
    fWriteSpecs({
      [ sPathSpecA ]: [ "* {#s-nx0001} Absent {s-zzzzzz} id." ],
      [ sPathSpecB ]: [ "* {#s-nx0002} Rule nx two." ]
    });
    const aRunA = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunA.sOut, sTitleRootBad )
      .map(( sLine ) => sLine.split( "  " ).slice( 0, 2 ).join( "  " )))
      .toEqual([ "specs/a.md:5  {s-zzzzzz}" ]);
    expect( aRunA.cExit ).not.toBe( 0 );
    const aRunB = faRun( [ "diagnostics", sPathSpecB ]);
    expect( fvsLineInSection( aRunB.sOut, sTitleRootBad )).toEqual( [] );
    expect( aRunB.cExit ).toBe( 0 );
  });

  // @proves s-fc4ubx
  // @proves s-83mryk
  // @proves s-c9xoyo
  // @proves s-271vlg
  // @proves s-qln1ta
  /* {#it-iw4p0w} */ test( "is replaced, before hashing, by the normalised text of the line "
    + "it names, its own inclusions first, so editing the parent stales "
    + "each link and implementation reference to a derived statement, "
    + "PAIRED with an inclusion that does not resolve, kept as written",
  () => {
    const fWrite = ( sTextParent ) => fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-hf0000} " + sTextParent,
        "* {#s-hf0001 surface=web} {s-hf0000} applied",
        "  to the web.",
        "* {#s-hf0002} {s-hf0001} Again, {s-zzzzzz} kept."
      ]),
      [ sPathTestOne ]: fsTestLinks( [], [[
        fsLink( "s-hf0001", fsHashDerived( "The parent `rule` holds.", "web" )),
        "web arm"
      ]]),
      "src/impl.js": [
        "// @implements s-hf0001",
        "// @tested-by test/one.test.js",
        "const x = 1;",
        ""
      ].join( "\n" )
    });
    fWrite( "The parent `rule` holds." );
    expect( fsHashRun( "s-hf0002" )).toBe( fsHash(
      "The parent `rule` holds. applied to the web. Again, {s-zzzzzz} kept."
    ));
    const aRun = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRun.sOut, sTitleStale )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, "malformed, unresolved or stale "
      + "code references" )).toEqual( [] );
    fWriteFixture( sPathSpecA, fsSpecStmt( "A", [
      "* {#s-hf0000} The parent `rule` still holds.",
      "* {#s-hf0001 surface=web} {s-hf0000} applied",
      "  to the web.",
      "* {#s-hf0002} {s-hf0001} Again, {s-zzzzzz} kept."
    ]));
    const aRunEdited = faRun( ["diagnostics"] );
    expect( aRunEdited.sOut ).toMatch( /immutable specification #s-hf0000 has changed/i );
    expect( fvsLineInSection( aRunEdited.sOut, sTitleStale )).toEqual( [] );
    expect( fvsLineInSection( aRunEdited.sOut, "malformed, unresolved or "
      + "stale code references" )).toEqual( [] );
  });

  // @proves s-lqyq1i
  // @proves s-53ztk4
  // @proves s-dglucu
  /* {#it-6yum7p} */ test( "is never stamped or listed for re-derive, and --assign replaces "
    + "only its label with the id it gives, keeping the hash, PAIRED with "
    + "a root list naming the same parent, which is stamped and re-derived",
  () => {
    const vsBody = [
      "* {#s-?base} Base rule.",
      "* {#s-rd0001} {s-?base} applied to the cli.",
      "* {#s-rd0002 <s-?base} Rooted in base."
    ];
    fWriteSpecs({ [ sPathSpecA ]: vsBody });
    const sHashDerived = fsHashDerived( "Base rule.", "cli" );
    expect( fvsIdInSection(
      faRun( ["diagnostics"], null, { bSkipIntegrityBootstrap: true }).sOut, sTitleUnstamped
    )).toEqual(
      [ "specs/a.md:7" ]
    );
    expect( faRun( [ "remap" ]).cExit ).toBe( 0 );
    const sSpec = fs.readFileSync(
      path.join( sDirFixture, sPathSpecA ), "utf8"
    );
    const sId = sSpec.match( /\{#(s-[a-z0-9]{6})\} Base rule\./ )[ 1 ];
    expect( sSpec ).toBe( fsSpecStmt( "a.md", [
      "* {#" + sId + "} Base rule.",
      "* {#s-rd0001} {" + sId + "} applied to the cli.",
      "* {#s-rd0002 <" + sId
        + "} Rooted in base."
    ], false ));
    expect( fsHashRun( "s-rd0001" )).toBe( sHashDerived );
    fs.writeFileSync(
      path.join( sDirFixture, sPathSpecA ),
      sSpec.replace( "} Base rule.", "} Base rule changed." )
    );
    const aRun = faRun( ["diagnostics"] );
    expect( aRun.sOut ).toMatch( /immutable specification #s-[a-z0-9]{6} has changed/i );
    expect( fvsLineInSection( aRun.sOut, sTitleRederive )).toEqual( [] );
  });

  // @proves s-ihqgan
  /* {#it-gnmqki} */ test( "gives --candidates the distinctive terms of the text it names, "
    + "PAIRED with the inclusion in a code span, which gives none", () => {
    const fWrite = ( sInclusion ) => fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-cd0000} The `fooBar` call holds.",
        "* {#s-cd0001 surface=web} " + sInclusion + " applied to the web."
      ]),
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        "test( \"calls fooBar\", () => {} );",
        ""
      ].join( "\n" )
    });
    fWrite( "{s-cd0000}" );
    expect( faRun( [ "query", "--candidates", "s-cd0001" ]).sStdout ).toBe(
      "test/one.test.js:2  calls fooBar  score 1  terms: fooBar\n"
    );
    fWrite( "`{s-cd0000}`" );
    expect( faRun( [ "query", "--candidates", "s-cd0001" ]).sStdout ).toBe( "" );
  });
});

describe( "--split-parts", () => {
  const sTextOne = "Rule sp one. continuing line.";
  const sHashOne = fsHash( sTextOne );
  const sHashTwo = fsHash( "Rule sp two." );
  const vsSpecBefore = [
    "* {#s-sp0001 <arch parts=terminal,web probe} Rule sp one.",
    "  continuing line.",
    "* {#s-sp0002} Rule sp two.",
    "* {#s-? parts=a,b} Placeholder rule.",
      "* {#s-sp0003 parts=Bad,x} Bad form.",
      "* {#s-sp0004 parts=alpha,beta} Duplicate id part list.",
      "* {#s-sp0004} Duplicate id without a part list."
  ];
  const fvsTestOne = ( asIdForLabel ) => [
    "// @spec specs/a.md"
  ].concat(
    asIdForLabel === null
      ? [ "// @implements s-sp0001" ]
      : [ "terminal", "web" ].map(( sLabel ) => (
        "// @implements " + asIdForLabel[ sLabel ]
      )),
    [ "describe( \"arms\", () => {" ],
    asIdForLabel === null
      ? [ "  // @proves s-sp0001 part=terminal" ]
      : [ "  // @proves " + asIdForLabel.terminal ],
    [ "  test( \"terminal arm\", () => {} );" ],
    asIdForLabel === null
      ? [ "  // @proves s-sp0001 part=web  " ]
      : [ "  // @proves " + asIdForLabel.web ],
    [
      "  test( \"web arm\", () => {} );",
      "});",
      "// @guards s-sp0001",
      "test( \"guard\", () => {} );",
      "// @proves s-sp0002 part=x",
      "test( \"proposed\", () => {} );",
      ""
    ]
  );
  const sImpl = [
    "// @implements s-sp0001",
    "// @tested-by test/one.test.js",
    "const x = 1;",
    ""
  ].join( "\n" );
  const fsRead = ( sPathRel ) => fs.readFileSync(
    path.join( sDirFixture, sPathRel ), "utf8"
  );

  // @proves s-5fldjm
  /* {#it-teieed} */ test( "applies multiple split markers in one spec from the end backward", () => {
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-aa0001 <arch parts=left,right} First behavior.",
        "* {#s-bb0002 <arch parts=left,right} Second behavior."
      ])
    });
    const aRun = faRun([ "migrate", "--split-parts" ]);
    expect( aRun.cExit ).toBe( 0 );
    const sSpec = fsRead( sPathSpecA );
    expect( sSpec.match( /surface=left/g )).toHaveLength( 2 );
    expect( sSpec.match( /surface=right/g )).toHaveLength( 2 );
  });

  // @proves s-wcdjwh
  // @proves s-5fldjm
  // @proves s-m69cme
  // @proves s-6ujq8d
  // @proves s-rn2itq
  // @proves s-3rhim7
  // @proves s-4y7ukm
  // @proves s-iwko4c
  // @proves s-2deigh
  // @proves s-ca36ms
  /* {#it-oc61ng} */ test( "splits each well-formed part list into derived statements, "
    + "rewrites its part links and test-implementation references, leaves "
    + "the rest by hand and names a bad list on stderr, exiting 1, PAIRED "
    + "with a second run, which splits nothing again", () => {
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", vsSpecBefore ),
      [ sPathTestOne ]: fvsTestOne( null ).join( "\n" ),
      "src/x.js": sImpl
    });
    const sTreeBefore = fvsReadTree().join( "\n" );
    const aRun = faRun( [ "migrate", "--split-parts" ], null, { bSkipIntegrityBootstrap: true });
    expect( aRun.cExit ).toBe( 1 );
    const sSpec = fsRead( sPathSpecA );
    const vsId = Array.from(
      sSpec.matchAll( /\{#(s-[a-z0-9]{6}) surface=/g ), ( vs ) => vs[ 1 ]
    );
    expect( vsId ).toHaveLength( 2 );
    expect( new Set( vsId ).size ).toBe( 2 );
    vsId.forEach(( sId ) => {
      expect( sTreeBefore ).not.toContain( sId.slice( 2 ));
    });
    const asIdForLabel = { terminal: vsId[ 0 ], web: vsId[ 1 ] };
    expect( sSpec ).toBe( fsSpecStmt( "A", [
      "* {#s-sp0001 <arch probe} Rule sp one.",
      "  continuing line.",
      "* {#" + vsId[ 0 ] + " surface=terminal probe} {s-sp0001} applied to "
        + "the terminal.",
      "* {#" + vsId[ 1 ] + " surface=web probe} {s-sp0001} applied to the "
        + "web.",
      "* {#s-sp0002} Rule sp two.",
      "* {#s-? parts=a,b} Placeholder rule.",
    "* {#s-sp0003 parts=Bad,x} Bad form.",
    "* {#s-sp0004 parts=alpha,beta} Duplicate id part list.",
    "* {#s-sp0004} Duplicate id without a part list."
    ]));
    expect( fsRead( sPathTestOne )).toBe(
      fvsTestOne( asIdForLabel ).join( "\n" )
    );
    expect( fsRead( "src/x.js" )).toBe( sImpl );
    expect( aRun.sStdout.trim().split( "\n" ).sort()).toEqual([
      "specs/a.md:7  " + vsId[ 0 ] + "  s-sp0001  terminal",
      "specs/a.md:8  " + vsId[ 1 ] + "  s-sp0001  web",
      "test/one.test.js:2  s-sp0001 -> " + vsId[ 0 ],
      "test/one.test.js:2  s-sp0001 -> " + vsId[ 1 ],
      "test/one.test.js:4  s-sp0001 -> " + vsId[ 0 ],
      "test/one.test.js:6  s-sp0001 -> " + vsId[ 1 ],
      "src/x.js:1  s-sp0001  by hand",
      "test/one.test.js:9  s-sp0001  by hand",
      "test/one.test.js:11  s-sp0002  by hand"
    ].sort());
    const sErr = aRun.sOut.slice( aRun.sStdout.length );
    expect( sErr ).toMatch( /specs\/a\.md:8\b/ );
    expect( sErr ).toMatch( /specs\/a\.md:9\b/ );
    expect( sErr ).toMatch( /s-sp0004.*part list left as written: duplicate id/ );
    expect( sErr ).not.toMatch( /specs\/a\.md:11\b/ );
    expect( fsHashRun( vsId[ 0 ])).toBe( fsHashDerived( sTextOne, "terminal" ));
    const aMap = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aMap.sOut, sTitleMarker )
      .map(( sLine ) => sLine.split( " " )[ 0 ]))
      .toEqual([
        "specs/a.md:10", "specs/a.md:11", "specs/a.md:12",
        "specs/a.md:12", "specs/a.md:13"
      ]);
    expect( fvsLineInSection( aMap.sOut, sTitleRoot )).toEqual( expect
      .arrayContaining([
        "specs/a.md:7  " + vsId[ 0 ] + "  surface=terminal  satisfied"
      ]));
    const sTreeSplit = fvsReadTree().join( "\n" );
    const aRunAgain = faRun( [ "migrate", "--split-parts" ]);
    expect( aRunAgain.cExit ).toBe( 1 );
    expect( fvsReadTree().join( "\n" )).toBe( sTreeSplit );
    expect( aRunAgain.sStdout ).toBe(
      "test/one.test.js:12  s-sp0002  by hand\n"
    );
  });

  // @proves s-9bzl8i
  // @proves s-4y7ukm
  /* {#it-uvq25f} */ test( "leaves as written a test-implementation reference no label's link "
    + "covers and prints it by hand, PAIRED with one a part link covers, "
    + "which it rewrites", () => {
    const sImplOld = "// @implements s-sp0001";
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", vsSpecBefore.slice( 0, 2 )),
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        sImplOld,
        "test( \"uncovered\", () => {} );",
        sImplOld,
        "// @proves s-sp0001 part=web",
        "test( \"covered\", () => {} );",
        ""
      ].join( "\n" )
    });
    const aRun = faRun( [ "migrate", "--split-parts" ], null, { bSkipIntegrityBootstrap: true });
    expect( aRun.cExit ).toBe( 0 );
    const vsLine = fsRead( sPathTestOne ).split( "\n" );
    expect( vsLine[ 1 ]).toBe( sImplOld );
    expect( vsLine[ 3 ]).toMatch( /^\/\/ @implements s-[a-z0-9]{6}$/ );
    expect( vsLine[ 3 ]).not.toBe( sImplOld );
    expect( aRun.sStdout ).toContain( "test/one.test.js:2  s-sp0001  by hand\n" );
    expect( aRun.sStdout ).not.toMatch( /test\/one\.test\.js:4 .*by hand/ );
  });

  // @proves s-jsdtad
  // @proves s-gy5mqc
  /* {#it-dd7a5a} */ test( "with no part list and no part label prints and writes nothing "
    + "and exits 0, PAIRED with another argument beside it, which maps "
    + "nothing and exits 2 with the usage line", () => {
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-sp0002} Rule sp two." ]),
      [ sPathTestOne ]: fsTestLinks( [ "specs/a.md" ], [
        [ fsLink( "s-sp0002", sHashTwo ), "whole" ]
      ])
    });
    faRun([ "remap" ]);
    const vsBefore = fvsReadTree();
    const aRun = faRun( [ "migrate", "--split-parts" ]);
    expect( aRun.cExit ).toBe( 0 );
    expect( aRun.sStdout ).toBe( "" );
    expect( fvsReadTree()).toEqual( vsBefore );
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", vsSpecBefore ),
      [ sPathTestOne ]: fvsTestOne( null ).join( "\n" )
    });
    const vsBeforeParts = fvsReadTree();
    const aRunExtra = faRun( [ "migrate", "--split-parts", sPathSpecA ]);
    expect( aRunExtra.cExit ).toBe( 2 );
    expect( aRunExtra.sStdout ).toBe( "" );
    expect( aRunExtra.sOut ).toMatch( /usage: / );
    expect( fvsReadTree()).toEqual( vsBeforeParts );
  });
});

// @proves s-gry2es
// @proves s-ptc52y
describe( "concord-probe-flag-query — the probe flag", () => {
  // @proves s-mp16u6
  // @proves s-r1opde
  // @proves s-vwf1wr
  // @proves s-0ovkpr
  // @proves s-nksahd
  // @proves s-hd60nn
  // @proves s-1yuomz
  /* {#it-alzn0v} */ test( "--probes lists each probe statement with the tests its links "
    + "cover, a derived statement's included, the flag leaving the hash "
    + "and the marker well formed, PAIRED with --probes refusing a spec "
    + "path", () => {
    const vsText = [
      "Rule pr one.", "Rule pr two.", "Rule pr three.", "Rule pr four."
    ];
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-pr0001 <arch probe} " + vsText[ 0 ],
        "* {#s-pr0002 <arch surface=a probe} {s-pr0003} applied to the a.",
        "* {#s-pr0003} " + vsText[ 2 ],
        "* {#s-pr0004 <arch probe} " + vsText[ 3 ]
      ]),
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        fsLink( "s-pr0001", fsHash( vsText[ 0 ])),
        "describe( \"probe group\", () => {",
        "  test( \"first probe\", () => {} );",
        "  test( \"second probe\", () => {} );",
        "});",
        fsLink( "s-pr0002", fsHashDerived( vsText[ 2 ], "a" )),
        "test( \"part probe\", () => {} );",
        fsLink( "s-pr0003", fsHash( vsText[ 2 ])),
        "test( \"plain\", () => {} );",
        fsGuard( "s-pr0004", fsHash( vsText[ 3 ])),
        "test( \"guard only\", () => {} );",
        ""
      ].join( "\n" )
    });
    faRun([ "remap" ]);
    const vsBefore = fvsReadTree();
    const aRun = faRun( [ "query", "--probes" ]);
    expect( aRun.sStdout.trim().split( "\n" )).toEqual([
      "specs/a.md:5  s-pr0001",
      "  test/one.test.js:4  first probe",
      "  test/one.test.js:5  second probe",
      "specs/a.md:6  s-pr0002",
      "  test/one.test.js:8  part probe",
      "specs/a.md:8  s-pr0004"
    ]);
    expect( aRun.cExit ).toBe( 0 );
    expect( fvsReadTree()).toEqual( vsBefore );
    const aRunMap = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunMap.sOut, sTitleMarker )).toEqual( [] );
    expect( fvsLineInSection( aRunMap.sOut, sTitleRootBad )).toEqual( [] );
    expect( fsHashRun( "s-pr0001" )).toBe( fsHash( vsText[ 0 ]));
    const aRunRefused = faRun( [ "query", "--probes", sPathSpecA ]);
    expect( aRunRefused.cExit ).toBe( 2 );
    expect( aRunRefused.sStdout ).toBe( "" );
    expect( aRunRefused.sOut ).toMatch( /usage: / );
  });

  /* {#it-156vkp} */ test( "is kept on a placeholder the assign command gives an id", () => {
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-? <arch probe} Rule pr four.",
        "* {#s-? probe} Rule pr five."
      ])
    });
    expect( fvsLineInSection( faRun( ["diagnostics"] ).sOut, sTitleMarker )).toEqual( [] );
    expect( faRun( [ "remap" ]).cExit ).toBe( 0 );
    const sSpec = fs.readFileSync(
      path.join( sDirFixture, sPathSpecA ), "utf8"
    );
    expect( sSpec ).toMatch( /\{#s-[a-z0-9]{6} <arch probe\} Rule pr four\./ );
    expect( sSpec ).toMatch( /\{#s-[a-z0-9]{6} probe\} Rule pr five\./ );
    expect( faRun( [ "query", "--probes" ]).sStdout ).toMatch(
      /^specs\/a\.md:5  s-[a-z0-9]{6}\nspecs\/a\.md:6  s-[a-z0-9]{6}\n$/
    );
  });
});

describe( "Concord diagnostics over the real tree", () => {
  // @proves s-e287lm
  /* {#it-c4y92y} */ test( "with no argument it exits 0", () => {
    const aRun = faRun( ["diagnostics"], sDirRepo, { bSkipClean: true });
    expect( aRun.cExit ).toBe( 0 );
  });
});

const sTitleUnbacked = "unbacked guard lines";

const fsGuard = ( sId ) => "// @guards " + sId;

// @proves s-9eix2j
// @proves s-4o88k8
// @proves s-i6cch2
// @proves s-rmpj20
// @proves s-ctbylk
// @proves s-uny6ly
// @proves s-1yuomz
// @proves s-9d2h6w
describe( "concord-guard-line-forms — a guard line", () => {
  /* {#it-mznspq} */ test( "in each bad form is named in (8) with the word guard, a guard on "
    + "a derived statement resolves, and a statement only guarded stays "
    + "unproved, its root unsatisfied and its probe listing no test, PAIRED "
    + "with @guards in a block comment and a string, which are not read",
  () => {
    const vsText = [
      fsTextDerived( "The guard root holds.", "a" ), "Rule gd two."
    ];
    const vsHash = vsText.map( fsHash );
    fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-gd0000} The guard root holds.",
        "* {#s-gd0001 surface=a probe} {s-gd0000} applied to the a.",
        "* {#s-gd0002} " + vsText[ 1 ],
        "* {#d-gd0004} **Term gd.** A definition."
      ]),
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        fsGuard( "s-gd0001", vsHash[ 0 ]),
        "test( \"guards a derived rule\", () => {} );",
        "  " + fsGuard( "s-gd0002", vsHash[ 1 ]) + "   ",
        "test( \"guards rule two\", () => {} );",
        fsGuard( "s-gd0002", vsHash[ 1 ]) + " part=a",
        "test( \"part label\", () => {} );",
        fsGuard( "s-zzz999", "1234567" ),
        "test( \"no such id\", () => {} );",
        fsGuard( "s-gd0004", "1234567" ),
        "test( \"retyped id\", () => {} );",
        fsGuard( "d-gd0004", "1234567" ),
        "test( \"a definition\", () => {} );",
        "// @guards s-gd0002@ABCDEFG",
        "test( \"upper hash\", () => {} );",
        "/* @guards s-gd0002@" + vsHash[ 1 ] + " */",
        "const sGuard = \"// @guards s-gd0002@" + vsHash[ 1 ] + "\";",
        fsGuard( "s-gd0002", vsHash[ 1 ]),
        "",
        "test( \"after a blank line\", () => {} );",
        ""
      ].join( "\n" )
    });
    const aRun = faRun( ["diagnostics"] );
    const vsBad = fvsLineInSection( aRun.sOut, sTitleLinkBad );
    expect( vsBad ).toHaveLength( 5 );
    [
      [ 6, /lines 7-7 .*part=a +guard +\(malformed\)$/ ],
      [ 8, /lines 9-9 .*s-zzz999 +guard +\(no such statement\)/ ],
      [ 10, /lines 11-11 .*guard +\(retyped: now d-gd0004/ ],
      [ 12, /lines 13-13 .*guard +\(names a line of type definition \(d\)/ ],
      [ 14, /lines 15-17 .*ABCDEFG +guard +\(malformed\)$/ ]
    ].forEach(( tBad, n ) => {
      expect( vsBad[ n ]).toMatch(
        new RegExp( "^test/one\\.test\\.js:" + tBad[ 0 ] + " " )
      );
      expect( vsBad[ n ]).toMatch( tBad[ 1 ]);
    });
    expect( fvsIdInSection( aRun.sOut, sTitleUnproved )).toEqual(
      [ "s-gd0001", "s-gd0002" ]
    );
    expect( fvsLineInSection( aRun.sOut, sTitleRoot ))
      .toContain( "0 of 1 satisfied" );
    expect( aRun.cExit ).toBe( 0 );
    expect( faRun( [ "query", "--probes" ]).sStdout ).toBe( "specs/a.md:6  s-gd0001\n" );
    const aRunPath = faRun( [ "diagnostics", sPathSpecA ], null, { bSkipIntegrityBootstrap: true });
    expect( fvsLineInSection( aRunPath.sOut, sTitleLinkBad )).toEqual( vsBad );
    expect( aRunPath.cExit ).not.toBe( 0 );
  });
});

// @proves s-cs9i6p
// @proves s-p6dv3k
// @proves s-svtfjm
// @proves s-8usccv
// @proves s-0e75fk
// @proves s-0yoabr
// @proves s-fsp1a2
// @proves s-s7wgz7
describe( "concord-guard-backed-counts — a backed guard", () => {
  const vsText = [ "Rule bk one.", "Rule bk two." ];
  const vsHash = vsText.map( fsHash );
  const sTestGuarding = [
    "// @spec specs/b.md",
    fsLink( "s-bk0002", vsHash[ 1 ]),
    fsGuard( "s-bk0001", vsHash[ 0 ]),
    "test( \"linked and guarding\", () => {} );",
    fsGuard( "s-bk0001", vsHash[ 0 ]),
    "describe( \"guard block\", () => {",
    "  test( \"self-test\", () => {} );",
    "} );",
    ""
  ].join( "\n" );
  const fWrite = ( bBacked, bComplete ) => fWriteTree({
    [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-bk0001} " + vsText[ 0 ]],
      bComplete ),
    [ sPathSpecB ]: fsSpecStmt( "B", [ "* {#s-bk0002} " + vsText[ 1 ]],
      bComplete ),
    [ sPathTestOne ]: sTestGuarding,
    [ sPathTestTwo ]: [
      "// @spec specs/a.md",
      bBacked ? fsLink( "s-bk0001", vsHash[ 0 ]) : "",
      "test( \"the proof\", () => {} );",
      ""
    ].join( "\n" )
  });
  const fvsNameFailing = ( sOut ) => fvsLineInSection( sOut, sTitleComplete )
    .map(( sLine ) => sLine.replace( /^.*proves nothing: /, "" ));

  /* {#it-0dik4l} */ test( "makes a file with linked tests fully linked, owned through the "
    + "guard, with no unlinked test and nothing in (30), PAIRED with the "
    + "guard unbacked, after which the file is not fully linked, its "
    + "guarded test is unlinked and owned by the owner line, and (30) names "
    + "each guard line", () => {
    fWrite( true, true );
    const aRun = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRun.sOut, sTitleRemovable ))
      .toContain( "test/one.test.js:1  // @spec specs/b.md" );
    expect( fvsLineInSection( aRun.sOut, sTitleUnlinked )).toEqual( [] );
    expect( aRun.sOut ).toMatch( /^Unlinked tests: 0 of 3$/m );
    expect( fvsLineInSection( aRun.sOut, sTitleUnbacked )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, sTitleLinkBad )).toEqual( [] );
    const aRunA = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsNameFailing( aRunA.sOut )).toEqual( [] );
    expect( aRunA.cExit ).toBe( 0 );
    const aRunB = faRun( [ "diagnostics", sPathSpecB ]);
    expect( fvsNameFailing( aRunB.sOut )).toEqual( [] );
    expect( aRunB.cExit ).toBe( 0 );
    fWrite( false, true );
    const aRunCut = faRun( ["diagnostics"] );
    expect( fvsLineInSection( aRunCut.sOut, sTitleRemovable )).toContain(
      "test/one.test.js:1  // @spec specs/b.md"
    );
    expect( fvsLineInSection( aRunCut.sOut, sTitleUnlinked )).toEqual(
      [ "test/two.test.js  1" ]
    );
    expect( aRunCut.sOut ).toMatch( /^Unlinked tests: 1 of 3$/m );
    const vsUnbacked = [
      expect.stringMatching( /^test\/one\.test\.js:3  lines \d+-\d+  s-bk0001  specs\/a\.md$/ ),
      expect.stringMatching( /^test\/one\.test\.js:5  lines \d+-\d+  s-bk0001  specs\/a\.md$/ )
    ];
    expect( fvsLineInSection( aRunCut.sOut, sTitleUnbacked ))
      .toEqual( vsUnbacked );
    expect( aRunCut.cExit ).toBe( 0 );
    const aRunCutB = faRun( [ "diagnostics", sPathSpecB ]);
    expect( fvsNameFailing( aRunCutB.sOut )).toEqual( [] );
    expect( fvsLineInSection( aRunCutB.sOut, sTitleUnbacked )).toEqual( [] );
    expect( aRunCutB.cExit ).toBe( 0 );
    const aRunCutA = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunCutA.sOut, sTitleUnbacked ))
      .toEqual( vsUnbacked );
    expect( fvsNameFailing( aRunCutA.sOut )).toEqual( [ "the proof" ]);
  });

  /* {#it-x36pkz} */ test( "unbacked, never changes a path run's exit code", () => {
    fWrite( false, false );
    const aRun = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRun.sOut, sTitleUnbacked )).toHaveLength( 2 );
    expect( aRun.cExit ).toBe( 0 );
  });
});

// @proves s-aku8n2
describe( "concord-guard-scope-file — the path run's files", () => {
  /* {#it-c8ib35} */ test( "include a file holding a guard line naming the spec's statement, "
    + "PAIRED with the guard removed", () => {
    const sText = "Rule ak one.";
    const fWrite = ( sGuardLine ) => fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-ak0001} " + sText ]),
      [ sPathTestOne ]: [
        "// @spec specs/gone.md",
        sGuardLine,
        "test( \"plain words\", () => {} );",
        ""
      ].join( "\n" )
    });
    fWrite( fsGuard( "s-ak0001", fsHash( sText )));
    const aRun = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRun.sOut, sTitleUnresolved )).toEqual(
      [ "test/one.test.js:1  // @spec specs/gone.md  (no such spec)" ]
    );
    expect( aRun.cExit ).not.toBe( 0 );
    fWrite( "" );
    const aRunCut = faRun( [ "diagnostics", sPathSpecA ]);
    expect( aRunCut.sOut ).not.toMatch( /one\.test\.js/ );
    expect( aRunCut.cExit ).toBe( 0 );
  });
});

// @proves s-ctbylk
describe( "concord-guard-stale — a legacy stamped guard", () => {
  /* {#it-0g9wi5} */ test( "is reported as a legacy stamped link until remap removes its suffix", () => {
    const vsText = [ "Rule st one.", "Rule st two." ];
    const vsHash = vsText.map( fsHash );
    const fWrite = () => fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [ "* {#s-st0001} " + vsText[ 0 ]]),
      [ sPathSpecB ]: fsSpecStmt( "B", [ "* {#s-st0002} " + vsText[ 1 ]]),
      [ sPathTestOne ]: [
        "// @spec specs/b.md",
        fsLink( "s-st0001", vsHash[ 0 ]),
        "test( \"proof\", () => {} );",
        fsLink( "s-st0002", vsHash[ 1 ]),
        "// @guards s-st0001@0000000",
        "test( \"stale guard\", () => {} );",
        ""
      ].join( "\n" )
    });
    fWrite();
    const aRun = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRun.sOut, sTitleStale )).toEqual([
      expect.stringContaining( "legacy stamped specification link" )
    ]);
    expect( fvsLineInSection( aRun.sOut, sTitleLinkBad )).toEqual( [] );
    expect( fvsLineInSection( aRun.sOut, sTitleUnbacked )).toEqual( [] );
    expect( aRun.sOut ).toMatch( /^Unlinked tests: 0 of 2$/m );
    expect( aRun.cExit ).not.toBe( 0 );
    const aRunB = faRun( [ "diagnostics", sPathSpecB ]);
    expect( fvsLineInSection( aRunB.sOut, sTitleStaleSibling )).toEqual([
      expect.stringContaining( "legacy stamped specification link" )
    ]);
    expect( aRunB.cExit ).toBe( 0 );
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( sDirFixture, sPathTestOne ), "utf8" ))
      .toContain( "// @guards s-st0001" );
    const aRunFixed = faRun( [ "diagnostics", sPathSpecA ]);
    expect( fvsLineInSection( aRunFixed.sOut, sTitleStale )).toEqual( [] );
    expect( aRunFixed.cExit ).toBe( 0 );
  });
});

// @proves s-qr72mj
// @proves s-nc5n19
// @proves s-1yuomz
describe( "concord-guard-queries — the queries", () => {
  /* {#it-85dco0} */ test( "--sid lists each guard line after the links with the word guard, "
    + "--candidates still ranks a guarding test, and --cross-suite counts "
    + "no guard, PAIRED with the web guard made a link, which is listed",
  () => {
    const vsText = [ "The `fooGuard` rule holds.", "Rule qy two." ];
    const vsHash = vsText.map( fsHash );
    const fWrite = ( sLineWeb ) => fWriteTree({
      [ sPathSpecA ]: fsSpecStmt( "A", [
        "* {#s-qy0001} " + vsText[ 0 ],
        "* {#s-qy0002} " + vsText[ 1 ]
      ]),
      [ sPathTestOne ]: [
        "// @spec specs/a.md",
        fsGuard( "s-qy0001", vsHash[ 0 ]),
        "test( \"fooGuard self-test\", () => {} );",
        fsLink( "s-qy0001", vsHash[ 0 ]),
        "test( \"fooGuard proof\", () => {} );",
        "// @guards s-qy0001@0000000",
        "test( \"stale self-test\", () => {} );",
        fsLink( "s-qy0002", vsHash[ 1 ]),
        "test( \"root two\", () => {} );",
        ""
      ].join( "\n" ),
      [ sPathTestWeb ]: [
        "// @spec specs/a.md",
        sLineWeb,
        "test( \"web two\", () => {} );",
        ""
      ].join( "\n" )
    });
    fWrite( fsGuard( "s-qy0002", vsHash[ 1 ]));
    const vsSid = faRun( [ "query", "--sid", "s-qy0001" ]).sStdout.trim().split( "\n" );
    expect( vsSid ).toHaveLength( 4 );
    expect( vsSid[ 1 ]).toMatch( /^test\/one\.test\.js:4  lines 5-7/ );
    expect( vsSid[ 1 ]).not.toMatch( /guard$/ );
    expect( vsSid[ 2 ]).toBe(
      "test/one.test.js:2  lines 3-5  s-qy0001"
      + "  current  guard"
    );
    expect( vsSid[ 3 ]).toBe(
      "test/one.test.js:6  lines 7-9  s-qy0001  stale  guard"
    );
    const sCandidates = faRun( [ "query", "--candidates", "s-qy0001" ]).sStdout;
    expect( sCandidates ).toMatch(
      /^test\/one\.test\.js:3  fooGuard self-test  score 1/m
    );
    expect( sCandidates ).not.toMatch( /fooGuard proof/ );
    expect( faRun( [ "query", "--cross-suite" ]).sStdout ).toBe( "" );
    fWrite( fsLink( "s-qy0002", vsHash[ 1 ]));
    expect( faRun( [ "query", "--cross-suite" ]).sStdout ).toMatch(
      /^specs\/a\.md:6  s-qy0002\n/
    );
  });
});

const asTextTir = {
  "s-tir001": "A held form makes one continuation.",
  "s-tir002": "A moved block makes none.",
  "s-tir003": "A grouped case holds.",
  "s-tir004": "A rule with two arms holds.",
  "s-tir005": "A rule with two arms holds. applied to the one."
};
const fsRefTir = ( sId ) => sId;
const fsImplTir = ( sId ) => "// @implements " + fsRefTir( sId );
const fsSpecTir = ( bComplete ) => fsSpecStmt( "A", [
  "* {#s-tir001} " + asTextTir[ "s-tir001" ],
  "* {#s-tir002} " + asTextTir[ "s-tir002" ],
  "* {#s-tir003} " + asTextTir[ "s-tir003" ],
  "* {#s-tir004} " + asTextTir[ "s-tir004" ],
  "* {#s-tir005 surface=one} {s-tir004} applied to the one."
], bComplete );
const sTitleNoImplementation = "statements with no implementation link";
const sTitleNoTestedBy = "implementation files with no test link";
const sTitleCodeRefBad = "malformed, unresolved or stale code references";
const fvsIdNoImplementation = ( sOut ) => fvsLineInSection(
  sOut, sTitleNoImplementation
).map(( sLine ) => sLine.split( "  " )[ 1 ]);

describe( "test-implementation references", () => {
  // @proves s-fiabr2
  // @proves s-obz7rg
  // @proves s-ljxzt6
  // @proves s-0n3sm5
  // @proves s-nlzsly
  // @proves s-9ho983
  /* {#it-u3h6uq} */ test( "an @implements at a test that proves the statement counts in (31), "
    + "at a describe and for a derived statement, PAIRED with statements no "
    + "test implements", () => {
    fWriteTree({
      "specs/a.md": fsSpecTir( false ),
      "test/a.test.js": [
        "// @spec specs/a.md",
        "",
        fsLink( "s-tir001", fsHash( asTextTir[ "s-tir001" ])),
        fsImplTir( "s-tir001" ),
        "test( \"one continuation\", () => {} );",
        "// @spec specs/a.md",
        fsImplTir( "s-tir003" ),
        "describe( \"grouped\", () => {",
        "  " + fsLink( "s-tir003", fsHash( asTextTir[ "s-tir003" ])),
        "  test( \"grouped case\", () => {} );",
        "} );",
        fsLink( "s-tir005", fsHash( asTextTir[ "s-tir005" ])),
        fsImplTir( "s-tir005" ),
        "test( \"one arm\", () => {} );",
        ""
      ].join( "\n" )
    });
    const sOut = faRun( ["diagnostics"] ).sOut;
    expect( fvsIdNoImplementation( sOut )).toEqual([ "s-tir002" ]);
    expect( fvsLineInSection( sOut, sTitleCodeRefBad )).toEqual( [] );
    expect( fvsLineInSection( sOut, sTitleNoTestedBy )).toEqual( [] );
    expect( fvsLineInSection( sOut, "link lines that do not resolve" ))
      .toEqual( [] );
    expect( fvsLineInSection( sOut, sTitleUnresolved )).toEqual( [] );
    expect( fvsIdInSection( sOut, "statements no test proves" )).toEqual(
      [ "s-tir002" ]
    );
  });

  // @proves s-nlzsly
  // @proves s-w4wun2
  // @proves s-dssqhc
  // @proves s-obz7rg
  /* {#it-bi81d3} */ test( "a misplaced, malformed, unresolved, stale or unproved test "
    + "@implements is an entry of (33) naming the file, line, call and id, "
    + "and the spec's run fails on it", () => {
    fWriteTree({
      "specs/a.md": fsSpecTir( false ),
      "test/a.test.js": [
        "// @spec specs/a.md",
        fsImplTir( "s-tir001" ),
        "",
        fsImplTir( "s-tir002" ),
        "test( \"proves nothing\", () => {} );",
        "// @implements s-tir001",
        "// @implements s-nosuch@0000000",
        "// @implements s-tir003@0000000",
        fsLink( "s-tir003", fsHash( asTextTir[ "s-tir003" ])),
        "test( \"grouped case\", () => {} );",
        ""
      ].join( "\n" )
    });
    const aRun = faRun( ["diagnostics"] );
    expect( aRun.cExit ).toBe( 0 );
    expect( fvsLineInSection( aRun.sOut, sTitleCodeRefBad )).toEqual([
      "test/a.test.js:2  lines 5-5  " + fsImplTir( "s-tir001" )
        + " (no test it covers proves the statement)",
      "test/a.test.js:4  lines 5-5  " + fsImplTir( "s-tir002" )
        + " (no test it covers proves the statement)",
      "test/a.test.js:6  lines 9-10  // @implements s-tir001 "
        + "(no test it covers proves the statement)",
      "test/a.test.js:7  lines 9-10  // @implements s-nosuch "
        + "(no such statement); inspect the original obligation, retarget "
        + "only if it applies to a current statement, or remove the unsupported relationship",
      "test/a.test.js:8  lines 9-10  // @implements s-tir003 "
        + "(stale hash)"
    ]);
    expect( fvsIdNoImplementation( aRun.sOut )).toEqual(
      [ "s-tir001", "s-tir002", "s-tir003", "s-tir005" ]
    );
    expect( faRun([ "diagnostics", "specs/a.md" ]).cExit ).not.toBe( 0 );
    const aGate = faRun([ "validate" ]);
    expect( aGate.cExit ).toBe( 1 );
    expect( aGate.sStdout ).toContain(
      "(33) test/a.test.js:8  lines 9-10  // @implements s-tir003 (stale hash)"
    );
  });

  // @proves s-9wbr29
  /* {#it-sb8y8n} */ test( "an @implements proves nothing: a test carrying only one is "
    + "unlinked and a complete spec's failure, PAIRED with its proving "
    + "neighbour", () => {
    fWriteTree({
      "specs/a.md": fsSpecTir( true ),
      "test/a.test.js": [
        "// @spec specs/a.md",
        fsImplTir( "s-tir002" ),
        "test( \"implements only\", () => {} );",
        fsLink( "s-tir001", fsHash( asTextTir[ "s-tir001" ])),
        fsImplTir( "s-tir001" ),
        "test( \"one continuation\", () => {} );",
        ""
      ].join( "\n" )
    });
    const sOut = faRun( ["diagnostics"] ).sOut;
    expect( sOut ).toMatch( /^Unlinked tests: 1 of 2$/m );
    expect( fvsLineInSection( sOut, sTitleRemovable )).toEqual( [] );
    expect( fvsIdInSection( sOut, "statements no test proves" ))
      .toContain( "s-tir002" );
    expect( fvsLineInSection( sOut, "completeness failures" ).length )
      .toBeGreaterThan( 0 );
  });

  // @proves s-k3nucf
  /* {#it-r2298f} */ test( "test-implementation references are read in a suite directory the "
    + "project does not declare for reading", () => {
    fWriteTree({
      "specs/a.md": fsSpecTir( false ),
      "test/a.test.js": [
        "// @spec specs/a.md",
        "",
        fsLink( "s-tir001", fsHash( asTextTir[ "s-tir001" ])),
        fsImplTir( "s-tir001" ),
        "test( \"one continuation\", () => {} );",
        ""
      ].join( "\n" )
    });
    fWriteConcord( sDirFixture, { read_directories: [ "src" ]});
    const sOut = faRun( ["diagnostics"] ).sOut;
    expect( fvsIdNoImplementation( sOut )).not.toContain( "s-tir001" );
    expect( fvsIdNoImplementation( sOut )).toContain( "s-tir002" );
  });

  // @proves s-sg7zoy
  // @proves s-sy7274
  /* {#it-rjuxmq} */ test( "a test file is never in (32), and a @tested-by or @checks in it is "
    + "a misplaced entry of (33)", () => {
    fWriteTree({
      "specs/a.md": fsSpecTir( false ),
      "test/a.test.js": [
        "// @spec specs/a.md",
        "// @tested-by test/a.test.js",
        "",
        fsLink( "s-tir001", fsHash( asTextTir[ "s-tir001" ])),
        fsImplTir( "s-tir001" ),
        "test( \"one continuation\", () => {} );",
        "// @checks i-nosuch@0000000",
        ""
      ].join( "\n" ),
      "src/a.js": [
        "// @tested-by test/a.test.js",
        "const a = 1; // @implements s-tir001@0000000",
        "const b = 2; // @checks i-nosuch@0000000",
        ""
      ].join( "\n" )
    });
    const sOut = faRun( ["diagnostics"] ).sOut;
    expect( fvsLineInSection( sOut, sTitleNoTestedBy )).toEqual(
      [ "src/a.js" ]
    );
    expect( fvsLineInSection( sOut, sTitleCodeRefBad )).toEqual([
      "src/a.js:2  lines 1-3  const a = 1; // @implements s-tir001 (misplaced)",
      "src/a.js:1  lines 1-3  // @tested-by test/a.test.js "
        + "(test proves no statement implemented in this region)",
      "src/a.js:3  lines 1-3  const b = 2; // @checks i-nosuch@0000000 (misplaced)",
      "test/a.test.js:2  // @tested-by test/a.test.js (misplaced)",
      "test/a.test.js:7  // @checks i-nosuch@0000000 (misplaced)"
    ]);
    expect( fvsIdNoImplementation( sOut )).not.toContain( "s-tir001" );
  });

  // @proves s-gkhfa4
  /* {#it-tovio8} */ test( "body @tested-by groups are scoped to the implementation region", () => {
    fWriteTree({
      "specs/a.md": fsSpecTir( false ),
      "test/a.test.js": [
        "// @spec specs/a.md",
        fsLink( "s-tir001", fsHash( asTextTir[ "s-tir001" ])),
        "test( \"first statement\", () => {} );",
        ""
      ].join( "\n" ),
      "src/a.js": [
        "",
        fsImplTir( "s-tir001" ),
        "// @tested-by test/a.test.js",
        "function first(){ return true; }",
        "",
        fsImplTir( "s-tir002" ),
        "// @tested-by test/a.test.js",
        "function second(){ return false; }",
        ""
      ].join( "\n" )
    });
    const sOut = faRun( ["diagnostics"] ).sOut;
    expect( fvsLineInSection( sOut, sTitleCodeRefBad )).toEqual([
      expect.stringContaining(
        "test/a.test.js (test proves no statement implemented in this region)"
      )
    ]);
    expect( sOut ).toContain( "src/a.js:7  lines 8-8" );
  });

  // @proves s-e6bz23
  /* {#it-jxkrrs} */ test( "--sid lists a test-implementation source region, hash, "
    + "state and the word test", () => {
    fWriteTree({
      "specs/a.md": fsSpecTir( false ),
      "test/a.test.js": [
        "// @spec specs/a.md",
        "",
        fsLink( "s-tir001", fsHash( asTextTir[ "s-tir001" ])),
        fsImplTir( "s-tir001" ),
        "test( \"one continuation\", () => {} );",
        ""
      ].join( "\n" )
    });
    const vsSid = faRun( [ "query", "--sid", "s-tir001" ]).sStdout.trim().split( "\n" );
    expect( vsSid ).toContain(
      "test/a.test.js:4  lines 5-5  "
      + "s-tir001  current  test"
    );
  });

  // @proves s-44d684
  // @proves s-xsusri
  // @proves s-fbqdbv
  // @proves s-v7r4p2
  // @proves s-j5c9x3
  /* {#it-hnuja0} */ test( "proof and implementation regions inherit by indentation and a "
    + "same-or-less-indented group closes deeper scope", () => {
    const sTextA = "The outer region behavior holds.";
    const sTextB = "The nested region behavior holds.";
    const sSpec = fsSpecStmt( "Regions", [
      "* {#s-reg001} " + sTextA,
      "* {#s-reg002} " + sTextB
    ], true );
    const fsRefLine = ( sKind, sId, sText ) => "// @" + sKind + " "
      + sId + "@" + fsHash( sText );
    fWriteTree({
      "specs/a.md": sSpec,
      "test/regions.test.js": [
        "// @spec specs/a.md",
        "'use strict';",
        fsRefLine( "proves", "s-reg001", sTextA ),
        "test( \"outer\", () => {} );",
        "describe( \"nested framework block\", () => {",
        "  " + fsRefLine( "proves", "s-reg002", sTextB ),
        "  test( \"nested\", () => {} );",
        "} );",
        fsRefLine( "proves", "s-reg002", sTextB ),
        "test( \"replacement\", () => {} );",
        ""
      ].join( "\n" ),
      "src/regions.js": [
        "function regions(){",
        "  " + fsRefLine( "implements", "s-reg001", sTextA ),
        "  const outer = 1;",
        "    " + fsRefLine( "implements", "s-reg002", sTextB ),
        "    const nested = 2;",
        "  }",
        fsRefLine( "implements", "s-reg002", sTextB ),
        "function replacement(){ return 3; }",
        ""
      ].join( "\n" )
    });
    fWriteFixture( "src/concord-fixture.js", "const fixture = true;\n" );
    const vsOuter = faRun([ "query", "--sid", "s-reg001" ]).sStdout
      .trim().split( "\n" );
    const vsNested = faRun([ "query", "--sid", "s-reg002" ]).sStdout
      .trim().split( "\n" );
    expect( vsOuter.filter(( sLine ) => sLine.startsWith( "test/" )))
      .toHaveLength( 1 );
    expect( vsNested.filter(( sLine ) => sLine.startsWith( "test/" )))
      .toHaveLength( 2 );
    expect( vsOuter.filter(( sLine ) => sLine.startsWith( "src/" )))
      .toHaveLength( 1 );
    expect( vsNested.filter(( sLine ) => sLine.startsWith( "src/" )))
      .toHaveLength( 2 );
    expect( vsNested.join( "\n" )).not.toContain( "nested framework block" );
  });

  // @proves s-fbqdbv
  /* {#it-b741ep} */ test( "tabs expand to eight-column indentation stops", () => {
    const sTextA = "The outer region behavior holds.";
    const sTextB = "The nested region behavior holds.";
    const sSpec = fsSpecStmt( "Regions", [
      "* {#s-reg001} " + sTextA,
      "* {#s-reg002} " + sTextB
    ], true );
    const fsRefLine = ( sId, sText ) => "// @implements "
      + sId + "@" + fsHash( sText );
    fWriteTree({
      "specs/a.md": sSpec,
      "src/tabs.js": [
        "function regions(){",
        "        " + fsRefLine( "s-reg001", sTextA ),
        "        const first = true;",
        "\t" + fsRefLine( "s-reg002", sTextB ),
        "\tconst second = true;",
        "    " + fsRefLine( "s-reg001", sTextA ),
        "    const third = true;",
        "}"
      ].join( "\n" )
    });
    const sA = faRun([ "query", "--sid", "s-reg001" ]).sStdout;
    const sB = faRun([ "query", "--sid", "s-reg002" ]).sStdout;
    expect( sA ).toContain( "src/tabs.js:2  lines 3-3" );
    expect( sA ).toContain( "src/tabs.js:6  lines 7-8" );
    expect( sA ).not.toContain( "lines 5-5" );
    expect( sB ).toContain( "src/tabs.js:4  lines 5-5" );
  });
});

describe( "stable test-unit identities", () => {
  const sText = "Stable test identity resolves globally.";
  const fsTest = ( sId = "it-abc123" ) => [
    "// @spec specs/stable.md",
    fsLink( "s-stable", fsHash( sText )),
    ( sId === null ? "" : `/* {#${sId}} */ ` )
      + `test( "stable unit", () => {} );`,
    ""
  ].join( "\n" );

  const fsImpl = ( sTarget = "#it-abc123" ) => [
    "// @implements s-stable@" + fsHash( sText ),
    "// @tested-by " + sTarget,
    "const stable = true;",
    ""
  ].join( "\n" );

  const fWriteStable = ( sTest = fsTest(), sTarget = "#it-abc123" ) => (
    fWriteTree({
      "specs/stable.md": fsSpecStmt( "Stable", [
        "* {#s-stable} " + sText
      ], true ),
      "test/stable.test.js": sTest,
      "src/stable.js": fsImpl( sTarget )
    })
  );

  // @proves s-2deigh
  /* {#it-gqa607} */ test( "id assignment retries a body already held by an existing marker", () => {
    const anValue = [ 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1 ];
    let nValue = 0;
    const fRandomInt = jest.spyOn( crypto, "randomInt" )
      .mockImplementation(() => anValue[ nValue++ ]);
    try{
      const asBodyTaken = new Set([ "aaaaaa" ]);
      const minter = new IdMinter( asBodyTaken );
      expect( minter.fsId( "ut" )).toBe( "ut-bbbbbb" );
      expect( asBodyTaken ).toEqual( new Set([ "aaaaaa", "bbbbbb" ]));
      expect( nValue ).toBe( 12 );
    }
    finally{
      fRandomInt.mockRestore();
    }
  });

  // @proves s-23wmhe
  // @proves s-ai27le
  // @proves s-8zibli
  // @proves s-uc5ici
  /* {#it-zh4ija} */ test( "@tested-by resolves a stable id without a test-file path and survives line shifts", () => {
    fWriteStable( fsTest( "ut-abc123" ), "#ut-abc123" );
    const { aModel } = faContextModel( sDirFixture );
    expect( aModel.aLines.vaTestedBy ).toEqual(expect.arrayContaining([
      expect.objectContaining({
        sReason: null,
        sTestPath: "test/stable.test.js",
        sTestUnitId: "ut-abc123"
      })
    ]));
    expect( aModel.vaTestParsed.flatMap(( aTest ) => aTest.vaCall )
      .map(( aCall ) => aCall.sUnitId )).toContain( "ut-abc123" );
    expect( faRun(["diagnostics"]).sOut ).toMatch( /malformed, unresolved or stale code references \(0\)/ );
    expect( faRun(["diagnostics"]).sOut ).toMatch( /test identity marker problems \(0\)/ );
    fWriteFixture( "test/stable.test.js", "// unrelated line\n" + fsTest( "ut-abc123" ));
    expect( faRun(["diagnostics"]).sOut ).toMatch( /malformed, unresolved or stale code references \(0\)/ );
    expect( faRun(["diagnostics"]).sOut ).toMatch( /test identity marker problems \(0\)/ );
  });

  // @proves s-xnjvmq
  // @proves s-dugs24
  /* {#it-mf40dl} */ test( "malformed and missing legacy test-unit targets are reported", () => {
    fWriteStable( fsTest(), "test/stable.test.js#not-a-unit" );
    expect( faRun(["diagnostics"]).sOut ).toMatch( /malformed test-unit target/ );
    expect( faContextModel( sDirFixture ).aModel.aLines.vaCodeRefBad )
      .toEqual(expect.arrayContaining([
        expect.objectContaining({ sReason: "malformed test-unit target" })
      ]));
    fWriteStable( fsTest(), "test/stable.test.js#tu-deadbeef" );
    expect( faRun(["diagnostics"]).sOut ).toMatch( /no test unit has that legacy id/ );
    expect( faContextModel( sDirFixture ).aModel.aLines.vaCodeRefBad )
      .toEqual(expect.arrayContaining([
        expect.objectContaining({ sReason: "no test unit has that legacy id" })
      ]));
    fWriteStable( fsTest(), "#it-abc123" );
    fWriteFixture( "test/other.test.js", fsTest());
    expect( faRun(["diagnostics"]).sOut ).toMatch( /test unit id is ambiguous/ );
    expect( faContextModel( sDirFixture ).aModel.aLines.vaCodeRefBad )
      .toEqual(expect.arrayContaining([
        expect.objectContaining({ sReason: "test unit id is ambiguous" })
      ]));
  });

  // @proves s-35xfrz
  // @proves s-dugs24
  /* {#it-5dgrcy} */ test( "a resolvable legacy test-unit target is listed in the tree-wide report", () => {
    fWriteStable();
    const aModel = faContextModel( sDirFixture ).aModel;
    const sLegacyId = aModel.vaTestParsed.flatMap(( aTest ) => aTest.vaCall )
      .find(( aCall ) => aCall.sKind === "test" ).sLegacyUnitId;
    fWriteStable( fsTest(), "test/stable.test.js#" + sLegacyId );
    const aContext = faContextModel( sDirFixture );
    expect( aContext.aModel.aLines.vaCodeRef.filter(( aRef ) => (
      aRef.sTarget.includes( "#tu-" )
    ))).toMatchObject([{ sReason: null, bLegacyTestUnit: true }]);
    expect( faRun(["diagnostics"], null, { bSkipIntegrityBootstrap: true }).sOut )
      .toMatch( /legacy location-based tested-by links \(1\)/ );
    expect( faRun([ "diagnostics", "specs/stable.md" ], null, { bSkipIntegrityBootstrap: true }).sOut )
      .toMatch( /legacy location-based tested-by links \(1\)/ );
  });

  // @proves s-5pn25t
  // @proves s-se9cfh
  // @proves s-jn9ps5
  /* {#it-7ap6u2} */ test( "legacy #t references resolve only to one legacy test identity", () => {
    fWriteStable( fsTest( "t-abc123" ), "#t-abc123" );
    let aModel = faContextModel( sDirFixture ).aModel;
    expect( aModel.aLines.vaTestedBy ).toEqual(expect.arrayContaining([
      expect.objectContaining({
        sReason: null,
        sTestUnitId: "t-abc123",
        sTestKind: "unclassified",
        bLegacyTestUnit: true
      })
    ]));
    fWriteTree({
      "specs/stable.md": fsSpecStmt( "Stable", [
        "* {#s-stable} " + sText
      ], true ),
      "test/stable.test.js": fsTest( "t-abc123" ),
      "test/other.test.js": [
        "/* {#t-abc123} */ test( \"another legacy identity\", () => {} );",
        ""
      ].join( "\n" ),
      "src/stable.js": fsImpl( "#t-abc123" )
    });
    faRun(["diagnostics"], null, { bSkipIntegrityBootstrap: true });
    expect( faRun(["diagnostics"], null, { bSkipIntegrityBootstrap: true }).sOut )
      .toContain( "test unit id is ambiguous" );
  });

  // @proves s-0pez47
  /* {#it-4opk9j} */ test( "a spec-path report limits legacy test-unit links to test files owned by that spec", () => {
    fWriteStable();
    const sOtherText = "The other spec has its own legacy unit link.";
    const sOtherHash = fsHash( sOtherText );
    fWriteFixture( "specs/other.md", fsSpecStmt( "Other", [
      `* {#s-other1} ${sOtherText}`
    ], true ));
    fWriteFixture( "test/other.test.js", [
      "// @spec specs/other.md",
      fsLink( "s-other1", sOtherHash ),
      "test( \"other unit\", () => {} );",
      ""
    ].join( "\n" ));
    const aModel = faContextModel( sDirFixture ).aModel;
    const aOtherCall = aModel.vaTestParsed
      .find(( aTest ) => aTest.sPath === "test/other.test.js")
      .vaCall.find(( aCall ) => aCall.sKind === "test" );
    const aStableCall = aModel.vaTestParsed
      .find(( aTest ) => aTest.sPath === "test/stable.test.js")
      .vaCall.find(( aCall ) => aCall.sKind === "test" );
    fWriteFixture( "src/other.js", [
      "// @implements s-other1@" + sOtherHash,
      "// @tested-by test/other.test.js#" + aOtherCall.sLegacyUnitId,
      "const other = true;",
      ""
    ].join( "\n" ));
    fWriteFixture( "src/stable.js", fsImpl(
      "test/stable.test.js#" + aStableCall.sLegacyUnitId
    ));

    expect( faRun(["diagnostics"], null, { bSkipIntegrityBootstrap: true }).sOut )
      .toMatch( /legacy location-based tested-by links \(2\)/ );
    const aStable = faRun([ "diagnostics", "specs/stable.md" ], null, { bSkipIntegrityBootstrap: true }).sOut;
    expect( aStable )
      .toMatch( /legacy location-based tested-by links \(1\)/ );
    expect( aStable ).toContain( "src/stable.js" );
    expect( aStable ).not.toContain( "src/other.js" );
    const aOther = faRun([ "diagnostics", "specs/other.md" ], null, { bSkipIntegrityBootstrap: true }).sOut;
    expect( aOther )
      .toMatch( /legacy location-based tested-by links \(1\)/ );
    expect( aOther ).toContain( "src/other.js" );
    expect( aOther ).not.toContain( "src/stable.js" );
  });

  // @proves s-6rxsc2
  // @proves s-f8d5fw
  // @proves s-efynm1
  // @proves s-qsqazd
  // @proves s-yq1da9
  // @proves s-ai27le
  // @proves s-y79rfg
  /* {#it-rrpzd3} */ test( "malformed and unattached identity markers are diagnosed", () => {
    fWriteStable( fsTest( "ut-?" ));
    expect( faRun([ "validate" ], null, { bSkipIntegrityBootstrap: true }).sOut )
      .toMatch( /malformed test identity marker \{#ut-\?\}/ );
    fWriteStable( fsTest( "ut-bad id" ));
    expect( faRun([ "validate" ], null, { bSkipIntegrityBootstrap: true }).sOut )
      .toContain( "malformed test identity marker {#ut-bad id}" );
    const sMissingClose = fsTest().replace(
      "{#it-abc123}", "{#it-abc123"
    );
    fWriteStable( sMissingClose );
    expect( faRun([ "validate" ], null, { bSkipIntegrityBootstrap: true }).sOut )
      .toContain( "malformed test identity marker {#it-abc123" );
    fWriteStable(
      "/* {#t-def456} */\n" + fsTest( "t-abc123" )
    );
    expect( faRun([ "validate" ], null, { bSkipIntegrityBootstrap: true }).sOut )
      .toMatch( /test identity marker is not on a test declaration line/ );
    fWriteStable( fsTest( "t-abc123 kind=unexpected" ));
    expect( faRun([ "validate" ], null, { bSkipIntegrityBootstrap: true }).sOut )
      .toContain( "malformed test identity marker {#t-abc123 kind=unexpected}" );
    fWriteStable( fsTest( "t-abc123 kind=unit kind=integration" ));
    expect( faRun([ "validate" ], null, { bSkipIntegrityBootstrap: true }).sOut )
      .toContain( "malformed test identity marker {#t-abc123 kind=unit kind=integration}" );
  });

  // @proves s-xx7u73
  // @proves s-zujel9
  // @proves s-6rxsc2
  // @proves s-qsqazd
  // @proves s-yq1da9
  // @proves s-y79rfg
  // @proves s-4w8ezi
  /* {#it-wpv2k7} */ test( "current prefixes identify kind and unmarked legacy identities remain unclassified", () => {
    const fsMarker = ( sMarker ) => {
      const sText = `/* ${sMarker} */ test( "works", () => {} );`;
      return faModel({ vaSpec: [], vaTest: [{
        sPath: "test/identity.test.js", sText
      }] }).vaTestParsed[ 0 ].vaTestIdentity;
    };
    assert.strictEqual( fsMarker( "{#ut-abc123}" )[ 0 ].sKind, "unit" );
    assert.strictEqual( fsMarker( "{#it-def456}" )[ 0 ].sKind,
      "integration" );
    assert.strictEqual( fsMarker( "{#t-ghijkl}" )[ 0 ].sKind, null );
    assert.strictEqual(
      fsMarker( "{#t-abc123 kind=unit}" )[ 0 ].sKind, "unit"
    );
    const aImpl = { sPath: "src/a.js", sId: "s-a", nSourceStartLine: 1,
      nSourceEndLine: 4 };
    const aLegacyRef = { sPath: "src/a.js", sTestPath: "test/a.test.js",
      sTestUnitId: "t-abc123", sTestKind: "unclassified",
      bLegacyTestUnit: true, nSourceStartLine: 1, nSourceEndLine: 4 };
    const aLegacyTest = { sPath: "test/a.test.js", vaCall: [{
      sUnitId: "t-abc123", sTestKind: "unclassified",
      vaStmt: [{ sId: "s-a" }]
    }] };
    assert.deepStrictEqual( fvaNoUnitCoverage({ vaTestParsed: [ aLegacyTest ]}, {
      vaImplements: [ aImpl ], vaTestedBy: [ aLegacyRef ]
    }), [ aImpl ] );
  });

  // @proves s-43pn5l
  // @proves s-uajdrr
  // @proves s-vxxg6o
  /* {#it-43pn5l} */ test( "one proves group applies to each overlapping unit and integration test", () => {
    fWriteTree({
      "specs/stable.md": fsSpecStmt( "Stable", [
        "* {#s-stable} " + sText
      ], true ),
      "test/stable.test.js": [
        "// @spec specs/stable.md",
        fsLink( "s-stable", fsHash( sText )),
        "// @proves s-stable@" + fsHash( sText ),
        "/* {#ut-abc123} */ test( \"unit\", () => {} );",
        "/* {#it-def456} */ test( \"integration\", () => {} );",
        ""
      ].join( "\n" )
    });
    const aModel = faContextModel( sDirFixture ).aModel;
    expect( aModel.vaTestParsed[ 0 ].vaCall.map(( aCall ) => [
      aCall.sUnitId, aCall.vaStmt.map(( aStmt ) => aStmt.sId )
    ])).toEqual([
      [ "ut-abc123", [ "s-stable" ] ],
      [ "it-def456", [ "s-stable" ] ]
    ]);
  });

  // @proves s-ai27le
  /* {#it-34imk6} */ test( "JavaScript identity markers inside strings and regex literals are ignored", () => {
    const sText = [
      "const re = /\\{#it-def456\\}/;",
      "const sText = \"/* {#it-ghi789} */\";",
      "/* {#ut-abc123} */ test( \"stable unit\", () => {} );",
      ""
    ].join( "\n" );
    const aTest = faModel({ vaSpec: [], vaTest: [{
      sPath: "test/identity.test.js", sText
    }] }).vaTestParsed[ 0 ];
    expect( aTest.vaTestIdentity.map(( aMarker ) => aMarker.sId ))
      .toEqual([ "ut-abc123" ]);
  });

  // @proves s-6rxsc2
  // @proves s-qsqazd
  /* {#it-3ghz0u} */ test( "the gate rejects a missing identity marker", () => {
    fWriteStable( fsTest( null ));
    const aRun = faRun([ "validate" ]);
    expect( aRun.cExit ).toBe( 1 );
    expect( aRun.sOut ).toMatch( /\(40\) test\/stable\.test\.js:3  test unit has no identity marker/ );
  });

  // @proves s-6rxsc2
  // @proves s-qsqazd
  /* {#it-tb1ht8} */ test( "the gate rejects duplicate identity markers", () => {
    const sMarker = "{#it-" + "def456}";
    const sDuplicate = fsTest( "it-def456" ).replace(
      "test(", "/* " + sMarker + " */ test("
    );
    fWriteStable( sDuplicate );
    const aRun = faRun([ "validate" ]);
    expect( aRun.cExit ).toBe( 1 );
    expect( aRun.sOut ).toContain( "duplicate test identity body def456" );
    expect( aRun.sOut ).toContain(
      "test unit must have exactly one valid identity marker"
    );
  });

  /* {#it-c2q3wz} */ test( "remap infers a legacy unit only from one resolving implementation region", () => {
    fWriteStable( fsTest( "t-abc123" ), "#t-abc123" );
    const aAssign = spawnSync(
      process.execPath, [ sPathScript, "remap" ],
      { cwd: sDirFixture, encoding: "utf8" }
    );
    expect( aAssign.status ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/stable.test.js" ), "utf8"
    )).toContain( "{#ut-abc123}" );
    expect( fs.readFileSync(
      path.join( sDirFixture, "src/stable.js" ), "utf8"
    )).toContain( "@tested-by #ut-abc123" );
  });

  // @proves s-3s9zlj
  /* {#it-d3q4xr} */ test( "remap infers a legacy integration from multiple resolved implementation regions", () => {
    const sOne = "The first linked behavior holds.";
    const sTwo = "The second linked behavior holds.";
    const sOneHash = fsHash( sOne );
    const sTwoHash = fsHash( sTwo );
    fWriteTree({
      "specs/stable.md": fsSpecStmt( "Stable", [
        `* {#s-first1} ${sOne}`,
        `* {#s-second} ${sTwo}`
      ], true ),
      "test/stable.test.js": [
        "// @spec specs/stable.md",
        fsLink( "s-first1", sOneHash ),
        fsLink( "s-second", sTwoHash ),
        "// @proves s-first1@" + sOneHash,
        "// @proves s-second@" + sTwoHash,
        "/* {#t-abc123} */ test( \"cross-module behavior\", () => {} );",
        ""
      ].join( "\n" ),
      "src/first.js": [
        `// @implements s-first1@${sOneHash}`,
        "// @tested-by #t-abc123",
        "const first = true;",
        ""
      ].join( "\n" ),
      "src/second.js": [
        `// @implements s-second@${sTwoHash}`,
        "// @tested-by #t-abc123",
        "const second = true;",
        ""
      ].join( "\n" )
    });
    const aAssign = spawnSync(
      process.execPath, [ sPathScript, "remap" ],
      { cwd: sDirFixture, encoding: "utf8" }
    );
    expect( aAssign.status ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/stable.test.js" ), "utf8"
    )).toContain( "{#it-abc123}" );
    expect( fs.readFileSync(
      path.join( sDirFixture, "src/first.js" ), "utf8"
    )).toContain( "@tested-by #it-abc123" );
    expect( fs.readFileSync(
      path.join( sDirFixture, "src/second.js" ), "utf8"
    )).toContain( "@tested-by #it-abc123" );
  });

  // @proves s-taoc14
  // @proves s-m6o3w8
  // @proves s-96pfa4
  // @proves s-gkuiyl
  // @proves s-noboua
  /* {#it-i644u6} */ test( "remap preserves an explicit legacy kind and migrates references", () => {
    fWriteStable( fsTest( "t-abc123 kind=unit" ), "#t-abc123" );
    const aAssign = spawnSync(
      process.execPath, [ sPathScript, "remap" ],
      { cwd: sDirFixture, encoding: "utf8" }
    );
    expect( aAssign.status ).toBe( 0 );
    const sUpdatedTest = fs.readFileSync(
      path.join( sDirFixture, "test/stable.test.js" ), "utf8"
    );
    const sUpdatedCode = fs.readFileSync(
      path.join( sDirFixture, "src/stable.js" ), "utf8"
    );
    expect( sUpdatedTest ).toContain( "{#ut-abc123}" );
    expect( sUpdatedTest ).not.toContain( "kind=unit" );
    expect( sUpdatedCode ).toContain( "@tested-by #ut-abc123" );
    expect( sUpdatedCode ).not.toContain( "@tested-by #t-abc123" );
  });

  /* {#it-xdq3df} */ test( "remap preserves an explicit integration classification", () => {
    fWriteStable( fsTest( "t-abc123 kind=integration" ), "#t-abc123" );
    const aAssign = spawnSync(
      process.execPath, [ sPathScript, "remap" ],
      { cwd: sDirFixture, encoding: "utf8" }
    );
    expect( aAssign.status ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/stable.test.js" ), "utf8"
    )).toContain( "{#it-abc123}" );
    expect( fs.readFileSync(
      path.join( sDirFixture, "src/stable.js" ), "utf8"
    )).toContain( "@tested-by #it-abc123" );
  });

  // @proves s-ph4exx
  // @proves s-8yqeh5
  /* {#it-2fsud7} */ test( "remap leaves an unclassified legacy identity when links provide no evidence", () => {
    fWriteStable( fsTest( "t-abc123" ), "test/stable.test.js" );
    const aAssign = spawnSync(
      process.execPath, [ sPathScript, "remap" ],
      { cwd: sDirFixture, encoding: "utf8" }
    );
    expect( aAssign.status ).toBe( 0 );
    expect( aAssign.stdout ).toContain( "requires human kind classification" );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/stable.test.js" ), "utf8"
    )).toContain( "{#t-abc123}" );
    expect( fs.readFileSync(
      path.join( sDirFixture, "src/stable.js" ), "utf8"
    )).toContain( "@tested-by test/stable.test.js" );
  });

  // @proves s-taoc14
  // @proves s-m6o3w8
  // @proves s-ai27le
  /* {#it-61yis3} */ test( "remap preserves current and malformed ids and leaves unmarked calls for classification", () => {
    const sExisting = '/* {#ut-abc123} */ test( "existing", () => {} );';
    const sMalformed = '/* {#t-ABC123} */ test( "malformed", () => {} );';
    fWriteTree({
      "test/stable.test.js": [
        sExisting,
        sMalformed,
        'test( "missing", () => {} );',
        ""
      ].join( "\n" )
    });
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    const sUpdated = fs.readFileSync(
      path.join( sDirFixture, "test/stable.test.js" ), "utf8"
    );
    const vsLine = sUpdated.split( "\n" );
    expect( vsLine[ 0 ]).toBe( sExisting );
    expect( vsLine[ 1 ]).toContain( "{#t-ABC123}" );
    expect( vsLine[ 1 ]).toContain( "{#t-ABC123}" );
    expect( vsLine[ 2 ]).toBe( 'test( "missing", () => {} );' );
    const vsId = Array.from( sUpdated.matchAll( /\{#((?:ut|it)-[a-z0-9]{6})\}/g ),
      ( vaMatch ) => vaMatch[ 1 ]
    );
    expect( new Set( vsId ).size ).toBe( vsId.length );
    expect( vsId ).toContain( "ut-abc123" );
  });

  // @spec specs/concord-process.md
  // @proves s-55ezqi
  /* {#it-9xydy2} */ test(
    "a Bash identity after a continued command belongs to that unit", () => {
    const sTextBash = "A Bash test marker follows a logical command.";
    const sHashBash = fsHash( sTextBash );
    fWriteTree({
      "specs/stable.md": fsSpecStmt( "Stable", [
        "* {#s-stable} " + sTextBash
      ], true ),
      "test/run_tests.sh": [
        "#!/usr/bin/env bash",
        "# @proves s-stable@" + sHashBash,
        "echo \\",
        "  stable # {#ut-abc123}",
        ""
      ].join( "\n" ),
      "src/stable.js": [
        "// @implements s-stable@" + sHashBash,
        "// @tested-by #ut-abc123",
        "const stable = true;",
        ""
      ].join( "\n" )
    });
    fWriteConcord( sDirFixture, {
      languages: [ "javascript", "css", "bash" ]
    });
    const aModel = faContextModel( sDirFixture ).aModel;
    const aTest = aModel.vaTestParsed.find(( aEntry ) => (
      aEntry.sPath === "test/run_tests.sh"
    ));
    const vaCall = aTest.vaCall.filter(( aCall ) => aCall.sKind === "test" );
    expect( vaCall ).toHaveLength( 1 );
    expect( vaCall[ 0 ].vaIdentity ).toHaveLength( 1 );
    expect( vaCall[ 0 ].sUnitId ).toBe( "ut-abc123" );
    const aGate = faRun([ "validate" ]);
    expect( aGate.cExit ).toBe( 1 );
    expect( aGate.sOut ).not.toMatch( /legacy.*#t-|unclassified legacy test units/ );
  });

});

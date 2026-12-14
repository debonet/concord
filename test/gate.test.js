"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );

const {
  sPathConcord: sPathConcordBin,
  fzCleanCache,
  fWriteConcord, fsConcordJson
} = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join( sDirRepo, "tmp", "gate-" + process.pid );
const sPathConcord = sPathConcordBin;

const fsWithTestIds = ( sPath, sBody ) => {
  if( !/^test\/.*\.test\.js$/.test( sPath )){ return sBody;}
  const sPrefix = crypto.createHash( "sha1" ).update( sPath ).digest( "hex" )
    .slice( 0, 3 );
  let nId = 0;
  return sBody.split( "\n" ).map(( sLine ) => sLine.replace(
    /^(\s*)(?=(?:test|it)\s*\()/g,
    ( sMatch ) => {
      const sCurrent = sLine.replace( /\{#t-([^}\s]+)\}/g, "{#it-$1}" );
      if( /\{#(?:ut|it)-[^}]+\}/.test( sCurrent )){
        return sMatch + sLine.slice( sMatch.length ).replace( /\{#t-/g, "{#it-" );
      }
      nId++;
      return sMatch + `/* {#it-${sPrefix}${nId.toString( 36 ).padStart( 3, "0" )}} */ `;
    }
  )).join( "\n" );
};

const fWriteTree = ( asBodyForPath, aConfig = {} ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture, aConfig );
  Object.entries( asBodyForPath ).forEach(([ sPathRel, sBody ]) => {
    const sPath = path.join( sDirFixture, sPathRel );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, fsWithTestIds( sPathRel, sBody ));
  });
  fRemapFixture();
};

const fRemapFixture = () => {
  fzCleanCache( sDirFixture );
  const maSource = new Map( fs.readdirSync( sDirFixture, { recursive: true })
    .map(( sPath ) => path.join( sDirFixture, sPath ))
    .filter(( sPath ) => fs.statSync( sPath ).isFile())
    .filter(( sPath ) => !path.relative( sDirFixture, sPath )
      .startsWith( ".concord" ))
    .map(( sPath ) => [ sPath, fs.readFileSync( sPath ) ]));
  maSource.forEach(( yContent, sPath ) => {
    if( !sPath.endsWith( ".md" )){ return; }
    const sText = yContent.toString( "utf8" ).replace(
      /\{#(?:s|p|d|m|i|g)-\?[^}]*\}/g, ""
    );
    if( !yContent.equals( Buffer.from( sText ))){ fs.writeFileSync( sPath, sText ); }
  });
  const aRemap = spawnSync(
    process.execPath, [ sPathConcord, "remap" ], {
      cwd: sDirFixture, encoding: "utf8"
    }
  );
  expect( aRemap.status ).toBe( 0 );
  maSource.forEach(( yContent, sPath ) => fs.writeFileSync( sPath, yContent ));
};

const faRun = ( vsArg ) => {
  fzCleanCache( sDirFixture );
  const aResult = spawnSync(
    process.execPath,
    [ sPathConcord ].concat( vsArg),
    { cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aResult.status,
    sStdout: aResult.stdout,
    sStderr: aResult.stderr
  };
};

const faRunValidate = ( vsArg = [] ) => {
  const aResult = spawnSync(
    process.execPath, [ sPathConcord, "validate", ...vsArg ],
    { cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aResult.status,
    sStdout: aResult.stdout,
    sStderr: aResult.stderr
  };
};

const faRunRegistryGate = () => faRun([
  "validate", "--allow-file-wide", "--allow-uncovered-code"
]);

const faRunConcord = ( vsArg, sCwd = sDirFixture ) => {
  const aResult = spawnSync(
    process.execPath, [ path.join( sDirRepo, "bin", "concord" ), ...vsArg ],
    { cwd: sCwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return { cExit: aResult.status, sStdout: aResult.stdout, sStderr: aResult.stderr };
};

const fvsLineInSection = ( sOut, sTitle ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( sLine ) => sLine.startsWith( sTitle ));
  if( nStart < 0 ){ return null;}
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nStart && !sLine.startsWith( "  " )
  ));
  return vsLine.slice( nStart + 1, nEnd ).map(( sLine ) => sLine.slice( 2 ));
};

const vsTreeFile = () => fs.readdirSync( sDirFixture, { recursive: true })
  .map(( sPath ) => path.join( sDirFixture, sPath ))
  .filter(( sPath ) => {
    const sPathRel = path.relative( sDirFixture, sPath );
    return !sPathRel.startsWith( path.join( "tmp", "concord", "cache" )
        + path.sep )
      && !sPathRel.startsWith( path.join( ".git", "concord", "cache" )
        + path.sep );
  })
  .filter(( sPath ) => fs.statSync( sPath ).isFile())
  .sort()
  .map(( sPath ) => sPath + "\n" + fs.readFileSync( sPath, "utf8" ));

const sSpecReporting = [
  "# A",
  "",
  "## API",
  "",
  "* {#s-gat004 <arch,arch} A rule whose root list writes arch twice.",
  "* {#g-gat005 for=fixer} Write it this way.",
  "* {#d-gat006} **Term.** A definition no line uses.",
  "* {#s-?} A placeholder rule.",
  "* {#s-gat008} A rule no test proves.",
  "* {#s-gat01} A malformed id.",
  ""
];

const sSpecRefusing = [
  "* {#s-gat001} A rule a test cites stale.",
  "* {#s-gat002 <s-gat001@0000000} A rule derived from a reworded root.",
  "* {#s-gat003 <s-zzz998} A rule rooted in an id no marker holds.",
  "* {#p-gat007 >specs/none.md} An incomplete spec's pointer to nothing.",
  ""
];

const sSpecComplete = [
  "# C",
  "",
  "Statement ids: complete",
  "",
  "## API",
  "",
  "* {#s-gat0c1} A complete spec's rule no test proves.",
  "* {#p-gat0c2 >specs/none.md} A complete spec's pointer to nothing.",
  ""
].join( "\n" );

// @proves s-8g5yno
// @proves s-emmdvh
/* {#it-71xn8m} */ test( "not-yet-implemented statements report both missing links and pass "
  + "the gate in a complete spec", () => {
  const sText = "A planned requirement.";
  const sHash = fsHash( sText );
  fWriteTree({
    "specs/a.md": [
      "# A", "", "Statement ids: complete", "", "## API", "",
      "* {#s-gatp01 not-yet-implemented} " + sText, ""
    ].join( "\n" )
  });
  const aReport = faRun([ "diagnostics" ]);
  expect( aReport.cExit ).toBe( 0 );
  expect( aReport.sStdout ).toContain( "s-gatp01  not-yet-implemented" );
  expect( aReport.sStdout ).toContain( "statements no test proves (1)" );
  expect( aReport.sStdout ).toContain( "statements with no implementation link (1)" );
  expect( faRun([ "query", "--sid", "s-gatp01" ]).sStdout )
    .toContain( "not-yet-implemented A planned requirement." );
  expect( faRun([ "validate" ])).toMatchObject({ cExit: 0 });
  expect( sHash ).toMatch( /^[0-9a-f]{7}$/ );
});

// @proves s-2vgnq6
/* {#it-abwy00} */ test( "a pending statement with a test-implementation reference is a gate "
  + "conflict", () => {
  const sText = "A test-backed planned requirement.";
  const sHash = fsHash( sText );
  fWriteTree({
    "specs/a.md": [
      "# A", "", "Statement ids: complete", "", "## API", "",
      "* {#s-gatp02 not-yet-implemented} " + sText, ""
    ].join( "\n" ),
    "test/a.test.js": [
      "// @spec specs/a.md",
      "// @proves s-gatp02@" + sHash,
      "// @implements s-gatp02@" + sHash,
      "test( \"proves and implements the planned requirement\", () => {} );",
      ""
    ].join( "\n" )
  });
  const aGate = faRun([ "validate" ]);
  expect( aGate.cExit ).toBe( 1 );
  expect( aGate.sStdout ).toContain( "(36) specs/a.md:7  s-gatp02" );
  expect( aGate.sStdout ).toContain( "Gate: refused" );
});

// @proves s-sd2ek1
// @proves s-tghouh
/* {#it-sda9xt} */ test( "malformed, unresolved and stale implementation references refuse the gate", () => {
  const sText = "The implementation reference must resolve to the current statement.";
  const vsBadReference = [
    "s-gatp03@0000000",
    "not-a-reference",
    "s-absent@" + fsHash( sText )
  ];
  vsBadReference.forEach(( sReference ) => {
    fWriteTree({
      "specs/a.md": [
        "# A", "", "Statement ids: complete", "", "## API", "",
        "* {#s-gatp03} " + sText, ""
      ].join( "\n" ),
      "test/a.test.js": [
        "// @spec specs/a.md",
        "// @proves s-gatp03@" + fsHash( sText ),
        "test( \"proves the implementation rule\", () => {} );",
        ""
      ].join( "\n" ),
      "src/a.js": [
        "// @implements " + sReference,
        "// @tested-by test/a.test.js",
        "const implementation = true;",
        ""
      ].join( "\n" )
    });
    const aGate = faRun([ "validate" ]);
    expect( aGate.cExit ).toBe( 1 );
    expect( aGate.sStdout ).toContain( "(33) src/a.js:1" );
    if( sReference === "s-gatp03@0000000" ){
      expect( aGate.sStdout ).toContain( "s-gatp03 (stale hash)" );
    } else if( sReference.startsWith( "s-absent" )){
      expect( aGate.sStdout ).toContain( "s-absent" );
    } else {
      expect( aGate.sStdout ).toContain( "not-a-reference" );
    }
    expect( aGate.sStdout ).toContain( "Gate: refused" );
  });
});

// @proves s-tdw4gj
/* {#it-k638f9} */ test( "a spec-path run enforces missing implementation links only for a complete spec", () => {
  const sText = "A complete spec requires this statement to be implemented.";
  const fRun = ( bComplete ) => {
    fWriteTree({
      "specs/a.md": [
        "# A", "", bComplete ? "Statement ids: complete" : "Statement ids: open",
        "", "## API", "", "* {#s-gatp04} " + sText, ""
      ].join( "\n" )
    });
    return faRun([ "diagnostics", "specs/a.md" ]);
  };
  const aIncomplete = fRun( false );
  expect( aIncomplete.cExit ).toBe( 0 );
  expect( aIncomplete.sStdout ).toContain( "s-gatp04" );
  const aComplete = fRun( true );
  expect( aComplete.cExit ).toBe( 1 );
  expect( aComplete.sStdout ).toContain( "s-gatp04" );
});

// @proves s-dila0o
/* {#it-n8dpkz} */ test( "rulings reported by list 25 do not refuse the commit gate", () => {
  fWriteTree({
    "specs/a.md": [
      "# A", "", "## API", "",
      "* {#s-gatp05} RULING (CEO) 2026-11-28: \"Keep this.\"", ""
    ].join( "\n" )
  });
  expect( faRun([ "diagnostics" ]).sStdout ).toContain( "s-gatp05  opening" );
  const aGate = faRun([ "validate" ]);
  expect( aGate.sStdout ).toMatch( /Completeness: .*\nGate: pass\n$/ );
  expect( aGate.cExit ).toBe( 0 );
});

// @proves s-ol2dmr
/* {#it-l4435b} */ test( "an interactive check without an implementation link refuses the gate", () => {
  fWriteTree({
    "specs/a.md": [
      "# A", "", "## API", "",
      "* {#i-gatp06} **Do:** Open the view. **Look for:** the result.", ""
    ].join( "\n" )
  });
  const aGate = faRunRegistryGate();
  expect( aGate.cExit ).toBe( 1 );
  expect( aGate.sStdout ).toContain( "(28) specs/a.md:5" );
});

// @proves s-rrjuyz
// @proves s-df9lk4
// @proves s-x1kbkj
// @proves s-8s6i8z
// @proves s-7h4j0s
// @proves s-j8ahje
// @proves s-n7ky2n
/* {#it-hcsjkf} */ test( "a package collection discovers child specs and accepts no matches", () => {
  fWriteTree({
    "specs/a.md": [
      "# A", "", "## API", "",
      "* {#p-gatc01 >packages/*/specs/} Package specs.",
      "* {#p-gatc02 >empty/*/specs/} Optional package specs.", ""
    ].join( "\n" ),
    "packages/alpha/concord.json": fsConcordJson(),
    "packages/alpha/specs/alpha.md": "# Alpha\n\n## API\n\n* {#s-child1} A child-only rule.\n",
    "packages/beta/concord.json": fsConcordJson(),
    "packages/beta/specs/beta.md": "# Beta\n\n## API\n"
  });
  const aPackages = faRun([ "query", "--sid", "p-gatc01" ]);
  expect( aPackages.cExit ).toBe( 0 );
  expect( aPackages.sStdout ).toContain( "child spec: packages/alpha/specs/alpha.md" );
  expect( aPackages.sStdout ).toContain( "child spec: packages/beta/specs/beta.md" );
  expect( faRun([ "query", "--sid", "s-child1" ]).cExit ).toBe( 1 );
  const aEmpty = faRun([ "query", "--sid", "p-gatc02" ]);
  expect( aEmpty.cExit ).toBe( 0 );
  expect( aEmpty.sStdout ).toContain( "empty/*/specs/  resolves" );
  fWriteTree({
    "specs/a.md": [
      "# A", "", "## API", "",
      "* {#p-gatc04 >packages/*/spec/} Legacy package specs.", ""
    ].join( "\n" ),
    "packages/legacy/concord.json": fsConcordJson({
      spec_directories: [ "spec" ]
    }),
    "packages/legacy/spec/legacy.md": "# Legacy\n\n## API\n"
  });
  const aLegacy = faRun([ "query", "--sid", "p-gatc04" ]);
  expect( aLegacy.cExit ).toBe( 0 );
  expect( aLegacy.sStdout ).toContain(
    "child spec: packages/legacy/spec/legacy.md"
  );
  fWriteTree({
    "specs/a.md": [
      "# A", "", "## API", "",
      "* {#p-gatc03 >packages/*/specs/} Invalid child.", ""
    ].join( "\n" ),
    "packages/not-a-project/spec/a.md": "# Not a project\n"
  });
  const aInvalid = faRun([ "query", "--sid", "p-gatc03" ]);
  expect( aInvalid.cExit ).toBe( 0 );
  expect( aInvalid.sStdout ).toContain(
    "matched directory is not a child project with a specs directory"
  );
});

// @proves s-oivfjt
// @proves s-ydk97y
/* {#it-2omb8x} */ test( "the report lists a complete statement without an implementation "
  + "reference and an implementation file without links", () => {
  const sText = "The complete rule holds.";
  const sHash = fsHash( sText );
  const sTextCode = "Every implemented code region needs a specific test link.";
  const sHashCode = fsHash( sTextCode );
  fWriteTree({
    "specs/a.md": [
      "# A", "", "Statement ids: complete", "", "## API", "",
      "* {#s-gatc01} " + sText,
      "* {#s-gatc02} " + sTextCode, ""
    ].join( "\n" ),
    "test/t.test.js": [
      "// @spec specs/a.md",
      "// @proves s-gatc01@" + sHash,
      "test( \"proves the complete rule\", () => {} );",
      ""
    ].join( "\n" ),
    "src/x.js": "const x = 1;\n",
    "src/unverified.js": [
      "// @implements s-gatc02@" + sHashCode,
      "const unverified = true;",
      ""
    ].join( "\n" )
  });
  const aReport = faRun([ "diagnostics" ]);
  expect( aReport.cExit ).toBe( 0 );
  expect( aReport.sStdout ).toContain( "specs/a.md:7  s-gatc01" );
  expect( aReport.sStdout ).toContain( "src/x.js" );
  const aGate = faRunRegistryGate();
  expect( aGate.cExit ).toBe( 1 );
  expect( aGate.sStdout ).toContain( "(31) specs/a.md" );
  expect( aGate.sStdout ).toContain( "(32) src/unverified.js" );
  expect( aGate.sStdout ).toContain( "Gate: refused, 3 entries\n" );
  const aValidation = faRunValidate();
  expect( aValidation.cExit ).toBe( 1 );
  expect( aValidation.sStdout ).toContain( "(43) src/unverified.js" );
});

const vsTestReporting = [
  "// @proves d-gat006@1234567",
  "test( \"cites a definition\", () => {} );",
  ""
];

const vsTestRefusing = [
  "// @proves s-gat001@0000000",
  "test( \"cites a reworded rule\", () => {} );",
  "// @proves s-zzz999@1234567",
  "test( \"cites an id no marker holds\", () => {} );",
  ""
];

const vsCiterReporting = [ "// @follows", "" ];

const vsCiterRefusing = [
  "// @follows g-zzz997@1234567",
  "// @follows g-gat005@0000000",
  ""
];

const fWriteReporting = () => fWriteTree({
  "specs/a.md": sSpecReporting.join( "\n" ),
  "test/t.test.js": vsTestReporting.join( "\n" ),
  "scripts/x.js": vsCiterReporting.join( "\n" )
});

const fWriteRefusing = () => fWriteTree({
  "specs/a.md": sSpecReporting.slice( 0, -1 )
    .concat( sSpecRefusing ).join( "\n" ),
  "specs/c.md": sSpecComplete,
  "test/t.test.js": vsTestReporting.slice( 0, -1 )
    .concat( vsTestRefusing ).join( "\n" ),
  "scripts/x.js": vsCiterRefusing.slice( 0, -1 )
    .concat( vsCiterReporting ).join( "\n" )
});

const vtRefusing = [
  [ 7, "statements no test proves", "s-gat0c1" ],
  [ 8, "link lines that do not resolve", "s-zzz999" ],
  [ 9, "stale links", "s-gat001" ],
  [ 13, "malformed root lists", "s-zzz998" ],
  [ 16, "re-derive: stale root references", "s-gat002" ],
  [ 22, "dangling targets", "p-gat007" ],
  [ 22, "dangling targets", "p-gat0c2" ],
  [ 26, "guidance references that do not resolve or are stale",
    "scripts/x.js:1" ],
  [ 26, "guidance references that do not resolve or are stale",
    "scripts/x.js:2" ],
  [ 31, "statements with no implementation link", "s-gat0c1" ]
];

const vtReporting = [
  [ 3, "test files with no owner line", "test/t.test.js" ],
  [ 6, "malformed markers and duplicate ids", "s-gat01" ],
  [ 7, "statements no test proves", "s-gat008" ],
  [ 8, "link lines that do not resolve", "d-gat006" ],
  [ 12, "placeholders", "placeholder rule" ],
  [ 13, "malformed root lists", "arch written twice" ],
  [ 23, "unused definitions", "d-gat006" ],
  [ 26, "guidance references that do not resolve or are stale",
    "(malformed)" ]
];

const fsEntryInReport = ( sReport, tEntry ) => {
  const vsLine = fvsLineInSection( sReport, tEntry[ 1 ]).filter(( sLine ) => (
    sLine.includes( tEntry[ 2 ])
  ));
  expect( vsLine ).toHaveLength( 1 );
  return "(" + tEntry[ 0 ] + ") " + vsLine[ 0 ];
};

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-rkd937
// @proves s-jie6z5
// @proves s-u88ict
// @proves s-nw4u9n
  // @proves s-8e3cfe
describe( "gate — a tree with refusing entries", () => {
  // @proves s-iml1z7
  // @proves s-ewt3rr
  // @proves s-irfhbh
  // @proves s-dohidn
  // @proves s-w8oal2
  /* {#it-3vgho2} */ test( "prints each refusing entry once as its list names it, by list "
    + "number, path and line, then the refused count, and exits 1", () => {
    fWriteRefusing();
    fRemapFixture();
    const sReport = faRun([ "diagnostics" ]).sStdout;
    const aRun = faRunRegistryGate();
    expect( aRun.sStderr ).toBe( "" );
    expect( aRun.cExit ).toBe( 1 );
    const vsGate = aRun.sStdout.trimEnd().split( "\n" );
    expect( vsGate.slice( 0, vtRefusing.length )).toEqual(
      vtRefusing.map(( tEntry ) => fsEntryInReport( sReport, tEntry ))
    );
    expect( vsGate[ vtRefusing.length ]).toMatch( /^Completeness: / );
    expect( vsGate[ vtRefusing.length + 1 ]).toBe(
      "Gate: refused, " + vtRefusing.length + " entries"
    );
  });

  // @proves s-tlkzzq
  /* {#it-sggtec} */ test( "PAIRED: the entries no refusing rule names are in the report but "
    + "not in the gate's output", () => {
    fWriteRefusing();
    const sReport = faRun([ "diagnostics" ]).sStdout;
    const sGate = faRunRegistryGate().sStdout;
    vtReporting
      .filter(( tEntry ) => tEntry[ 0 ] !== 3 )
      .forEach(( tEntry ) => {
        expect( sGate ).not.toContain( fsEntryInReport( sReport, tEntry )
          .replace( /^\(\d+\) /, "" ));
      });
    expect( sGate ).not.toContain( "test/t.test.js\n" );
  });
});

// @proves s-tlkzzq
// @proves s-1u8bef
describe( "gate — a tree whose entries all only report", () => {
  /* {#it-rqy08w} */ test( "prints `Gate: pass` as its only line and exits 0, though every "
    + "other list holds an entry", () => {
    fWriteReporting();
    const sReport = faRun([ "diagnostics" ]).sStdout;
    vtReporting.forEach(( tEntry ) => fsEntryInReport( sReport, tEntry ));
    const aRun = faRunRegistryGate();
    expect( aRun.sStderr ).toBe( "" );
    expect( aRun.sStdout ).toMatch( /Completeness: .*\nGate: pass\n$/ );
    expect( aRun.cExit ).toBe( 0 );
  });
});

// @proves s-2bfaga
// @proves s-bpou6q
/* {#it-giwa9b} */ test( "validate separates spec completeness counts from the gate result", () => {
  const sSpec = ( sStatus ) => [
    "# Passkeys", "", sStatus, "", "## Requirements", "",
    "* {#s-gatp08} The configured passkey policy is applied.",
    "* {#s-?} A pending passkey requirement.", ""
  ].join( "\n" );
  fWriteTree({ "specs/passkeys.md": sSpec( "Statement ids: open" ) });

  const aIncomplete = faRunConcord([ "validate" ]);
  expect( aIncomplete.cExit ).toBe( 0 );
  expect( aIncomplete.sStdout ).toContain(
    "Completeness: 1 incomplete spec; 1 placeholder statement ID; "
      + "1 statement without test proof; 1 statement without implementation evidence; "
      + "0 implementation regions without a unit-test link"
  );
  expect( aIncomplete.sStdout.endsWith( "Gate: pass\n" )).toBe( true );

  fWriteTree({ "specs/passkeys.md": sSpec( "Statement ids: complete" ) });
  const aComplete = faRunConcord([ "validate" ]);
  expect( aComplete.cExit ).toBe( 1 );
  expect( aComplete.sStdout ).toContain( "Completeness: 0 incomplete specs;" );
  expect( aComplete.sStdout ).toMatch( /Gate: refused, \d+ entries\n$/ );
});

// @proves s-2bfaga
/* {#it-d00sqx} */ test( "validate excludes intent and guidance documents from incomplete-spec counts", () => {
  fWriteTree({
    "specs/passkeys.md": [
      "# Passkeys", "", "Statement ids: new", "", "## Requirements", "",
      "* A passkey requirement is recorded.", ""
    ].join( "\n" ),
    "intent/origin.md": "# Origin\n\n## Intent\nUnmarked human intent.\n",
    "guidance/agent.md": "# Agent guidance\n\n## Guidance\nUnmarked guidance text.\n"
  });
  fWriteConcord( sDirFixture, {
    intent_directories: [ "intent" ], guidance_directories: [ "guidance" ]
  });

  const aResult = faRunConcord([ "validate" ]);
  expect( aResult.cExit ).toBe( 0 );
  expect( aResult.sStdout ).toContain( "Completeness: 1 incomplete spec;" );
  expect( aResult.sStdout ).not.toContain( "3 incomplete specs" );
  expect( aResult.sStdout.endsWith( "Gate: pass\n" )).toBe( true );
});

// @proves s-4988vs
// @proves s-o7qdha
// @proves s-vbfb1e
/* {#it-rcbepc} */ test( "validate requires a recorded disposition for current modularization recommendations", () => {
  const sTextA = "The first independent behavior is available.";
  const sTextB = "The second independent behavior is available.";
  const sTextC = "The third independent behavior is available.";
  const sTextD = "The fourth independent behavior is available.";
  const sTextBridge = "The shared integration behavior is available.";
  const sHashA = fsHash( sTextA ), sHashB = fsHash( sTextB );
  const sHashC = fsHash( sTextC ), sHashD = fsHash( sTextD );
  const sHashBridge = fsHash( sTextBridge );
  const sUnitA = "it-" + crypto.createHash( "sha1" ).update( "test/a.test.js" )
    .digest( "hex" ).slice( 0, 3 ) + "001";
  const sUnitB = "it-" + crypto.createHash( "sha1" ).update( "test/b.test.js" )
    .digest( "hex" ).slice( 0, 3 ) + "001";
  fWriteTree({
    "intent/goals.md": [
      "# Goals", "", "* {#m-gatv01} USER: first goal.",
      "* {#m-gatv02} USER: second goal.", ""
    ].join( "\n" ),
    "specs/a.md": [
      "# A", "", "Statement ids: complete", "", "## API", "",
      `* {#s-gatv03} ${sTextA}`,
      `* {#s-gatv04} ${sTextB}`,
      `* {#s-gatv05} ${sTextBridge}`,
      `* {#s-gatv06} ${sTextC}`,
      `* {#s-gatv07} ${sTextD}`, ""
    ].join( "\n" ),
    "test/a.test.js": [
      `// @proves s-gatv03@${sHashA}`,
      `// @proves s-gatv04@${sHashB}`,
      `// @proves s-gatv05@${sHashBridge}`,
      "test( \"proves first behavior\", () => {} );", ""
    ].join( "\n" ),
    "test/b.test.js": [
      `// @proves s-gatv06@${sHashC}`,
      `// @proves s-gatv07@${sHashD}`,
      `// @proves s-gatv05@${sHashBridge}`,
      "test( \"proves third and fourth behaviors\", () => {} );", ""
    ].join( "\n" ),
    "src/a-one.js": [
      "\"use strict\";", "",
      `// @implements s-gatv03@${sHashA}`,
      `// @implements s-gatv04@${sHashB}`,
      `// @implements s-gatv05@${sHashBridge}`,
      `// @tested-by #${sUnitA}`,
      "const first = () => true;", ""
    ].join( "\n" ),
    "src/a-two.js": [
      "\"use strict\";", "",
      `// @implements s-gatv03@${sHashA}`,
      `// @implements s-gatv04@${sHashB}`,
      `// @tested-by #${sUnitA}`,
      "const second = () => true;", ""
    ].join( "\n" ),
    "src/b-one.js": [
      "\"use strict\";", "",
      `// @implements s-gatv06@${sHashC}`,
      `// @implements s-gatv07@${sHashD}`,
      `// @implements s-gatv05@${sHashBridge}`,
      `// @tested-by #${sUnitB}`,
      "const third = () => true;", ""
    ].join( "\n" ),
    "src/b-two.js": [
      "\"use strict\";", "",
      `// @implements s-gatv06@${sHashC}`,
      `// @implements s-gatv07@${sHashD}`,
      `// @tested-by #${sUnitB}`,
      "const fourth = () => true;", ""
    ].join( "\n" ),
    "intent/modularization.md": "{#m-keep01} Keep these contracts separate because their behavior differs.\n"
  }, { intent_directories: [ "intent" ] });
  const aBlocked = faRunConcord([ "validate", "--allow-uncovered-code" ]);
  expect( aBlocked.cExit ).toBe( 1 );
  expect( aBlocked.sStdout ).toMatch( /\(45\) mod-[a-f0-9]{16} specification-split: specs\/a\.md/ );
  expect( aBlocked.sStdout ).toContain( "concord modularize --next" );
  expect( faRunConcord([ "diagnostics" ]).sStdout )
    .toContain( "Open modularization recommendations (1)" );

  const aNext = faRunConcord([ "modularize", "--next" ]);
  expect( aNext.cExit ).toBe( 0 );
  const aRecommendation = JSON.parse( aNext.sStdout ).candidate;
  const aMarked = faRunConcord([
    "modularize", "--mark", aRecommendation.id, "will-not-act-upon",
    "--note", "The project deliberately keeps these contracts separate.",
    "--intent", "m-keep01"
  ]);
  expect( aMarked.cExit ).toBe( 0 );
  fzCleanCache( sDirFixture );
  expect( faRunConcord([ "validate", "--allow-uncovered-code" ])).toMatchObject({
    cExit: 0, sStdout: expect.stringContaining( "Gate: pass" )
  });
  fs.writeFileSync(
    path.join( sDirFixture, ".concord", "modularization-decisions", aRecommendation.id + ".json" ),
    "not-json\n"
  );
  const aBadRecord = faRunConcord([ "validate", "--allow-uncovered-code" ]);
  expect( aBadRecord.cExit ).toBe( 1 );
  expect( aBadRecord.sStdout ).toContain( "(45) modularization decision records:" );
  expect( aBadRecord.sStdout ).toContain( "invalid or unreadable JSON" );
});

// @proves s-dawgi9
// @proves s-91be28
// @proves s-ofpack
// @proves s-x77vur
// @proves s-5d2kk8
// @proves s-mlemao
// @proves s-70oy5k
// @proves s-ofpack
// @proves s-aosgdr
// @proves s-zsvqnc
// @proves s-4pq89a
// @proves s-fculuf
// @proves s-cvcvj4
// @proves s-u88ict
/* {#it-lhxklu} */ test( "validate rejects file-wide relationships and code without a specific test unit, with independent opt-outs", () => {
  const sText = "The implementation behavior is specified and tested.";
  const sHash = fsHash( sText );
  fWriteTree({
    "specs/a.md": [
      "# A", "", "Statement ids: complete", "", "## API", "",
      `* {#s-gatv01} ${sText}`, ""
    ].join( "\n" ),
    "test/a.test.js": [
      "// @spec specs/a.md",
      `// @proves s-gatv01@${sHash}`,
      "test( \"proves the implementation behavior\", () => {} );",
      ""
    ].join( "\n" ),
    "src/a.js": [
      `// @implements s-gatv01@${sHash}`,
      "// @tested-by test/a.test.js",
      "const behavior = () => true;",
      ""
    ].join( "\n" )
  });
  expect( faRun([ "validate", "--allow-file-wide", "--allow-uncovered-code" ])).toMatchObject({
    cExit: 0, sStdout: expect.stringMatching( /Completeness: .*\nGate: pass\n$/ )
  });
  const aStrict = faRunValidate();
  expect( aStrict.cExit ).toBe( 1 );
  expect( aStrict.sStdout ).toContain( "(42) src/a.js" );
  expect( aStrict.sStdout ).toContain( "run concord migrate link-refine --next" );
  expect( aStrict.sStdout ).toContain( "(43) src/a.js" );
  expect( aStrict.sStdout ).toContain( "run concord migrate test-refine --next" );

  expect( faRunValidate([ "--allow-file-wide" ]).sStdout )
    .toContain( "(43) src/a.js" );
  expect( faRunValidate([ "--allow-uncovered-code" ]).sStdout )
    .toContain( "(42) src/a.js" );
  expect( faRunValidate([
    "--allow-file-wide", "--allow-uncovered-code"
  ])).toMatchObject({
    cExit: 0,
    sStdout: expect.stringMatching(
      /Completeness: .*implementation regions? without a unit-test link;.*\nGate: pass\n$/
    )
  });

  fWriteTree({
    "specs/a.md": [
      "# A", "", "Statement ids: complete", "", "## API", "",
      "* {#s-gatv02} A required behavior.", ""
    ].join( "\n" ),
    "test/a.test.js": "test( \"runs without a proof marker\", () => {} );\n",
    "src/a.js": "module.exports = () => true;\n"
  });
  const aMissingContractLinks = faRunValidate();
  expect( aMissingContractLinks.cExit ).toBe( 1 );
  expect( aMissingContractLinks.sStdout ).toContain( "(31) specs/a.md" );

  fWriteTree({
    "specs/a.md": [
      "# A", "", "Statement ids: complete", "", "## API", "",
      `* {#s-gatv01} ${sText}`, ""
    ].join( "\n" ),
    "test/a.test.js": [
      "// @spec specs/a.md",
      `// @proves s-gatv01@${sHash}`,
      "test( \"proves the implementation behavior\", () => {} );",
      ""
    ].join( "\n" )
  });
  fWriteConcord( sDirFixture, {
    file_wide_relationship_exceptions: [ "site/CNAME" ],
    read_directories: [ "src", "scripts", "test", "site", "packages/*", "lib", "web" ]
  });
  fs.mkdirSync( path.join( sDirFixture, "site" ), { recursive: true });
  fs.writeFileSync( path.join( sDirFixture, "site/CNAME" ), "example.com\n" );
  fs.writeFileSync( path.join( sDirFixture, "site/CNAME.concord" ), [
    `@implements s-gatv01@${sHash}`,
    "@tested-by test/a.test.js",
    ""
  ].join( "\n" ));
  fs.mkdirSync( path.join( sDirFixture, "src" ), { recursive: true });
  fs.writeFileSync( path.join( sDirFixture, "src/b.js" ), [
    `// @implements s-gatv01@${sHash}`,
    "// @tested-by test/a.test.js",
    "const otherBehavior = () => true;",
    ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirFixture, "src/c.js" ), [
    `// @implements s-gatv01@${sHash}`,
    "// @tested-by test/a.test.js",
    "const separateBehavior = () => true;",
    ""
  ].join( "\n" ));
  const aException = faRunValidate([ "--allow-uncovered-code" ]);
  expect( aException.cExit ).toBe( 1 );
  expect( aException.sStdout ).toContain( "(42) site/CNAME.concord" );
  expect( aException.sStdout ).toContain( "(42) src/b.js" );
  expect( aException.sStdout ).not.toContain( "specification-split:" );
  expect( aException.sStdout ).toContain( "Gate: refused, 4 entries" );
});

// @proves s-2ll81p
// @proves s-x77vur
/* {#it-i3pn2a} */ test( "validate still rejects stale links when both transition flags are supplied", () => {
  const sText = "The service returns an empty result.";
  const sHash = fsHash( sText );
  fWriteTree({
    "specs/a.md": [
      "# A", "", "Statement ids: complete", "", "## API", "",
      `* {#s-gatv02} ${sText}`, ""
    ].join( "\n" ),
    "test/a.test.js": [
      "// @spec specs/a.md",
      "// @proves s-gatv02@0000000",
      "test( \"proves the empty result\", () => {} );", ""
    ].join( "\n" ),
    "src/a.js": [
      `// @implements s-gatv02@${sHash}`,
      "// @tested-by test/a.test.js",
      "module.exports = () => [];", ""
    ].join( "\n" )
  });
  const aRun = faRunValidate([
    "--allow-file-wide", "--allow-uncovered-code"
  ]);
  expect( aRun.cExit ).toBe( 1 );
  expect( aRun.sStdout ).toContain( "legacy stamped specification link; remove the hash suffix" );
});

const fsHash = ( sText ) => (
  crypto.createHash( "sha1" ).update( sText, "utf8" ).digest( "hex" )
    .slice( 0, 7 )
);

  // @proves s-e2221f
// @proves s-tlkzzq
describe( "gate — guard lines", () => {
  const vsText = [ "A rule a test proves.", "A rule no test proves." ];
  const fWriteGuarded = ( vsGuard ) => fWriteTree({
    "specs/a.md": [
      "# A",
      "",
      "## API",
      "",
      "* {#s-gag001} " + vsText[ 0 ],
      "* {#s-gag002} " + vsText[ 1 ],
      ""
    ].join( "\n" ),
    "test/t.test.js": [
      "// @spec specs/a.md",
      "// @proves s-gag001@" + fsHash( vsText[ 0 ]),
      "test( \"proves the rule\", () => {} );"
    ].concat( vsGuard.flatMap(( sGuard, n ) => [
      sGuard, "test( \"guard " + n + "\", () => {} );"
    ]), [ "" ]).join( "\n" )
  });

  /* {#it-78lbtl} */ test( "a stale guard line and one naming an id no marker holds refuse "
    + "as link lines do, and an unbacked or misplaced one does not", () => {
    fWriteGuarded([
      "// @guards s-gag001@0000000",
      "// @guards s-zzz996@1234567",
      "// @guards s-gag002@" + fsHash( vsText[ 1 ])
    ]);
    const sReport = faRun([ "diagnostics" ]).sStdout;
    expect( fvsLineInSection( sReport, "unbacked guard lines" )).toEqual(
      [ "test/t.test.js:8  lines 9-9  s-gag002  specs/a.md" ]
    );
    const aRun = faRunRegistryGate();
    expect( aRun.cExit ).toBe( 1 );
    const vsGate = aRun.sStdout.trim().split( "\n" );
    expect( vsGate ).toHaveLength( 4 );
    expect( vsGate[ 0 ]).toMatch(
      /^\(8\) test\/t\.test\.js:6 .*s-zzz996.* guard +\(no such statement\); inspect/
    );
    expect( vsGate[ 1 ]).toMatch(
      /^\(9\) test\/t\.test\.js:4 +lines 5-5 +s-gag001 guard +legacy stamped specification link/
    );
    expect( vsGate[ 2 ]).toMatch( /^Completeness: / );
    expect( vsGate[ 3 ]).toBe( "Gate: refused, 2 entries" );
    expect( aRun.sStdout ).not.toContain( "s-gag002" );
  });

  /* {#it-iztf4l} */ test( "PAIRED: an unbacked guard does not refuse, but a stale guard does",
  () => {
    fWriteGuarded([
      "// @guards s-gag002@" + fsHash( vsText[ 1 ]),
      "// @guards s-gag001@0000000\n"
    ]);
    const sReport = faRun([ "diagnostics" ]).sStdout;
    expect( fvsLineInSection( sReport, "unbacked guard lines" ))
      .toHaveLength( 1 );
    expect( fvsLineInSection( sReport, "link lines that do not resolve" ))
      .toEqual( [] );
    expect( fvsLineInSection( sReport, "stale links" )).toHaveLength( 1 );
    const aRun = faRunRegistryGate();
    expect( aRun.sStdout ).toMatch( /^\(9\) test\/t\.test\.js:6/m );
    expect( aRun.sStdout ).toContain( "Gate: refused, 1 entries" );
    expect( aRun.cExit ).toBe( 1 );
  });
});

// @proves s-ndiby3
// @proves s-x8xwmn
// @proves s-3jeh04
// @proves s-xx7u73
  // @proves s-a6m648
// @proves s-zujel9
describe( "gate — unit and integration test kinds", () => {
  const fsKindFixture = ( sKind, bTwoRegions ) => {
    const vsId = bTwoRegions ? [ "s-kind01", "s-kind02" ] : [ "s-kind01" ];
    const vsText = [ "The first behavior is implemented.",
      "The second behavior is implemented." ].slice( 0, vsId.length );
    const vsSpec = [ "# Kind fixture", "", "Statement ids: complete", "", "## API", "" ];
    vsId.forEach(( sId, n ) => vsSpec.push(
      `* {#${sId}} ${vsText[ n ]}`
    ));
    const sTestId = sKind === "integration" ? "it-integ1" : "ut-unit01";
    const vsTest = [ "// @spec specs/kind.md" ]
      .concat( vsId.map(( sId, n ) => (
        `// @proves ${sId}@${fsHash( vsText[ n ])}`
      )))
      .concat([
      `/* {#${sTestId}} */ test( "checks declared behavior", () => {} );`, ""
      ]);
    const asFiles = {
      "specs/kind.md": vsSpec.join( "\n" ),
      "test/kind.test.js": vsTest.join( "\n" )
    };
    vsId.forEach(( sId, n ) => {
      const sPath = bTwoRegions ? `src/kind-${n + 1}.js` : "src/kind.js";
      asFiles[ sPath ] = [
        `// @implements ${sId}@${fsHash( vsText[ n ])}`,
        `// @tested-by #${sTestId}`,
        `const behavior${n + 1} = true;`, ""
      ].join( "\n" );
    });
    fWriteTree( asFiles );
    return { sTestId };
  };

  /* {#it-rqraxm} */ test( "unit and integration test kinds enforce module-specific evidence", () => {
    fsKindFixture( "integration", true );
    const aIntegrationRun = faRunValidate([ "--allow-file-wide" ]);
    expect( aIntegrationRun.cExit ).toBe( 1 );
    expect( aIntegrationRun.sStdout ).not.toContain( "(40) " );
    expect( aIntegrationRun.sStdout ).toContain( "(43) src/kind-1.js" );
    expect( aIntegrationRun.sStdout ).toContain( "(43) src/kind-2.js" );

    fsKindFixture( "unit", true );
    const aInvalidUnitRun = faRunValidate([ "--allow-file-wide", "--allow-uncovered-code" ]);
    expect( aInvalidUnitRun.cExit ).toBe( 1 );
    expect( aInvalidUnitRun.sStdout ).toContain(
      "unit test #ut-unit01 must name exactly one implementation region; found 2"
    );
    expect( aInvalidUnitRun.sStdout ).toContain( "(40) test/kind.test.js" );

    fsKindFixture( "unit", false );
    const aValidUnitRun = faRunValidate([ "--allow-file-wide" ]);
    expect( aValidUnitRun.cExit ).toBe( 0 );
    expect( aValidUnitRun.sStdout ).toContain( "Gate: pass" );
  });
});

// @spec specs/artifact-markers.md
// @proves s-8efsh0
/* {#it-wlpnrq} */ test( "validate requires classification for an unresolved legacy test identity", () => {
  fWriteTree({
    "specs/.keep": "",
    "test/legacy.test.js": ""
  });
  fs.writeFileSync(
    path.join( sDirFixture, "test/legacy.test.js" ),
    '/* {#t-old001} */ test( "legacy test", () => {} );\n'
  );

  const aRun = faRunValidate([ "--allow-file-wide", "--allow-uncovered-code" ]);

  expect( aRun.cExit ).toBe( 1 );
  expect( aRun.sStdout ).toMatch(
    /\(40\).*legacy test identity #t-old001 requires human kind classification/
  );
});

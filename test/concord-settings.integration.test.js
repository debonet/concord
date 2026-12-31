"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const {
  sPathConcord: sPathConcordBin,
  fzCleanCache,
  sPathSpecCoverage,
  aConfigFixture,
  aCoverageFixture,
  fsConcordJson, fsWithoutConcordTiming
} = require( "./concord-fixture.js" );
const {
  ConfigReader, faConfigForText, fnPrefixMatched
} = require( "../modules/project-index/scripts/concord-config.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "concord-settings-" + process.pid
);

const fsHash = ( sText ) => (
  crypto.createHash( "sha1" ).update( sText, "utf8" ).digest( "hex" )
    .slice( 0, 7 )
);

const aConfigReadable = {
  name: "Fixture",
  suites: [ { name: "root", directories: [ "test" ]} ],
  languages: [ "javascript", "css" ],
  read_directories: [ "src", "scripts", "test" ],
  ignored_directories: [ "node_modules" ],
  record_file: "test/interactive-passes.jsonl",
  observations_file: "observations.md",
  rules_files: [ "AGENTS.md" ],
  coverage: {
    runs: [ { name: "root", directory: "."} ],
    commands_before: [],
    source_directories: [ "src", "scripts" ],
    review_file: "spec-coverage-review.md"
  }
};

const fsReadableConcordJson = ( aOverride = {}) => JSON.stringify(
  { ...aConfigReadable, ...aOverride }, null, 2
) + "\n";

const fWriteFile = ( sPathRel, sBody ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sBody );
};

const fWriteTree = ( asBodyForPath ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fs.mkdirSync( sDirFixture, { recursive: true });
  Object.entries( asBodyForPath ).forEach(([ sPathRel, sBody ]) => (
    fWriteFile( sPathRel, sBody )
  ));
};

const fsRead = ( sPathRel ) => fs.readFileSync(
  path.join( sDirFixture, sPathRel ), "utf8"
);

const faRunCommand = ( sPathCommand, vsArg ) => {
  const aResult = spawnSync( sPathCommand, vsArg, {
    cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024
  });
  return {
    cExit: aResult.status,
    sStdout: aResult.stdout,
    sStderr: fsWithoutConcordTiming( aResult.stderr )
  };
};

const faRun = ( vsArg ) => {
  fzCleanCache( sDirFixture );
  const aRun = faRunCommand( sPathConcordBin, vsArg);
  return {
    ...aRun,
    sStdout: aRun.sStdout
  };
};

const fEstablishIntegrityBaseline = () => {
  const aRun = faRun([ "remap" ]);
  if( aRun.cExit !== 0 ){
    throw new Error( "fixture remap failed: " + aRun.sStderr );
  }
};

// @proves s-92u5vq
// @proves s-jhtp93
/* {#it-0fpwic} */ test( "ConfigReader reads concord.json from its project root", () => {
  fWriteTree({
    "concord.json": fsConcordJson({
      name: "Root project",
      suites: [ { name: "root", directories: [ "test" ]} ],
      read_directories: [ "test" ]
    }),
    "test/probe.test.js": ""
  });

  const aRead = new ConfigReader( sDirFixture ).faConfig();

  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.sName ).toBe( "Root project" );
});

const sPathConcordHook = path.join( sDirRepo, "bin", "concord-hook" );
const sPathAgentsSync = path.join( sDirRepo, "bin", "agents-sync" );

const faRunNode = ( sPathCommand, vsArg ) => {
  const aResult = spawnSync(
    process.execPath,
    [ sPathCommand ].concat( vsArg ),
    {
      cwd: sDirFixture,
      encoding: "utf8",
      env: {
        ...process.env,
        CONCORD_GIT: path.join( sDirFixture, "no-git-here" ),
        HOME: path.join( sDirFixture, "home" )
      }
    }
  );
  return {
    cExit: aResult.status,
    sStdout: aResult.stdout,
    sStderr: aResult.stderr
  };
};

const fsSpec = ( sTitle, vsBody ) => (
  [ "# " + sTitle, "", "## API", "" ].concat( vsBody, [ "" ]).join( "\n" )
);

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

const sTextGuide = "Write it this way.";
const sSpecGuide = fsSpec( "G", [
  "* {#g-cfg001 for=fixer} " + sTextGuide
]);
const sFollows = "// @follows g-cfg001@" + fsHash( sTextGuide ) + "\n";

const fvsCiter = () => faRun([ "query", "--guidance" ]).sStdout.split( "\n" )
  .filter(( sLine ) => sLine.startsWith( "    " ))
  .map(( sLine ) => sLine.trim().split( ":" )[ 0 ]);

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-2fs4an
// @proves s-jhtp93
// @proves s-7qhptx
// @proves s-si50ho
// @proves s-92u5vq
// @proves s-zrgt7e
describe( "concord-settings — a command run with no settings file", () => {
  /* {#it-dal7u5} */ test( "diagnostics and spec-coverage each print one stderr line naming "
    + "concord.json and exit 2", () => {
    fWriteTree({ "specs/a.md": fsSpec( "A", [ "* {#s-cfg001} A rule." ]) });
    [
      [ path.join( sDirRepo, "bin", "diagnostics" ), [] ],
      [ sPathSpecCoverage, [ "--report" ] ]
    ].forEach(([ sPathCommand, vsArg ]) => {
      const aRun = faRunCommand( sPathCommand, vsArg );
      expect( aRun.cExit ).toBe( 2 );
      expect( aRun.sStdout ).toBe( "" );
      expect( aRun.sStderr.split( "\n" ).filter( Boolean )).toHaveLength( 1 );
      expect( aRun.sStderr ).toContain( "concord.json" );
    });
  });

  // @proves s-ab1xqm
  /* {#it-slmnee} */ test( "PAIRED: concord-hook, which acts on a project, does the same in a "
    + "work tree's root; agents-sync, which acts on none, runs", () => {
    fWriteTree({
      "specs/a.md": fsSpec( "A", [ "* {#s-cfg001} A rule." ]),
      ".git/HEAD": "",
      "roles/r.md": "# R\n",
      "roles/r.claude-frontmatter": "---\n---\n",
      "roles/r.codex-frontmatter": 'name = "r"\ndescription = "role"\n',
      "agents/keep": ""
    });
    [[ "install" ], [ "check" ]].forEach(( vsArg ) => {
      const aRun = faRunNode( sPathConcordHook, vsArg );
      expect( aRun.cExit ).toBe( 2 );
      expect( aRun.sStdout ).toBe( "" );
      expect( aRun.sStderr.split( "\n" ).filter( Boolean )).toHaveLength( 1 );
      expect( aRun.sStderr ).toContain( "concord.json" );
    });
    const aRunSync = faRunNode(
      sPathAgentsSync, [ "--roles", "roles", "--dir", "agents" ]
    );
    expect( aRunSync.cExit ).toBe( 0 );
    expect( fsRead( "agents/r.md" )).toBe( "---\n---\n# R\n" );
    expect( fsRead( "agents/r.toml" )).toBe(
      'name = "r"\ndescription = "role"\n'
        + 'developer_instructions = "# R\\n"\n'
    );
  });
});

// @proves s-am7qu4
// @proves s-i0n88z
// @proves s-re769l
// @proves s-bpzckm
// @proves s-wu6tv6
/* {#it-yng1op} */ test( "a project accepts the human-readable concord.json keys", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson(),
    "specs/a.md": fsSpec( "A", [ "* {#s-cfg001} A rule." ])
  });
  const aRun = faRun([ "remap" ]);
  expect( aRun.cExit ).toBe( 0 );
  expect( aRun.sStderr ).toBe( "" );
});

// @proves s-qfibyy
// @proves s-qrfqw2
// @proves s-wfarvc
/* {#it-may6l2} */ test( "each legacy concord.json key warns with its canonical key and spec link", () => {
  fWriteTree({
    "concord.json": JSON.stringify({
      sName: "Fixture",
      dirs_specs: [ "specs" ],
      dirs_guidance: [ "guidance" ],
      vaSuite: [ { sName: "root", vsDir: [ "test" ]} ],
      vsLanguage: [ "javascript", "css" ],
      vsDirRead: [ "src", "scripts", "test" ],
      vsDirIgnored: [ "node_modules" ],
      sPathRecord: "test/interactive-passes.jsonl",
      sPathObservations: "observations.md",
      vsPathRules: [ "AGENTS.md" ],
      aCoverage: {
        vaRun: [ { sName: "root", sDirRun: ".", sRunner: "bash"} ],
        vsCommandBefore: [],
        vsDirSource: [ "src" ],
        sPathReview: "review.md"
      }
    }, null, 2 ) + "\n",
    "specs/a.md": fsSpec( "A", [ "* {#s-cfg002} A rule." ]),
    "guidance/a.md": fsSpec( "Guidance", [
      "* {#g-cfgg04 for=fixer} Follow this."
    ])
  });
  const aRun = faRun([ "remap" ]);
  const vsWarning = aRun.sStderr.split( "\n" ).filter(( sLine ) => (
    sLine.includes( " is deprecated; use " )
  ));
  expect( aRun.cExit ).toBe( 0 );
  expect( vsWarning ).toHaveLength( 20 );
  expect( aRun.sStderr ).toContain(
    "dirs_specs is deprecated; use spec_directories "
      + "(see specs/concord-process.md#the-settings-file)"
  );
  expect( aRun.sStderr ).toContain(
    "dirs_guidance is deprecated; use guidance_directories "
      + "(see specs/concord-process.md#the-settings-file)"
  );
  expect( aRun.sStderr ).toContain(
    "sName is deprecated; use name (see specs/concord-process.md#the-settings-file)"
  );
  expect( aRun.sStderr ).toContain(
    "vaSuite[0].vsDir is deprecated; use suites[0].directories"
  );
  expect( aRun.sStderr ).toContain(
    "aCoverage.vaRun[0].sDirRun is deprecated; use coverage.runs[0].directory"
  );
  expect( aRun.sStderr ).toContain(
    "aCoverage.vaRun[0].sRunner is deprecated; use coverage.runs[0].runner"
  );
  const writeErr = jest.spyOn( process.stderr, "write" )
    .mockImplementation(() => true);
  let aRead;
  let cWarningWrite;
  try{
    aRead = new ConfigReader( sDirFixture ).faConfig();
    cWarningWrite = writeErr.mock.calls.length;
  }
  finally{
    writeErr.mockRestore();
  }
  expect( aRead.sProblem ).toBe( null );
  expect( cWarningWrite ).toBe( 20 );
});

const vaKeyAliasConflict = [
  [ "name", "sName", ( a ) => ( a.sName = a.name, a ) ],
  [ "spec_directories", "dirs_specs", ( a ) => (
    a.spec_directories = [ "specs" ], a.dirs_specs = a.spec_directories, a
  ) ],
  [ "intent_directories", "dirs_intents", ( a ) => (
    a.intent_directories = [ "intent" ],
    a.dirs_intents = a.intent_directories, a
  ) ],
  [ "guidance_directories", "dirs_guidance", ( a ) => (
    a.guidance_directories = [ "guidance" ],
    a.dirs_guidance = a.guidance_directories, a
  ) ],
  [ "suites", "vaSuite", ( a ) => ( a.vaSuite = a.suites, a ) ],
  [ "languages", "vsLanguage", ( a ) => (
    a.vsLanguage = a.languages, a
  ) ],
  [ "read_directories", "vsDirRead", ( a ) => (
    a.vsDirRead = a.read_directories, a
  ) ],
  [ "ignored_directories", "vsDirIgnored", ( a ) => (
    a.vsDirIgnored = a.ignored_directories, a
  ) ],
  [ "record_file", "sPathRecord", ( a ) => (
    a.sPathRecord = a.record_file, a
  ) ],
  [ "observations_file", "sPathObservations", ( a ) => (
    a.sPathObservations = a.observations_file, a
  ) ],
  [ "rules_files", "vsPathRules", ( a ) => (
    a.vsPathRules = a.rules_files, a
  ) ],
  [ "suites[0].name", "suites[0].sName", ( a ) => (
    a.suites[ 0 ].sName = a.suites[ 0 ].name, a
  ) ],
  [ "suites[0].directories", "suites[0].vsDir", ( a ) => (
    a.suites[ 0 ].vsDir = a.suites[ 0 ].directories, a
  ) ],
  [ "coverage", "aCoverage", ( a ) => ( a.aCoverage = a.coverage, a ) ],
  [ "coverage.runs", "coverage.vaRun", ( a ) => (
    a.coverage.vaRun = a.coverage.runs, a
  ) ],
  [ "coverage.runs[0].name", "coverage.runs[0].sName", ( a ) => (
    a.coverage.runs[ 0 ].sName = a.coverage.runs[ 0 ].name, a
  ) ],
  [ "coverage.runs[0].directory", "coverage.runs[0].sDirRun", ( a ) => (
    a.coverage.runs[ 0 ].sDirRun = a.coverage.runs[ 0 ].directory, a
  ) ],
  [ "coverage.runs[0].runner", "coverage.runs[0].sRunner", ( a ) => (
    a.coverage.runs[ 0 ].runner = "bash",
    a.coverage.runs[ 0 ].sRunner = "bash", a
  ) ],
  [ "coverage.commands_before", "coverage.vsCommandBefore", ( a ) => (
    a.coverage.vsCommandBefore = a.coverage.commands_before, a
  ) ],
  [ "coverage.source_directories", "coverage.vsDirSource", ( a ) => (
    a.coverage.vsDirSource = a.coverage.source_directories, a
  ) ],
  [ "coverage.review_file", "coverage.sPathReview", ( a ) => (
    a.coverage.sPathReview = a.coverage.review_file, a
  ) ]
];

// @proves s-np5ty8
/* {#it-b9ea9j} */ test.each( vaKeyAliasConflict )(
  "the settings parser rejects %s alongside legacy key %s", (
    sCanonical, sLegacy, fAddAlias
  ) => {
    const aConfig = fAddAlias( structuredClone( aConfigReadable ));
    const aRead = faConfigForText( JSON.stringify( aConfig ));
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toContain(
      sCanonical + " conflicts with legacy key " + sLegacy
    );
  }
);

// @proves s-np5ty8
// @proves s-z2z2j1
/* {#it-fr4uei} */ test( "settings parser rejects a JSON value that is not an object", () => {
  const aRead = faConfigForText( "[]" );
  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toBe( "concord.json is not one JSON object" );
});

/* {#it-jxb2p3} */ test.each( vaKeyAliasConflict )(
  "%s conflicts with its legacy alias %s even when the values match",
  ( sCanonical, sLegacy, fAddAlias ) => {
    const aConfig = fAddAlias( structuredClone( aConfigReadable ));
    fWriteTree({
      "concord.json": JSON.stringify( aConfig, null, 2 ) + "\n",
      "specs/a.md": fsSpec( "A", [ "* {#s-cfg003} A rule." ])
    });
    const vsBefore = vsTreeFile();
    const aRun = faRun([ "remap" ]);
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStdout ).toBe( "" );
    expect( aRun.sStderr ).toContain(
      "concord.json: " + sCanonical + " conflicts with legacy key " + sLegacy
    );
    expect( vsTreeFile()).toEqual( vsBefore );
  }
);

const vtBad = [
  [ "not JSON", "{ \"name\": ", "is not one JSON object" ],
  [ "an array", "[]", "is not one JSON object" ],
  [ "no name", fsConcordJson({ name: undefined }), "name is missing" ],
  [ "an empty name", fsConcordJson({ name: "" }), "name" ],
  [ "an unknown member", fsConcordJson({ xOther: 1 }), "xOther" ],
  [ "a spec directory with a parent segment",
    fsConcordJson({ spec_directories: [ "../spec" ] }), "spec_directories" ],
  [ "an intent directory with a parent segment",
    fsConcordJson({ intent_directories: [ "../intent" ] }),
    "intent_directories" ],
  [ "a spec directory with a wildcard",
    fsConcordJson({ spec_directories: [ "packages/p*" ] }),
    "spec_directories" ],
  [ "a Windows absolute spec directory",
    fsConcordJson({ spec_directories: [ "C:\\spec" ] }), "spec_directories" ],
  [ "an empty spec directory list",
    fsConcordJson({ spec_directories: [] }), "spec_directories" ],
  [ "a non-array spec directory list",
    fsConcordJson({ spec_directories: "specs" }), "spec_directories" ],
  [ "a declared spec directory naming no existing directory",
    fsConcordJson({ spec_directories: [ "nowhere" ] }), "spec_directories" ],
  [ "a declared intent directory naming no existing directory",
    fsConcordJson({ intent_directories: [ "intent" ] }),
    "intent_directories" ],
  [ "a guidance directory with a parent segment",
    fsConcordJson({ guidance_directories: [ "../guidance" ] }),
    "guidance_directories" ],
  [ "a guidance directory with a partial wildcard",
    fsConcordJson({ guidance_directories: [ "guidance/a*" ] }),
    "guidance_directories" ],
  [ "an empty test directory list",
    fsConcordJson({ test_directories: [] }), "test_directories" ],
  [ "a test directory with a parent segment",
    fsConcordJson({ test_directories: [ "../outside" ] }),
    "test_directories" ],
  [ "a test directory with a wildcard",
    fsConcordJson({ test_directories: [ "test/*" ] }),
    "test_directories" ],
  [ "a test file with a parent segment",
    fsConcordJson({ test_files: [ "../outside.test.js" ] }), "test_files" ],
  [ "a test file with a wildcard",
    fsConcordJson({ test_files: [ "test/*.test.js" ] }), "test_files" ],
  [ "test_files is not an array",
    fsConcordJson({ test_files: "test.js" }), "test_files" ],
  [ "a declared guidance directory naming no existing directory",
    fsConcordJson({ guidance_directories: [ "guidance" ] }),
    "guidance_directories" ],
  [ "no suites", fsConcordJson({ suites: []}), "suites" ],
  [ "a suite that is not an object",
    fsConcordJson({ suites: [ null ]}), "suites[0]" ],
  [
    "a suite with no directory",
    fsConcordJson({ suites: [{ name: "a", directories: []}]}),
    "suites[0].directories"
  ],
  [
    "a suite named twice",
    fsConcordJson({ suites: [
      { name: "a", directories: [ "t1" ]},
      { name: "a", directories: [ "t2" ]}
    ]}),
    "suites"
  ],
  [ "an unknown language", fsConcordJson({ languages: [ "cobol" ]}),
    "languages" ],
  [ "an empty language list", fsConcordJson({ languages: []}), "languages" ],
  [ "a read list of another form", fsConcordJson({ read_directories: "src" }),
    "read_directories" ],
  [ "an ignored list of another form",
    fsConcordJson({ ignored_directories: [ 1 ]}), "ignored_directories" ],
  [ "an unsupported coverage runner",
    fsConcordJson({ coverage: {
      ...aCoverageFixture,
      runs: [{ name: "root", directory: ".", runner: "python" }]
    }}), "coverage.runs[0].runner" ],
  [ "a record path of another form", fsConcordJson({ record_file: 3 }),
    "record_file" ],
  [ "the observations path listed as a rules file", fsConcordJson({
    observations_file: "observations.md", rules_files: [ "observations.md" ]
  }), "rules_files" ],
  [
    "a coverage with no runs",
    fsConcordJson({ coverage: { ...aCoverageFixture, runs: []}}),
    "coverage.runs"
  ],
  [
    "a coverage missing its review path",
    fsConcordJson({
      coverage: { ...aCoverageFixture, review_file: undefined }
    }),
    "coverage.review_file"
  ],
  [ "a coverage run directory with a parent segment", fsConcordJson({
    coverage: {
      ...aCoverageFixture,
      runs: [{ name: "root", directory: "tests/../outside" }]
    }
  }), "coverage.runs[0].directory" ],
  [ "an absolute coverage run directory", fsConcordJson({
    coverage: {
      ...aCoverageFixture,
      runs: [{ name: "root", directory: "/outside" }]
    }
  }), "coverage.runs[0].directory" ],
  [ "a source directory with a parent segment", fsConcordJson({
    coverage: { ...aCoverageFixture, source_directories: [ "src/../outside" ]}
  }), "coverage.source_directories" ],
  [ "an absolute coverage review path", fsConcordJson({
    coverage: { ...aCoverageFixture, review_file: "/outside/review.md" }
  }), "coverage.review_file" ],
  [ "a coverage review path with a parent segment", fsConcordJson({
    coverage: { ...aCoverageFixture, review_file: "reports/../review.md" }
  }), "coverage.review_file" ]
];

const vtBadParseOnly = vtBad.filter(([ sName ]) => !sName.includes(
  "naming no existing directory"
));

const vaBadDirectoryConfig = [
  [ "spec_directories", "nowhere", "spec_directories" ],
  [ "intent_directories", "intent", "intent_directories" ],
  [ "guidance_directories", "guidance", "guidance_directories" ]
];

// @proves s-heb3sm
// @proves s-se75my
// @proves s-d4cr5r
/* {#it-0dv1v0} */ test.each( vaBadDirectoryConfig )(
  "the settings reader rejects a missing literal %s directory", (
    sKey, sDir, sProblem
  ) => {
    fWriteTree({
      "concord.json": fsReadableConcordJson({ [ sKey ]: [ sDir ]})
    });
    expect( new ConfigReader( sDirFixture ).faConfig().sProblem )
      .toContain( sProblem + " literal pattern does not name an existing directory" );
  }
);

// @proves s-zstgty
// @proves s-ar5eof
// @proves s-4al561
// @proves s-d4cr5r
// @proves s-i0n88z
// @proves s-hm6w7v
// @proves s-f8wslg
// @proves s-wm74ag
/* {#it-a3wc9a} */ test.each( vtBadParseOnly )(
  "the settings parser rejects %s without running the command", (
    sName, sText, sFragment
  ) => {
    const aRead = faConfigForText( sText );
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toContain( sFragment );
  }
);

// @proves s-pwo03p
// @proves s-bqv6fu
/* {#it-e4p6m8} */ test.each([
  [ "record path with a parent segment", {
    ...aConfigReadable, record_file: "../record.jsonl"
  }, "record_file" ],
  [ "rules path with a parent segment", {
    ...aConfigReadable, rules_files: [ "../AGENTS.md" ]
  }, "rules_files" ],
  [ "rules path with a non-string value", {
    ...aConfigReadable, rules_files: [ 3 ]
  }, "rules_files" ]
])( "settings parser rejects %s", ( sWhat, aConfig, sMember ) => {
  const aRead = faConfigForText( JSON.stringify( aConfig ));
  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toContain( sMember );
});

// @proves s-bqv6fu
/* {#it-804cnh} */ test( "settings parser accepts distinct rules and observations paths", () => {
  const aRead = faConfigForText( JSON.stringify({
    ...aConfigReadable,
    observations_file: "notes/observations.md",
    rules_files: [ "AGENTS.md", "CLAUDE.md" ]
  }));
  expect( aRead.sProblem ).toBeNull();
});

// @proves s-bqv6fu
/* {#it-aeb1tk} */ test( "settings reader accepts distinct rules and observations paths", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson({
      observations_file: "notes/observations.md",
      rules_files: [ "AGENTS.md", "CLAUDE.md" ]
    }),
    "specs/.keep": ""
  });
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem ).toBeNull();

  fWriteTree({
    "concord.json": fsReadableConcordJson({
      observations_file: "notes/observations.md",
      rules_files: undefined
    }),
    "specs/.keep": ""
  });
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem ).toBeNull();
});

// @proves s-d4cr5r
/* {#it-n1xjwh} */ test( "intent directory settings reject a literal path naming a file", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson({ intent_directories: [ "intent" ]}),
    "intent": "not a directory",
    "specs/.keep": ""
  });
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem )
    .toContain( "intent_directories literal pattern does not name an existing directory" );
});

// @proves s-ci3l4w
// @proves s-bd65u8
// @proves s-d4cr5r
// @proves s-nst7o0
/* {#it-tuks24} */ test( "intent_directories is optional and accepts project-relative glob patterns", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson(),
    "specs/.keep": ""
  });
  const aAbsent = new ConfigReader( sDirFixture ).faConfig();
  expect( aAbsent.sProblem ).toBeNull();
  expect( aAbsent.aConfig.dirs_intents ).toEqual([]);

  fWriteTree({
    "concord.json": fsReadableConcordJson({
      intent_directories: [ "intent/*" ]
    }),
    "specs/.keep": "",
    "intent/goals/.keep": ""
  });
  const aGlob = new ConfigReader( sDirFixture ).faConfig();
  expect( aGlob.sProblem ).toBeNull();
  expect( aGlob.aConfig.dirs_intents ).toEqual([ "intent/*" ]);

  fWriteTree({
    "concord.json": fsReadableConcordJson({
      intent_directories: [ "intent" ]
    }),
    "intent/.keep": "",
    "specs/.keep": ""
  });
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem ).toBeNull();

  fWriteTree({
    "concord.json": fsReadableConcordJson({
      intent_directories: [ "intent" ]
    }),
    "intent": "not a directory",
    "specs/.keep": ""
  });
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem )
    .toContain( "intent_directories literal pattern does not name an existing directory" );
});

// @proves s-ci3l4w
/* {#it-y9qwtc} */ test( "intent_directories defaults to an empty array and preserves a declared pattern", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson(),
    "specs/.keep": ""
  });
  const aAbsent = new ConfigReader( sDirFixture ).faConfig();
  expect( aAbsent.sProblem ).toBeNull();
  expect( aAbsent.aConfig.dirs_intents ).toEqual([]);

  fWriteTree({
    "concord.json": fsReadableConcordJson({
      intent_directories: [ "intent/*" ]
    }),
    "specs/.keep": "",
    "intent/goals/.keep": ""
  });
  const aDeclared = new ConfigReader( sDirFixture ).faConfig();
  expect( aDeclared.sProblem ).toBeNull();
  expect( aDeclared.aConfig.dirs_intents ).toEqual([ "intent/*" ]);
});

// @proves s-i0n88z
/* {#it-3leiaa} */ test.each([
  [ "non-array suites", { ...aConfigReadable, suites: 3 }, "suites" ],
  [ "non-array coverage runs", {
    ...aConfigReadable,
    coverage: { ...aConfigReadable.coverage, runs: 3 }
  }, "coverage.runs" ]
])( "settings parser rejects %s", ( sWhat, aConfig, sMember ) => {
  const aRead = faConfigForText( JSON.stringify( aConfig ));
  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toContain( sMember );
});

/* {#it-amfsl1} */ test( "the settings parser normalizes a lone legacy key and records its warning", () => {
  const aInput = { ...aConfigReadable, name: undefined, sName: "Fixture" };
  const aRead = faConfigForText( JSON.stringify( aInput ));
  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.sName ).toBe( "Fixture" );
  expect( aRead.vaWarning ).toEqual([{
    sLegacyPath: "sName", sCanonicalPath: "name"
  }]);
});

// @proves s-znxg52
/* {#it-2n3jws} */ test( "the settings reader reports a missing or unreadable concord.json", () => {
  fWriteTree({});
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem )
    .toContain( "concord.json is missing" );
  fs.mkdirSync( path.join( sDirFixture, "concord.json" ));
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem )
    .toContain( "concord.json cannot be read" );
});

// @proves s-pwo03p
// @proves s-bglnq0
/* {#it-lcubi0} */ test( "the settings reader refuses an observations file inside a content directory", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson({
      observations_file: "specs/observations.md",
      spec_directories: [ "specs" ]
    }),
    "specs/a.md": ""
  });
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem )
    .toContain( "observations_file lies under specs/" );
});

// @proves s-4al561
/* {#it-6oolbw} */ test( "directory expansion matches one segment and skips ignored or missing directories", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson(),
    "specs/alpha/a.md": "",
    "specs/ignored/b.md": "",
    "specs/file.md": ""
  });
  const reader = new ConfigReader( sDirFixture );
  expect( reader.fvsDirExpanded( "specs/*", [ "ignored" ]))
    .toEqual([ "specs/alpha" ]);
  expect( reader.fvsDirExpanded( "missing/*", [] )).toEqual([]);
  expect( fnPrefixMatched([ "packages", "web", "src" ], "packages/*" ))
    .toBe( 2 );
  expect( fnPrefixMatched([ "packages" ], "packages/*" )).toBe( -1 );
});

// @proves s-n7ky2n
// @proves s-jhtp93
/* {#it-vf3bqb} */ test( "a project can set its spec directories in concord.json", () => {
  const sText = "A child project's rule.";
  fWriteTree({
    "concord.json": fsConcordJson({ spec_directories: [ "spec" ] }),
    "spec/a.md": fsSpec( "A", [ "* {#s-cfgs01} " + sText ]),
    "test/a.test.js": [
      "// @spec spec/a.md",
      "// @proves s-cfgs01@" + fsHash( sText ),
      "test( \"proves the child rule\", () => {} );",
      ""
    ].join( "\n" )
  });
  const aRun = faRun([ "query", "--sid", "s-cfgs01" ]);
  expect( aRun.sStderr ).toBe( "" );
  expect( aRun.cExit ).toBe( 0 );
  expect( aRun.sStdout ).toContain( "spec/a.md:5  s-cfgs01" );
});

// @proves s-n7ky2n
// @proves s-0f78mr
/* {#it-hf21b5} */ test( "a project reads specs from each configured directory pattern", () => {
  const sCore = "A core rule.";
  const sPackage = "A package rule.";
  fWriteTree({
    "concord.json": fsConcordJson({ spec_directories: [
      "specs/*", "packages/*/specs"
    ]}),
    "specs/core/core.md": fsSpec( "Core", [
      "* {#s-cfgs02} " + sCore,
      "* {#p-cfgs04 >packages/alpha/specs/alpha.md} Package spec."
    ]),
    "packages/alpha/specs/alpha.md": fsSpec( "Alpha", [
      "* {#s-cfgs03} " + sPackage
    ]),
    "test/core.test.js": [
      "// @spec specs/core/core.md",
      "// @proves s-cfgs02@" + fsHash( sCore ),
      "test( \"proves core rule\", () => {} );", ""
    ].join( "\n" ),
    "test/package.test.js": [
      "// @spec packages/alpha/specs/alpha.md",
      "// @proves s-cfgs03@" + fsHash( sPackage ),
      "test( \"proves package rule\", () => {} );", ""
    ].join( "\n" )
  });
  const aCore = faRun([ "query", "--sid", "s-cfgs02" ]);
  const aPackage = faRun([ "query", "--sid", "s-cfgs03" ]);
  expect( aCore.cExit ).toBe( 0 );
  expect( aCore.sStdout ).toContain( "specs/core/core.md" );
  expect( aPackage.cExit ).toBe( 0 );
  expect( aPackage.sStdout ).toContain( "packages/alpha/specs/alpha.md" );
  const aPointer = faRun([ "query", "--sid", "p-cfgs04" ]);
  expect( aPointer.cExit ).toBe( 0 );
  expect( aPointer.sStdout ).toContain( "packages/alpha/specs/alpha.md  resolves" );
});

// @proves s-3wexx9
// @proves s-7416wc
// @proves s-73dkbo
// @proves s-381ak1
// @proves s-e93ylr
/* {#it-gkxfo2} */ test( "a project indexes separate intent files and still reads legacy motives in specs", () => {
  const sIntent = "A human intent kept in its own file.";
  const sLegacy = "A legacy motive left in a spec file.";
  fWriteTree({
    "concord.json": fsConcordJson({ intent_directories: [ "intent/*" ] }),
    "intent/product/goals.md": "# Product intent\n\n* {#m-cfgm01} "
      + sIntent + "\n",
    "specs/product.md": fsSpec( "Product", [
      "* {#s-cfgs08 <m-cfgm01@" + fsHash( sIntent ) + "} A rule."
    ]),
    "specs/legacy.md": fsSpec( "Legacy", [
      "> {#m-cfgm02} " + sLegacy,
      "* {#s-cfgs09 <m-cfgm02@" + fsHash( sLegacy ) + "} A legacy rule."
    ])
  });
  const aIntent = faRun([ "query", "--sid", "m-cfgm01" ]);
  const aLegacy = faRun([ "query", "--sid", "m-cfgm02" ]);
  const aRule = faRun([ "query", "--root", "m-cfgm01" ]);
  expect( aIntent.cExit ).toBe( 0 );
  expect( aIntent.sStdout ).toContain( "intent/product/goals.md" );
  expect( aLegacy.cExit ).toBe( 0 );
  expect( aLegacy.sStdout ).toContain( "specs/legacy.md" );
  expect( aRule.sStdout ).toContain( "s-cfgs08" );
});

// @proves s-heb3sm
// @proves s-sj3jyi
/* {#it-b1v2jg} */ test( "ConfigReader defaults guidance directories to an empty list and preserves configured patterns", () => {
  fWriteTree({ "concord.json": fsConcordJson() });
  const aAbsent = new ConfigReader( sDirFixture ).faConfig();
  expect( aAbsent.sProblem ).toBeNull();
  expect( aAbsent.aConfig.dirs_guidance ).toEqual([]);

  fWriteTree({
    "concord.json": fsConcordJson({ guidance_directories: [ "guidance/*" ]}),
    "guidance/team/.keep": ""
  });
  const aConfigured = new ConfigReader( sDirFixture ).faConfig();
  expect( aConfigured.sProblem ).toBeNull();
  expect( aConfigured.aConfig.dirs_guidance ).toEqual([ "guidance/*" ]);
});

// @proves s-heb3sm
/* {#it-4ywi94} */ test( "ConfigReader preserves one configured guidance-directory pattern", () => {
  fWriteTree({
    "concord.json": fsConcordJson({ guidance_directories: [ "guidance/team" ]}),
    "guidance/team/.keep": ""
  });
  const aConfig = new ConfigReader( sDirFixture ).faConfig();
  expect( aConfig.sProblem ).toBeNull();
  expect( aConfig.aConfig.dirs_guidance ).toEqual([ "guidance/team" ]);

  fWriteTree({
    "concord.json": fsConcordJson({ guidance_directories: [ "guidance/*" ]}),
    "guidance/team/.keep": ""
  });
  const aGlob = new ConfigReader( sDirFixture ).faConfig();
  expect( aGlob.sProblem ).toBeNull();
  expect( aGlob.aConfig.dirs_guidance ).toEqual([ "guidance/*" ]);

  fWriteTree({
    "concord.json": fsConcordJson({ guidance_directories: [ "guidance/*" ]})
  });
  const aUnmatchedGlob = new ConfigReader( sDirFixture ).faConfig();
  expect( aUnmatchedGlob.sProblem ).toBeNull();
});

// @proves s-heb3sm
/* {#it-1azlou} */ test( "ConfigReader validates guidance directory patterns", () => {
  fWriteTree({
    "concord.json": fsConcordJson({
      guidance_directories: [ "guidance/team" ]
    }),
    "guidance/team/.keep": ""
  });
  const aLiteral = new ConfigReader( sDirFixture ).faConfig();
  expect( aLiteral.sProblem ).toBeNull();
  expect( aLiteral.aConfig.dirs_guidance ).toEqual([ "guidance/team" ]);

  fWriteTree({
    "concord.json": fsConcordJson({ guidance_directories: [ "guidance/*" ]}),
    "guidance/team/.keep": ""
  });
  const aGlob = new ConfigReader( sDirFixture ).faConfig();
  expect( aGlob.sProblem ).toBeNull();
  expect( aGlob.aConfig.dirs_guidance ).toEqual([ "guidance/*" ]);

  fWriteTree({
    "concord.json": fsConcordJson({ guidance_directories: [ "guidance/*" ]})
  });
  const aUnmatchedGlob = new ConfigReader( sDirFixture ).faConfig();
  expect( aUnmatchedGlob.sProblem ).toBeNull();

  fWriteTree({
    "concord.json": fsConcordJson({
      guidance_directories: [ "guidance/missing" ]
    })
  });
  const aMissing = new ConfigReader( sDirFixture ).faConfig();
  expect( aMissing.aConfig ).toBeNull();
  expect( aMissing.sProblem ).toContain(
    "guidance_directories literal pattern does not name an existing directory"
  );

  fWriteTree({
    "concord.json": fsConcordJson({
      guidance_directories: [ "guidance/team*" ]
    })
  });
  const aPartialGlob = new ConfigReader( sDirFixture ).faConfig();
  expect( aPartialGlob.aConfig ).toBeNull();
  expect( aPartialGlob.sProblem ).toContain( "guidance_directories" );
});

// @proves s-heb3sm
/* {#it-8vy8xv} */ test( "ConfigReader accepts unmatched guidance globs and rejects missing literal directories", () => {
  fWriteTree({
    "concord.json": fsConcordJson({
      guidance_directories: [ "guidance/team" ]
    }),
    "guidance/team/.keep": ""
  });
  const aLiteral = new ConfigReader( sDirFixture ).faConfig();
  expect( aLiteral.sProblem ).toBeNull();

  fWriteTree({
    "concord.json": fsConcordJson({
      guidance_directories: [ "guidance/*" ]
    })
  });
  const aGlob = new ConfigReader( sDirFixture ).faConfig();
  expect( aGlob.sProblem ).toBeNull();

  fWriteTree({
    "concord.json": fsConcordJson({
      guidance_directories: [ "guidance/missing" ]
    })
  });
  const aMissing = new ConfigReader( sDirFixture ).faConfig();
  expect( aMissing.aConfig ).toBeNull();
  expect( aMissing.sProblem ).toContain(
    "guidance_directories literal pattern does not name an existing directory"
  );
});

// @proves s-heb3sm
// @proves s-z9ux9b
/* {#it-xm3sqe} */ test( "a project indexes guidance from configured directories and legacy specs", () => {
  const sNew = "Guidance in its own directory.";
  const sLegacy = "Guidance retained in a spec directory.";
  fWriteTree({
    "concord.json": fsConcordJson({
      guidance_directories: [ "guidance/*" ]
    }),
    "guidance/team/agent.md": fsSpec( "Agent guidance", [
      "* {#g-cfgg01 for=fixer} " + sNew
    ]),
    "specs/legacy.md": fsSpec( "Legacy guidance", [
      "* {#g-cfgg02 for=fixer} " + sLegacy
    ]),
    "src/agent.js": "// @follows g-cfgg01@" + fsHash( sNew ) + "\n"
  });
  const aNew = faRun([ "query", "--sid", "g-cfgg01" ]);
  const aLegacy = faRun([ "query", "--sid", "g-cfgg02" ]);
  const aGuidance = faRun([ "query", "--guidance", "--for", "fixer" ]);
  expect( aNew.cExit ).toBe( 0 );
  expect( aNew.sStdout ).toContain( "guidance/team/agent.md" );
  expect( aLegacy.cExit ).toBe( 0 );
  expect( aLegacy.sStdout ).toContain( "specs/legacy.md" );
  expect( aGuidance.sStdout ).toContain( "g-cfgg01" );
  expect( aGuidance.sStderr ).toBe( "" );
});

// @proves s-heb3sm
// @proves s-sj3jyi
/* {#it-dwlnog} */ test( "guidance directories are optional and absent directories are not indexed", () => {
  fWriteTree({
    "concord.json": fsConcordJson(),
    "guidance/not-configured.md": fsSpec( "Unconfigured guidance", [
      "* {#g-cfgg05 for=fixer} This directory is not configured."
    ])
  });
  const aGuidance = faRun([ "query", "--guidance", "--for", "fixer" ]);
  expect( aGuidance.cExit ).toBe( 0 );
  expect( aGuidance.sStdout ).not.toContain( "g-cfgg05" );
  expect( aGuidance.sStderr ).toBe( "" );
});

// @proves s-toyshz
/* {#it-wq2gx7} */ test( "spec directory patterns may have no matches when a "
  + "wildcard prefix is a file", () => {
  fWriteTree({
    "concord.json": fsConcordJson({
      spec_directories: [ "packages/*/specs" ]
    })
  });
  expect( faRun([ "remap" ]).cExit ).toBe( 0 );
  fWriteTree({
    "concord.json": fsConcordJson({
      spec_directories: [ "packages/*/specs" ]
    }),
    "packages": "a regular file, not a directory"
  });
  const aRun = faRun([ "remap" ]);
  expect( aRun.cExit ).toBe( 0 );
  expect( aRun.sStderr ).toBe( "" );
});

// @proves s-36656r
/* {#it-z02nyq} */ test( "the legacy dirs_specs key is accepted as spec_directories", () => {
  const sText = "A legacy rule.";
  fWriteTree({
    "concord.json": fsConcordJson({ dirs_specs: [ "spec" ] }),
    "spec/a.md": fsSpec( "A", [ "* {#s-cfgs05} " + sText ])
  });
  const aRun = faRun([ "query", "--sid", "s-cfgs05" ]);
  expect( aRun.cExit ).toBe( 0 );
  expect( aRun.sStdout ).toContain( "spec/a.md:5  s-cfgs05" );
  expect( aRun.sStderr ).toBe(
    "concord.json: dirs_specs is deprecated; use spec_directories "
      + "(see specs/concord-process.md#the-settings-file)\n"
  );
});

// @proves s-ijn7io
/* {#it-eiwhvi} */ test( "the legacy dirs_intents key is accepted with a canonical-key warning", () => {
  fWriteTree({
    "concord.json": fsConcordJson({ dirs_intents: [ "intent" ] }),
    "intent/a.md": "# Intent\n\n* {#m-cfgm03} A legacy-configured motive.\n"
  });
  const aRun = faRun([ "query", "--sid", "m-cfgm03" ]);
  expect( aRun.cExit ).toBe( 0 );
  expect( aRun.sStdout ).toContain( "intent/a.md" );
  expect( aRun.sStderr ).toContain(
    "concord.json: dirs_intents is deprecated; use intent_directories "
      + "(see specs/concord-process.md#the-settings-file)"
  );
});

// @proves s-heb3sm
// @proves s-rdpdbw
/* {#it-k1jhek} */ test( "the legacy dirs_guidance key is accepted with a canonical-key warning", () => {
  fWriteTree({
    "concord.json": fsConcordJson({ dirs_guidance: [ "guidance" ] }),
    "guidance/a.md": fsSpec( "Guidance", [
      "* {#g-cfgg03 for=fixer} A legacy-configured guidance line."
    ])
  });
  const aRun = faRun([ "query", "--sid", "g-cfgg03" ]);
  expect( aRun.cExit ).toBe( 0 );
  expect( aRun.sStdout ).toContain( "guidance/a.md" );
  expect( aRun.sStderr ).toContain(
    "concord.json: dirs_guidance is deprecated; use guidance_directories "
      + "(see specs/concord-process.md#the-settings-file)"
  );
});

// @proves s-y64nb6
/* {#it-snebcf} */ test( "a bad legacy dirs_specs value is reported under its canonical name",
() => {
  fWriteTree({
    "concord.json": fsConcordJson({ dirs_specs: "specs" }),
    "specs/a.md": fsSpec( "A", [ "* {#s-cfgs07} A rule." ])
  });
  const aRun = faRun([ "remap" ]);
  expect( aRun.cExit ).toBe( 2 );
  expect( aRun.sStderr ).toContain(
    "concord.json: spec_directories is not a non-empty array"
  );
});

describe( "concord-settings — the default spec directory may be missing", () => {
  // @proves s-lvs6lm
  /* {#it-0onyda} */ test( "a project with no spec_directories and no specs directory has no "
    + "specs and no command fails for it", () => {
    fWriteTree({ "concord.json": fsConcordJson() });
    [ [ "remap" ], [ "diagnostics" ], [ "query", "--hashes" ], [ "validate", "--full" ]]
      .forEach(( vsArg ) => {
      const aRun = faRun( vsArg );
      expect( aRun.sStderr ).toBe( "" );
      expect( aRun.cExit ).toBe( vsArg[ 0 ] === "validate" ? 1 : 0 );
    });
  });

  // @proves s-tc24wl
  /* {#it-x6pwfp} */ test( "PAIRED: a project with no spec_directories reads the specs "
    + "directory when it exists", () => {
    fWriteTree({
      "concord.json": fsConcordJson(),
      "specs/a.md": fsSpec( "A", [ "* {#s-cfgs06} A default rule." ])
    });
    expect( faRun([ "query", "--hashes" ]).sStdout ).toContain( "s-cfgs06" );
  });

});

// @proves s-ci3l4w
// @proves s-bd65u8
// @proves s-d4cr5r
// @proves s-nst7o0
/* {#it-qh67k8} */ test( "intent_directories shares the spec pattern schema", () => {
  [ "intent", "packages/*/intent" ].forEach(( sPattern ) => {
    const aRead = faConfigForText(fsReadableConcordJson({
      intent_directories: [ sPattern ]
    }));
    expect( aRead.sProblem ).toBeNull();
    expect( aRead.aConfig.dirs_intents ).toEqual([ sPattern ]);
  });

  [
    "intent",
    [],
    [ "" ],
    [ "../intent" ],
    [ "/intent" ],
    [ "intent\\nested" ],
    [ "intent/part*" ]
  ].forEach(( vPattern ) => {
    const aRead = faConfigForText(fsReadableConcordJson({
      intent_directories: vPattern
    }));
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toContain( "intent_directories" );
  });
});

// @proves s-n7ky2n
/* {#it-n5j1ba} */ test( "the parent index excludes specs owned by a matched nested Concord project", () => {
  fWriteTree({
    "concord.json": fsConcordJson({
      spec_directories: [ "specs/*", "packages/*/specs" ]
    }),
    "specs/core/core.md": fsSpec( "Core", [
      "* {#s-prnt01} Parent rule."
    ]),
    "packages/alpha/concord.json": fsConcordJson(),
    "packages/alpha/specs/alpha.md": fsSpec( "Alpha", [
      "* {#s-child1} Child-only rule."
    ])
  });
  const aParent = faRun([ "query", "--sid", "s-prnt01" ]);
  const aChild = faRun([ "query", "--sid", "s-child1" ]);
  expect( aParent.cExit ).toBe( 0 );
  expect( aChild.cExit ).toBe( 1 );
});

// @proves s-zstgty
// @proves s-am7qu4
// @proves s-i0n88z
// @proves s-wu6tv6
describe( "concord-settings — a bad settings file", () => {
  /* {#it-gfidwq} */ test( "a concord.json directory is reported as unreadable", () => {
    fWriteTree({});
    fs.mkdirSync( path.join( sDirFixture, "concord.json" ));
    const aRun = faRun([ "remap" ]);
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStdout ).toBe( "" );
    expect( aRun.sStderr ).toBe(
      "remap: concord.json cannot be read\n"
    );
  });

  // @proves s-heb3sm
  // @proves s-r6m4c2
  /* {#it-3vlr75} */ test.each( vtBad )( "%s makes every command print one line naming the "
    + "file and the member, exit 2 and act on nothing", (
    sWhat, sText, sMember
  ) => {
    fWriteTree({
      "concord.json": sText,
      "specs/a.md": fsSpec( "A", [ "* {#s-?} A placeholder rule." ]),
      ".git/HEAD": ""
    });
    const vsBefore = vsTreeFile();
    [
      faRun([ "remap" ]),
      faRunCommand( sPathSpecCoverage, [ "--report" ]),
      faRunNode( sPathConcordHook, [ "install" ])
    ].forEach(( aRun ) => {
      expect( aRun.cExit ).toBe( 2 );
      expect( aRun.sStdout ).toBe( "" );
      const vsLine = aRun.sStderr.split( "\n" ).filter( Boolean );
      expect( vsLine ).toHaveLength( 1 );
      expect( vsLine[ 0 ]).toContain( "concord.json" );
      expect( vsLine[ 0 ]).toContain( sMember );
    });
    expect( vsTreeFile()).toEqual( vsBefore );
  });

  /* {#it-r2g254} */ test( "PAIRED: the same tree with a well-formed file assigns its "
    + "placeholder", () => {
    fWriteTree({
      "concord.json": fsConcordJson(),
      "specs/a.md": fsSpec( "A", [ "* {#s-?} A placeholder rule." ])
    });
    fEstablishIntegrityBaseline();
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    expect( fsRead( "specs/a.md" )).toMatch( /\{#s-[a-z0-9]{6}\} A/ );
  });

// @proves s-wenl9f
// @proves s-v8p2yk
/* {#it-smqfpn} */ test( "PAIRED: a file naming every language Language readings defines "
    + "is well formed", () => {
    fWriteTree({
      "concord.json": fsConcordJson({
        languages: [ "javascript", "typescript", "css", "html", "rust", "bash" ]
      }),
      "specs/a.md": fsSpec( "A", [ "* {#s-?} A placeholder rule." ])
    });
    fEstablishIntegrityBaseline();
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    expect( fsRead( "specs/a.md" )).toMatch( /\{#s-[a-z0-9]{6}\} A/ );
  });
});

const vtBadProjectPaths = [
  [ "a suite directory with a parent segment", {
    suites: [{ name: "root", directories: [ "test/../outside" ]}]
  }, "suites[0].directories" ],
  [ "an absolute suite directory", {
    suites: [{ name: "root", directories: [ "/outside/test" ]}]
  }, "suites[0].directories" ],
  [ "an absolute test directory",
    { test_directories: [ "/outside/test" ]}, "test_directories" ],
  [ "a Windows absolute test directory",
    { test_directories: [ "C:\\outside\\test" ]}, "test_directories" ],
  [ "an absolute test file", { test_files: [ "/outside/test.js" ]},
    "test_files" ],
  [ "a Windows absolute test file",
    { test_files: [ "C:\\outside\\test.js" ]}, "test_files" ],
  [ "an observations path of another form", { observations_file: 3 },
    "observations_file" ],
  [ "an empty observations path", { observations_file: "" },
    "observations_file" ],
  [ "an observations path under specs/",
    { observations_file: "specs/observations.md" }, "observations_file" ],
  [ "an observations path under the intent directory", {
    intent_directories: [ "intent" ],
    observations_file: "intent/observations.md"
  }, "observations_file", { "intent/a.md": "# Intent\n" } ],
  [ "an observations path under the guidance directory", {
    guidance_directories: [ "guidance" ],
    observations_file: "guidance/observations.md"
  }, "observations_file", { "guidance/a.md": "# Guidance\n" } ],
  [ "an observations path outside the project root",
    { observations_file: "../outside.md" }, "observations_file" ],
  [ "an absolute observations path",
    { observations_file: "/outside.md" }, "observations_file" ],
  [ "a rules list of another form", { rules_files: "AGENTS.md" },
    "rules_files" ],
  [ "a rules list holding an empty path", { rules_files: [ "" ]},
    "rules_files" ],
  [ "a rules path outside the project root",
    { rules_files: [ "../outside.md" ]}, "rules_files" ],
  [ "an absolute rules path",
    { rules_files: [ "/outside.md" ]}, "rules_files" ],
  [ "a record path outside the project root",
    { record_file: "../outside.jsonl" }, "record_file" ],
  [ "an absolute record path",
    { record_file: "/outside.jsonl" }, "record_file" ],
  [ "a Windows absolute record path",
    { record_file: "C:\\outside.jsonl" }, "record_file" ],
  [ "a rules list naming the observations file", {
    observations_file: "observations.md",
    rules_files: [ "AGENTS.md", "observations.md" ]
  }, "rules_files" ]
];

// @proves s-pwo03p
// @proves s-bqv6fu
// @proves s-wu6tv6
// @proves s-p0hy2x
describe( "concord-settings — project-relative settings paths",
() => {
  /* {#it-pahjbk} */ test.each( vtBadProjectPaths )( "%s is a bad settings file: one line "
    + "naming the member, exit 2, nothing written", (
    sWhat, aOverride, sMember, asAdditionalFiles = {}
  ) => {
    fWriteTree({
      "concord.json": fsConcordJson( aOverride ),
      "specs/a.md": fsSpec( "A", [ "* {#s-?} A placeholder rule." ]),
      ...asAdditionalFiles
    });
    const vsBefore = vsTreeFile();
    const aRun = faRun([ "remap" ]);
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStdout ).toBe( "" );
    const vsLine = aRun.sStderr.split( "\n" ).filter( Boolean );
    expect( vsLine ).toHaveLength( 1 );
    expect( vsLine[ 0 ]).toContain( "concord.json" );
    expect( vsLine[ 0 ]).toContain( sMember );
    expect( vsTreeFile()).toEqual( vsBefore );
  });

  // @proves s-bglnq0
  /* {#it-clqhhz} */ test( "the observations file cannot be under a secondary spec root", () => {
    fWriteTree({
      "concord.json": fsConcordJson({
        spec_directories: [ "specs", "docs/requirements" ],
        observations_file: "docs/requirements/observations.md"
      }),
      "specs/a.md": "# Specs\n",
      "docs/requirements/a.md": "# Requirements\n"
    });
    const aRun = faRun([ "remap" ]);
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStderr ).toContain( "observations_file" );
  });

  /* {#it-qhu4vo} */ test.each([
    [ "both members, the rules list empty",
      { observations_file: "observations.md", rules_files: []}],
    [ "both members, the rules list naming files",
      { observations_file: "notes/obs.md",
        rules_files: [ "AGENTS.md", "CLAUDE.md" ]}],
    [ "neither member", {}]
  ])( "PAIRED: a file declaring %s is well formed", ( sWhat, aOverride ) => {
    fWriteTree({
      "concord.json": fsConcordJson( aOverride ),
      "specs/a.md": fsSpec( "A", [ "* {#s-?} A placeholder rule." ])
    });
    fEstablishIntegrityBaseline();
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    expect( fsRead( "specs/a.md" )).toMatch( /\{#s-[a-z0-9]{6}\} A/ );
  });
});

// @proves s-g4x1k4
// @proves s-1stcby
// @proves s-kjbai1
/* {#it-ab2crx} */ test( "concord-settings — spec-coverage in a project declaring no coverage "
  + "prints one stderr line saying so and exits 2", () => {
  fWriteTree({ "concord.json": fsConcordJson(), "specs/.keep": "" });
  const aConfig = faConfigForText( fsConcordJson());
  expect( aConfig.sProblem ).toBeNull();
  expect( aConfig.aConfig.aCoverage ).toBeUndefined();
  [[], [ "--report" ], [ "--file", "src/a.js" ]].forEach(( vsArg ) => {
    const aRun = faRunCommand( sPathSpecCoverage, vsArg );
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStdout ).toBe( "" );
    expect( aRun.sStderr ).toBe(
      "spec-coverage: concord.json declares no coverage\n"
    );
  });
  expect( fs.existsSync( path.join( sDirFixture, "tmp" ))).toBe( false );
});

// @proves s-zupjie
// @proves s-j9gjiz
// @proves s-bpzckm
// @proves s-599efd
describe( "concord-settings — where guidance references are read", () => {
  // @proves s-4q7j6n
  /* {#it-j9b6qx} */ test( "guidance references are read from every configured language, including test files, only under read directories, and when malformed", () => {
    fWriteTree({
      "concord.json": fsConcordJson({
        languages: [ "javascript", "css" ],
        suites: [ { name: "unit", directories: [ "lib" ]}],
        test_directories: [ "lib" ],
        read_directories: [ "lib/*", "tools" ],
        ignored_directories: [ "vendor" ]
      }),
      "specs/g.md": sSpecGuide,
      "lib/one/a.js": "const before = true;\n// @follows g-cfg001@"
        + fsHash( sTextGuide ) + "\n",
      "lib/two/deep/b.css": "/* @follows g-cfg001@" + fsHash( sTextGuide )
        + " */\n",
      "lib/one/follows.test.js": sFollows,
      "lib/one/malformed.test.js": "const before = true;\n// @follows malformed\n",
      "lib/one/vendor/ignored.js": "// @follows malformed\n",
      "src/outside.js": "// @follows malformed\n"
    });

    const aQuery = faRun([ "query", "--guidance" ]);
    expect( aQuery.cExit ).toBe( 0 );
    expect( aQuery.sStdout ).toContain( "lib/one/a.js:2" );
    expect( aQuery.sStdout ).toContain( "lib/two/deep/b.css:1" );
    expect( aQuery.sStdout ).toContain( "lib/one/follows.test.js:1" );
    expect( aQuery.sStdout ).not.toContain( "vendor/ignored.js" );
    expect( aQuery.sStdout ).not.toContain( "src/outside.js" );

    const aDiagnostics = faRun([ "diagnostics" ]);
    expect( aDiagnostics.sStdout ).toMatch(
      /guidance references that do not resolve or are stale[\s\S]*lib\/one\/malformed\.test\.js:2 .*malformed/
    );
    expect( aDiagnostics.sStdout ).not.toContain( "vendor/ignored.js" );
    expect( aDiagnostics.sStdout ).not.toContain( "src/outside.js" );
  });

  /* {#it-o4fn63} */ test( "under every directory a `*` segment names, in files of a declared "
    + "language, outside the ignored directories, and nowhere else", () => {
    fWriteTree({
      "concord.json": fsConcordJson({
        languages: [ "javascript" ],
        read_directories: [ "lib/*", "tools" ],
        ignored_directories: [ "vendor" ]
      }),
      "specs/g.md": sSpecGuide,
      "lib/one/a.js": sFollows,
      "lib/two/deep/b.mjs": sFollows,
      "lib/top.js": sFollows,
      "lib/one/c.css": "/* @follows g-cfg001@" + fsHash( sTextGuide )
        + " */\n",
      "lib/one/vendor/d.js": sFollows,
      "tools/e.cjs": sFollows,
      "src/f.js": sFollows
    });
    expect( fvsCiter()).toEqual([
      "lib/one/a.js", "lib/two/deep/b.mjs", "tools/e.cjs"
    ]);
  });

  /* {#it-pwgbb8} */ test( "PAIRED: declaring css reads the css file too", () => {
    fWriteTree({
      "concord.json": fsConcordJson({
        languages: [ "javascript", "css" ],
        read_directories: [ "lib/*" ]
      }),
      "specs/g.md": sSpecGuide,
      "lib/one/a.js": sFollows,
      "lib/one/c.css": "/* @follows g-cfg001@" + fsHash( sTextGuide )
        + " */\n"
    });
    expect( fvsCiter()).toEqual([ "lib/one/a.js", "lib/one/c.css" ]);
  });

  // @proves s-599efd
  /* {#it-w02c66} */ test( "implementation links are read under configured directories, not ignored or outside ones", () => {
    const sText = "The configured implementation link is read.";
    fWriteTree({
      "concord.json": fsConcordJson({
        languages: [ "javascript" ],
        read_directories: [ "lib/*" ],
        ignored_directories: [ "vendor" ]
      }),
      "specs/a.md": fsSpec( "A", [ "* {#s-cfg001} " + sText ]),
      "lib/one/a.js": "// @implements s-cfg001@" + fsHash( sText )
        + "\nconst included = true;\n",
      "lib/one/vendor/ignored.js": "// @implements s-cfg001@"
        + fsHash( sText ) + "\nconst ignored = true;\n",
      "src/outside.js": "// @implements s-cfg001@" + fsHash( sText )
        + "\nconst outside = true;\n"
    });
    const aRun = faRun([ "query", "--sid", "s-cfg001" ]);
    expect( aRun.cExit ).toBe( 0 );
    expect( aRun.sStdout ).toContain( "lib/one/a.js:1" );
    expect( aRun.sStdout ).not.toContain( "vendor/ignored.js" );
    expect( aRun.sStdout ).not.toContain( "src/outside.js" );
  });
});

const sTextRule = "A rule both suites check.";
const sSpecRule = fsSpec( "A", [ "* {#s-cfg002} " + sTextRule ]);
const fsTestLinked = () => [
  "// @proves s-cfg002@" + fsHash( sTextRule ),
  "test( \"checks the rule\", () => {} );",
  ""
].join( "\n" );

// @proves s-3oxidy
describe( "concord-settings — test files lie under the declared suites",
() => {
  /* {#it-gm843l} */ test( "a .test.js file under a declared suite's directory is a test file, "
    + "one elsewhere is not, and --cross-suite counts the declared suites",
  () => {
    fWriteTree({
      "concord.json": fsConcordJson({
        suites: [
          { name: "unit", directories: [ "checks/unit" ]},
          { name: "flow", directories: [ "checks/flow", "more/flow" ]}
        ]
      }),
      "specs/a.md": sSpecRule,
      "checks/unit/u.test.js": fsTestLinked(),
      "more/flow/f.test.js": fsTestLinked(),
      "test/t.test.js": fsTestLinked()
    });
    expect( faRun([ "query", "--sid", "s-cfg002" ]).sStdout ).toBe([
      "specs/a.md:5  s-cfg002  " + sTextRule,
      "checks/unit/u.test.js:1  lines 2-2  s-cfg002  current",
      "more/flow/f.test.js:1  lines 2-2  s-cfg002  current",
      ""
    ].join( "\n" ));
    expect( faRun([ "query", "--cross-suite" ]).sStdout ).toBe([
      "specs/a.md:5  s-cfg002",
      "  checks/unit/u.test.js:1",
      "  more/flow/f.test.js:1",
      ""
    ].join( "\n" ));
  });

  /* {#it-byfloe} */ test( "PAIRED: two test files in one declared suite are not "
    + "cross-suite", () => {
    fWriteTree({
      "concord.json": fsConcordJson({
        suites: [{ name: "unit", directories: [ "checks/unit", "more/flow" ]}]
      }),
      "specs/a.md": sSpecRule,
      "checks/unit/u.test.js": fsTestLinked(),
      "more/flow/f.test.js": fsTestLinked()
    });
    expect( faRun([ "query", "--cross-suite" ]).sStdout ).toBe( "" );
  });
});

// @proves s-f8wslg
// @proves s-4e02kl
// @proves s-p0hy2x
// @proves s-ucd6ya
/* {#it-0j4dkp} */ test( "test_directories overrides suite directories and accepts the project root", () => {
  const aRoot = faConfigForText( fsConcordJson({
    test_directories: [ "./", "checks" ],
    suites: [
      { name: "unit", directories: [ "checks", "test", "checks" ]}
    ]
  }));
  expect( aRoot.sProblem ).toBeNull();
  expect( aRoot.aConfig.vsDirTest ).toEqual([ ".", "checks" ]);

  const aFallback = faConfigForText( fsConcordJson({
    suites: [
      { name: "unit", directories: [ "test", "checks", "test" ]},
      { name: "flow", directories: [ "checks", "more" ]}
    ]
  }));
  expect( aFallback.sProblem ).toBeNull();
  expect( aFallback.aConfig.vsDirTest ).toEqual([ "test", "checks", "more" ]);
});

// @proves s-wm74ag
// @proves s-p0hy2x
/* {#it-phxkpp} */ test( "test_files accepts root-relative examples and normalizes explicit paths", () => {
  const aRead = faConfigForText( fsConcordJson({
    test_files: [ "./test.js", "foo/check_working.js", "./test.js" ]
  }));
  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.vsPathTest ).toEqual([
    "test.js", "foo/check_working.js"
  ]);

  const aEmpty = faConfigForText( fsConcordJson({ test_files: [] }));
  expect( aEmpty.sProblem ).toBeNull();
  expect( aEmpty.aConfig.vsPathTest ).toEqual([]);
});

// @proves s-hm6w7v
/* {#it-yrub66} */ test( "the settings reader rejects missing test locations and non-language files by path", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson({
      test_files: [ "test/not-a-test.txt" ]
    }),
    "test/not-a-test.txt": "not a configured test language\n",
    "specs/a.md": fsSpec( "A", [ "* {#s-?} A placeholder rule." ])
  });
  const aRun = faRun([ "remap" ]);
  expect( aRun.cExit ).toBe( 2 );
  expect( aRun.sStdout ).toBe( "" );
  expect( aRun.sStderr ).toContain( "test/not-a-test.txt" );
});

// @proves s-8e5lcx
describe( "concord-settings — file-wide relationship exception paths", () => {
  /* {#it-xxlgt1} */ test( "accepts exact project-relative exception paths", () => {
    fWriteTree({
      "concord.json": fsReadableConcordJson({
        file_wide_relationship_exceptions: [ "site/CNAME" ]
      }),
      "site/CNAME": "example.com\n"
    });
    const aRead = new ConfigReader( sDirFixture ).faConfig();
    expect( aRead.sProblem ).toBeNull();
    expect( aRead.aConfig.vsPathFileWideExceptions ).toEqual([ "site/CNAME" ]);
  });

  /* {#it-63alkm} */ test.each([
    [ "an empty array", [] ],
    [ "a non-array", "site/CNAME" ],
    [ "an empty path", [ "" ] ],
    [ "an absolute path", [ "/outside/CNAME" ] ],
    [ "a Windows absolute path", [ "C:\\outside\\CNAME" ] ],
    [ "a parent path", [ "../outside/CNAME" ] ],
    [ "an embedded parent segment", [ "site/../CNAME" ] ],
    [ "a wildcard path", [ "site/*" ] ]
  ])( "rejects %s", ( _sCase, vsPath ) => {
    const aRead = faConfigForText( fsConcordJson({
      file_wide_relationship_exceptions: vsPath
    }));
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toMatch(
      /file_wide_relationship_exceptions is not a non-empty array|file_wide_relationship_exceptions is not a non-empty string|file_wide_relationship_exceptions is not an exact project-relative source-file path|file_wide_relationship_exceptions is not a project-relative path/
    );
  });

  /* {#it-gbet50} */ test.each([
    [ "a missing file", "missing/CNAME", {} ],
    [ "a directory", "site", { "site/.keep": "" } ]
  ])( "rejects an exception naming %s", ( _sCase, sPath, asFiles ) => {
    fWriteTree({
      "concord.json": fsReadableConcordJson({
        file_wide_relationship_exceptions: [ sPath ]
      }),
      ...asFiles
    });
    const aRead = new ConfigReader( sDirFixture ).faConfig();
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toContain( sPath );
    expect( aRead.sProblem ).toContain( "regular file" );
  });
});

const sSpecCheck = fsSpec( "C", [
  "* {#i-cfg003 >src/x.js} **Do:** open it. **Look for:** a box."
]);

// @proves s-4a8n2d
// @proves s-q7m4bx
// @proves s-m4jorm
// @proves s-wu6tv6
describe( "concord-settings — the record file and the page title", () => {
  /* {#it-pffp29} */ test( "a verdict is recorded in the declared record file and the worklist "
    + "page is titled with the declared name", () => {
    fWriteTree({
      "concord.json": fsConcordJson({
        name: "Seed & Co",
        record_file: "checks/verdicts.jsonl"
      }),
      "specs/c.md": sSpecCheck,
      "src/x.js": "module.exports = 1;\n"
    });
    expect( faRun([ "query", "--pass", "i-cfg003" ]).cExit ).toBe( 0 );
    const vaRecord = fsRead( "checks/verdicts.jsonl" ).split( "\n" )
      .filter( Boolean ).map(( sLine ) => JSON.parse( sLine ));
    expect( vaRecord.map(( aRecord ) => [ aRecord.sId, aRecord.sVerdict ]))
      .toEqual([[ "i-cfg003", "pass" ]]);
    expect( fs.existsSync(
      path.join( sDirFixture, "test", "interactive-passes.jsonl" )
    )).toBe( false );
    expect( faRun([ "query", "--worklist", "out/page.html" ]).cExit ).toBe( 0 );
    const sPage = fsRead( "out/page.html" );
    expect( sPage ).toContain( "<title>Seed &amp; Co hand checks</title>" );
    expect( sPage ).toContain( "<h1>Seed &amp; Co hand checks</h1>" );
    expect( sPage ).not.toContain( "__NAME__" );
  });
});

const sSpecHashes = [
  "# H",
  "",
  "## API",
  "",
  "* {#s-hsh001} First rule.",
  "* {#g-hsh002 for=fixer} A guide.",
  "* {#s-?} A placeholder.",
  "* {#s-hsh003} A duplicate.",
  "* {#s-hsh003} A duplicate again.",
  ""
].join( "\n" );

// @proves s-kyro7r
// @proves s-95ao2f
// @proves s-rapf8f
// @proves s-n7ky2n
describe( "concord-settings — the hash table", () => {
  /* {#it-8w2he4} */ test( "--hashes prints each singly-marked id of every type with the hash "
    + "--hash prints and its spec, by spec and line, writing nothing", () => {
    fWriteTree({
      "concord.json": fsConcordJson(),
      "specs/b.md": fsSpec( "B", [ "* {#m-hsh004} RULING (CEO): \"so\"" ]),
      "specs/a/h.md": sSpecHashes
    });
    const vsBefore = vsTreeFile();
    const aRun = faRun([ "query", "--hashes" ]);
    expect( aRun.cExit ).toBe( 0 );
    expect( aRun.sStderr ).toBe( "" );
    const vsId = [ "s-hsh001", "g-hsh002", "m-hsh004" ];
    const vsHash = vsId.map(( sId ) => (
      faRun([ "query", "--hash", sId ]).sStdout.trim()
    ));
    expect( aRun.sStdout ).toBe([
      "s-hsh001 " + vsHash[ 0 ] + " specs/a/h.md",
      "g-hsh002 " + vsHash[ 1 ] + " specs/a/h.md",
      "m-hsh004 " + vsHash[ 2 ] + " specs/b.md",
      ""
    ].join( "\n" ));
    expect( vsTreeFile()).toEqual( vsBefore );
  });

  /* {#it-mebvx8} */ test( "PAIRED: given a spec path beside it, it prints its usage line "
    + "and exits 2", () => {
    fWriteTree({
      "concord.json": fsConcordJson(), "specs/a/h.md": sSpecHashes
    });
    const aRun = faRun([ "query", "--hashes", "specs/a/h.md" ]);
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStdout ).toBe( "" );
    expect( aRun.sStderr ).toMatch( /^usage: / );
  });
});

// @proves s-92u5vq
// @proves s-jrmhcf
// @proves s-dy2oqn
describe( "concord-settings — a command acts on its working directory",
() => {
  /* {#it-ip8kth} */ test( "run by its path from a project root, it reads that project and "
    + "prints its paths relative to the root", () => {
    fWriteTree({
      "concord.json": fsConcordJson(),
      "specs/deep/a.md": sSpecRule,
      "test/t.test.js": fsTestLinked()
    });
    expect( faRun([ "query", "--sid", "s-cfg002" ]).sStdout.split( "\n" )[ 0 ])
      .toBe( "specs/deep/a.md:5  s-cfg002  " + sTextRule );
  });
});

// @proves s-1okgj5
/* {#it-xhvv02} */ test( "settings normalize the supported implementation identity version", () => {
  const aRead = faConfigForText( JSON.stringify({
    ...aConfigFixture, implementation_identity_version: 1
  }));
  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.nImplementationIdentityVersion ).toBe( 1 );
});

// @proves s-1okgj5
/* {#it-bp7ab2} */ test( "settings accept only the supported implementation identity version", () => {
  const aBase = faConfigForText( JSON.stringify({
    ...aConfigFixture, implementation_identity_version: 1
  }));
  expect( aBase.sProblem ).toBeNull();
  [ 0, 2, -1, "1" ].forEach(( nVersion ) => {
    const aRead = faConfigForText( JSON.stringify({
      ...aConfigFixture, implementation_identity_version: nVersion
    }));
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toContain( "implementation_identity_version" );
  });
});

const sPathConcord = path.join( sDirRepo, "concord.json" );

/* {#it-zn84mq} */ test( "concord-settings — Concord's own settings file declares Concord's "
  + "suite, language, directories, record file and coverage", () => {
  expect( JSON.parse( fs.readFileSync( sPathConcord, "utf8" ))).toEqual({
    name: "Concord",
    spec_directories: [ "specs", "modules" ],
    intent_directories: [ "intent" ],
    guidance_directories: [ "guidance" ],
    suites: [{ name: "root", directories: [
      "modules/agent-skill/test",
      "modules/artifact-model/test",
      "modules/concord-core/test",
      "modules/concord-remove/test",
      "modules/conflict-detection/test",
      "modules/language-readers/test",
      "modules/observations/test",
      "modules/project-index/test",
      "modules/proposal-workflow/test",
      "modules/query/test",
      "modules/test-refinement/test",
      "modules/tree-context/test",
      "modules/website/test",
      "test"
    ]}],
    languages: [ "javascript", "html", "bash" ],
    read_directories: [ ".", "bin", "modules" ],
    ignored_directories: [ ".concord", ".git", "coverage", "node_modules", "tmp" ],
    record_file: "test/interactive-passes.jsonl",
    observations_file: "observations.md",
    rules_files: [
      "AGENTS.md", "orchestration.md", "roles/architect.md", "roles/fixer.md",
      "roles/conflict-reviewer.md", "roles/content-reviewer.md"
    ],
    coverage: {
      runs: [{ name: "root", directory: "." }],
      commands_before: [],
      source_directories: [ "modules" ],
      excluded_source_files: [
        "modules/concord-core/scripts/spec-coverage-setup.js"
      ],
      review_file: "spec-coverage-review.md"
    },
    file_wide_relationship_exceptions: [ "site/CNAME", ".githooks/pre-commit",
      "docs/migration-20261225.md", "docs/migration-20261225.md.concord" ],
    implementation_identity_version: 1
  });
});

/* {#it-yyb4an} */ test( "concord-settings — Concord has one root containing its specs, build "
  + "spec, tests and README", () => {
  [ "specs", "test", "README.md", "package.json" ].forEach(( sPath ) => {
    expect( fs.existsSync( path.join( sDirRepo, sPath ))).toBe( true );
  });
  expect( fsRepoText( "README.md" )).toContain( "<h1>Concord</h1>" );
  expect( fsRepoText( "docs/concord-link-model.svg" )).toContain(
    "Concord relationships between human intent"
  );
});

const sDirBin = path.join( sDirRepo, "bin" );

// @proves s-c744tt
// @proves s-39o0xv
// @proves s-y7klju
// @proves s-4ebxr3
// @proves s-9r4b2q
/* {#it-n1b1lu} */ test( "concord-settings — each command under bin is an executable file "
  + "with no extension opening with the node shebang", () => {
  const vsName = fs.readdirSync( sDirBin )
    .filter(( sName ) => !sName.endsWith( ".concord" )).sort();
  expect( vsName ).toEqual([
    "agents-sync", "clean", "concord", "concord-dirty", "concord-hook", "concord-init",
    "concord-migrate", "concord-move", "concord-remove", "concord-set", "context", "diagnostics", "find-conflicts",
    "link-propose", "link-refine", "modules", "propose-modules", "query",
    "remap", "review-content",
    "spec-coverage",
    "test", "test-refine", "tree", "validate", "validate-modules"
  ]);
  vsName.forEach(( sName ) => {
    const sPath = path.join( sDirBin, sName );
    expect( fs.statSync( sPath ).mode & 0o111 ).not.toBe( 0 );
    expect( fs.readFileSync( sPath, "utf8" ).split( "\n" )[ 0 ])
      .toBe( "#!/usr/bin/env node" );
  });
});

const fsRepoText = ( sPathRel ) => fs.readFileSync(
  path.join( sDirRepo, sPathRel ), "utf8"
);
/* {#it-jyoj83} */ test( "concord-settings — Concord's root AGENTS.md names, with their paths, "
  + "the tool files that must run agents-sync at session start", () => {
  const vsParagraph = fsRepoText( "AGENTS.md" ).split( /\n\s*\n/ );
  const vsSync = vsParagraph.filter(( s ) => (
    s.includes( "agents-sync" ) && /start/.test( s )
  ));
  expect( vsSync.length ).toBeGreaterThan( 0 );
});

// @proves s-iu1d3i
// @proves s-tbjngd
// @proves s-ij83le
// @proves s-u2obpm
// @proves s-kclw71
// @proves s-dy0usj
// @proves s-uz8h64
// @proves s-62cf0v
// @proves s-b3tyiy
// @proves s-vusvwd
// @proves s-587cyf
// @proves s-3khnhc
// @proves s-7pqv95
/* {#it-x92p3q} */ test( "concord-settings — architectural module batches coordinate settled contracts, "
  + "disjoint parallel work, durable status, and regular validation", () => {
  const sAgents = fsRepoText( "AGENTS.md" );
  const sOrchestration = fsRepoText( "orchestration.md" );
  const sArchitect = fsRepoText( "roles/architect.md" );
  const sFixer = fsRepoText( "roles/fixer.md" );
  const sGuidance = fsRepoText( "guidance/concord-process.md" );
  const sReadme = fsRepoText( "README.md" );

  expect( sAgents ).toContain( ".concord/work-batches/<batch-id>.md" );
  expect( sAgents ).toMatch( /does not run or request.*full project suite/i );
  expect( sAgents ).toMatch( /does not run or request.*`?concord validate --full`?/i );
  expect( sOrchestration ).toContain( ".concord/work-batches/<batch-id>.md" );
  expect( sOrchestration ).toMatch( /cross.module (?:contract|interface)/i );
  expect( sArchitect ).toMatch( /one architect per independent affected module/i );
  expect( sArchitect ).toMatch( /cross.module contracts.*Only then/i );
  expect( sFixer ).toMatch( /one fixer per independent module/i );
  expect( sFixer ).toMatch( /focused tests?/i );
  expect( sFixer ).toMatch( /does not run or request.*full project test suite/i );
  expect( sGuidance ).toMatch( /reassign.*only after.*prior agent.*confirmed stopped/i );
  expect( sReadme ).toContain( ".concord/work-batches/<batch-id>.md" );
});

/* {#it-j1tgq0} */ test( "concord-settings — each role, architect and fixer among them, has its "
  + "text and each tool's metadata side by side under roles/", () => {
  const vsName = fs.readdirSync( path.join( sDirRepo, "roles" ))
    .filter(( sName ) => !sName.endsWith( ".concord" )).sort();
  const vsRole = Array.from( new Set(
    vsName.map(( sName ) => sName.split( "." )[ 0 ])
  ));
  expect( vsRole ).toEqual( expect.arrayContaining([
    "architect", "fixer", "conflict-reviewer"
  ]));
  expect( vsName ).toEqual( vsRole.flatMap(( sRole ) => [
    sRole + ".claude-frontmatter", sRole + ".codex-frontmatter", sRole + ".md"
  ]).sort());
});

// @proves s-tn5eaa
/* {#it-q6zehs} */ test( "concord-settings — test-refiner narrows independent implementation regions "
  + "before linking test units", () => {
  const sRole = fsRepoText( "roles/test-refiner.md" );
  expect( sRole ).toMatch( /confirm that the implementation region is cohesive/i );
  expect( sRole ).toMatch( /split its `@implements` group into cohesive code regions/i );
  expect( sRole ).toMatch( /run `concord diagnostics` and fetch fresh candidates/i );
  expect( sRole ).toMatch( /multiple units may cover different branches of one cohesive behavior/i );
  expect( sRole ).toMatch( /do not close a broad candidate with tests that cover only separate pieces/i );
});

// @proves s-hr7p9x
// @proves s-6yh3bx
// @proves s-1oc3uc
// @proves s-u5605f
/* {#it-6nhgop} */ test( "concord-settings — conflict-reviewer is a read-only, one-candidate "
  + "agent with a structured verdict", () => {
  const sRole = fsRepoText( "roles/conflict-reviewer.md" );
  expect( sRole ).toMatch( /exactly one potential specification conflict/i );
  expect( sRole ).toMatch( /run `concord find-conflicts --nextreview`/i );
  expect( sRole ).toMatch( /read-only/i );
  expect( sRole ).toMatch( /do not edit project files/i );
  expect( sRole ).toMatch( /inspect or edit `spec-conflicts\.json` manually/i );
  expect( sRole ).toMatch( /remaining_count/i );
  expect( sRole ).toMatch( /"verdict": "incorrect \| confirmed_conflict \| inconclusive \| not_assigned"/ );
  [ "candidate_id", "verdict", "remaining_count", "reason", "evidence", "recommended_next_step" ]
    .forEach(( sField ) => expect( sRole ).toContain( `"${sField}"` ));
});

// @proves s-1ev5ab
// @proves s-tk8tas
/* {#it-ac3xk8} */ test( "concord-settings — Concord's own commits are gated by its committed "
  + "pre-commit hook, which runs the gate", () => {
  const sPathHook = path.join( sDirRepo, ".githooks", "pre-commit" );
  expect( fs.statSync( sPathHook ).mode & 0o777 ).toBe( 0o755 );
  expect( fs.readFileSync( sPathHook, "utf8" ).replace(
    /^# (?:@implements |#im-|@tested-by ).*\n/gm, ""
  )).toBe(
    "#!/usr/bin/env bash\n\nconcord validate || exit 1\n"
  );
});

const reRequire = /require\(\s*"([^".][^"]*)"\s*\)/g;
const asBuiltin = new Set( require( "module" ).builtinModules );

const fsPackageForRequest = ( sRequest ) => {
  const vsPart = sRequest.split( "/" );
  return sRequest.startsWith( "@" )
    ? vsPart.slice( 0, 2 ).join( "/" )
    : vsPart[ 0 ];
};

// @proves s-wenl9f
/* {#it-n5k953} */ test.each([
  [ "an empty array", []],
  [ "a non-array", "javascript"],
  [ "an empty language name", [ "" ]]
])( "concord-settings — %s is rejected as a language declaration", (
  sWhat, vsLanguage
) => {
  fWriteTree({
    "concord.json": fsConcordJson({ languages: vsLanguage }),
    "specs/.keep": ""
  });
  const aRun = faRun([ "remap" ]);
  expect( aRun.cExit ).toBe( 2 );
  expect( aRun.sStdout ).toBe( "" );
  expect( aRun.sStderr ).toContain( "languages" );
});

// @proves s-wenl9f
// @proves s-v8p2yk
/* {#it-14nyz8} */ test.each([
  [ "all configured languages", [ "javascript", "typescript", "css", "html", "rust", "bash" ], true ],
  [ "an unknown language", [ "cobol" ], false ],
  [ "an empty list", [], false ],
  [ "a non-list", "javascript", false ]
])( "language schema accepts only its declared non-empty list: %s", (
  sCase, vsLanguage, bValid
) => {
  const aRead = faConfigForText( fsConcordJson({ languages: vsLanguage }));
  expect( aRead.aConfig !== null ).toBe( bValid );
  if( !bValid ){
    expect( aRead.sProblem ).toContain( "languages" );
  }
});

// @proves s-wenl9f
// @proves s-v8p2yk
/* {#it-ntqv6u} */ test.each([
  [ "all supported names", [ "javascript", "typescript", "css", "html", "rust", "bash" ], true ],
  [ "an unsupported name", [ "cobol" ], false ],
  [ "an empty list", [], false ],
  [ "a non-list", "javascript", false ]
])( "language member validation handles %s", ( _sCase, vsLanguage, bValid ) => {
  const aRead = faConfigForText( fsConcordJson({ languages: vsLanguage }));
  expect( aRead.aConfig !== null ).toBe( bValid );
  if( !bValid ){
    expect( aRead.sProblem ).toContain( "languages" );
  }
});

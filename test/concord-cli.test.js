"use strict";

const assert = require( "assert" );
const { spawnSync } = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain: fzConcord } = require( "../modules/concord-core/scripts/concord.js" );
const { fzMain: fzInit } = require( "../modules/agent-skill/scripts/concord-init.js" );
const { faBashCoverageForProject } = require(
  "../modules/concord-core/scripts/concord-init-bash-coverage.js"
);
const { fzMain: fzDiagnostics } = require( "../modules/concord-core/scripts/diagnostics.js" );
const { fsWithoutConcordTiming } = require( "./concord-fixture.js" );
const sDirRepo = path.join( __dirname, ".." );

const fRunBinary = ( sName, vsArg, sDirCwd = sDirRepo ) => {
  const aResult = spawnSync(
    process.execPath,
    [ path.join( sDirRepo, "bin", sName ), ...vsArg ],
    { cwd: sDirCwd, encoding: "utf8" }
  );
  return {
    ...aResult,
    stderr: fsWithoutConcordTiming( aResult.stderr || "" )
  };
};

const faExpectedDispatchOptions = ( sCommand, sCommandPath ) => ({
  cwd: "/project",
  stdio: "inherit",
  env: {
    ...process.env,
    CONCORD_TIMING_COMMAND: sCommand,
    CONCORD_TIMING_ENTRY: sCommandPath
  }
});

const fInitFixture = () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "concord-init-" ));
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  return sRoot;
};

const fInit = (
  sRoot, aResult = { status: 0, stdout: "already installed\n", stderr: "" },
  aDeps = {}
) => {
  let sOut = "";
  let sErr = "";
  const sPackageRoot = path.join( sDirRepo, "tmp", "installed-concord" );
  const sDefaultSource = path.join(
    sDirRepo, "guidance", "concord-defaults", "modularity.md"
  );
  const sDefaultPackage = path.join(
    sPackageRoot, "guidance", "concord-defaults", "modularity.md"
  );
  fs.mkdirSync( path.dirname( sDefaultPackage ), { recursive: true });
  fs.copyFileSync( sDefaultSource, sDefaultPackage );
  const cExit = fzInit(
    [], sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    Object.assign({
      sPackageRoot,
      spawnSync: () => aResult
    }, aDeps )
  );
  return { cExit, sOut, sErr };
};

// @proves s-c3vnno
// @proves s-z1scq2
/* {#it-vcztu9} */ test( "concord dispatches get and find through the master command", () => {
  for( const sCommand of [ "get", "find" ] ){
    let aSpawn = null;
    const nExit = fzConcord(
      [ sCommand, "#s-abc123", "#m-def456" ], "/project",
      () => {}, () => {}, {
        sDirBin: "/package/bin", sNode: "/node",
        spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
      }
    );
    assert.strictEqual( nExit, 0 );
    assert.deepStrictEqual( aSpawn, [
      "/node", [ "/package/modules/concord-core/scripts/tag-retrieval.js", sCommand,
        "#s-abc123", "#m-def456" ],
      faExpectedDispatchOptions( sCommand,
        "/package/modules/concord-core/scripts/tag-retrieval.js" )
    ]);
  }
});

// @proves s-4ebxr3
/* {#it-s468ob} */ test( "concord dispatches test-refine through the master command", () => {
  let aSpawn = null;
  const nExit = fzConcord(
    [ "test-refine", "--next", "--shard", "1/2" ], "/project",
    () => {}, () => {},
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
    }
  );
  assert.strictEqual( nExit, 0 );
  assert.deepStrictEqual( aSpawn, [
    "/node", [ "/package/bin/test-refine", "--next", "--shard", "1/2" ],
    faExpectedDispatchOptions( "test-refine", "/package/bin/test-refine" )
  ]);
});

// @proves s-6v1maj
/* {#it-y8gg1e} */ test( "concord rejects the removed compatibility command", () => {
  let sErr = "";
  const nExit = fzConcord(
    [ "spec-map", "--gate" ], "/project",
    () => {}, ( s ) => { sErr += s; },
    { sDirBin: "/package/bin", sNode: "/node", spawnSync: jest.fn() }
  );
  assert.strictEqual( nExit, 2 );
  assert.match( sErr, /usage: concord <utility>/ );
});

// @proves s-vl53fd
// @proves s-dsbbn8
/* {#it-4hdnm5} */ test( "concord dispatches diagnostics to its canonical report command", () => {
  let aSpawn = null;
  const nExit = fzConcord(
    [ "diagnostics", "specs/example.md" ], "/project",
    () => {}, () => {},
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
    }
  );
  assert.strictEqual( nExit, 0 );
  assert.deepStrictEqual( aSpawn, [
    "/node", [ "/package/bin/diagnostics", "specs/example.md" ],
    faExpectedDispatchOptions( "diagnostics", "/package/bin/diagnostics" )
  ]);
});

// @proves s-vl53fd
// @proves s-jrxz5t
/* {#it-tn7umg} */ test( "diagnostics accepts reports and rejects query options", () => {
  let sOut = "";
  let sErr = "";
  assert.strictEqual(
    fzDiagnostics( [ "--help" ], "/project", ( s ) => { sOut += s; },
      ( s ) => { sErr += s; }),
    0
  );
  assert.strictEqual( sOut, "usage: concord diagnostics [<spec path>]\n" );
  sOut = "";
  sErr = "";
  const cSpec = fzDiagnostics( [ "specs/concord-process.md" ], sDirRepo,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; });
  assert.ok( cSpec === 0 || cSpec === 1 );
  assert.strictEqual( sErr, "" );
  assert.match( sOut, /specs\/concord-process\.md/ );
  const sRoot = fInitFixture();
  try{
    assert.strictEqual( fInit( sRoot, undefined,
      { bSkipHookInstall: true }
    ).cExit, 0 );
    const aRemap = fRunBinary( "remap", [], sRoot );
    assert.strictEqual( aRemap.status, 0, aRemap.stderr );
    sOut = "";
    sErr = "";
    assert.strictEqual(
      fzDiagnostics( [], sRoot, ( s ) => { sOut += s; },
        ( s ) => { sErr += s; }),
      0
    );
    assert.notStrictEqual( sOut, "" );
    assert.strictEqual( sErr, "" );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
  sOut = "";
  const aCli = spawnSync(
    process.execPath,
    [ path.join( sDirRepo, "bin/diagnostics" ), "--help" ],
    { cwd: sDirRepo, encoding: "utf8" }
  );
  assert.strictEqual( aCli.status, 0 );
  assert.strictEqual( aCli.stdout, "usage: concord diagnostics [<spec path>]\n" );
  assert.strictEqual(
    fzDiagnostics( [ "--hash", "s-123456" ], "/project",
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }),
    2
  );
  assert.strictEqual( sOut, "" );
  assert.strictEqual( sErr, "usage: concord diagnostics [<spec path>]\n" );

  const sBadRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sBadRoot, "concord.json" ), "not JSON\n" );
    sOut = "";
    assert.strictEqual(
      fzDiagnostics( [], sBadRoot, ( s ) => { sOut += s; }), 2
    );
    assert.match( sOut, /^diagnostics: .*concord\.json/ );
  }
  finally{
    fs.rmSync( sBadRoot, { recursive: true, force: true });
  }
});

// @proves s-mo4ncx
// @proves s-7xbrt6
/* {#it-6ei6rl} */ test( "concord dispatches find-conflicts through the master command", () => {
  let aSpawn = null;
  const nExit = fzConcord(
    [ "find-conflicts", "--limit", "5" ], "/project",
    () => {}, () => {},
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
    }
  );
  assert.strictEqual( nExit, 0 );
  assert.deepStrictEqual( aSpawn, [
    "/node", [ "/package/bin/find-conflicts", "--limit", "5" ],
    faExpectedDispatchOptions( "find-conflicts", "/package/bin/find-conflicts" )
  ]);
});

// @proves s-7qhptx
/* {#it-7e3ohv} */ test( "missing config exits before command work", () => {
  const sRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp/concord-missing-settings-" )
  );
  try{
    const aResult = fRunBinary( "concord", [ "diagnostics" ], sRoot );
    assert.strictEqual( aResult.status, 2 );
    assert.strictEqual( aResult.stdout, "" );
    assert.match( aResult.stderr, /concord\.json/ );
    assert.strictEqual( fs.readdirSync( sRoot ).length, 0 );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-p0iqya
// @proves s-qwhv92
// @proves s-4ebxr3
// @proves s-wcdjwh
/* {#it-4v41ds} */ test( "concord dispatches query and migration subcommands", () => {
  [
    [ "query", [ "--guidance", "--for", "fixer" ], "query",
      [ "--guidance", "--for", "fixer" ] ],
    [ "migrate", [ "--split-parts" ], "concord-migrate", [ "--split-parts" ] ],
    [ "migrate", [ "link-refine", "--next", "--shard", "1/2" ],
      "link-refine", [ "--next", "--shard", "1/2" ] ],
    [ "migrate", [ "test-refine", "--count" ], "test-refine", [ "--count" ] ],
    [ "migrate", [ "link-propose", "--tested-by" ],
      "link-propose", [ "--tested-by" ] ],
    [ "link-refine", [ "--count" ], "link-refine", [ "--count" ] ],
    [ "test-refine", [ "--count" ], "test-refine", [ "--count" ] ]
  ].forEach(([ sCommand, vsArgs, sBinary, vsForward ]) => {
    let aSpawn = null;
    const nExit = fzConcord(
      [ sCommand, ...vsArgs ], "/project", () => {}, () => {},
      {
        sDirBin: "/package/bin", sNode: "/node",
        spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
      }
    );
    assert.strictEqual( nExit, 0 );
    assert.deepStrictEqual( aSpawn, [
      "/node", [ `/package/bin/${sBinary}`, ...vsForward ],
      faExpectedDispatchOptions( sCommand, `/package/bin/${sBinary}` )
    ]);
  });
});

// @proves s-c3vnno
// @proves s-dsbbn8
// @proves s-p0iqya
// @proves s-4pyvbb
// @proves s-ssquhw
// @proves s-0scrxa
// @proves s-wq42my
// @proves s-qwhv92
// @proves s-39o0xv
// @proves s-d7r8mf
// @proves s-r4h8n2
/* {#it-nkjidj} */ test( "concord dispatches canonical commands and compatibility aliases", () => {
  const vaDispatch = [
    [ "agents-sync", [ "--help" ], "agents-sync", [ "--help" ] ],
    [ "clean", [], "clean", [] ],
    [ "concord-hook", [ "install" ], "concord-hook", [ "install" ] ],
    [ "context", [ "--intent", "new feature" ], "context", [ "--intent", "new feature" ] ],
    [ "find-conflicts", [ "--count" ], "find-conflicts", [ "--count" ] ],
    [ "review-content", [ "--count" ], "review-content", [ "--count" ] ],
    [ "query", [ "--guidance", "--for", "fixer" ], "query",
      [ "--guidance", "--for", "fixer" ] ],
    [ "query", [ "--pass", "i-123456" ], "query", [ "--pass", "i-123456" ] ],
    [ "get", [ "#s-123456", "#m-234567" ], "tag-retrieval",
      [ "get", "#s-123456", "#m-234567" ],
      "/package/modules/concord-core/scripts/tag-retrieval.js" ],
    [ "find", [ "#s-123456" ], "tag-retrieval",
      [ "find", "#s-123456" ],
      "/package/modules/concord-core/scripts/tag-retrieval.js" ],
    [ "diagnostics", [], "diagnostics", [] ],
    [ "diagnostics", [ "specs/build.md" ], "diagnostics", [ "specs/build.md" ] ],
    [ "move", [ "#s-123456", "specs/new.md" ], "concord-move",
      [ "#s-123456", "specs/new.md" ] ],
    [ "validate", [], "validate", [] ],
    [ "remap", [ "--check" ], "remap", [ "--check" ] ],
    [ "spec-coverage", [ "--report" ], "spec-coverage", [ "--report" ] ],
    [ "tree", [ "--output", "tmp/tree.html" ], "tree", [ "--output", "tmp/tree.html" ] ],
    [ "init", [ "--help" ], "concord-init", [ "--help" ] ],
    [ "migrate", [], "concord-migrate", [] ],
    [ "migrate", [ "--split-parts" ], "concord-migrate", [ "--split-parts" ] ],
    [ "migrate", [ "link-refine", "--next", "--shard", "1/2" ],
      "link-refine", [ "--next", "--shard", "1/2" ] ],
    [ "migrate", [ "test-refine", "--count" ], "test-refine", [ "--count" ] ],
    [ "migrate", [ "link-propose", "--tested-by" ],
      "link-propose", [ "--tested-by" ] ],
    [ "link-refine", [ "--count" ], "link-refine", [ "--count" ] ],
    [ "test-refine", [ "--count" ], "test-refine", [ "--count" ] ],
    [ "link-propose", [ "--tested-by" ], "link-propose", [ "--tested-by" ] ],
  ];

  vaDispatch.forEach(([ sCommand, vsArg, sBinary, vsForward, sPath ]) => {
    let aSpawn = null;
    const nExit = fzConcord(
      [ sCommand, ...vsArg ], "/project", () => {}, () => {}, {
        sDirBin: "/package/bin", sNode: "/node",
        spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 7 }; }
      }
    );
    assert.strictEqual( nExit, 7 );
    assert.deepStrictEqual( aSpawn, [
      "/node", [ sPath || `/package/bin/${sBinary}`, ...vsForward ],
      faExpectedDispatchOptions( sCommand, sPath || `/package/bin/${sBinary}` )
    ]);
  });
});

// @proves s-ct2say
/* {#it-w51fx7} */ test( "concord migrate help prints usage without spawning a utility", () => {
  let sOut = "";
  let sErr = "";
  const nExit = fzConcord(
    [ "migrate", "--help" ], "/project",
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    { spawnSync: () => { throw new Error( "help must not spawn" ); } }
  );
  assert.strictEqual( nExit, 0 );
  assert.strictEqual( sOut,
    "usage: concord migrate [--split-parts | --strip-motive-hashes | module-directories [--apply] | link-propose ... | link-refine ... | test-refine ...]\n"
  );
  assert.strictEqual( sErr, "" );
});

/* {#it-wdarc8} */ test( "concord reports a spawn error and exits 1", () => {
  let sOut = "";
  let sErr = "";
  const nExit = fzConcord(
    [ "diagnostics" ], "/project",
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    { spawnSync: () => ({ error: new Error( "executable missing" ) }) }
  );
  assert.strictEqual( nExit, 1 );
  assert.strictEqual( sOut, "" );
  assert.strictEqual( sErr, "concord: unable to run diagnostics: executable missing\n" );
});

// @proves s-4pyvbb
/* {#it-5jj3r9} */ test( "concord dispatches init and treats a spawn without a status as failure", () => {
  let aSpawn = null;
  const nExit = fzConcord(
    [ "init" ], "/project", () => {}, () => {},
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: null }; }
    }
  );

  assert.strictEqual( nExit, 1 );
  assert.deepStrictEqual( aSpawn, [
    "/node", [ "/package/bin/concord-init" ],
    faExpectedDispatchOptions( "init", "/package/bin/concord-init" )
  ]);
});

// @proves s-dsbbn8
// @proves s-we8aly
// @proves s-39o0xv
// @proves s-bf118e
// @proves s-887d80
/* {#it-4o3hxj} */ test( "concord dispatches the canonical validation and maintenance commands", () => {
  [
    [ "validate", [ "--allow-file-wide" ] ],
    [ "propose-modules", [ "--prompt" ] ],
    [ "validate-modules", [] ],
    [ "remap", [] ],
    [ "clean", [] ],
    [ "find-conflicts", [ "--count" ] ]
  ].forEach(([ sCommand, vsArg ]) => {
    let aSpawn = null;
    const nExit = fzConcord(
      [ sCommand, ...vsArg ], "/project", () => {}, () => {},
      {
        sDirBin: "/package/bin",
        sNode: "/node",
        spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
      }
    );
    assert.strictEqual( nExit, 0 );
    assert.deepStrictEqual( aSpawn, [
      "/node", [ `/package/bin/${sCommand}`, ...vsArg ],
      faExpectedDispatchOptions( sCommand, `/package/bin/${sCommand}` )
    ]);
  });
});

// @proves s-39o0xv
// @proves s-y7klju
// @proves s-9r4b2q
/* {#it-3orz1d} */ test( "concord dispatches the remaining utility commands", () => {
  [
    [ "agents-sync", "agents-sync" ],
    [ "clean", "clean" ],
    [ "concord-hook", "concord-hook" ],
    [ "context", "context" ],
    [ "find-conflicts", "find-conflicts" ],
    [ "diagnostics", "diagnostics" ],
    [ "migrate", "concord-migrate" ],
    [ "query", "query" ],
    [ "remap", "remap" ],
    [ "spec-coverage", "spec-coverage" ],
    [ "test-refine", "test-refine" ],
    [ "tree", "tree" ],
    [ "validate", "validate" ]
  ].forEach(([ sCommand, sBinary ]) => {
    let aSpawn = null;
    const nExit = fzConcord(
      [ sCommand ], "/project", () => {}, () => {},
      {
        sDirBin: "/package/bin",
        sNode: "/node",
        spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
      }
    );
    assert.strictEqual( nExit, 0 );
    assert.deepStrictEqual( aSpawn, [
      "/node", [ `/package/bin/${sBinary}` ],
      faExpectedDispatchOptions( sCommand, `/package/bin/${sBinary}` )
    ]);
  });

  let aAliasSpawn = null;
  let sAliasError = "";
  const nAliasExit = fzConcord(
    [ "reamp" ], "/project", () => {}, ( s ) => { sAliasError += s; },
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aAliasSpawn = aArgs; return { status: 0 }; }
    }
  );
  assert.strictEqual( nAliasExit, 2 );
  assert.match( sAliasError, /usage: concord <utility>/ );
  assert.strictEqual( aAliasSpawn, null );
});

// @proves s-ssquhw
/* {#it-k2wjsi} */ test( "concord init dispatches to the init utility", () => {
  let aSpawn = null;
  const nExit = fzConcord(
    [ "init" ], "/project", () => {}, () => {},
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
    }
  );
  assert.strictEqual( nExit, 0 );
  assert.deepStrictEqual( aSpawn, [
    "/node", [ "/package/bin/concord-init" ],
    faExpectedDispatchOptions( "init", "/package/bin/concord-init" )
  ]);
});

// @proves s-wq42my
// @proves s-hp433f
/* {#it-zwywxf} */ test( "concord dispatches context through the master command", () => {
  let aSpawn = null;
  const nExit = fzConcord(
    [ "context", "--for", "architect", "--intent", "Improve Bash coverage", "--budget", "500" ],
    "/project", () => {}, () => {},
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
    }
  );
  assert.strictEqual( nExit, 0 );
  assert.deepStrictEqual( aSpawn, [
    "/node", [
      "/package/bin/context", "--for", "architect", "--intent", "Improve Bash coverage",
      "--budget", "500"
    ],
    faExpectedDispatchOptions( "context", "/package/bin/context" )
  ]);
});

// @proves s-39o0xv
/* {#it-jext5y} */ test( "concord dispatches tree through the master command", () => {
  let aSpawn = null;
  const nExit = fzConcord(
    [ "tree", "--output", "tmp/tree.html" ], "/project",
    () => {}, () => {},
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
    }
  );
  assert.strictEqual( nExit, 0 );
  assert.deepStrictEqual( aSpawn, [
    "/node", [ "/package/bin/tree", "--output", "tmp/tree.html" ],
    faExpectedDispatchOptions( "tree", "/package/bin/tree" )
  ]);
});

// @proves s-0scrxa
/* {#it-q9zv4x} */ test( "concord dispatches migrate through the master command", () => {
  let aSpawn = null;
  const nExit = fzConcord(
    [ "migrate" ], "/project", () => {}, () => {},
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
    }
  );
  assert.strictEqual( nExit, 0 );
  assert.deepStrictEqual( aSpawn, [
    "/node", [ "/package/bin/concord-migrate" ],
    faExpectedDispatchOptions( "migrate", "/package/bin/concord-migrate" )
  ]);
});

// @proves s-t99cvq
// @proves s-nur3h4
// @proves s-s6e3j6
// @proves s-m0o9n9
// @proves s-veo7z2
// @proves s-la30r5
// @proves s-lqs85s
// @proves s-8sc4e5
// @proves s-hrjjx9
// @proves s-u066m4
// @proves s-qwhv92
// @proves s-4ebxr3
/* {#it-izv4ut} */ test( "the npm package exposes concord and routes helper scripts through it", () => {
  const aPackage = JSON.parse( fs.readFileSync(
    path.join( __dirname, "../package.json" ), "utf8"
  ));
  assert.strictEqual( aPackage.name, "@debonet/concord" );
  assert.deepStrictEqual( aPackage.bin, { concord: "bin/concord" });
  assert.strictEqual( aPackage.private, undefined );
  for( const sCommand of [
    "diagnostics", "spec-coverage", "agents-sync", "hook-install", "link-propose",
    "link-refine", "test-refine"
  ]){
    assert.match( aPackage.scripts[ sCommand ], /^bin\/concord / );
  }
  for( const sPath of [
    "AGENTS.md", "README.md", "observations.md", "orchestration.md",
    "bin/", "docs/", "guidance/", "intent/", "roles/",
    "skills/concord/SKILL.md", "modules/",
    "specs/"
  ]){
    assert.ok( aPackage.files.includes( sPath ));
  }
  const aPack = spawnSync( "npm", [ "pack", "--dry-run", "--json" ], {
    cwd: sDirRepo,
    encoding: "utf8",
    env: {
      ...process.env,
      NPM_CONFIG_CACHE: path.join( sDirRepo, "tmp", "npm-cache" )
    },
    maxBuffer: 64 * 1024 * 1024
  });
  assert.strictEqual( aPack.status, 0, aPack.stderr );
  const vaPackedFile = JSON.parse( aPack.stdout )[ 0 ].files
    .map(( aFile ) => aFile.path );
  assert.ok( vaPackedFile.includes( "skills/concord/SKILL.md" ));
  assert.ok( !vaPackedFile.includes( "skills/concord/SKILL.md.concord" ));
  assert.ok( vaPackedFile.includes(
    "intent/concord-defaults/modularity.md"
  ));
  assert.ok( vaPackedFile.includes(
    "guidance/concord-defaults/modularity.md"
  ));
  const sSkill = fs.readFileSync(
    path.join( sDirRepo, "skills", "concord", "SKILL.md" ), "utf8"
  );
  for( const sRequired of [
    "name: concord", "root AGENTS.md", "adoption line",
    "specifications and roles", "does not replace or duplicate their rules",
    "concord diagnostics", "concord query", "concord validate", "concord migrate"
  ]){
    assert.ok( sSkill.includes( sRequired ), `Concord skill includes ${sRequired}` );
  }
  const sReadme = fs.readFileSync( path.join( sDirRepo, "README.md" ), "utf8" );
  assert.ok( sReadme.includes( "copy the packaged `skills/concord/SKILL.md`" ));
  assert.match( sSkill, /agents do not support skills continue to use `AGENTS\.md`/ );
});

// @proves s-veo7z2
// @proves s-ualukl
// @proves s-qfk1yl
// @proves s-jkgs4z
// @proves s-9bq50s
// @proves s-s3xpz5
// @proves s-tyykqo
// @proves s-770aa4
// @proves s-f82694
// @proves s-41fe18
// @proves s-78d0d7
// @proves s-fb2be8
// @proves s-53bba1
// @proves s-79c54d
// @proves s-2dc54f
/* {#it-do4s5n} */ test( "concord init creates project settings, npm targets and adoption line, then installs the gate",
() => {
  const sRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sRoot, "AGENTS.md" ), "# Project\n" );
    fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
      name: "bash-project", scripts: { test: "bash test/run_tests.sh" }
    }) + "\n" );
    fs.mkdirSync( path.join( sRoot, "src" ));
    fs.writeFileSync( path.join( sRoot, "src", "tool" ), "#!/usr/bin/env bash\necho ok\n" );
    fs.chmodSync( path.join( sRoot, "src", "tool" ), 0o755 );
    fs.writeFileSync( path.join( sRoot, "test", "run_tests.sh" ), "#!/usr/bin/env bash\ntrue\n" );
    const { cExit, sOut, sErr } = fInit( sRoot );
    assert.strictEqual( cExit, 0 );
    assert.strictEqual( sErr, "" );
    assert.match( sOut, /created concord\.json/ );
    assert.match( sOut, /created intent\// );
    assert.match( sOut,
      /installed default guidance: guidance\/concord-defaults\/modularity\.md/
    );
    assert.match( sOut, /created guidance\// );
    assert.match( sOut, /added npm script validate/ );
    assert.match( sOut, /added npm script spec-coverage/ );
    assert.match( sOut, /updated AGENTS\.md adoption line/ );
    assert.match( sOut, /already installed/ );
    assert.ok( fs.readFileSync( path.join( sDirRepo, "README.md" ), "utf8" )
      .includes( "copy the packaged `skills/concord/SKILL.md`" ));
    assert.strictEqual( fs.existsSync(
      path.join( sRoot, ".agents", "skills", "concord", "SKILL.md" )
    ), false );
    const aConfig = JSON.parse( fs.readFileSync( path.join( sRoot, "concord.json" ), "utf8" ));
    assert.deepStrictEqual( aConfig.languages, [ "bash" ] );
    assert.deepStrictEqual( aConfig.intent_directories, [ "intent" ] );
    assert.deepStrictEqual( aConfig.guidance_directories, [ "guidance" ] );
    assert.strictEqual( fs.statSync( path.join( sRoot, "intent" )).isDirectory(), true );
    assert.strictEqual( fs.existsSync(
      path.join( sRoot, "intent", "concord-defaults", "modularity.md" )
    ), false, "initialization must not install the packaged motive file" );
    assert.strictEqual( fs.readFileSync(
      path.join( sRoot, "guidance", "concord-defaults", "modularity.md" ), "utf8"
    ), fs.readFileSync(
      path.join( sDirRepo, "guidance", "concord-defaults", "modularity.md" ), "utf8"
    ));
    assert.strictEqual( fs.statSync( path.join( sRoot, "guidance" )).isDirectory(), true );
    assert.deepStrictEqual( aConfig.read_directories, [ "." ] );
    assert.deepStrictEqual( aConfig.coverage.runs, [
      { name: "bash-1", directory: "test", runner: "bash" }
    ]);
    assert.deepStrictEqual( aConfig.coverage.source_directories, [ "src" ] );
    assert.match( fs.readFileSync( path.join( sRoot, "AGENTS.md" ), "utf8" ),
      /Read @.*installed-concord\/AGENTS\.md before any other work; this project uses Concord\./
    );
    const aPackage = JSON.parse( fs.readFileSync( path.join( sRoot, "package.json" ), "utf8" ));
    assert.strictEqual( aPackage.scripts.test, "bash test/run_tests.sh" );
    assert.strictEqual( aPackage.scripts.validate, "concord validate" );
    assert.strictEqual( aPackage.scripts[ "spec-coverage" ], "concord spec-coverage" );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-ualukl
// @proves s-s3xpz5
// @proves s-3kekog
// @proves s-hbihgz
// @proves s-78d0d7
/* {#it-5pi631} */ test( "concord init handles existing manifests, unavailable files and repeated setup",
() => {
  const sRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
    const aFirst = fInit( sRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aFirst.cExit, 0 );
    assert.match( aFirst.sOut, /Hook installation was skipped/ );
    const aSecond = fInit( sRoot );
    assert.strictEqual( aSecond.cExit, 0 );
    assert.match( aSecond.sOut, /setup files already present/ );
    assert.match( aSecond.sOut, /already installed/ );
    assert.doesNotMatch( aSecond.sOut, /installed default guidance/ );
    fs.rmSync( path.join(
      sRoot, "guidance", "concord-defaults", "modularity.md"
    ));
    const aRestored = fInit( sRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aRestored.cExit, 0 );
    assert.match( aRestored.sOut,
      /installed default guidance: guidance\/concord-defaults\/modularity\.md/
    );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }

  const sUnreadableRoot = fInitFixture();
  try{
    const aResult = fInit( sUnreadableRoot, undefined, {
      bSkipHookInstall: true,
      listFiles: () => [ "not-readable.unknown", "src/not-readable.sh" ],
      readFileSync: ( sPath, sEncoding ) => {
        if( sPath.endsWith( "src/not-readable.sh" )){
          throw new Error( "unavailable" );
        }
        return fs.readFileSync( sPath, sEncoding );
      }
    });
    assert.strictEqual( aResult.cExit, 0 );
    assert.deepStrictEqual(
      JSON.parse( fs.readFileSync( path.join( sUnreadableRoot, "concord.json" ), "utf8" ))
        .languages,
      [ "bash" ]
    );
  } finally {
    fs.rmSync( sUnreadableRoot, { recursive: true, force: true });
  }

  const sBadPackageRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sBadPackageRoot, "package.json" ), "{\n" );
    const aResult = fInit( sBadPackageRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr, /package\.json is not valid JSON/ );
    assert.strictEqual( fs.existsSync( path.join( sBadPackageRoot, "concord.json" )), false );
  } finally {
    fs.rmSync( sBadPackageRoot, { recursive: true, force: true });
  }

  const sBadScriptsRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sBadScriptsRoot, "package.json" ), "{\"scripts\":null}\n" );
    const aResult = fInit( sBadScriptsRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr, /package\.json scripts is not an object/ );
  } finally {
    fs.rmSync( sBadScriptsRoot, { recursive: true, force: true });
  }

  const sBadConfigRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sBadConfigRoot, "concord.json" ), "{\n" );
    const aResult = fInit( sBadConfigRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr, /concord\.json is not valid JSON/ );
  } finally {
    fs.rmSync( sBadConfigRoot, { recursive: true, force: true });
  }

  [ "null", "[]", "\"settings\"" ].forEach(( sInvalidConfig ) => {
    const sInvalidRoot = fInitFixture();
    try{
      fs.writeFileSync( path.join( sInvalidRoot, "concord.json" ), sInvalidConfig + "\n" );
      const aResult = fInit( sInvalidRoot, undefined, { bSkipHookInstall: true });
      assert.strictEqual( aResult.cExit, 1 );
      assert.match( aResult.sErr, /concord\.json is not one JSON object/ );
      assert.strictEqual(
        fs.readFileSync( path.join( sInvalidRoot, "concord.json" ), "utf8" ),
        sInvalidConfig + "\n"
      );
      assert.strictEqual( fs.existsSync( path.join( sInvalidRoot, "AGENTS.md" )), false );
      assert.strictEqual( fs.existsSync( path.join( sInvalidRoot, "Makefile" )), false );
    } finally {
      fs.rmSync( sInvalidRoot, { recursive: true, force: true });
    }
  });

  const sWriteFailureRoot = fInitFixture();
  try{
    const aResult = fInit( sWriteFailureRoot, undefined, {
      bSkipHookInstall: true,
      writeFileSync: () => { throw new Error( "disk full" ); }
    });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr, /unable to write setup files: disk full/ );
  } finally {
    fs.rmSync( sWriteFailureRoot, { recursive: true, force: true });
  }

  const sNpmConflictRoot = fInitFixture();
  try{
    fs.writeFileSync(
      path.join( sNpmConflictRoot, "package.json" ),
      "{\"scripts\":{\"validate\":\"other\"}}\n"
    );
    const aResult = fInit( sNpmConflictRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr,
      /package\.json scripts\.validate already exists and does not call concord validate/
    );
  } finally {
    fs.rmSync( sNpmConflictRoot, { recursive: true, force: true });
  }

  const sNpmEchoRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sNpmEchoRoot, "package.json" ), JSON.stringify({
      scripts: {
        validate: "echo 'concord validate'",
        "spec-coverage": "concord spec-coverage"
      }
    }) + "\n" );
    const aResult = fInit( sNpmEchoRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr,
      /package\.json scripts\.validate already exists and does not call concord validate/
    );
    assert.match( fs.readFileSync( path.join( sNpmEchoRoot, "package.json" ), "utf8" ),
      /echo 'concord validate'/
    );
  } finally {
    fs.rmSync( sNpmEchoRoot, { recursive: true, force: true });
  }

  [
    "# concord validate",
    "'concord validate'",
    "cat <<'END'\nconcord validate\nEND"
  ].forEach(( sCommand ) => {
    const sNpmTextRoot = fInitFixture();
    try{
      fs.writeFileSync( path.join( sNpmTextRoot, "package.json" ), JSON.stringify({
        scripts: {
          validate: sCommand,
          "spec-coverage": "concord spec-coverage"
        }
      }) + "\n" );
      const aResult = fInit( sNpmTextRoot, undefined, {
        bSkipHookInstall: true
      });
      assert.strictEqual( aResult.cExit, 1 );
      assert.match( aResult.sErr,
        /scripts\.validate already exists and does not call concord validate/
      );
    } finally {
      fs.rmSync( sNpmTextRoot, { recursive: true, force: true });
    }
  });

  const sNpmNonStringRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sNpmNonStringRoot, "package.json" ), JSON.stringify({
      scripts: { validate: 17 }
    }) + "\n" );
    const aResult = fInit( sNpmNonStringRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr,
      /package\.json scripts\.validate already exists and does not call concord validate/
    );
  } finally {
    fs.rmSync( sNpmNonStringRoot, { recursive: true, force: true });
  }

  const sMakeConflictRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sMakeConflictRoot, "Makefile" ), "validate:\n\tother\n" );
    const aResult = fInit( sMakeConflictRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr,
      /Makefile target validate already exists and does not call concord validate/
    );
  } finally {
    fs.rmSync( sMakeConflictRoot, { recursive: true, force: true });
  }

  const sMakeWrongTargetRoot = fInitFixture();
  try{
    const sMakeText = [
      "build:",
      "\tconcord validate",
      "\tconcord spec-coverage",
      "validate:",
      "\techo no-op",
      "spec-coverage:",
      "\techo no-op",
      ""
    ].join( "\n" );
    fs.writeFileSync( path.join( sMakeWrongTargetRoot, "Makefile" ), sMakeText );
    const aResult = fInit( sMakeWrongTargetRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr,
      /Makefile target validate already exists and does not call concord validate/
    );
    assert.match( aResult.sErr,
      /Makefile target spec-coverage already exists and does not call concord spec-coverage/
    );
    assert.strictEqual(
      fs.readFileSync( path.join( sMakeWrongTargetRoot, "Makefile" ), "utf8" ),
      sMakeText
    );
  } finally {
    fs.rmSync( sMakeWrongTargetRoot, { recursive: true, force: true });
  }

  const sMakeValidRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sMakeValidRoot, "Makefile" ), [
      "validate:", "\tconcord validate", "VARIABLE = value", "",
      "spec-coverage:", "\tconcord spec-coverage", ""
    ].join( "\n" ));
    const aResult = fInit( sMakeValidRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 0 );
    assert.doesNotMatch( aResult.sErr,
      /Makefile target (?:validate|spec-coverage) already exists/
    );
  } finally {
    fs.rmSync( sMakeValidRoot, { recursive: true, force: true });
  }

  const sFileRoot = path.join( sDirRepo, "tmp", "concord-init-not-directory-" + process.pid );
  fs.writeFileSync( sFileRoot, "file, not a project directory" );
  try{
    const aResult = fInit( sFileRoot );
    assert.strictEqual( aResult.cExit, 2 );
    assert.match( aResult.sErr, /not a project directory/ );
  } finally {
    fs.rmSync( sFileRoot, { force: true });
  }

  assert.strictEqual(
    faBashCoverageForProject( sUnreadableRoot, [], { aCoverage: {} }, () => {
      throw new Error( "must not read when legacy coverage is present" );
    }),
    null
  );
});

// @proves s-2dc54f
// @proves s-79c54d
// @proves s-5hdp8m
/* {#it-ofpd7p} */ test( "concord init indexes default intent and guidance directories without replacing configured directories", () => {
  const sRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sRoot, "concord.json" ), JSON.stringify({
      name: "existing-project",
      suites: [{ name: "root", directories: [ "test" ] }],
      intent_directories: [ "project-intent" ],
      languages: [ "javascript" ],
      read_directories: [ "." ],
      ignored_directories: [ ".git", "node_modules" ],
      record_file: "test/passes.jsonl"
    }, null, 2 ) + "\n" );
    const aResult = fInit( sRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 0 );
    const aConfig = JSON.parse( fs.readFileSync(
      path.join( sRoot, "concord.json" ), "utf8"
    ));
    assert.deepStrictEqual( aConfig.intent_directories, [ "project-intent", "intent" ] );
    assert.deepStrictEqual( aConfig.guidance_directories, [ "guidance" ] );
    assert.strictEqual( fs.statSync( path.join( sRoot, "intent" )).isDirectory(), true );
    assert.strictEqual( fs.existsSync( path.join(
      sRoot, "intent", "concord-defaults", "modularity.md"
    )), false );
    assert.strictEqual( fs.existsSync( path.join(
      sRoot, "guidance", "concord-defaults", "modularity.md"
    )), true );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-1c92e8
// @proves s-78a219
// @proves s-1a27ed
// @proves s-00de8c
// @proves s-ab7cb4
/* {#it-4w0tci} */ test( "concord init preserves and reports a conflicting packaged default guidance file", () => {
  const sRoot = fInitFixture();
  const sTarget = path.join( sRoot, "guidance", "concord-defaults", "modularity.md" );
  const sExisting = "A project-specific file that must not be overwritten.\n";
  fs.mkdirSync( path.dirname( sTarget ), { recursive: true });
  fs.writeFileSync( sTarget, sExisting );
  let bHookInstallAttempted = false;
  try{
    const aResult = fInit( sRoot, undefined, {
      spawnSync: () => { bHookInstallAttempted = true; return { status: 0 }; }
    });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr,
      /guidance\/concord-defaults\/modularity\.md conflicts with a packaged default guidance file/
    );
    assert.strictEqual( fs.readFileSync( sTarget, "utf8" ), sExisting );
    assert.strictEqual( bHookInstallAttempted, false );
    assert.strictEqual( fs.existsSync( path.join( sRoot, "concord.json" )), false );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-hbihgz
// @proves s-fm77yc
// @proves s-79c54d
/* {#it-hfubba} */ test( "concord init adds inferred Bash coverage to existing project settings", () => {
  const sRoot = fInitFixture();
  try{
    const aExisting = {
      name: "existing-bash-project",
      suites: [
        { name: "shell", directories: [ "test" ] },
        { name: "nested-shell", directories: [ "test/nested" ] }
      ],
      languages: [ "bash" ],
      read_directories: [ "." ],
      intent_directories: [ "intent" ],
      guidance_directories: [ "guidance" ],
      ignored_directories: [ ".git", "node_modules" ],
      record_file: "test/passes.jsonl"
    };
    fs.writeFileSync( path.join( sRoot, "concord.json" ), JSON.stringify(
      aExisting, null, 2
    ));
    fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "packages", "utility", "src" ), {
      recursive: true
    });
    fs.mkdirSync( path.join( sRoot, "test", "nested" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, "src", "main.sh" ), "echo ready\n" );
    fs.writeFileSync(
      path.join( sRoot, "packages", "utility", "src", "helper.sh" ),
      "echo helper\n"
    );
    fs.writeFileSync( path.join( sRoot, "test", "run_tests.sh" ), "true\n" );
    fs.writeFileSync(
      path.join( sRoot, "test", "nested", "run_tests.sh" ), "true\n"
    );
    const { cExit, sOut } = fInit( sRoot );
    expect( cExit ).toBe( 0 );
    expect( sOut ).toMatch( /added Bash coverage declaration to concord\.json/ );
    const aConfig = JSON.parse( fs.readFileSync(
      path.join( sRoot, "concord.json" ), "utf8"
    ));
    expect({ ...aConfig, coverage: undefined }).toEqual({
      ...aExisting, coverage: undefined
    });
    expect( aConfig.coverage ).toMatchObject({
      runs: [
        { name: "bash-1", directory: "test", runner: "bash" },
        { name: "bash-2", directory: "test/nested", runner: "bash" }
      ],
      source_directories: [ "packages/utility/src", "src" ]
    });
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-ualukl
// @proves s-tyykqo
// @proves s-ppyrc4
/* {#it-6yughp} */ test( "concord init upgrades one legacy adoption or opt-out line", () => {
  [
    "Read @~/@concord/AGENTS.md before any other work; this project uses ConcordSTC.\n",
    "This project does not use ConcordSTC.\n"
  ].forEach(( sOldLine ) => {
    const sRoot = fInitFixture();
    try{
      fs.writeFileSync( path.join( sRoot, "AGENTS.md" ), sOldLine );
      fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
      const { cExit, sOut } = fInit( sRoot, undefined,
        { bSkipHookInstall: true }
      );
      assert.strictEqual( cExit, 0 );
      assert.match( sOut, /updated AGENTS\.md adoption line/ );
      const sAgents = fs.readFileSync( path.join( sRoot, "AGENTS.md" ), "utf8" );
      assert.match( sAgents, /this project uses Concord\./ );
      assert.doesNotMatch( sAgents, /ConcordSTC|does not use Concord/ );
    } finally {
      fs.rmSync( sRoot, { recursive: true, force: true });
    }
  });

  const sRoot = fInitFixture();
  try{
    const sAgents = [
      "# Project instructions",
      "A project that does not use Concord holds `This project does not use Concord.`.",
      "This project uses Concord when its root AGENTS.md holds the standalone adoption line.",
      ""
    ].join( "\n" );
    fs.writeFileSync( path.join( sRoot, "AGENTS.md" ), sAgents );
    fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
    const aResult = fInit( sRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aResult.cExit, 0 );
    const sUpdated = fs.readFileSync( path.join( sRoot, "AGENTS.md" ), "utf8" );
    assert.ok( sUpdated.includes( "`This project does not use Concord.`" ));
    assert.match( sUpdated,
      /Read @.*installed-concord\/AGENTS\.md before any other work; this project uses Concord\./
    );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-s3xpz5
// @proves s-j1atba
/* {#it-4pcee1} */ test( "concord init leaves conflicting markers and build commands unchanged", () => {
  const sRoot = fInitFixture();
  try{
    const sAgentsBefore = [
      "Read @~/@concord/AGENTS.md before any other work; this project uses ConcordSTC.",
      "Read @/installed/concord/AGENTS.md before any other work; this project uses Concord."
    ].join( "\n" );
    fs.writeFileSync( path.join( sRoot, "AGENTS.md" ), sAgentsBefore );
    fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
      scripts: { diagnostics: "other-checker" }
    }) );
    const { cExit, sErr } = fInit( sRoot );
    assert.strictEqual( cExit, 1 );
    assert.match( sErr, /conflicting or hand-written adoption markers/ );
    assert.strictEqual( fs.readFileSync( path.join( sRoot, "AGENTS.md" ), "utf8" ), sAgentsBefore );
    assert.strictEqual( fs.existsSync( path.join( sRoot, "concord.json" )), false );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-ualukl
/* {#it-wm5zvq} */ test( "concord init reports when the spec gate blocks hook installation", () => {
  const sRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
    const { cExit, sOut } = fInit( sRoot, undefined, {
      spawnSync: ( sNode, vsArg ) => vsArg[ 1 ] === "remap"
        ? { status: 0, stdout: "", stderr: "" }
        : { status: 1, stdout: "statements no test proves (1)\n", stderr: "" }
    });
    assert.strictEqual( cExit, 1 );
    assert.match( sOut, /setup files are ready/ );
    assert.match( sOut, /statements no test proves/ );
    assert.match( sOut, /rerun `concord init`/ );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-s3xpz5
/* {#it-kksd4y} */ test( "concord init creates a Makefile and missing test directory when needed", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "concord-init-make-" ));
  try{
    const { cExit, sOut } = fInit( sRoot, undefined,
      { bSkipHookInstall: true }
    );
    assert.strictEqual( cExit, 0 );
    assert.match( sOut, /created test\// );
    assert.match( sOut, /created intent\// );
    assert.match( sOut, /created Makefile/ );
    const sMakefile = fs.readFileSync( path.join( sRoot, "Makefile" ), "utf8" );
    assert.match( sMakefile, /^validate:\n\tconcord validate \$\(ARGS\)$/m );
    assert.match( sMakefile, /^spec-coverage:\n\tconcord spec-coverage \$\(ARGS\)$/m );
    assert.match( fs.readFileSync( path.join( sRoot, "AGENTS.md" ), "utf8" ),
      /this project uses Concord\./
    );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }

  const sCollisionRoot = fInitFixture();
  try{
    fs.rmdirSync( path.join( sCollisionRoot, "test" ));
    fs.writeFileSync( path.join( sCollisionRoot, "test" ), "keep me\n" );
    fs.mkdirSync( path.join( sCollisionRoot, "tests" ));
    const aResult = fInit( sCollisionRoot, undefined, {
      bSkipHookInstall: true
    });
    assert.strictEqual( aResult.cExit, 0 );
    const aConfig = JSON.parse( fs.readFileSync(
      path.join( sCollisionRoot, "concord.json" ), "utf8"
    ));
    assert.deepStrictEqual( aConfig.suites[ 0 ].directories, [ "tests" ] );
    assert.deepStrictEqual( aConfig.test_directories, [ "tests" ] );
    assert.strictEqual(
      fs.readFileSync( path.join( sCollisionRoot, "test" ), "utf8" ),
      "keep me\n"
    );
  } finally {
    fs.rmSync( sCollisionRoot, { recursive: true, force: true });
  }

  const sRootTestFileRoot = fInitFixture();
  try{
    fs.rmdirSync( path.join( sRootTestFileRoot, "test" ));
    fs.writeFileSync( path.join( sRootTestFileRoot, "test" ), "keep me\n" );
    const aResult = fInit( sRootTestFileRoot, undefined, {
      bSkipHookInstall: true
    });
    assert.strictEqual( aResult.cExit, 0 );
    const aConfig = JSON.parse( fs.readFileSync(
      path.join( sRootTestFileRoot, "concord.json" ), "utf8"
    ));
    assert.deepStrictEqual( aConfig.suites[ 0 ].directories, [ "." ] );
    assert.deepStrictEqual( aConfig.test_directories, [ "." ] );
    assert.strictEqual(
      fs.readFileSync( path.join( sRootTestFileRoot, "test" ), "utf8" ),
      "keep me\n"
    );
  } finally {
    fs.rmSync( sRootTestFileRoot, { recursive: true, force: true });
  }

  const sIntentCollisionRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sIntentCollisionRoot, "intent" ), "keep me\n" );
    fs.writeFileSync( path.join( sIntentCollisionRoot, "guidance" ), "keep me\n" );
    const aResult = fInit( sIntentCollisionRoot, undefined, {
      bSkipHookInstall: true
    });
    assert.strictEqual( aResult.cExit, 1 );
    assert.match( aResult.sErr, /intent.*not a directory/ );
    assert.match( aResult.sErr, /guidance.*not a directory/ );
    assert.strictEqual(
      fs.existsSync( path.join( sIntentCollisionRoot, "concord.json" )), false
    );
  } finally {
    fs.rmSync( sIntentCollisionRoot, { recursive: true, force: true });
  }
});

// @proves s-oezcv3
/* {#it-0vfnlv} */ test( "concord init rejects arguments", () => {
  let sErr = "";
  assert.strictEqual(
    fzInit( [ "--help" ], "/fixture", () => {}, ( s ) => { sErr += s; }),
    2
  );
  assert.strictEqual( sErr, "usage: concord init\n" );
});

// @proves s-d4se09
/* {#it-ydscje} */ test( "concord init reports a working directory that is not a project directory", () => {
  let sErr = "";
  assert.strictEqual(
    fzInit( [], path.join( sDirRepo, "tmp", "missing-concord-project" ),
      () => {}, ( s ) => { sErr += s; }, { bSkipHookInstall: true }
    ),
    2
  );
  assert.match( sErr, /not a project directory/ );
});

// @proves s-39o0xv
// @proves s-ualukl
// @proves s-5rpo9u
// @proves s-vl53fd
// @proves s-58lkl7
// @proves s-bj7aw1
// @proves s-ep4f5k
// @proves s-nl7dsj
// @proves s-9r4b2q
/* {#it-87dvjh} */ test( "published bin wrappers execute their command entry points", () => {
  const aCases = [
    [ "concord", [ "--help" ], 0, /usage: concord <utility>/, /^$/ ],
    [ "concord-init", [ "--help" ], 2, /^$/, /usage: concord init/ ],
    [ "context", [ "--help" ], 0, /usage: concord context/, /^$/ ],
    [ "diagnostics", [ "--help" ], 0, /usage: concord diagnostics/, /^$/ ],
    [ "link-propose", [ "--bogus" ], 2, /^$/, /usage: concord link-propose/ ],
    [ "propose-modules", [ "--bogus" ], 2, /^$/, /usage: concord propose-modules/ ],
    [ "query", [ "--help" ], 0, /usage: concord query/, /^$/ ],
    [ "remap", [ "--bogus" ], 2, /^$/, /usage: concord remap/ ],
    [ "concord", [ "reamp", "--bogus" ], 2, /^$/, /usage: concord <utility>/ ],
    [ "validate", [ "--bogus" ], 2, /^$/, /usage: concord validate/ ]
  ];

  aCases.forEach(([ sName, vsArg, cStatus, reStdout, reStderr ]) => {
    const aResult = fRunBinary( sName, vsArg );
    assert.strictEqual( aResult.status, cStatus, `${sName} exit status` );
    assert.match( aResult.stdout, reStdout, `${sName} stdout` );
    assert.match( aResult.stderr, reStderr, `${sName} stderr` );
  });

  const aUnknown = fRunBinary( "concord", [ "missing-utility" ] );
  assert.strictEqual( aUnknown.status, 2 );
  assert.match( aUnknown.stderr, /usage: concord <utility>/ );

  const sCleanRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp/bin-clean-" ));
  try{
    fs.mkdirSync( path.join( sCleanRoot, ".git" ), { recursive: true });
    const aClean = fRunBinary( "clean", [], sCleanRoot );
    assert.strictEqual( aClean.status, 0 );
    assert.match( aClean.stdout, /cache cleared/ );
    assert.strictEqual( aClean.stderr, "" );

    const aCleanBadArgs = fRunBinary( "clean", [ "--bogus" ], sCleanRoot );
    assert.strictEqual( aCleanBadArgs.status, 2 );
    assert.match( aCleanBadArgs.stderr, /usage: concord clean/ );

    fs.mkdirSync( path.join( sCleanRoot, "tmp" ), { recursive: true });
    fs.writeFileSync( path.join( sCleanRoot, "tmp/concord" ), "not a directory\n" );
    const aCleanFailure = fRunBinary( "clean", [], sCleanRoot );
    assert.strictEqual( aCleanFailure.status, 1 );
    assert.match( aCleanFailure.stderr, /unable to clear cache/ );
  } finally{
    fs.rmSync( sCleanRoot, { recursive: true, force: true });
  }
});

// @proves s-ualukl
// @proves s-tyykqo
/* {#it-ale9ry} */ test( "the concord-init wrapper reports incomplete gate prerequisites", () => {
  const sRoot = fInitFixture();
  fs.mkdirSync( path.join( sRoot, ".git" ), { recursive: true });
  try{
    const aResult = fRunBinary( "concord-init", [], sRoot );
    assert.strictEqual( aResult.status, 1, aResult.stderr + aResult.stdout );
    assert.match( aResult.stdout, /created concord\.json/ );
    assert.match( aResult.stdout, /created AGENTS\.md adoption line/ );
    assert.match( aResult.stdout,
      /implicit whole-project module; run concord propose-modules --prompt/ );
    assert.match( aResult.stdout, /project declares no runtime coverage/ );
    assert.match( aResult.stdout, /Gate: refused/ );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-5rpo9u
// @proves s-vl53fd
// @proves s-bj7aw1
/* {#it-foptne} */ test( "context, diagnostics and query bin wrappers report invalid arguments", () => {
  [
    [ "context", [ "--unknown" ], /usage: concord context/ ],
    [ "diagnostics", [ "--unknown" ], /usage: concord diagnostics/ ],
    [ "query", [ "--unknown" ], /usage: concord query/ ]
  ].forEach(([ sName, vsArg, reUsage ]) => {
    const aResult = fRunBinary( sName, vsArg );
    assert.strictEqual( aResult.status, 2, `${sName} exit status` );
    assert.strictEqual( aResult.stdout, "", `${sName} stdout` );
    assert.match( aResult.stderr, reUsage, `${sName} stderr` );
  });
});

/* {#it-r0zshg} */ test( "remap forwards a config error through its stderr writer", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp/bin-remap-" ));
  try{
    fs.writeFileSync( path.join( sRoot, "concord.json" ), "not JSON\n" );
    const aResult = fRunBinary( "remap", [], sRoot );
    assert.strictEqual( aResult.status, 2 );
    assert.strictEqual( aResult.stdout, "" );
    assert.match( aResult.stderr, /concord\.json/ );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-5fldjm
// @proves s-m69cme
// @proves s-t6k1p8
/* {#it-x5l54z} */ test( "migrate --split-parts runs the specified split migration", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp/bin-remap-split-" ));
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, "concord.json" ), JSON.stringify({
      name: "Fixture",
      spec_directories: [ "specs" ],
      suites: [ { name: "root", directories: [ "test" ] } ],
      languages: [ "javascript" ],
      read_directories: [ "specs", "test" ],
      ignored_directories: [],
      record_file: "test/interactive-passes.jsonl"
    }) + "\n" );
    fs.writeFileSync(
      path.join( sRoot, "specs", "split.md" ),
      "# Split behavior\n\n* {#s-sp1000 <arch parts=alpha,beta} The rule splits.\n"
    );

    const aResult = fRunBinary( "concord-migrate", [ "--split-parts" ], sRoot );
    assert.strictEqual( aResult.status, 0, aResult.stderr );
    assert.strictEqual( aResult.stderr, "" );
    assert.match( aResult.stdout, /specs\/split\.md:\d+  s-[a-z0-9]{6}  s-sp1000  alpha/ );
    assert.match( aResult.stdout, /specs\/split\.md:\d+  s-[a-z0-9]{6}  s-sp1000  beta/ );
    const sAfter = fs.readFileSync( path.join( sRoot, "specs", "split.md" ), "utf8" );
    assert.match( sAfter, /\{#s-sp1000 <arch\} The rule splits\./ );
    assert.match( sAfter, /surface=alpha\} \{s-sp1000\} applied to the alpha\./ );
    assert.match( sAfter, /surface=beta\} \{s-sp1000\} applied to the beta\./ );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

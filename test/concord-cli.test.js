// @spec specs/concord-process.md
"use strict";

const assert = require( "assert" );
const { spawnSync } = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain: fzConcord } = require( "../scripts/concord.js" );
const {
  fzMain: fzInit, faBashCoverageForProject
} = require( "../scripts/concord-init.js" );
const { fzDiagnostics } = require( "../scripts/spec-map.js" );
const sDirRepo = path.join( __dirname, ".." );

const fRunBinary = ( sName, vsArg, sDirCwd = sDirRepo ) => spawnSync(
  process.execPath,
  [ path.join( sDirRepo, "bin", sName ), ...vsArg ],
  { cwd: sDirCwd, encoding: "utf8" }
);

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
    sDirRepo, "intent", "concord-defaults", "modularity.md"
  );
  const sDefaultPackage = path.join(
    sPackageRoot, "intent", "concord-defaults", "modularity.md"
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

// @proves s-39o0xv@51b819a
// @proves s-7xbrt6@71f8545
// @proves s-yk5sse@1012c23
// @proves s-47x7b3@d26f053
/* {#t-bfkqcp} */ test( "concord prints help and rejects unknown utilities", () => {
  let sOut = "";
  let sErr = "";
  assert.strictEqual(
    fzConcord( [], "/project", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }),
    0
  );
  assert.match( sOut, /usage: concord <utility>/ );
  assert.match( sOut, /validate/ );
  assert.match( sOut, /find-conflicts/ );
  assert.match( sOut, /query/ );
  assert.match( sOut, /diagnostics/ );
  assert.doesNotMatch( sOut, /spec-map/ );
  assert.match( sOut, /migrate/ );
  assert.doesNotMatch( sOut, /spec-conflicts/ );
  assert.match( sOut, /reamp/ );
  assert.match( sOut, /clean/ );
  assert.strictEqual( sErr, "" );

  sOut = "";
  assert.strictEqual(
    fzConcord( [ "missing" ], "/project", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }),
    2
  );
  assert.strictEqual( sOut, "" );
  assert.match( sErr, /usage: concord <utility>/ );

  sErr = "";
  assert.strictEqual(
    fzConcord( [ "spec-conflicts" ], "/project", () => {},
      ( s ) => { sErr += s; }),
    2
  );
  assert.match( sErr, /usage: concord <utility>/ );
});

// @proves s-4ebxr3@86c3944
/* {#t-s468ob} */ test( "concord dispatches test-refine through the master command", () => {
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
    { cwd: "/project", stdio: "inherit" }
  ]);
});

// @proves s-ssquhw@f0e821c
// @proves s-4pyvbb@ca117f6
// @proves s-n5ue8s@4e42f09
// @proves s-oj0v73@7cd2bb5
// @proves s-47x7b3@d26f053
// @proves s-34nedm@2605ed2
// @proves s-konb0m@551a705
/* {#t-y8gg1e} */ test( "concord forwards utility arguments, working directory and status", () => {
  let aSpawn = null;
  let sErr = "";
  const nExit = fzConcord(
    [ "spec-map", "--gate" ], "/project",
    () => {}, ( s ) => { sErr += s; },
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 7 }; }
    }
  );
  assert.strictEqual( nExit, 7 );
  assert.deepStrictEqual( aSpawn, [
    "/node", [ "/package/bin/spec-map", "--gate" ],
    { cwd: "/project", stdio: "inherit" }
  ]);
  assert.match( sErr, /spec-map is deprecated/ );

  aSpawn = null;
  sErr = "";
  assert.strictEqual(
    fzConcord( [ "spec-map", "--hash", "s-123456" ], "/project",
      () => {}, ( s ) => { sErr += s; }, {
        sDirBin: "/package/bin",
        sNode: "/node",
        spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
      }),
    0
  );
  assert.deepStrictEqual( aSpawn, [
    "/node", [ "/package/bin/spec-map", "--hash", "s-123456" ],
    { cwd: "/project", stdio: "inherit" }
  ]);
  assert.match( sErr, /spec-map is deprecated/ );

  aSpawn = null;
  sErr = "";
  let sOut = "";
  assert.strictEqual(
    fzConcord( [ "spec-map", "--help" ], "/project",
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
        sDirBin: "/package/bin",
        sNode: "/node",
        spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
      }),
    0
  );
  assert.strictEqual( aSpawn, null );
  assert.strictEqual( sOut, "usage: concord diagnostics [<spec path>]\n" );
  assert.match( sErr, /spec-map is deprecated/ );
});

// @proves s-vl53fd@dc0574b
// @proves s-oj0v73@7cd2bb5
// @proves s-dsbbn8@d66db7b
/* {#t-4hdnm5} */ test( "concord dispatches diagnostics to its canonical report command", () => {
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
    { cwd: "/project", stdio: "inherit" }
  ]);
});

// @proves s-vl53fd@dc0574b
// @proves s-jrxz5t@8256f8c
/* {#t-tn7umg} */ test( "diagnostics accepts reports and rejects query options", () => {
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
  sOut = "";
  assert.strictEqual(
    fzDiagnostics( [], sDirRepo, ( s ) => { sOut += s; },
      ( s ) => { sErr += s; }),
    0
  );
  assert.notStrictEqual( sOut, "" );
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

// @proves s-mo4ncx@f438242
/* {#t-6ei6rl} */ test( "concord dispatches find-conflicts through the master command", () => {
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
    { cwd: "/project", stdio: "inherit" }
  ]);
});

// @proves s-p0iqya@b90052d
// @proves s-6171kw@4032999
// @proves s-n5ue8s@4e42f09
// @proves s-qwhv92@052d621
// @proves s-4ebxr3@86c3944
// @proves s-ol3soy@8dfead6
/* {#t-4v41ds} */ test( "concord dispatches query and migration subcommands", () => {
  [
    [ "query", [ "--guidance", "--for", "fixer" ], "query",
      [ "--guidance", "--for", "fixer" ] ],
    [ "migrate", [ "--split-parts" ], "spec-map", [ "--split-parts" ] ],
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
      { cwd: "/project", stdio: "inherit" }
    ]);
  });
});

// @proves s-ct2say@fb64eb1
/* {#t-w51fx7} */ test( "concord migrate help prints usage without spawning a utility", () => {
  let sOut = "";
  let sErr = "";
  const nExit = fzConcord(
    [ "migrate", "--help" ], "/project",
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    { spawnSync: () => { throw new Error( "help must not spawn" ); } }
  );
  assert.strictEqual( nExit, 0 );
  assert.strictEqual( sOut,
    "usage: concord migrate [--split-parts | link-propose ... | link-refine ... | test-refine ...]\n"
  );
  assert.strictEqual( sErr, "" );
});

// @proves s-pa182t@8008053
/* {#t-wdarc8} */ test( "concord reports a spawn error and exits 1", () => {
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

// @proves s-4pyvbb@ca117f6
/* {#t-5jj3r9} */ test( "concord dispatches init and treats a spawn without a status as failure", () => {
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
    { cwd: "/project", stdio: "inherit" }
  ]);
});

// @proves s-uisfob@b8dbb51
// @proves s-dsbbn8@d66db7b
// @proves s-rgqhyo@8b4c878
// @proves s-2srfew@814c560
// @proves s-ws11ii@a5eec16
/* {#t-4o3hxj} */ test( "concord dispatches the canonical validation and maintenance commands", () => {
  [
    [ "validate", [ "--allow-file-wide" ] ],
    [ "reamp", [] ],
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
      { cwd: "/project", stdio: "inherit" }
    ]);
  });
});

// @proves s-4pq89a@7127ba0
// @proves s-uisfob@b8dbb51
// @proves s-y7klju@6f2431a
/* {#t-3orz1d} */ test( "concord dispatches the remaining utility commands", () => {
  [
    [ "agents-sync", "agents-sync" ],
    [ "clean", "clean" ],
    [ "concord-hook", "concord-hook" ],
    [ "context", "context" ],
    [ "find-conflicts", "find-conflicts" ],
    [ "diagnostics", "diagnostics" ],
    [ "migrate", "concord-migrate" ],
    [ "query", "query" ],
    [ "reamp", "reamp" ],
    [ "spec-coverage", "spec-coverage" ],
    [ "spec-map", "spec-map" ],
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
      { cwd: "/project", stdio: "inherit" }
    ]);
  });
});

// @proves s-ssquhw@f0e821c
/* {#t-k2wjsi} */ test( "concord init dispatches to the init utility", () => {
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
    { cwd: "/project", stdio: "inherit" }
  ]);
});

// @proves s-wq42my@339610a
// @proves s-hp433f@86be765
/* {#t-zwywxf} */ test( "concord dispatches context through the master command", () => {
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
    { cwd: "/project", stdio: "inherit" }
  ]);
});

// @proves s-48tk0i@7bc9472
/* {#t-jext5y} */ test( "concord dispatches tree through the master command", () => {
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
    { cwd: "/project", stdio: "inherit" }
  ]);
});

// @spec specs/build.md
// @proves s-0scrxa@422bf40
/* {#t-q9zv4x} */ test( "concord dispatches migrate through the master command", () => {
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
    { cwd: "/project", stdio: "inherit" }
  ]);
});

// @proves s-t99cvq@daf5b13
// @proves s-nur3h4@3793438
// @proves s-s6e3j6@ffd07d5
// @proves s-m0o9n9@9898c0a
// @proves s-veo7z2@7081f86
// @proves s-la30r5@8ee525a
// @proves s-lqs85s@2afe750
// @proves s-8sc4e5@0a52785
// @proves s-hrjjx9@b729a10
// @proves s-u066m4@094b2f0
// @proves s-qwhv92@052d621
// @proves s-4ebxr3@86c3944
/* {#t-izv4ut} */ test( "the npm package exposes concord and routes helper scripts through it", () => {
  const aPackage = JSON.parse( fs.readFileSync(
    path.join( __dirname, "..", "package.json" ), "utf8"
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
    "skills/concord/SKILL.md", "scripts/",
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
    }
  });
  assert.strictEqual( aPack.status, 0, aPack.stderr );
  const vaPackedFile = JSON.parse( aPack.stdout )[ 0 ].files
    .map(( aFile ) => aFile.path );
  assert.ok( vaPackedFile.includes( "skills/concord/SKILL.md" ));
  assert.ok( !vaPackedFile.includes( "skills/concord/SKILL.md.concord" ));
  assert.ok( vaPackedFile.includes(
    "intent/concord-defaults/modularity.md"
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

// @proves s-veo7z2@7081f86
// @proves s-ualukl@413cc4f
// @proves s-qfk1yl@6c53fa0
// @proves s-jkgs4z@7642d8a
// @proves s-dqyukb@c092efb
// @proves s-s3xpz5@4e9de01
// @proves s-tyykqo@a902908
// @proves s-6uzdfj@49a9212
// @proves s-1hu0gu@8e8e717
// @proves s-k92rq5@7f90f12
// @proves s-pczzx1@8b2b161
/* {#t-do4s5n} */ test( "concord init creates project settings, npm targets and adoption line, then installs the gate",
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
      /installed default motives: intent\/concord-defaults\/modularity\.md/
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
    assert.strictEqual( fs.readFileSync(
      path.join( sRoot, "intent", "concord-defaults", "modularity.md" ), "utf8"
    ), fs.readFileSync(
      path.join( sDirRepo, "intent", "concord-defaults", "modularity.md" ), "utf8"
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

// @proves s-ualukl@413cc4f
// @proves s-s3xpz5@4e9de01
// @proves s-3kekog@8a4ca2e
// @proves s-1rrzwx@2cfa4a7
// @proves s-pczzx1@8b2b161
/* {#t-5pi631} */ test( "concord init handles existing manifests, unavailable files and repeated setup",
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
    assert.doesNotMatch( aSecond.sOut, /installed default motives/ );
    fs.rmSync( path.join(
      sRoot, "intent", "concord-defaults", "modularity.md"
    ));
    const aRestored = fInit( sRoot, undefined, { bSkipHookInstall: true });
    assert.strictEqual( aRestored.cExit, 0 );
    assert.match( aRestored.sOut,
      /installed default motives: intent\/concord-defaults\/modularity\.md/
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

// @proves s-rrvq5v@7fc8f6e
/* {#t-ofpd7p} */ test( "concord init adds the default intent directory without replacing configured directories", () => {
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
    assert.strictEqual( fs.existsSync( path.join(
      sRoot, "intent", "concord-defaults", "modularity.md"
    )), true );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-cvu1f1@e98180f
/* {#t-4w0tci} */ test( "concord init preserves and reports a conflicting packaged default motive", () => {
  const sRoot = fInitFixture();
  const sTarget = path.join( sRoot, "intent", "concord-defaults", "modularity.md" );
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
      /intent\/concord-defaults\/modularity\.md conflicts with a packaged default motive file/
    );
    assert.strictEqual( fs.readFileSync( sTarget, "utf8" ), sExisting );
    assert.strictEqual( bHookInstallAttempted, false );
    assert.strictEqual( fs.existsSync( path.join( sRoot, "concord.json" )), false );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-1rrzwx@2cfa4a7
/* {#t-hfubba} */ test( "concord init adds inferred Bash coverage to existing project settings", () => {
  const sRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sRoot, "concord.json" ), JSON.stringify({
      name: "existing-bash-project",
      suites: [
        { name: "shell", directories: [ "test" ] },
        { name: "nested-shell", directories: [ "test/nested" ] }
      ],
      languages: [ "bash" ],
      read_directories: [ "." ],
      ignored_directories: [ ".git", "node_modules" ],
      record_file: "test/passes.jsonl"
    }, null, 2 ));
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
    expect( aConfig.name ).toBe( "existing-bash-project" );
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

// @proves s-ualukl@413cc4f
// @proves s-tyykqo@a902908
// @proves s-ppyrc4@814bce2
/* {#t-6yughp} */ test( "concord init upgrades one legacy adoption or opt-out line", () => {
  [
    "Read @~/@concord/AGENTS.md before any other work; this project uses ConcordSTC.\n",
    "This project does not use ConcordSTC.\n"
  ].forEach(( sOldLine ) => {
    const sRoot = fInitFixture();
    try{
      fs.writeFileSync( path.join( sRoot, "AGENTS.md" ), sOldLine );
      fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
      const { cExit, sOut } = fInit( sRoot );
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

// @proves s-ualukl@413cc4f
// @proves s-s3xpz5@4e9de01
// @proves s-tyykqo@a902908
/* {#t-4pcee1} */ test( "concord init leaves conflicting markers and build commands unchanged", () => {
  const sRoot = fInitFixture();
  try{
    const sAgentsBefore = [
      "Read @~/@concord/AGENTS.md before any other work; this project uses ConcordSTC.",
      "Read @/installed/concord/AGENTS.md before any other work; this project uses Concord."
    ].join( "\n" );
    fs.writeFileSync( path.join( sRoot, "AGENTS.md" ), sAgentsBefore );
    fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
      scripts: { "spec-map": "other-checker" }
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

// @proves s-ualukl@413cc4f
/* {#t-wm5zvq} */ test( "concord init reports when the spec gate blocks hook installation", () => {
  const sRoot = fInitFixture();
  try{
    fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
    const { cExit, sOut } = fInit( sRoot, {
      status: 1, stdout: "statements no test proves (1)\n", stderr: ""
    });
    assert.strictEqual( cExit, 1 );
    assert.match( sOut, /setup files are ready/ );
    assert.match( sOut, /statements no test proves/ );
    assert.match( sOut, /rerun `concord init`/ );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-s3xpz5@4e9de01
// @proves s-f8wslg@bbe3f2c
/* {#t-kksd4y} */ test( "concord init creates a Makefile and missing test directory when needed", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "concord-init-make-" ));
  try{
    const { cExit, sOut } = fInit( sRoot );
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

// @proves s-ualukl@413cc4f
/* {#t-0vfnlv} */ test( "concord init rejects arguments", () => {
  let sErr = "";
  assert.strictEqual(
    fzInit( [ "--help" ], "/fixture", () => {}, ( s ) => { sErr += s; }),
    2
  );
  assert.strictEqual( sErr, "usage: concord init\n" );
});

// @proves s-ualukl@413cc4f
/* {#t-ydscje} */ test( "concord init reports a working directory that is not a project directory", () => {
  let sErr = "";
  assert.strictEqual(
    fzInit( [], path.join( sDirRepo, "tmp", "missing-concord-project" ),
      () => {}, ( s ) => { sErr += s; }, { bSkipHookInstall: true }
    ),
    2
  );
  assert.match( sErr, /not a project directory/ );
});

// @proves s-39o0xv@51b819a
// @proves s-ualukl@413cc4f
// @proves s-5rpo9u@633cf2e
// @proves s-vl53fd@dc0574b
// @proves s-58lkl7@2396dc8
// @proves s-bj7aw1@111f761
// @proves s-2srfew@814c560
// @proves s-nl7dsj@587681f
// @proves s-rgqhyo@8b4c878
/* {#t-87dvjh} */ test( "published bin wrappers execute their command entry points", () => {
  const aCases = [
    [ "concord", [ "--help" ], 0, /usage: concord <utility>/, /^$/ ],
    [ "concord-init", [ "--help" ], 2, /^$/, /usage: concord init/ ],
    [ "context", [ "--help" ], 0, /usage: concord context/, /^$/ ],
    [ "diagnostics", [ "--help" ], 0, /usage: concord diagnostics/, /^$/ ],
    [ "link-propose", [ "--bogus" ], 2, /^$/, /usage: concord link-propose/ ],
    [ "query", [ "--help" ], 0, /usage: concord query/, /^$/ ],
    [ "reamp", [ "--bogus" ], 2, /^$/, /usage: concord reamp/ ],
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
    fs.writeFileSync( path.join( sCleanRoot, "tmp/spec-map" ), "not a directory\n" );
    const aCleanFailure = fRunBinary( "clean", [], sCleanRoot );
    assert.strictEqual( aCleanFailure.status, 1 );
    assert.match( aCleanFailure.stderr, /unable to clear cache/ );
  } finally{
    fs.rmSync( sCleanRoot, { recursive: true, force: true });
  }
});

// @proves s-ualukl@413cc4f
// @proves s-tyykqo@a902908
/* {#t-ale9ry} */ test( "the concord-init bin wrapper reports successful setup on stdout", () => {
  const sRoot = fInitFixture();
  fs.mkdirSync( path.join( sRoot, ".git" ), { recursive: true });
  try{
    const aResult = fRunBinary( "concord-init", [], sRoot );
    assert.strictEqual( aResult.status, 0, aResult.stderr );
    assert.match( aResult.stdout, /created concord\.json/ );
    assert.match( aResult.stdout, /created AGENTS\.md adoption line/ );
    assert.strictEqual( aResult.stderr, "" );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-5rpo9u@633cf2e
// @proves s-vl53fd@dc0574b
// @proves s-bj7aw1@111f761
/* {#t-foptne} */ test( "context, diagnostics and query bin wrappers report invalid arguments", () => {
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

// @proves s-2srfew@814c560
/* {#t-r0zshg} */ test( "reamp forwards a config error through its stderr writer", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp/bin-reamp-" ));
  try{
    fs.writeFileSync( path.join( sRoot, "concord.json" ), "not JSON\n" );
    const aResult = fRunBinary( "reamp", [], sRoot );
    assert.strictEqual( aResult.status, 2 );
    assert.strictEqual( aResult.stdout, "" );
    assert.match( aResult.stderr, /concord\.json/ );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-ol3soy@8dfead6
// @proves s-5fldjm@514a40a
// @proves s-m69cme@f4c0170
// @proves s-y5buk6@917c800
/* {#t-x5l54z} */ test( "reamp --split-parts runs the specified split migration", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp/bin-reamp-split-" ));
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

    const aResult = fRunBinary( "reamp", [ "--split-parts" ], sRoot );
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

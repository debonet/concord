"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  faPlansForRoles, faPrepareSync, fzMain, fcApplyWritePlans, fsOutputForPlans,
  fsRecordText, fsSha
} = require( "../scripts/agents-sync.js" );

// @proves s-jmhct4
/* {#ut-y6pv0j} */ test( "faPlansForRoles keeps the sorted role order while flattening plans", () => {
  const vsRole = [ "alpha", "beta" ];
  const vsPlanned = [];
  const vaResult = faPlansForRoles( vsRole, ( sRole ) => {
    vsPlanned.push( sRole );
    return [ sRole + ".md", sRole + ".toml" ];
  });

  expect( vsPlanned ).toEqual([ "alpha", "beta" ]);
  expect( vaResult ).toEqual([
    "alpha.md", "alpha.toml", "beta.md", "beta.toml"
  ]);
});

const faWriteRecord = ( vaPlan, aOption = {}) => {
  const vaWritten = [];
  const agentDir = {
    sDir: aOption.sDir || "/agents",
    fsShown: ( sName ) => "agents/" + sName,
    fsNameFailed: ( vaWrite ) => {
      vaWritten.push([ "check", vaWrite.map(( aWrite ) => aWrite.sName )]);
      return vaWrite.some(( aWrite ) => aWrite.sName === aOption.sFailedName )
        ? aOption.sFailedName
        : null;
    },
    fbWritten: ( sName, y ) => {
      vaWritten.push([ "write", sName, y ]);
      return sName !== aOption.sWriteFailure;
    }
  };
  const aRecord = Object.fromEntries( vaPlan.map(( aPlan ) => [
    aPlan.sName, fsSha( aPlan.yAgent )
  ]));
  return {
    aRecord: {
      agentDir, aRead: { aRecord, bWell: true },
      vaPlan: vaPlan.map(( aPlan ) => ({ ...aPlan, agentDir })),
      yOld: Buffer.from( fsRecordText( aRecord ), "utf8" )
    },
    vaWritten
  };
};

// @proves s-i062i7
// @proves s-4gru26
/* {#ut-rxqgly} */ test( "current plans require no writes or write access", () => {
  const yAgent = Buffer.from( "agent bytes" );
  const aWrite = faWriteRecord([
    { sName: "alpha.md", yAgent, yOld: yAgent }
  ]);
  let sStderr = "";
  let sStdout = "";

  expect( fcApplyWritePlans([ aWrite.aRecord ], ( s ) => { sStderr += s; }))
    .toBe( 0 );
  expect( aWrite.vaWritten ).toEqual([
    [ "check", [] ], [ "check", [] ]
  ]);
  expect( sStderr ).toBe( "" );
});

// @proves s-slivpi
// @proves s-i1uuvg
/* {#ut-f6nxah} */ test( "a failed preflight reports the first target and writes nothing", () => {
  const aWrite = faWriteRecord([
    { sName: "alpha.md", yAgent: Buffer.from( "new" ), yOld: null }
  ], { sFailedName: "alpha.md" });
  let sStderr = "";

  expect( fcApplyWritePlans([ aWrite.aRecord ], ( s ) => { sStderr += s; }))
    .toBe( 3 );
  expect( aWrite.vaWritten ).toEqual([[ "check", [ "alpha.md" ]] ]);
  expect( sStderr ).toContain( "agents/alpha.md" );
  expect( sStderr ).toContain( "needed a write" );
});

// @proves s-slivpi
// @proves s-i1uuvg
/* {#ut-8t2lb6} */ test( "record preflight runs after agent preflight and before any write", () => {
  const aWrite = faWriteRecord([
    { sName: "alpha.md", yAgent: Buffer.from( "new" ), yOld: null }
  ], { sFailedName: ".concord-agents-sync.json" });
  aWrite.aRecord.aRead.aRecord = {};
  aWrite.aRecord.yOld = Buffer.from( "{}\n", "utf8" );
  let sStderr = "";

  expect( fcApplyWritePlans([ aWrite.aRecord ], ( s ) => { sStderr += s; }))
    .toBe( 3 );
  expect( aWrite.vaWritten ).toEqual([
    [ "check", [ "alpha.md" ]],
    [ "check", [ ".concord-agents-sync.json" ]]
  ]);
  expect( sStderr ).toContain( "agents/.concord-agents-sync.json" );
  expect( aWrite.vaWritten.some(([ sKind ]) => sKind === "write" )).toBe( false );
});

// @proves s-i1uuvg
// @proves s-tgbh92
// @proves s-yuqwk3
/* {#ut-1ukmz2} */ test( "a failed agent write exits 3 and leaves later outputs unbegun", () => {
  const aWrite = faWriteRecord([
    { sName: "alpha.md", yAgent: Buffer.from( "new alpha" ), yOld: null },
    { sName: "beta.md", yAgent: Buffer.from( "new beta" ), yOld: null }
  ], { sWriteFailure: "alpha.md" });
  let sStderr = "";

  expect( fcApplyWritePlans([ aWrite.aRecord ], ( s ) => { sStderr += s; }))
    .toBe( 3 );
  expect( aWrite.vaWritten.filter(([ sKind ]) => sKind === "write" )
    .map(([ , sName ]) => sName )).toEqual([ "alpha.md" ]);
  expect( sStderr ).toContain( "agents/alpha.md" );
});

// @proves s-d9mhcc
/* {#ut-8fwt1p} */ test( "successful output writes every agent before the record", () => {
  const aWrite = faWriteRecord([
    { sName: "alpha.md", yAgent: Buffer.from( "new alpha" ), yOld: null },
    { sName: "beta.md", yAgent: Buffer.from( "new beta" ), yOld: null }
  ]);
  aWrite.aRecord.aRead.aRecord = {};
  aWrite.aRecord.yOld = Buffer.from( "{}\n", "utf8" );

  expect( fcApplyWritePlans([ aWrite.aRecord ], () => {} )).toBe( 0 );
  expect( aWrite.vaWritten.filter(([ sKind ]) => sKind === "write" )
    .map(([ , sName ]) => sName )).toEqual([
      "alpha.md", "beta.md", ".concord-agents-sync.json"
    ]);
});

// @proves s-jmhct4
/* {#ut-dzgwr5} */ test( "fsOutputForPlans joins one ordered status line per plan", () => {
  const vaPlan = [ "alpha.md", "beta.toml" ].map(( sName ) => ({
    sName, agentDir: { fsShown: ( s ) => "agents/" + s },
    yOld: null, yAgent: Buffer.from( "new" )
  }));

  const sFirst = fsOutputForPlans( vaPlan );
  expect( sFirst ).toBe(
    "wrote agents/alpha.md\nwrote agents/beta.toml\n"
  );
  expect( fsOutputForPlans( vaPlan )).toBe( sFirst );
});

// @proves s-ylnri9
// @proves s-8e60a5
/* {#ut-2yekue} */ test( "fzMain output is unchanged by agent-tool environment variables", () => {
  const sDirScratch = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/agents-sync-session-unit-" )
  );
  const faProject = ( sName ) => {
    const sDir = path.join( sDirScratch, sName );
    const sDirRoles = path.join( sDir, "roles" );
    fs.mkdirSync( sDirRoles, { recursive: true });
    [ "alpha", "beta" ].forEach(( sRole ) => {
      fs.writeFileSync(
        path.join( sDirRoles, sRole + ".md" ), `# ${sRole}\n`
      );
      fs.writeFileSync(
        path.join( sDirRoles, sRole + ".claude-frontmatter" ),
        `---\nname: ${sRole}\n---\n`
      );
      fs.writeFileSync(
        path.join( sDirRoles, sRole + ".codex-frontmatter" ),
        `name = "${sRole}"\ndescription = "${sRole} role"\n`
      );
    });
    return sDir;
  };
  const faRun = ( sDir, aEnv ) => {
    let sStdout = "", sStderr = "";
    const cExit = fzMain(
      [ "--roles", "roles", "--dir", "agents" ], sDir,
      ( sText ) => { sStdout += sText; },
      ( sText ) => { sStderr += sText; }, aEnv
    );
    const sDirAgents = path.join( sDir, "agents" );
    const vaFiles = fs.readdirSync( sDirAgents ).sort().map(( sFile ) => [
      sFile, fs.readFileSync( path.join( sDirAgents, sFile ), "hex" )
    ]);
    const vaMtime = fs.readdirSync( sDirAgents ).sort().map(( sFile ) => [
      sFile, fs.statSync( path.join( sDirAgents, sFile )).mtimeMs
    ]);
    return { cExit, sStdout, sStderr, vaFiles, vaMtime };
  };
  try{
    const sHome = path.join( sDirScratch, "home" );
    const aBare = faRun( faProject( "bare" ), {
      HOME: sHome, CODEX_HOME: path.join( sHome, ".codex" )
    });
    const aTool = faRun( faProject( "tool" ), {
      HOME: sHome, CODEX_HOME: path.join( sHome, ".codex" ),
      CLAUDECODE: "1", CLAUDE_CODE_ENTRYPOINT: "cli",
      CLAUDE_CONFIG_DIR: "elsewhere", CODEX_SANDBOX: "seatbelt",
      GEMINI_CLI: "1", AGENTS_SYNC_TOOL: "codex", XDG_CONFIG_HOME: "elsewhere"
    });

    expect( aBare.cExit ).toBe( 0 );
    expect( aTool.cExit ).toBe( 0 );
    expect( aBare.sStderr ).toBe( "" );
    expect( aTool.sStderr ).toBe( "" );
    expect( aTool.sStdout ).toBe( aBare.sStdout );
    expect( aTool.vaFiles ).toEqual( aBare.vaFiles );

    const sDirBareAgents = path.join( sDirScratch, "bare", "agents" );
    const sFileAlphaMd = path.join( sDirBareAgents, "alpha.md" );
    const sFileAlphaToml = path.join( sDirBareAgents, "alpha.toml" );
    const dOld = new Date( "2000-01-01T00:00:00.000Z" );
    fs.utimesSync( sFileAlphaMd, dOld, dOld );
    fs.utimesSync( sFileAlphaToml, dOld, dOld );
    const nAlphaMdMtime = fs.statSync( sFileAlphaMd ).mtimeMs;
    const nAlphaTomlMtime = fs.statSync( sFileAlphaToml ).mtimeMs;
    const sFileBetaRole = path.join( sDirScratch, "bare", "roles", "beta.md" );
    fs.writeFileSync( sFileBetaRole, "# Beta revised\n" );
    const aChanged = faRun( path.join( sDirScratch, "bare" ), {
      HOME: sHome, CODEX_HOME: path.join( sHome, ".codex" )
    });

    expect( aChanged.cExit ).toBe( 0 );
    expect( aChanged.sStderr ).toBe( "" );
    expect( aChanged.sStdout ).toContain( "unchanged agents/alpha.md" );
    expect( aChanged.sStdout ).toContain( "unchanged agents/alpha.toml" );
    expect( aChanged.sStdout ).toContain( "wrote agents/beta.md" );
    expect( aChanged.sStdout ).toContain( "wrote agents/beta.toml" );
    expect( aChanged.vaFiles.find(([ sFile ]) => sFile === "alpha.md" )[ 1 ])
      .toBe( aBare.vaFiles.find(([ sFile ]) => sFile === "alpha.md" )[ 1 ]);
    expect( aChanged.vaMtime.find(([ sFile ]) => sFile === "alpha.md" )[ 1 ])
      .toBe( nAlphaMdMtime );
    expect( aChanged.vaMtime.find(([ sFile ]) => sFile === "alpha.toml" )[ 1 ])
      .toBe( nAlphaTomlMtime );
  }
  finally{
    fs.rmSync( sDirScratch, { recursive: true, force: true });
  }
});

const fWriteRoleFiles = ( sDirRoles ) => {
  fs.mkdirSync( sDirRoles, { recursive: true });
  fs.writeFileSync( path.join( sDirRoles, "alpha.md" ), "# Alpha\n" );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.claude-frontmatter" ), "---\n---\n"
  );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.codex-frontmatter" ),
    'name = "alpha"\ndescription = "Alpha"\n'
  );
};

// @proves s-z5679r
/* {#ut-shfvrw} */ test.each([
  "usage", "missing roles", "bad record", "hand edit"
])( "pre-write %s error preserves target files", ( sProblem ) => {
  const sDirScratch = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/agents-sync-prewrite-unit-" )
  );
  const sDirRoles = path.join( sDirScratch, "roles" );
  const sDirTarget = path.join( sDirScratch, "agents" );
  fs.mkdirSync( sDirTarget, { recursive: true });
  if( sProblem !== "missing roles" ){ fWriteRoleFiles( sDirRoles );}
  fs.writeFileSync( path.join( sDirTarget, "sentinel" ), "keep\n" );
  if( sProblem === "bad record" ){
    fs.writeFileSync(
      path.join( sDirTarget, ".concord-agents-sync.json" ), "[]\n"
    );
  }
  if( sProblem === "hand edit" ){
    fs.writeFileSync( path.join( sDirTarget, "alpha.md" ), "hand edit\n" );
  }
  const vsBefore = fs.readdirSync( sDirTarget ).sort().map(( sName ) => [
    sName, fs.readFileSync( path.join( sDirTarget, sName ), "hex" )
  ]);
  let sStdout = "";
  let sStderr = "";
  const vsArg = sProblem === "usage"
    ? [ "--force", "--force" ]
    : [ "--roles", "roles", "--dir", "agents" ];

  try{
    expect( fzMain(
      vsArg, sDirScratch, ( s ) => { sStdout += s; },
      ( s ) => { sStderr += s; },
      { HOME: sDirScratch, CODEX_HOME: path.join( sDirScratch, ".codex" ) }
    )).toBe( 2 );
    expect( sStdout ).toBe( "" );
    expect( sStderr ).not.toBe( "" );
    expect( fs.readdirSync( sDirTarget ).sort().map(( sName ) => [
      sName, fs.readFileSync( path.join( sDirTarget, sName ), "hex" )
    ])).toEqual( vsBefore );
  }
  finally{ fs.rmSync( sDirScratch, { recursive: true, force: true });}
});

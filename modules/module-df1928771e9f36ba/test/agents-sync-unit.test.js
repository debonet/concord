"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const {
  faArgsParsed, faRolesFor, faPlansForRole, fyClaudeAgent, fvsStemForExt,
  fcRoleProblem, fzMain, fsLine,
  sDirRolesOwn: sDirRolesOwnFromCode,
  sExtText, sExtClaude, sExtCodex
} = require( "../scripts/agents-sync.js" );
const {
  AgentDir, fcEnsureTargetDirectories, fsFailedWrite
} = require( "../scripts/agents-sync-target-directory.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sPathCommand = path.join( sDirRepo, "bin", "agents-sync" );
const sDirRolesOwn = path.join( sDirRepo, "roles" );
const sDirScratch = path.join(
  sDirRepo, "tmp", "agents-sync-unit-" + process.pid
);
const sDirRoles = path.join( sDirScratch, "roles" );
const sDirTarget = path.join( sDirScratch, "agents" );
const sDirHome = path.join( sDirScratch, "home" );
const sFileRecord = ".concord-agents-sync.json";
const sPathRecord = path.join( sDirTarget, sFileRecord );

const yFrontA = Buffer.from( "---\r\nname: alpha\r\n---", "utf8" );
const yTextA = Buffer.from( "\n# Alpha — role ✓\n\ntext\n", "utf8" );
const yFrontB = Buffer.from( "---\nname: beta\n---\n", "utf8" );
const yTextB = Buffer.from( "# Beta\n", "utf8" );
const yCodexFrontA = Buffer.from(
  'name = "alpha"\ndescription = "Alpha role"\n', "utf8"
);
const yCodexFrontB = Buffer.from(
  'name = "beta"\ndescription = "Beta role"\n', "utf8"
);
const yAgentA = Buffer.concat([ yFrontA, yTextA ]);
const yAgentCodexA = Buffer.concat([
  yCodexFrontA,
  Buffer.from(
    "developer_instructions = " + JSON.stringify( yTextA.toString( "utf8" ))
      + "\n", "utf8"
  )
]);

const fWriteRoles = ( ayForName ) => {
  fs.mkdirSync( sDirRoles, { recursive: true });
  Object.entries( ayForName ).forEach(([ sName, y ]) => (
    fs.writeFileSync( path.join( sDirRoles, sName ), y )
  ));
};

const fSetup = ( aOption ) => {
  const aSet = { bRoles: true, bTarget: true, ...( aOption || {}) };
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirHome, { recursive: true });
  if( aSet.bRoles ){
    fWriteRoles({
      "beta.md": yTextB,
      "beta.claude-frontmatter": yFrontB,
      "beta.codex-frontmatter": yCodexFrontB,
      "alpha.md": yTextA,
      "alpha.claude-frontmatter": yFrontA,
      "alpha.codex-frontmatter": yCodexFrontA
    });
  }
  if( aSet.bTarget ){ fs.mkdirSync( sDirTarget, { recursive: true });}
};

const faRun = ( vsArg, sCwd ) => {
  const aResult = spawnSync(
    process.execPath,
    [ sPathCommand ].concat( vsArg ),
    {
      cwd: sCwd || sDirScratch,
      encoding: "utf8",
      env: { ...process.env, HOME: sDirHome, CODEX_HOME: path.join( sDirHome, ".codex" ) }
    }
  );
  return {
    cExit: aResult.status,
    sStdout: aResult.stdout,
    sStderr: aResult.stderr
  };
};

const vsArgSync = [ "--roles", "roles", "--dir", "agents" ];
const fvsScratchFile = () => fs.readdirSync( sDirScratch, { recursive: true })
  .map(( sPath ) => path.join( sDirScratch, sPath ))
  .sort()
  .map(( sPath ) => (
    sPath + "\n" + (
      fs.statSync( sPath ).isFile()
        ? fs.readFileSync( sPath ).toString( "hex" )
        : ""
    )
  ));
const fyTarget = ( sName ) => fs.readFileSync( path.join( sDirTarget, sName ));
const fvsLineErr = ( aRun ) => aRun.sStderr.split( "\n" ).filter( Boolean );

const vtRolesBad = [
  [ "a roles directory that does not exist", () => (
    fs.rmSync( sDirRoles, { recursive: true, force: true })
  ), "roles" ],
  [ "a roles directory holding no role", () => {
    fs.rmSync( sDirRoles, { recursive: true, force: true });
    fWriteRoles({ "notes.txt": "x" });
  }, "roles" ],
  [ "a role text with no frontmatter", () => (
    fWriteRoles({ "gamma.md": "# Gamma\n" })
  ), "gamma" ],
  [ "a role missing only Codex metadata", () => fWriteRoles({
    "gamma.md": "# Gamma\n",
    "gamma.claude-frontmatter": "---\nname: gamma\n---\n"
  }), "gamma.md has no gamma.codex-frontmatter" ],
  [ "a role missing only Claude metadata", () => fWriteRoles({
    "gamma.md": "# Gamma\n",
    "gamma.codex-frontmatter": 'name = "gamma"\ndescription = "Gamma role"\n'
  }), "gamma.md has no gamma.claude-frontmatter" ],
  [ "a frontmatter with no role text", () => (
    fWriteRoles({ "delta.claude-frontmatter": "---\n---\n" })
  ), "delta" ]
];

const vsRecordBad = [
  "[]",
  "{ not json",
  JSON.stringify({ "alpha.md": "ABC" }),
  JSON.stringify({ "alpha.md": "A".repeat( 64 ) }),
  JSON.stringify({ "alpha.md": 7 })
];

afterAll(() => {
  fs.rmSync( sDirScratch, { recursive: true, force: true });
});

// @proves s-pfpvge
// @proves s-r9znne
// @proves s-7ul58j
// @proves s-77wdzb
/* {#ut-n2f1zp} */ test( "writes the requested bytes in its target directory", () => {
  fSetup();
  const sOther = path.join( sDirScratch, "outside.txt" );
  fs.writeFileSync( sOther, "leave me\n" );
  const sKeep = path.join( sDirTarget, "keep.txt" );
  fs.writeFileSync( sKeep, "keep me\n" );
  const nKeepMtimeBefore = fs.statSync( sKeep ).mtimeMs;
  const oAgentDir = new AgentDir( "agents", sDirScratch );
  const yContent = Buffer.from( "generated agent bytes\n" );

  expect( oAgentDir.fbWritten( "written.txt", yContent )).toBe( true );
  expect( fs.readFileSync( path.join( sDirTarget, "written.txt" )))
    .toEqual( yContent );
  expect( fs.readFileSync( path.join( sDirTarget, "keep.txt" ), "utf8" ))
    .toBe( "keep me\n" );
  expect( fs.statSync( sKeep ).mtimeMs ).toBe( nKeepMtimeBefore );
  expect( fs.readFileSync( sOther, "utf8" )).toBe( "leave me\n" );

  fs.mkdirSync( path.join( sDirTarget, "blocked.txt" ));
  expect( oAgentDir.fbWritten( "blocked.txt", yContent )).toBe( false );
  expect( fs.statSync( path.join( sDirTarget, "blocked.txt" )).isDirectory())
    .toBe( true );
  expect( fs.readFileSync( sOther, "utf8" )).toBe( "leave me\n" );
});

// @proves s-s0yl79
/* {#ut-p7ykfg} */ test( "checks names without changing targets and returns the first failure", () => {
  fSetup();
  const aDir = new AgentDir( "agents", sDirScratch );
  const sAlpha = path.join( sDirTarget, "alpha.md" );
  const sBeta = path.join( sDirTarget, "beta.md" );
  const sGamma = path.join( sDirTarget, "gamma.md" );
  const sMissingParent = "missing/child.txt";
  const sDangling = "dangling.txt";
  fs.writeFileSync( sAlpha, "existing alpha\n" );
  fs.mkdirSync( sBeta );
  fs.symlinkSync( "absent-target.txt", path.join( sDirTarget, sDangling ));

  expect( aDir.fsNameFailed([
    { sName: "alpha.md", y: Buffer.from( "alpha" ) },
    { sName: "beta.md", y: Buffer.from( "beta" ) },
    { sName: "gamma.md", y: Buffer.from( "gamma" ) }
  ])).toBe( "beta.md" );
  expect( fs.readFileSync( sAlpha, "utf8" )).toBe( "existing alpha\n" );
  expect( fs.existsSync( sGamma )).toBe( false );

  expect( aDir.fsNameFailed([{ sName: sMissingParent }]))
    .toBe( sMissingParent );
  expect( fs.existsSync( path.join( sDirTarget, "missing" ))).toBe( false );
  expect( aDir.fsNameFailed([{ sName: sDangling }])).toBe( sDangling );
  expect( fs.lstatSync( path.join( sDirTarget, sDangling )).isSymbolicLink())
    .toBe( true );
  fs.unlinkSync( path.join( sDirTarget, sDangling ));

  fs.rmdirSync( sBeta );
  expect( aDir.fsNameFailed([
    { sName: "alpha.md", y: Buffer.from( "alpha" ) },
    { sName: "beta.md", y: Buffer.from( "beta" ) }
  ])).toBeNull();
  expect( fs.existsSync( sBeta )).toBe( false );
});

// @proves s-xszaj3
/* {#ut-2qxw8v} */ test( "faArgsParsed rejects malformed and duplicate options and accepts each option once in any order", () => {
  const vaInvalid = [
    [ "extra" ],
    [ "--force", "--force" ],
    [ "--dir", "agents", "--dir", "agents" ],
    [ "--roles", "roles", "--roles", "roles" ],
    [ "--dir" ],
    [ "--roles" ],
    [ "--roles", "roles", "--dir" ],
    [ "--quiet" ]
  ];
  vaInvalid.forEach(( vsArg ) => {
    expect( faArgsParsed( vsArg, {} )).toBeNull();
  });
  expect( faArgsParsed(
    [ "--force", "--dir", "agents", "--roles", "roles" ], {}
  )).toEqual({ "--force": true, "--dir": "agents", "--roles": "roles" });
});

// @proves s-xszaj3
// @proves s-048ffy
/* {#ut-7egb8e} */ test( "agents-sync form rejects a repeated option before any work", () => {
  fSetup();
  const vsBefore = fvsScratchFile();
  let sStdout = "", sStderr = "";
  const cExit = fzMain(
    [ "--roles", "roles", "--roles", "other" ],
    sDirScratch,
    ( sText ) => { sStdout += sText; },
    ( sText ) => { sStderr += sText; },
    { HOME: sDirHome, CODEX_HOME: path.join( sDirHome, ".codex" ) }
  );
  expect( cExit ).toBe( 2 );
  expect( sStdout ).toBe( "" );
  expect( sStderr ).toBe( "usage: concord agents-sync [--dir <path>] [--roles <path>] [--force]\n" );
  expect( fvsScratchFile()).toEqual( vsBefore );
});

// @proves s-z7h1uz
/* {#ut-91u513} */ test( "the default roles directory and role metadata suffixes are stable", () => {
  expect( sDirRolesOwnFromCode ).toBe( path.join( sDirRepo, "roles" ));
  expect( sExtText ).toBe( ".md" );
  expect( sExtClaude ).toBe( ".claude-frontmatter" );
  expect( sExtCodex ).toBe( ".codex-frontmatter" );
});

// @proves s-jlo94e
// @proves s-ab1xqm
/* {#ut-j1vxsj} */ test( "faPlansForRole combines each tool's metadata with the role bytes", () => {
  fSetup();
  const aClaudeDir = { fyRead: () => Buffer.from( "existing Claude file" )};
  const aCodexDir = { fyRead: () => null };
  const vaPlan = faPlansForRole( sDirRoles, "alpha", aClaudeDir, aCodexDir );

  expect( vaPlan.map(( aPlan ) => [ aPlan.sRole, aPlan.sFormat, aPlan.sName ]))
    .toEqual([
      [ "alpha", "claude", "alpha.md" ],
      [ "alpha", "codex", "alpha.toml" ]
    ]);
  expect( vaPlan[ 0 ].yAgent ).toEqual( yAgentA );
  expect( vaPlan[ 1 ].yAgent ).toEqual( Buffer.concat([
    yCodexFrontA,
    Buffer.from(
      "developer_instructions = " + JSON.stringify( yTextA.toString( "utf8" ))
        + "\n", "utf8"
    )
  ]));
  expect( vaPlan[ 0 ].yOld ).toEqual( Buffer.from( "existing Claude file" ));
  expect( vaPlan[ 1 ].yOld ).toBeNull();
  expect( vaPlan[ 0 ].agentDir ).toBe( aClaudeDir );
  expect( vaPlan[ 1 ].agentDir ).toBe( aCodexDir );
});

// @proves s-jlo94e
/* {#ut-qcvasa} */ test( "Claude output is frontmatter followed by unchanged role bytes", () => {
  const yFrontmatter = Buffer.from( "---\nname: alpha\n---\n", "utf8" );
  const yRole = Buffer.from( "# Alpha\n\nbody\n", "utf8" );
  expect( fyClaudeAgent( yFrontmatter, yRole )).toEqual(
    Buffer.concat([ yFrontmatter, yRole ])
  );
});

// @proves s-z7h1uz
/* {#ut-q70vzt} */ test( "fvsStemForExt extracts stems from matching nonempty suffixes", () => {
  expect( fvsStemForExt([
    "alpha.md", "gamma.md.md", "notes.txt", ".md", "not-md"
  ], ".md" )).toEqual([ "alpha", "gamma.md" ]);
});

// @proves s-z7h1uz
/* {#ut-vhu50p} */ test( "faRolesFor returns sorted paired role names and ignores unrelated files", () => {
  fSetup();
  fWriteRoles({ "notes.txt": "not a role\n" });
  expect( faRolesFor( sDirRoles )).toEqual({
    vsRole: [ "alpha", "beta" ], sProblem: null
  });
});

// @proves s-z7h1uz
/* {#ut-ps9us0} */ test.each( vtRolesBad )( "faRolesFor rejects %s", ( sWhat, fBreak, sNeedle ) => {
  fSetup();
  fBreak();
  expect( faRolesFor( sDirRoles ).sProblem ).toContain( sNeedle );
});

// @proves s-npmw3x
// @proves s-048ffy
/* {#ut-naob6z} */ test( "fcRoleProblem reports one named pre-write error and returns 2", () => {
  const vsErr = [];
  expect( fcRoleProblem(
    { sProblem: "roles directory is incomplete" },
    ( sText ) => { vsErr.push( sText ); }
  )).toBe( 2 );
  expect( vsErr ).toEqual([ "agents-sync: roles directory is incomplete\n" ]);
  const vsNoErr = [];
  expect( fcRoleProblem(
    { sProblem: null }, ( sText ) => { vsNoErr.push( sText ); }
  )).toBeNull();
  expect( vsNoErr ).toEqual([]);
});

// @proves s-ua32e1
/* {#ut-c4w8mw} */ test( "failed-write diagnostic names the target and explains the required action", () => {
  const aAgentDir = new AgentDir( "agents", sDirScratch );
  expect( fsFailedWrite( aAgentDir, "alpha.md" )).toBe(
    "agents-sync: agents/alpha.md needed a write that could not be made; "
      + "run agents-sync where the target directory is writable\n"
  );
});

// @proves s-i1uuvg
/* {#ut-gfyyk4} */ test( "target-directory preparation creates missing paths and reports creation failures", () => {
  fSetup();
  const vaError = [];
  const aAgentDir = new AgentDir( "nested/agents", sDirScratch );
  expect( fcEnsureTargetDirectories([{ agentDir: aAgentDir }], ( s ) => (
    vaError.push( s )
  ))).toBe( 0 );
  expect( fs.statSync( aAgentDir.sDir ).isDirectory()).toBe( true );
  expect( vaError ).toEqual([]);

  const sBlocked = path.join( sDirScratch, "blocked" );
  fs.writeFileSync( sBlocked, "not a directory" );
  const aBlockedDir = new AgentDir( "blocked/agents", sDirScratch );
  expect( fcEnsureTargetDirectories([{ agentDir: aBlockedDir }], ( s ) => (
    vaError.push( s )
  ))).toBe( 3 );
  expect( vaError ).toEqual([
    "agents-sync: blocked/agents/. needed a write that could not be made; "
      + "run agents-sync where the target directory is writable\n"
  ]);
});

// @proves s-jmhct4
/* {#ut-3btwwb} */ test( "fsLine formats write state and target path", () => {
  const yAgent = Buffer.from( "generated\n" );
  const agentDir = new AgentDir( "agents", sDirScratch );
  expect( fsLine({ agentDir, sName: "alpha.md", yOld: null, yAgent }))
    .toBe( "wrote agents/alpha.md" );
  expect( fsLine({ agentDir, sName: "alpha.md", yOld: yAgent, yAgent }))
    .toBe( "unchanged agents/alpha.md" );
});

// @proves s-048ffy
// @proves s-0woned
/* {#ut-2hptmd} */ test.each( vsRecordBad )( "%s: one line naming the file, nothing written, exit 2", ( sRecord ) => {
  fSetup();
  fs.writeFileSync( sPathRecord, sRecord );
  const vsBefore = fvsScratchFile();
  const aRun = faRun( vsArgSync );
  expect( aRun.cExit ).toBe( 2 );
  expect( aRun.sStdout ).toBe( "" );
  expect( fvsLineErr( aRun )).toHaveLength( 1 );
  expect( aRun.sStderr ).toContain( sFileRecord );
  expect( aRun.sStderr ).toBe(
    "agents-sync: record file agents/" + sFileRecord
      + " is not one JSON object of SHA-256 hashes\n"
  );
  expect( fvsScratchFile()).toEqual( vsBefore );
});

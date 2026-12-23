"use strict";

const assert = require( "assert" );
const crypto = require( "crypto" );
const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const { faModuleDirectoryMigrationPlan, fzApplyModuleDirectoryMigration,
  fzAtomicText, sJournalPath, sMapPath } = require( "../scripts/module-directory-migration.js" );
const { fzMain } = require( "../scripts/concord-migrate.js" );

const fProject = ( vaModule, vaFile = []) => {
  const sBase = path.join( __dirname, "../../../tmp" );
  fs.mkdirSync( sBase, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sBase, "concord-module-migration-" ));
  fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
  vaModule.forEach(( a ) => fs.mkdirSync( path.join( sRoot, a.directory ), { recursive: true }));
  const aMap = { schema_version: 2, modules: vaModule, retired_modules: [],
    reviewed_external_dependencies: [] };
  fs.writeFileSync( path.join( sRoot, sMapPath ), JSON.stringify( aMap, null, 2 ) + "\n" );
  vaFile.forEach(( a ) => {
    const sPath = path.join( sRoot, a.path );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, a.text );
  });
  return { sRoot, aMap, fClean: () => fs.rmSync( sRoot, { recursive: true, force: true }) };
};
const fModule = ( id, name, directory ) => ({ id, name, purpose: "test module",
  directory, source_files: [], dependencies: [], retained: id });
const fHashId = ( sHex ) => "module-" + sHex.repeat( 16 ).slice( 0, 16 );
const fsHash = ( sText ) => crypto.createHash( "sha256" ).update( sText ).digest( "hex" );
const fWriteJournal = ( sRoot, aMap, aOverride = {}) => {
  const sMap = fs.readFileSync( path.join( sRoot, sMapPath ), "utf8" );
  const aJournal = {
    schema_version: 1, map_before_hash: fsHash( sMap ), moves: [], rewrites: [],
    compatibility_aliases: [], next_map: aMap, ...aOverride
  };
  fs.writeFileSync( path.join( sRoot, sJournalPath ), JSON.stringify( aJournal ));
  return aJournal;
};

describe( "semantic module-directory migration", () => {
  // @proves s-huhbqr
  // @proves s-hbiaw7
  // @proves s-udc6rw
  // @proves s-flv6y2
  /* {#ut-mdmig1} */ test( "plans readable roots and exact full and relative import rewrites", () => {
    const sOld = fHashId( "a" );
    const aProject = fProject([
      fModule( sOld, "Agent File Sync", "modules/" + sOld ),
      fModule( fHashId( "b" ), "Existing Module", "modules/existing-module" )
    ], [{ path: "modules/existing-module/run.js", text:
      `require("../../${sOld}/scripts/run.js");\n// modules/${sOld}/README.md\n`
        + `const target = path.join(__dirname, "modules", "${sOld}", "scripts");\n` },
    { path: `modules/${sOld}/specs/contract.md`, text:
      `Statement ids: complete\n\n{#s-abcdef <arch} ${"modules/" + sOld}/bin/run\n` }]);
    try {
      aProject.aMap.reviewed_external_dependencies = [{
        path: `modules/${sOld}/scripts/extension.js`
      }];
      aProject.aMap.pending_remediation = [{
        source_path: `modules/${sOld}/specs/obsolete.md`
      }];
      fs.writeFileSync( path.join( aProject.sRoot, sMapPath ),
        JSON.stringify( aProject.aMap, null, 2 ) + "\n" );
      const aPlan = faModuleDirectoryMigrationPlan( aProject.sRoot );
      expect( aPlan.vaIssue ).toEqual( [] );
      expect( aPlan.vaMove ).toEqual([{ id: sOld, from: "modules/" + sOld,
        to: "modules/agent-file-sync" }]);
      expect( aPlan.vaCompatibilityAlias ).toEqual([{ from: "modules/" + sOld,
        to: "modules/agent-file-sync" }]);
      expect( aPlan.vaRewrite.map(( a ) => a.path )).toContain( "modules/existing-module/run.js" );
      expect( aPlan.vaRewrite.map(( a ) => a.path )).not.toContain(
        `modules/${sOld}/specs/contract.md`
      );
      expect( aPlan.vaRewrite[ 0 ].after_text ).toContain( "../../agent-file-sync/scripts/run.js" );
      expect( aPlan.vaRewrite[ 0 ].after_text ).toContain( "modules/agent-file-sync/README.md" );
      expect( aPlan.vaRewrite[ 0 ].after_text ).toContain(
        'path.join(__dirname, "modules", "agent-file-sync", "scripts")'
      );
      expect( aPlan.aNextMap.modules[ 0 ].id ).toBe( sOld );
      expect( aPlan.aNextMap.modules[ 0 ].retained ).toBe( sOld );
      expect( aPlan.aNextMap.modules[ 1 ].directory ).toBe( "modules/existing-module" );
      expect( aPlan.aNextMap.reviewed_external_dependencies[ 0 ].path )
        .toBe( "modules/agent-file-sync/scripts/extension.js" );
      expect( aPlan.aNextMap.pending_remediation[ 0 ].source_path )
        .toBe( "modules/agent-file-sync/specs/obsolete.md" );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-nq7d9v
  // @proves s-3s61pu
  /* {#ut-mdmig2} */ test( "resolves name and occupied-root collisions with deterministic suffixes", () => {
    const sA = fHashId( "a" ), sB = fHashId( "b" );
    const aProject = fProject([
      fModule( sB, "Agent Sync", "modules/" + sB ),
      fModule( sA, "Agent-Sync", "modules/" + sA )
    ]);
    try {
      fs.mkdirSync( path.join( aProject.sRoot, "modules/agent-sync" ));
      const aPlan = faModuleDirectoryMigrationPlan( aProject.sRoot );
      expect( aPlan.vaIssue ).toEqual( [] );
      expect( aPlan.vaMove ).toEqual([
        { id: sA, from: "modules/" + sA, to: "modules/agent-sync-2" },
        { id: sB, from: "modules/" + sB, to: "modules/agent-sync-3" }
      ]);
    }
    finally { aProject.fClean(); }
  });

  // @proves s-ucx1vq
  /* {#ut-mdmig3} */ test( "refuses the whole plan when a source root is missing or unsafe", () => {
    const sId = fHashId( "c" );
    const aProject = fProject([ fModule( sId, "Missing Module", "modules/" + sId ) ]);
    try {
      fs.rmSync( path.join( aProject.sRoot, "modules", sId ), { recursive: true });
      const sMapBefore = fs.readFileSync( path.join( aProject.sRoot, sMapPath ), "utf8" );
      const aPlan = faModuleDirectoryMigrationPlan( aProject.sRoot );
      expect( aPlan.vaIssue.map(( a ) => a.code )).toContain( "missing-module-root" );
      expect( fs.readFileSync( path.join( aProject.sRoot, sMapPath ), "utf8" )).toBe( sMapBefore );
      expect( fs.existsSync( path.join( aProject.sRoot, sJournalPath ))).toBe( false );
      const aUnsafeMap = { ...aProject.aMap, modules: [{
        ...aProject.aMap.modules[ 0 ], directory: "../" + sId
      }] };
      fs.writeFileSync( path.join( aProject.sRoot, sMapPath ), JSON.stringify( aUnsafeMap ));
      const aUnsafePlan = faModuleDirectoryMigrationPlan( aProject.sRoot );
      expect( aUnsafePlan.vaIssue.map(( a ) => a.code )).toContain( "unsafe-module-root" );
      expect( fs.existsSync( path.join( aProject.sRoot, sJournalPath ))).toBe( false );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-ucx1vq
  // @proves s-flv6y2
  /* {#ut-mdmig4} */ test( "reports dynamically assembled path references as ambiguous", () => {
    const sId = fHashId( "d" );
    const aProject = fProject([ fModule( sId, "Dynamic Ref", "modules/" + sId ) ], [
      { path: "modules/" + sId + "/source.js", text:
        `const target = path.join(__dirname, moduleId || "${sId}", "src");\n` }
    ]);
    try {
      const aPlan = faModuleDirectoryMigrationPlan( aProject.sRoot );
      expect( aPlan.vaIssue.map(( a ) => a.code )).toContain( "ambiguous-path-reference" );
      expect( fs.existsSync( path.join( aProject.sRoot, sId ))).toBe( false );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-hbiaw7
  // @proves s-23cgf3
  // @proves s-2mw9tf
  // @proves s-udc6rw
  /* {#it-mdmg14} */ test( "applies directory and path changes while preserving map identities and source content", () => {
    const sId = fHashId( "e" ), sOtherId = fHashId( "7" );
    const sText = `require("../../${sId}/src/entry.js");\n`;
    const sImmutable = `Statement ids: complete\n\n{#s-abcdef <arch} modules/${sId}/bin/concord\n`;
    const aProject = fProject([
      fModule( sId, "Project Index", "modules/" + sId ),
      fModule( sOtherId, "Artifact Model", "modules/" + sOtherId )
    ], [
      { path: `modules/${sId}/specs/path.md`, text: sImmutable },
      { path: "modules/" + sId + "/src/entry.js",
        text: `const other = require("../../${sOtherId}/src/other.js");\nmodule.exports = 7;\n` },
      { path: "tools/entry.js", text: sText }
    ]);
    fs.chmodSync( path.join( aProject.sRoot, "tools/entry.js" ), 0o755 );
    let sOut = "", sErr = "";
    try {
      const nExit = fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; });
      expect( nExit ).toBe( 0 );
      expect( sErr ).toBe( "" );
      expect( fs.existsSync( path.join( aProject.sRoot, "modules/project-index/src/entry.js" ))).toBe( true );
      const sAlias = path.join( aProject.sRoot, "modules/" + sId );
      expect( fs.lstatSync( sAlias ).isSymbolicLink()).toBe( true );
      expect( fs.readFileSync( path.join( sAlias, "specs/path.md" ), "utf8" )).toBe( sImmutable );
      expect( fs.statSync( path.join( aProject.sRoot, "tools/entry.js" )).mode & 0o777 )
        .toBe( 0o755 );
      expect( fs.readFileSync( path.join( aProject.sRoot, "tools/entry.js" ), "utf8" ))
        .toBe( "require(\"../../project-index/src/entry.js\");\n" );
      expect( fs.readFileSync( path.join( aProject.sRoot,
        "modules/project-index/src/entry.js" ), "utf8" ))
        .toBe( 'const other = require("../../artifact-model/src/other.js");\nmodule.exports = 7;\n' );
      const aNext = JSON.parse( fs.readFileSync( path.join( aProject.sRoot, sMapPath ), "utf8" ));
      expect( aNext.modules[ 0 ].id ).toBe( sId );
      expect( aNext.modules[ 0 ].directory ).toBe( "modules/project-index" );
      expect( aNext.modules[ 0 ].retained ).toBe( sId );
      expect( fs.readFileSync( path.join( aProject.sRoot, "modules/project-index/src/entry.js" ), "utf8" ))
        .toBe( 'const other = require("../../artifact-model/src/other.js");\nmodule.exports = 7;\n' );
      expect( fs.existsSync( path.join( aProject.sRoot, sJournalPath ))).toBe( false );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-2mw9tf
  /* {#ut-mdmig5} */ test( "atomic text replacement preserves an existing file's permission bits", () => {
    const sBase = path.join( __dirname, "../../../tmp" );
    fs.mkdirSync( sBase, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sBase, "concord-atomic-mode-" ));
    try {
      const sTarget = path.join( sRoot, "atomic-mode.txt" );
      fs.writeFileSync( sTarget, "before\n" );
      fs.chmodSync( sTarget, 0o755 );
      fzAtomicText( sTarget, "after\n" );
      expect( fs.readFileSync( sTarget, "utf8" )).toBe( "after\n" );
      expect( fs.statSync( sTarget ).mode & 0o777 ).toBe( 0o755 );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-udc6rw
  /* {#ut-mdm14a} */ test( "migration keeps immutable old-root paths resolvable after the move", () => {
    const sId = fHashId( "0" );
    const sOldRoot = "modules/" + sId;
    const aProject = fProject([ fModule( sId, "Immutable Paths", sOldRoot ) ], [
      { path: sOldRoot + "/spec/legacy-path.md",
        text: `Statement ids: complete\n\n{#s-abcdef <arch} ${sOldRoot}/bin/tool\n` }
    ]);
    let sOut = "", sErr = "";
    try {
      expect( fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 0 );
      expect( fs.lstatSync( path.join( aProject.sRoot, sOldRoot )).isSymbolicLink())
        .toBe( true );
      expect( fs.existsSync( path.join( aProject.sRoot, sOldRoot, "spec/legacy-path.md" )))
        .toBe( true );
      expect( sErr ).toBe( "" );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-ar3hig
  // @proves s-23cgf3
  /* {#ut-mdmig6} */ test( "resumes an interrupted multi-root migration from its journal", () => {
    const sA = fHashId( "1" ), sB = fHashId( "2" );
    const aProject = fProject([
      fModule( sA, "Agent Sync", "modules/" + sA ),
      fModule( sB, "Tool Setup", "modules/" + sB )
    ]);
    let bFailed = false, sOut = "", sErr = "";
    try {
      const nFirst = fzApplyModuleDirectoryMigration( aProject.sRoot,
        () => {}, ( s ) => { sErr += s; }, { renameSync: ( sFrom, sTo ) => {
          if( !bFailed && sFrom.endsWith( sB ) && sTo.endsWith( "tool-setup" )){
            bFailed = true; throw new Error( "injected interruption" );
          }
          fs.renameSync( sFrom, sTo );
        }});
      expect( nFirst ).toBe( 2 );
      expect( fs.existsSync( path.join( aProject.sRoot, sJournalPath ))).toBe( true );
      sErr = "";
      const nResume = fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; });
      expect( nResume ).toBe( 0 );
      expect( sErr ).toBe( "" );
      expect( fs.existsSync( path.join( aProject.sRoot, "modules/agent-sync" ))).toBe( true );
      expect( fs.existsSync( path.join( aProject.sRoot, "modules/tool-setup" ))).toBe( true );
      expect( fs.existsSync( path.join( aProject.sRoot, sJournalPath ))).toBe( false );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-hbiaw7
  // @proves s-flv6y2
  /* {#ut-mdmig7} */ test( "plans no file edits for projects with no hash-named roots", () => {
    const aProject = fProject([ fModule( fHashId( "f" ), "Readable Name", "modules/readable-name" ) ]);
    try {
      const aPlan = faModuleDirectoryMigrationPlan( aProject.sRoot );
      expect( aPlan.bNoop ).toBe( true );
      expect( aPlan.vaMove ).toEqual( [] );
      expect( aPlan.vaRewrite ).toEqual( [] );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-huhbqr
  // @proves s-hbiaw7
  // @proves s-23cgf3
  /* {#ut-mdmig8} */ test( "migrate command previews by default and applies only with --apply", () => {
    const sId = fHashId( "9" );
    const aProject = fProject([ fModule( sId, "Command Preview", "modules/" + sId ) ], [
      { path: "tools/reference.js", text: `require("../modules/${sId}/entry.js");\n` }
    ]);
    let sOut = "", sErr = "";
    try {
      assert.strictEqual( fzMain([ "--module-directories" ], aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }), 0 );
      assert.deepStrictEqual( JSON.parse( sOut ).moves, [{ id: sId,
        from: "modules/" + sId, to: "modules/command-preview" }]);
      assert.strictEqual( fs.existsSync( path.join( aProject.sRoot, "modules/command-preview" )), false );
      sOut = "";
      assert.strictEqual( fzMain([ "--module-directories", "--apply" ], aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }), 0 );
      assert.match( sOut, /moved 1 roots/ );
      assert.strictEqual( fs.existsSync( path.join( aProject.sRoot, "modules/command-preview" )), true );
      assert.strictEqual( sErr, "" );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-ucx1vq
  // @proves s-huhbqr
  // @proves s-23cgf3
  /* {#it-mdmg09} */ test( "rejects missing, malformed, unsafe, and non-directory migration roots", () => {
    const sId = fHashId( "8" );
    const aProject = fProject([ fModule( sId, "Safe Module", "modules/" + sId ) ]);
    let sOut = "", sErr = "";
    try {
      fs.unlinkSync( path.join( aProject.sRoot, sMapPath ));
      expect( faModuleDirectoryMigrationPlan( aProject.sRoot ).vaIssue[ 0 ].code )
        .toBe( "module-map-missing" );

      fs.writeFileSync( path.join( aProject.sRoot, sMapPath ), "{" );
      expect( faModuleDirectoryMigrationPlan( aProject.sRoot ).vaIssue[ 0 ].code )
        .toBe( "module-map-read" );

      fs.writeFileSync( path.join( aProject.sRoot, sMapPath ),
        JSON.stringify({ schema_version: 1, modules: [] }) );
      expect( faModuleDirectoryMigrationPlan( aProject.sRoot ).vaIssue[ 0 ].code )
        .toBe( "module-map-shape" );

      fs.writeFileSync( path.join( aProject.sRoot, sMapPath ),
        JSON.stringify( aProject.aMap ));
      expect( faModuleDirectoryMigrationPlan( aProject.sRoot, {
        readdirSync: () => { throw new Error( "directory denied" ); }
      }).vaIssue.map(( a ) => a.code )).toContain( "path-scan" );
      const sUnreadable = path.join( aProject.sRoot, "README.md" );
      fs.writeFileSync( sUnreadable, "A path that the scan cannot read.\n" );
      expect( faModuleDirectoryMigrationPlan( aProject.sRoot, {
        readFileSync: ( sPath, ...vaArg ) => {
          if( sPath === sUnreadable ){ throw new Error( "file denied" ); }
          return fs.readFileSync( sPath, ...vaArg );
        }
      }).vaIssue.map(( a ) => a.code )).toContain( "path-read" );

      const aBadNameMap = { ...aProject.aMap, modules: [{
        ...aProject.aMap.modules[ 0 ], name: "../unsafe"
      }] };
      fs.writeFileSync( path.join( aProject.sRoot, sMapPath ), JSON.stringify( aBadNameMap ));
      expect( faModuleDirectoryMigrationPlan( aProject.sRoot ).vaIssue[ 0 ].code )
        .toBe( "module-name-slug" );
      sErr = "";
      expect( fzMain([ "--module-directories" ], aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toContain( "module-name-slug" );

      fs.writeFileSync( path.join( aProject.sRoot, sMapPath ),
        JSON.stringify( aProject.aMap ));
      const sModuleRoot = path.join( aProject.sRoot, "modules", sId );
      fs.rmSync( sModuleRoot, { recursive: true, force: true });
      fs.mkdirSync( path.join( aProject.sRoot, "modules", "target" ));
      fs.symlinkSync( "target", sModuleRoot, "dir" );
      expect( faModuleDirectoryMigrationPlan( aProject.sRoot ).vaIssue[ 0 ].code )
        .toBe( "unsafe-module-root" );

      fs.unlinkSync( sModuleRoot );
      fs.writeFileSync( sModuleRoot, "not a directory" );
      expect( faModuleDirectoryMigrationPlan( aProject.sRoot ).vaIssue[ 0 ].code )
        .toBe( "missing-module-root" );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-huhbqr
  // @proves s-hbiaw7
  /* {#it-mdmg10} */ test( "rejects malformed migration options and reports an already-readable map as a no-op", () => {
    const aProject = fProject([ fModule( fHashId( "6" ), "Readable Module",
      "modules/readable-module" ) ]);
    let sOut = "", sErr = "";
    try {
      expect( fzMain([ "--module-directories", "--unexpected" ], aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toMatch( /usage: concord migrate/u );
      sErr = "";
      expect( fzMain([ "--module-directories", "--apply", "extra" ], aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toMatch( /usage: concord migrate/u );
      sErr = "";
      expect( fzMain([ "--module-directories" ], aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 0 );
      expect( sOut ).toMatch( /no hash-named module roots/u );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-huhbqr
  // @proves s-hbiaw7
  // @proves s-23cgf3
  /* {#it-mdmg11} */ test( "refuses invalid or unreadable resume journals and plans before writing", () => {
    const sId = fHashId( "4" );
    const aProject = fProject([ fModule( sId, "Journal Module", "modules/" + sId ) ]);
    let sOut = "", sErr = "";
    try {
      const sJournal = path.join( aProject.sRoot, sJournalPath );
      fs.writeFileSync( sJournal, "{" );
      expect( fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toContain( "unreadable journal" );

      sErr = "";
      fs.writeFileSync( sJournal, JSON.stringify({ schema_version: 1, moves: [] }) );
      expect( fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toContain( "invalid journal" );

      fs.unlinkSync( sJournal );
      const aBadMap = { ...aProject.aMap, modules: [{
        ...aProject.aMap.modules[ 0 ], name: "../invalid"
      }] };
      fs.writeFileSync( path.join( aProject.sRoot, sMapPath ), JSON.stringify( aBadMap ));
      sErr = "";
      expect( fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toContain( "module-name-slug" );
      expect( fs.existsSync( sJournal )).toBe( false );

      const aReadable = fProject([ fModule( fHashId( "5" ), "Already Readable",
        "modules/already-readable" ) ]);
      try {
        expect( fzApplyModuleDirectoryMigration( aReadable.sRoot,
          ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 0 );
      } finally { aReadable.fClean(); }
    }
    finally { aProject.fClean(); }
  });

  // @proves s-huhbqr
  // @proves s-23cgf3
  /* {#it-mdmg12} */ test( "refuses ambiguous moves and occupied immutable aliases without changing the map", () => {
    const sId = fHashId( "3" );
    const aProject = fProject([ fModule( sId, "Journal Module", "modules/" + sId ) ]);
    let sOut = "", sErr = "";
    try {
      const sFrom = "modules/" + sId, sTo = "modules/journal-module";
      fs.mkdirSync( path.join( aProject.sRoot, sTo ), { recursive: true });
      fWriteJournal( aProject.sRoot, aProject.aMap, {
        moves: [{ id: sId, from: sFrom, to: sTo }],
        compatibility_aliases: [{ from: "modules/other", to: "modules/other" }]
      });
      expect( fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toContain( "directory move" );

      fs.rmSync( path.join( aProject.sRoot, sFrom ), { recursive: true, force: true });
      fs.rmSync( path.join( aProject.sRoot, sTo ), { recursive: true, force: true });
      fWriteJournal( aProject.sRoot, aProject.aMap, {
        moves: [{ id: sId, from: sFrom, to: sTo }]
      });
      sErr = "";
      expect( fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toContain( "directory move" );

      fs.mkdirSync( path.join( aProject.sRoot, sFrom ), { recursive: true });
      fs.mkdirSync( path.join( aProject.sRoot, sTo ), { recursive: true });
      fWriteJournal( aProject.sRoot, aProject.aMap, {
        compatibility_aliases: [{ from: sFrom, to: sTo }]
      });
      sErr = "";
      expect( fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toContain( "compatibility alias" );
    }
    finally { aProject.fClean(); }
  });

  // @proves s-2mw9tf
  // @proves s-ar3hig
  /* {#it-mdmg13} */ test( "does not overwrite files or the module map changed after journaling", () => {
    const sId = fHashId( "2" );
    const aProject = fProject([ fModule( sId, "Journal Module", "modules/" + sId ) ]);
    let sOut = "", sErr = "";
    try {
      const sRef = path.join( aProject.sRoot, "reference.js" );
      const sBefore = "require(\"old\");\n";
      const sAfter = "require(\"new\");\n";
      fs.writeFileSync( sRef, sBefore );
      fWriteJournal( aProject.sRoot, aProject.aMap, {
        rewrites: [{ path: "reference.js", before_hash: fsHash( sBefore ),
          after_hash: fsHash( sAfter ), after_text: sAfter }]
      });
      fs.writeFileSync( sRef, "changed after plan\n" );
      expect( fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toContain( "changed after migration began" );

      const sMapBefore = fs.readFileSync( path.join( aProject.sRoot, sMapPath ), "utf8" );
      const aNextMap = structuredClone( aProject.aMap );
      aNextMap.modules[ 0 ].name = "Changed in journal";
      fWriteJournal( aProject.sRoot, aNextMap );
      fs.writeFileSync( path.join( aProject.sRoot, sMapPath ), "{}\n" );
      sErr = "";
      expect( fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; })).toBe( 2 );
      expect( sErr ).toContain( sMapPath + " changed after migration began" );
      expect( fs.readFileSync( path.join( aProject.sRoot, sMapPath ), "utf8" )).toBe( "{}\n" );
      expect( sMapBefore ).not.toBe( "{}\n" );

      fs.unlinkSync( path.join( aProject.sRoot, sJournalPath ));
      fs.writeFileSync( path.join( aProject.sRoot, sMapPath ),
        JSON.stringify( aProject.aMap, null, 2 ) + "\n" );
      sErr = "";
      const nWriteFailure = fzApplyModuleDirectoryMigration( aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
          writeFileSync: () => { throw new Error( "disk full" ); },
          unlinkSync: () => {}
        });
      expect( nWriteFailure ).toBe( 2 );
      expect( sErr ).toContain( "cannot write journal" );
    }
    finally { aProject.fClean(); }
  });
});

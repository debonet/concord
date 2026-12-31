"use strict";

const fs = require( "node:fs" );
const path = require( "node:path" );
const { ConfigReader, faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-parcfg
// @proves s-parsaf
/* {#ut-mpar01} */ test( "module parent directories default and reject unsafe lists", () => {
  const aDefault = faConfigForText( fsConcordJson({}));
  expect( aDefault.aConfig.dirs_module_parent ).toEqual([ "modules" ]);

  const aValid = faConfigForText( fsConcordJson({
    module_parent_directories: [ "packages", "themes/custom" ]
  }));
  expect( aValid.sProblem ).toBeNull();
  expect( aValid.aConfig.dirs_module_parent )
    .toEqual([ "packages", "themes/custom" ]);

  [ [], [ "modules", "modules" ], [ "../outside" ], [ "/outside" ],
    [ "modules/./other" ] ].forEach(( vaPath ) => {
    const aInvalid = faConfigForText( fsConcordJson({
      module_parent_directories: vaPath
    }));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toContain( "module_parent_directories" );
  });
});

// @proves s-parsaf
/* {#ut-7kstxo} */ test( "configured module parents must resolve to directories inside the project", () => {
  const sDirTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sDirTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sDirTmp, "concord-module-parent-config-" ));
  const sOutside = fs.mkdtempSync( path.join( sDirTmp, "concord-module-parent-outside-" ));
  const fWriteConfig = ( vsParent ) => {
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, "concord.json" ),
      fsConcordJson({ module_parent_directories: vsParent }) );
  };
  const fReadProblem = () => new ConfigReader( sRoot ).faConfig().sProblem;
  try {
    fs.writeFileSync( path.join( sRoot, "not-directory" ), "file" );
    fWriteConfig([ "not-directory/child" ]);
    expect( fReadProblem()).toContain( "component is not a directory" );

    fs.symlinkSync( sOutside, path.join( sRoot, "outside-link" ), "dir" );
    fWriteConfig([ "outside-link/child" ]);
    expect( fReadProblem()).toContain( "resolves outside the project root" );

    fs.mkdirSync( path.join( sRoot, "unresolvable" ));
    fWriteConfig([ "unresolvable/child" ]);
    const fRealpathSync = fs.realpathSync;
    const aRealpathSpy = jest.spyOn( fs, "realpathSync" ).mockImplementation(( sPath, ...vaArg ) => {
      if( path.resolve( String( sPath )) === path.join( sRoot, "unresolvable" )){
        throw new Error( "fixture realpath failure" );
      }
      return fRealpathSync( sPath, ...vaArg );
    });
    try { expect( fReadProblem()).toContain( "entry is not resolvable" ); }
    finally { aRealpathSpy.mockRestore(); }

    fs.mkdirSync( path.join( sRoot, "stat-error" ));
    fWriteConfig([ "stat-error/child" ]);
    const fStatSync = fs.statSync;
    const aStatSpy = jest.spyOn( fs, "statSync" ).mockImplementation(( sPath, ...vaArg ) => {
      if( path.resolve( String( sPath )) === path.join( sRoot, "stat-error" )){
        throw new Error( "fixture stat failure" );
      }
      return fStatSync( sPath, ...vaArg );
    });
    try { expect( fReadProblem()).toContain( "component is not a directory" ); }
    finally { aStatSpy.mockRestore(); }

    fWriteConfig([ "modules" ]);
    const fRootRealpathSync = fs.realpathSync;
    const aRootRealpathSpy = jest.spyOn( fs, "realpathSync" ).mockImplementation(( sPath, ...vaArg ) => {
      if( path.resolve( String( sPath )) === sRoot ){
        throw new Error( "fixture root realpath failure" );
      }
      return fRootRealpathSync( sPath, ...vaArg );
    });
    try { expect( fReadProblem()).toContain( "project root cannot be resolved" ); }
    finally { aRootRealpathSpy.mockRestore(); }
  }
  finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
    fs.rmSync( sOutside, { recursive: true, force: true });
  }
});

// @proves s-parsaf
/* {#ut-ebnt1a} */ test( "module parent location checks reject unresolved, escaping, and non-directory paths", () => {
  const fs = require( "node:fs" );
  const path = require( "node:path" );
  const { ConfigReader } = require( "../scripts/concord-config.js" );
  const sDirTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sDirTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sDirTmp, "concord-module-parent-helper-" ));
  const sOutside = fs.mkdtempSync( path.join( sDirTmp, "concord-module-parent-helper-outside-" ));
  try {
    fs.writeFileSync( path.join( sRoot, "not-directory" ), "file" );
    expect( new ConfigReader( sRoot ).fsProblemModuleParentLocations(
      sRoot, [ "not-directory/child" ]
    )).toContain( "component is not a directory" );

    fs.symlinkSync( sOutside, path.join( sRoot, "outside-link" ), "dir" );
    expect( new ConfigReader( sRoot ).fsProblemModuleParentLocations(
      sRoot, [ "outside-link/child" ]
    )).toContain( "resolves outside the project root" );

    fs.mkdirSync( path.join( sRoot, "unresolvable" ));
    const fRealpathSync = fs.realpathSync;
    const aRealpathSpy = jest.spyOn( fs, "realpathSync" ).mockImplementation(( sPath, ...vaArg ) => {
      if( path.resolve( String( sPath )) === path.join( sRoot, "unresolvable" )){
        throw new Error( "fixture realpath failure" );
      }
      return fRealpathSync( sPath, ...vaArg );
    });
    try{
      expect( new ConfigReader( sRoot ).fsProblemModuleParentLocations(
        sRoot, [ "unresolvable/child" ]
      )).toContain( "entry is not resolvable" );
    } finally { aRealpathSpy.mockRestore(); }

    const aRootRealpathSpy = jest.spyOn( fs, "realpathSync" ).mockImplementation(( sPath, ...vaArg ) => {
      if( path.resolve( String( sPath )) === sRoot ){
        throw new Error( "fixture root realpath failure" );
      }
      return fRealpathSync( sPath, ...vaArg );
    });
    try{
      expect( new ConfigReader( sRoot ).fsProblemModuleParentLocations(
        sRoot, [ "modules" ]
      )).toContain( "project root cannot be resolved" );
    } finally { aRootRealpathSpy.mockRestore(); }
  }
  finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
    fs.rmSync( sOutside, { recursive: true, force: true });
  }
});

// @proves s-p0hy2x
/* {#ut-z4lbou} */ test( "configured test paths must stay project-relative", () => {
  const aValid = faConfigForText( fsConcordJson({
    test_directories: [ "checks/unit" ],
    test_files: [ "checks/unit/example.test.js" ]
  }));
  expect( aValid.sProblem ).toBeNull();

  [
    [ "absolute directory", { test_directories: [ "/outside/tests" ]}, "test_directories" ],
    [ "Windows absolute file", { test_files: [ "C:\\outside\\test.js" ]}, "test_files" ],
    [ "parent directory segment", { test_directories: [ "checks/../outside" ]}, "test_directories" ],
    [ "escaping file path", { test_files: [ "../outside.test.js" ]}, "test_files" ],
    [ "backslash file path", { test_files: [ "checks\\test.js" ]}, "test_files" ]
  ].forEach(([ _sCase, aOverride, sMember ]) => {
    const aInvalid = faConfigForText( fsConcordJson( aOverride ));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toContain( sMember );
  });
});

// @proves s-4e02kl
/* {#ut-a8tp0r} */ test( "test_directories dot paths normalize to the project root", () => {
  [ ".", "./" ].forEach(( sPath ) => {
    const aConfig = faConfigForText( fsConcordJson({
      test_directories: [ sPath ]
    }));
    expect( aConfig.sProblem ).toBeNull();
    expect( aConfig.aConfig.vsDirTest ).toEqual([ "." ]);
  });
});

// @proves s-ucd6ya
/* {#ut-i33vyo} */ test( "explicit test_directories replace suite directories and default to them when absent", () => {
  const aExplicit = faConfigForText( fsConcordJson({
    test_directories: [ "checks/unit" ],
    suites: [ { name: "root", directories: [ "test" ]} ]
  }));
  expect( aExplicit.aConfig.vsDirTest ).toEqual([ "checks/unit" ]);

  const aDefault = faConfigForText( fsConcordJson({
    suites: [ { name: "root", directories: [ "test" ]} ]
  }));
  expect( aDefault.aConfig.vsDirTest ).toEqual([ "test" ]);
});

// @proves s-np5ty8
/* {#ut-r6dyqc} */ test( "equal canonical and legacy config keys are rejected", () => {
  const aConfig = faConfigForText( JSON.stringify({
    name: "Concord",
    sName: "Concord",
    spec_directories: [ "specs" ],
    read_directories: [ "specs" ],
    languages: [ "javascript" ],
    suites: [ { name: "root", directories: [ "test" ]} ]
  }));

  expect( aConfig.aConfig ).toBeNull();
  expect( aConfig.sProblem )
    .toBe( "concord.json: name conflicts with legacy key sName" );
});

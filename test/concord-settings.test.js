"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  fsConcordJson
} = require( "./concord-fixture.js" );
const {
  ConfigReader, faConfigForText
} = require( "../scripts/concord-config.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "concord-settings-unit-" + process.pid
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

const fsRepoText = ( sPathRel ) => fs.readFileSync(
  path.join( sDirRepo, sPathRel ), "utf8"
);

const reRequire = /require\(\s*"([^".][^"]*)"\s*\)/g;
const asBuiltin = new Set( require( "module" ).builtinModules );

const fsPackageForRequest = ( sRequest ) => {
  const vsPart = sRequest.split( "/" );
  return sRequest.startsWith( "@" )
    ? vsPart.slice( 0, 2 ).join( "/" )
    : vsPart[ 0 ];
};

afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));

// @proves s-pwo03p
/* {#ut-8exs4r} */ test( "observations_file is optional and accepts a project-relative path", () => {
  const aAbsent = faConfigForText( JSON.stringify({
    ...aConfigReadable, observations_file: undefined
  }));
  expect( aAbsent.sProblem ).toBeNull();
  expect( aAbsent.aConfig.sPathObservations ).toBeUndefined();

  const aPresent = faConfigForText( JSON.stringify({
    ...aConfigReadable, observations_file: "notes/observations.md"
  }));
  expect( aPresent.sProblem ).toBeNull();
  expect( aPresent.aConfig.sPathObservations ).toBe( "notes/observations.md" );
});

// @proves s-ulp42m
// @proves s-tafb01
// @proves s-36656r
/* {#ut-53erx9} */ test( "the settings reader writes one warning for each legacy key", () => {
  fWriteTree({
    "concord.json": JSON.stringify({
      ...aConfigReadable, name: undefined, sName: "Fixture",
      dirs_specs: [ "specs" ]
    }),
    "specs/a.md": ""
  });
  const writeErr = jest.spyOn( process.stderr, "write" )
    .mockImplementation(() => true);
  let aRead, vaWarning;
  try{
    aRead = new ConfigReader( sDirFixture ).faConfig();
    vaWarning = writeErr.mock.calls.map(([ sText ]) => sText);
  }
  finally{ writeErr.mockRestore();}

  expect( aRead.sProblem ).toBeNull();
  expect( vaWarning ).toEqual([
    "concord.json: sName is deprecated; use name "
      + "(see specs/concord-process.md#the-settings-file)\n",
    "concord.json: dirs_specs is deprecated; use spec_directories "
      + "(see specs/concord-process.md#the-settings-file)\n"
  ]);
});

// @proves s-heb3sm
/* {#ut-85mmuh} */ test( "guidance directory schema accepts only project-relative directory patterns", () => {
  expect( faConfigForText( fsConcordJson({
    guidance_directories: [ "guidance/team", "guidance/*" ]
  })).aConfig ).not.toBeNull();

  [ [ "../guidance" ], [ "guidance/**" ], [ "/guidance" ] ].forEach(( vsPaths ) => {
    expect( faConfigForText( fsConcordJson({ guidance_directories: vsPaths }))
      .aConfig ).toBeNull();
  });
});

// @proves s-heb3sm
/* {#ut-ysxrr3} */ test( "guidance directory configuration requires existing literal directories", () => {
  fWriteTree({
    "concord.json": fsConcordJson({ guidance_directories: [ "guidance/team" ]}),
    "guidance/team/.keep": ""
  });
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem ).toBeNull();

  fWriteTree({
    "concord.json": fsConcordJson({ guidance_directories: [ "guidance/*" ]}),
    "guidance/team/.keep": ""
  });
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem ).toBeNull();

  fWriteTree({
    "concord.json": fsConcordJson({ guidance_directories: [ "guidance/*" ]})
  });
  expect( new ConfigReader( sDirFixture ).faConfig().sProblem ).toBeNull();

  fWriteTree({
    "concord.json": fsConcordJson({ guidance_directories: [ "guidance/missing" ]})
  });
  const aMissing = new ConfigReader( sDirFixture ).faConfig();
  expect( aMissing.aConfig ).toBeNull();
  expect( aMissing.sProblem ).toContain(
    "guidance_directories literal pattern does not name an existing directory"
  );
});

// @proves s-sj3jyi
/* {#ut-oxg75p} */ test( "ConfigReader does not read additional guidance when the setting is absent", () => {
  fWriteTree({ "concord.json": fsConcordJson() });

  const aConfig = new ConfigReader( sDirFixture ).faConfig();

  expect( aConfig.sProblem ).toBeNull();
  expect( aConfig.aConfig.dirs_guidance ).toEqual([]);
});

// @proves s-se75my
// @proves s-toyshz
/* {#ut-4cqr6c} */ test( "spec_directories requires literal paths to exist but allows unmatched globs", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson({ spec_directories: [ "missing" ]})
  });
  const aMissing = new ConfigReader( sDirFixture ).faConfig();
  expect( aMissing.aConfig ).toBeNull();
  expect( aMissing.sProblem ).toContain(
    "spec_directories literal pattern does not name an existing directory"
  );

  fWriteTree({
    "concord.json": fsReadableConcordJson({
      spec_directories: [ "packages/*/specs" ]
    })
  });
  const aGlob = new ConfigReader( sDirFixture ).faConfig();
  expect( aGlob.sProblem ).toBeNull();
  expect( aGlob.aConfig ).not.toBeNull();
});

// @proves s-f8wslg
/* {#ut-g1at12} */ test( "test_directories is optional but, when present, must be a non-empty directory list", () => {
  const aAbsent = faConfigForText( fsConcordJson({}));
  expect( aAbsent.sProblem ).toBeNull();

  const aValid = faConfigForText( fsConcordJson({
    test_directories: [ "./", "checks" ]
  }));
  expect( aValid.sProblem ).toBeNull();
  expect( aValid.aConfig.vsDirTest ).toEqual([ ".", "checks" ]);

  [ [], "test" ].forEach(( vInput ) => {
    const aInvalid = faConfigForText( fsConcordJson({
      test_directories: vInput
    }));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toContain( "test_directories" );
  });
});

// @proves s-hm6w7v
/* {#ut-ppvkjo} */ test( "a listed test directory must exist", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson({
      test_directories: [ "missing-tests" ]
    })
  });
  const aRead = new ConfigReader( sDirFixture ).faConfig();
  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toContain( "missing-tests" );
});

// @proves s-hm6w7v
/* {#ut-evq9tu} */ test( "a listed test file must exist", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson({
      test_files: [ "test/missing.test.js" ]
    })
  });
  const aRead = new ConfigReader( sDirFixture ).faConfig();
  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toContain( "test/missing.test.js" );
});

// @proves s-hm6w7v
/* {#ut-y4u72f} */ test( "a listed test file must use a configured language", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson({
      test_files: [ "test/not-a-test.txt" ]
    }),
    "test/not-a-test.txt": "not a configured test language\n"
  });
  const aRead = new ConfigReader( sDirFixture ).faConfig();
  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toContain( "test/not-a-test.txt" );
});

// @proves s-hm6w7v
/* {#ut-d1smmj} */ test( "a listed test file must be a regular file", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson({
      test_files: [ "test" ]
    }),
    "test/.keep": ""
  });
  const aRead = new ConfigReader( sDirFixture ).faConfig();
  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toContain( "test" );
});

// @proves s-0h4a2x
  /* {#ut-c2wcwy} */ test.each([
    [ "missing file", "missing/CNAME", {} ],
    [ "directory", "site", { "site/.keep": "" } ]
  ])( "the settings reader rejects a non-file exception target: %s", (
    _sCase, sPath, asFiles
  ) => {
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

// @proves s-0h4a2x
/* {#ut-9yfbhx} */ test( "accepts an exception path naming a regular file", () => {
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
// @proves s-0h4a2x
/* {#ut-9vmnar} */ test( "file-wide exception validation rejects a directory target", () => {
  fWriteTree({
    "concord.json": fsReadableConcordJson({
      file_wide_relationship_exceptions: [ "site" ]
    }),
    "site/.keep": ""
  });
  const aRead = new ConfigReader( sDirFixture ).faConfig();
  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toContain( "site" );
  expect( aRead.sProblem ).toContain( "regular file" );
});

// @proves s-e2k4p9
// @proves s-9r4b2q
/* {#ut-gcnx5o} */ test( "concord-settings — Concord's npm helper scripts call the master command", () => {
  const aPackage = JSON.parse( fsRepoText( "package.json" ));
  expect( aPackage.scripts ).toMatchObject({
    validate: "bin/concord validate",
    remap: "bin/concord remap",
    clean: "bin/concord clean",
    "find-conflicts": "bin/concord find-conflicts",
    query: "bin/concord query",
    diagnostics: "bin/concord diagnostics",
    "spec-coverage": "bin/concord spec-coverage",
    "agents-sync": "bin/concord agents-sync",
    "hook-install": "bin/concord concord-hook install",
    "link-propose": "bin/concord migrate link-propose",
    "link-refine": "bin/concord migrate link-refine"
  });
  expect( aPackage.scripts ).not.toHaveProperty( "reamp" );
  expect( fsRepoText( "README.md" )).toContain(
    "npm install --save-dev @debonet/concord --cache ./tmp/npm-cache"
  );
  expect( fsRepoText( "AGENTS.md" )).toContain(
    "npm install --save-dev @debonet/concord --cache ./tmp/npm-cache"
  );
});

// @proves s-nc4c5e
/* {#ut-44ptar} */ test( "concord-settings — conflict-reviewer distinguishes conflict verdicts without changing review state", () => {
  const sRole = fsRepoText( "roles/conflict-reviewer.md" );
  expect( sRole ).toMatch( /Return `incorrect` when they can, `confirmed_conflict` when they cannot/i );
  expect( sRole ).toMatch( /`inconclusive` when the evidence is insufficient or stale/i );
  expect( sRole ).toMatch( /do not edit project files/i );
  expect( sRole ).toMatch( /do not .*mark the candidate/i );
});

// @proves s-hr7p9x
/* {#ut-yce524} */ test( "concord-settings — conflict-reviewer response schema names every required field", () => {
  const sRole = fsRepoText( "roles/conflict-reviewer.md" );
  expect( sRole ).toContain( "Return exactly one JSON object with these fields:" );
  expect( sRole ).toContain( '"candidate_id": "conflict-0123456789abcdef"' );
  expect( sRole ).toContain( '"verdict": "incorrect | confirmed_conflict | inconclusive | not_assigned"' );
  expect( sRole ).toContain( '"remaining_count": 12' );
  expect( sRole ).toContain( '"reason": "A concise explanation of the verdict"' );
  expect( sRole ).toContain( '"evidence": [' );
  expect( sRole ).toContain( '"recommended_next_step": "What the coordinator should do"' );
});

// @proves s-zrgt7e
/* {#ut-u82moq} */ test( "concord-settings — every npm module a command file loads is one "
  + "of Concord's own dependencies", () => {
  const aPackage = JSON.parse( fs.readFileSync(
    path.join( sDirRepo, "package.json" ), "utf8"
  ));
  const vsPackage = [ "bin", "scripts" ]
    .flatMap(( sDir ) => fs.readdirSync( path.join( sDirRepo, sDir ))
      .map(( sName ) => path.join( sDirRepo, sDir, sName ))
      .filter(( sPath ) => fs.statSync( sPath ).isFile()))
    .flatMap(( sPath ) => Array.from(
      fs.readFileSync( sPath, "utf8" ).matchAll( reRequire ),
      ( vs ) => vs[ 1 ]
    ))
    .filter(( sRequest ) => !asBuiltin.has( sRequest.replace( /^node:/, "" )))
    .map( fsPackageForRequest );
  expect( vsPackage.length ).toBeGreaterThan( 0 );
  vsPackage.forEach(( sPackage ) => (
    expect( Object.keys( aPackage.dependencies )).toContain( sPackage )
  ));
});

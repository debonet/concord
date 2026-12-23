"use strict";

const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const { ConfigReader } = require( "../scripts/concord-config.js" );

// @proves s-tc24wl
// @proves s-lvs6lm
/* {#ut-2jw0s9} */ test( "an absent spec_directories key defaults to specs with or without that directory", () => {
  const sRoot = path.join(
    __dirname, "..", "tmp", "concord-config-default-specs-" + process.pid
  );
  const aConfig = {
    name: "Fixture",
    suites: [ { name: "root", directories: [ "test" ]} ],
    languages: [ "javascript" ],
    read_directories: [ "scripts", "test" ],
    ignored_directories: [],
    record_file: "test/interactive-passes.jsonl",
    observations_file: "observations.md",
    rules_files: [ "AGENTS.md" ],
    coverage: {
      runs: [ { name: "root", directory: "."} ],
      commands_before: [],
      source_directories: [ "scripts" ],
      review_file: "spec-coverage-review.md"
    }
  };

  try{
    fs.mkdirSync( sRoot, { recursive: true });
    fs.writeFileSync(
      path.join( sRoot, "concord.json" ),
      JSON.stringify( aConfig ) + "\n"
    );

    const aWithoutSpecs = new ConfigReader( sRoot ).faConfig();
    expect( aWithoutSpecs.sProblem ).toBeNull();
    expect( aWithoutSpecs.aConfig.dirs_specs ).toEqual([ "specs" ]);

    fs.mkdirSync( path.join( sRoot, "specs" ));
    const aWithSpecs = new ConfigReader( sRoot ).faConfig();
    expect( aWithSpecs.sProblem ).toBeNull();
    expect( aWithSpecs.aConfig.dirs_specs ).toEqual([ "specs" ]);
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

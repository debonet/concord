"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sRoot = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "concord-config-spec-directory-resolution-" + process.pid
);

// @proves s-se75my
// @proves s-toyshz
/* {#it-i36zfp} */ test(
  "spec directory patterns require existing literals and allow unmatched globs",
  () => {
    try{
      fs.rmSync( sRoot, { recursive: true, force: true });
      fWriteConcord( sRoot, { spec_directories: [ "missing" ]});
      const aMissing = new ConfigReader( sRoot ).faConfig();
      expect( aMissing.aConfig ).toBeNull();
      expect( aMissing.sProblem ).toContain(
        "spec_directories literal pattern does not name an existing directory"
      );

      fs.rmSync( sRoot, { recursive: true, force: true });
      fs.mkdirSync( path.join( sRoot, "present" ), { recursive: true });
      fWriteConcord( sRoot, { spec_directories: [ "present" ]});
      const aPresent = new ConfigReader( sRoot ).faConfig();
      expect( aPresent.sProblem ).toBeNull();
      expect( aPresent.aConfig ).not.toBeNull();

      fs.rmSync( sRoot, { recursive: true, force: true });
      fWriteConcord( sRoot, { spec_directories: [ "packages/*/specs" ]});
      const aGlob = new ConfigReader( sRoot ).faConfig();
      expect( aGlob.sProblem ).toBeNull();
      expect( aGlob.aConfig ).not.toBeNull();
    } finally{
      fs.rmSync( sRoot, { recursive: true, force: true });
    }
  }
);

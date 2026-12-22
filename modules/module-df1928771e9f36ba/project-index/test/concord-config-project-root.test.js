"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @proves s-jrmhcf
// @proves s-dy2oqn
/* {#ut-355dw6} */ test(
  "ConfigReader resolves concord.json from the supplied root, not a nested directory",
  () => {
    const sDirRoot = path.join(
      __dirname, "..", "tmp", "concord-config-project-root-unit-" + process.pid
    );
    fs.mkdirSync( path.join( sDirRoot, "nested" ), { recursive: true });
    fs.writeFileSync(
      path.join( sDirRoot, "concord.json" ),
      fsConcordJson({ name: "Project root" })
    );
    fs.writeFileSync(
      path.join( sDirRoot, "nested", "concord.json" ),
      fsConcordJson({ name: "Nested project" })
    );
    try{
      const aRead = new ConfigReader( sDirRoot ).faConfig();
      expect( aRead.sProblem ).toBeNull();
      expect( aRead.aConfig.sName ).toBe( "Project root" );
    } finally{
      fs.rmSync( sDirRoot, { recursive: true, force: true });
    }
  }
);

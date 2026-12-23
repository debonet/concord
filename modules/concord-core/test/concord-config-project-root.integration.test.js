"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-jrmhcf
// @proves s-dy2oqn
/* {#it-dwgwez} */ test( "ConfigReader reads the settings file at the supplied project root", () => {
  const sDirRoot = path.join(
    require("path").resolve(__dirname, "../../../test"), "..", "tmp", "concord-config-project-root-" + process.pid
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
});

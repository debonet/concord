"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { TreeReader } = require( "../scripts/spec-map-index.js" );

const sDirRepo = path.join( __dirname, ".." );

// @proves s-n7ky2n
// @proves s-ky5glg
// @proves s-omlrtx
// @proves s-tc24wl
// @proves s-lvs6lm
// @proves s-7pgdkm
// @proves s-8s6i8z
// @proves s-l2jw03
// @proves s-3wexx9
// @proves s-e93ylr
// @proves s-7416wc
// @proves s-73dkbo
/* {#ut-ituxui} */ test( "collects configured Markdown roots and excludes child projects", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-spec-discovery-unit-" )
  );
  const fWrite = ( sPath, sText = "" ) => {
    const sPathFull = path.join( sDirRoot, sPath );
    fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
    fs.writeFileSync( sPathFull, sText );
  };

  try{
    [
      "specs/nested/core.md",
      "modules/alpha/specs/api.md",
      "modules/beta/specs/worker.md",
      "intent/nested/goal.md",
      "guidance/roles/agent.md",
      "observations.md",
      "specs/ignored.txt",
      "modules/alpha/specs/child/specs/private.md"
    ].forEach(( sPath ) => fWrite( sPath ));
    fWrite(
      "modules/alpha/specs/child/concord.json",
      JSON.stringify({ name: "child" }) + "\n"
    );

    const aReader = new TreeReader( sDirRoot, {
      dirs_specs: [ "specs", "modules/*/specs", "specs" ],
      dirs_intents: [ "intent" ],
      dirs_guidance: [ "guidance" ],
      sPathObservations: "observations.md",
      vsDirIgnored: []
    });

    expect( aReader.fvaSpec().map(( aFile ) => aFile.sPath )).toEqual([
      "specs/nested/core.md",
      "modules/alpha/specs/api.md",
      "modules/beta/specs/worker.md",
      "intent/nested/goal.md",
      "guidance/roles/agent.md"
    ]);

    const aDefaultReader = new TreeReader( sDirRoot, { vsDirIgnored: [] });
    expect( aDefaultReader.fvaSpec().map(( aFile ) => aFile.sPath )).toEqual([
      "specs/nested/core.md"
    ]);

    fs.rmSync( path.join( sDirRoot, "specs" ), {
      recursive: true, force: true
    });
    expect( aDefaultReader.fvaSpec()).toEqual([]);
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../scripts/project-relationship-context.js" );
const { fWriteConcord } = require( "../../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-n7ky2n
// @proves s-381ak1
// @proves s-z9ux9b
// @proves s-tc24wl
// @proves s-lvs6lm
// @proves s-93c911
// @proves s-8s6i8z
// @proves s-l2jw03
// @proves s-3wexx9
// @proves s-e93ylr
// @proves s-7416wc
// @proves s-73dkbo
// @proves s-heb3sm
/* {#ut-ituxui} */ test( "collects configured Markdown roots and excludes child projects", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-spec-discovery-unit-" )
  );
  const fWrite = ( sPath, sText = "" ) => {
    const sPathFull = path.join( sDirRoot, sPath );
    fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
    fs.writeFileSync( sPathFull, sText );
  };

  try{
    fWriteConcord( sDirRoot );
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

    const aReader = faContextModel(
      sDirRoot, { bUseParseCache: false }
    ).reader;
    Object.assign( aReader.aConfig, {
      dirs_specs: [ "specs", "modules/*/specs", "specs" ],
      dirs_intents: [ "intent" ],
      dirs_guidance: [ "guidance/*" ]
    });

    expect( aReader.fvaSpec().map(( aFile ) => aFile.sPath )).toEqual([
      "specs/nested/core.md",
      "modules/alpha/specs/api.md",
      "modules/beta/specs/worker.md",
      "intent/nested/goal.md",
      "guidance/roles/agent.md"
    ]);

    const aDefaultReader = faContextModel(
      sDirRoot, { bUseParseCache: false }
    ).reader;
    Object.assign( aDefaultReader.aConfig, {
      dirs_specs: [ "specs" ], dirs_intents: [], dirs_guidance: []
    });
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

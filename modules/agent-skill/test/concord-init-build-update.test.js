"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faBuildUpdate } = require( "../scripts/concord-init-build.js" );

// @spec modules/agent-skill/specs/agent-skill.md
// @proves s-s3xpz5
/* {#ut-pnhmu8} */ test( "build update plans required commands and preserves conflicts", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/concord-init-build-" )
  );
  try{
    const aPackage = faBuildUpdate( sDirRoot, JSON.stringify({
      name: "kept-name",
      custom: { value: 7 },
      scripts: { test: "node test.js" }
    }), {} );
    expect( aPackage.vsProblem ).toEqual( [] );
    expect( aPackage.vsChange ).toEqual([
      "added npm script validate", "added npm script spec-coverage"
    ]);
    expect( JSON.parse( aPackage.vaWrite[ 0 ][ 1 ] )).toEqual({
      name: "kept-name",
      custom: { value: 7 },
      scripts: {
        test: "node test.js",
        validate: "concord validate",
        "spec-coverage": "concord spec-coverage"
      }
    });

    const aBadPackage = faBuildUpdate( sDirRoot,
      JSON.stringify({ scripts: { validate: "other validate" } }), {} );
    expect( aBadPackage.vsProblem ).toEqual([
      "package.json scripts.validate already exists and does not call concord validate"
    ]);
    expect( JSON.parse( aBadPackage.vaWrite[ 0 ][ 1 ]).scripts ).toEqual({
      validate: "other validate",
      "spec-coverage": "concord spec-coverage"
    });

    const aInvalidPackage = faBuildUpdate( sDirRoot, "{", {} );
    expect( aInvalidPackage ).toEqual({
      vaWrite: [], vsChange: [], vsProblem: [ "package.json is not valid JSON" ]
    });
    const aInvalidScripts = faBuildUpdate( sDirRoot,
      JSON.stringify({ scripts: [] }), {} );
    expect( aInvalidScripts.vsProblem ).toEqual([
      "package.json scripts is not an object"
    ]);

    const aMake = faBuildUpdate( sDirRoot, null, {} );
    expect( aMake.vsProblem ).toEqual( [] );
    expect( aMake.vaWrite ).toEqual([[
      "Makefile",
      "\n.PHONY: validate\nvalidate:\n\tconcord validate $(ARGS)\n"
        + "\n.PHONY: spec-coverage\nspec-coverage:\n"
        + "\tconcord spec-coverage $(ARGS)\n"
    ]]);

    fs.writeFileSync( path.join( sDirRoot, "Makefile" ),
      "validate:\n\tcustom validate\n\n"
        + "spec-coverage:\n\tconcord spec-coverage --report\n"
    );
    const aMakeConflict = faBuildUpdate( sDirRoot, null, {} );
    expect( aMakeConflict.vsProblem ).toEqual([
      "Makefile target validate already exists and does not call concord validate"
    ]);
    expect( aMakeConflict.vaWrite ).toEqual( [] );
    expect( fs.readFileSync( path.join( sDirRoot, "Makefile" ), "utf8" ) )
      .toBe( "validate:\n\tcustom validate\n\n"
        + "spec-coverage:\n\tconcord spec-coverage --report\n" );
  } finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

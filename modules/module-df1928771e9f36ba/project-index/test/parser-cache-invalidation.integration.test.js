"use strict";

const fs = require( "fs" );
const path = require( "path" );

const { fsFingerprintParser } = require( "../scripts/parse-cache.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-etnggy
// @proves s-8v2n6f
// @proves s-7r4m1c
// @proves s-5h9q2w
/* {#ut-kw8ndb} */ test(
  "includes the language registry and overlay parser", () => {
  const aConfig = { sDirRoot: sDirRepo };
  const sBase = fsFingerprintParser( aConfig );
  const fsOriginalRead = fs.readFileSync;
  [
    require.resolve( "../../../module-4a54c738331d3656/scripts/languages" ),
    require.resolve( "../scripts/concord-overlay.js" )
  ].forEach(( sDependency ) => {
    const fsRead = jest.spyOn( fs, "readFileSync" ).mockImplementation(
      ( sPath, ...vaArg ) => path.resolve( String( sPath )) === sDependency
        ? Buffer.from( "changed parser dependency" )
        : fsOriginalRead( sPath, ...vaArg )
    );
    try{
      expect( fsFingerprintParser( aConfig )).not.toBe( sBase );
    }
    finally{
      fsRead.mockRestore();
    }
  });
});

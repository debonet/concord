"use strict";

const { faModel } = require( "../scripts/relationship-index.js" );

const sTextSpec = [
  "# Cached input",
  "",
  "Statement ids: complete",
  "",
  "* {#s-cache1} A behavior is represented in the parsed model.",
  ""
].join( "\n" );

// @proves s-etnggy
/* {#ut-6zb1ko} */ test( "relationship model passes current file metadata to the parse cache", () => {
  const vaCall = [];
  const aParseCache = {
    fxParse: ( ...aArgs ) => {
      vaCall.push( aArgs.slice( 0, 2 ));
      return aArgs[ 2 ]( aArgs[ 1 ] );
    },
    fsHash: ( sText, fsHash ) => fsHash( sText )
  };
  const aSpec = {
    sPath: "specs/cache.md",
    sText: sTextSpec,
    nSize: String( Buffer.byteLength( sTextSpec )),
    sMtimeNs: "1700000000000000000"
  };

  const aModel = faModel({ vaSpec: [ aSpec ], vaTest: [], aParseCache });

  expect( vaCall ).toEqual([
    [ "spec", {
      sPath: "specs/cache.md",
      sText: sTextSpec,
      nSize: aSpec.nSize,
      sMtimeNs: aSpec.sMtimeNs
    }]
  ]);
  expect( aModel.vaMarker.map(( aMarker ) => aMarker.sId )).toEqual([ "s-cache1" ]);
});

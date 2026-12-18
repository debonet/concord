"use strict";

const { fsFingerprintParser } = require( "../scripts/parse-cache.js" );

// @spec modules/module-df1928771e9f36ba/specs/parse-cache.md
// @proves s-3x7v9p
// @proves s-5h9q2w
/* {#ut-q9v8x2} */ test(
  "fingerprints ordered parser module bytes with the configuration", () => {
    const aConfig = {
      mode: "fast",
      aParserModuleBytes: [ Buffer.from( "parser" ), Buffer.from( "reader" ) ]
    };
    const sFingerprint = fsFingerprintParser( aConfig );

    expect( sFingerprint ).toMatch( /^[a-f0-9]{64}$/ );
    expect( fsFingerprintParser( aConfig )).toBe( sFingerprint );
    expect( fsFingerprintParser({
      ...aConfig, aParserModuleBytes: [ Buffer.from( "parser!" ),
        Buffer.from( "reader" ) ]
    })).not.toBe( sFingerprint );
    expect( fsFingerprintParser({
      ...aConfig, aParserModuleBytes: [ Buffer.from( "reader" ),
        Buffer.from( "parser" ) ]
    })).not.toBe( sFingerprint );
    expect( fsFingerprintParser({
      ...aConfig, mode: "strict"
    })).not.toBe( sFingerprint );
  }
);

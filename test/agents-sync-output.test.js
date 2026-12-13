"use strict";

const crypto = require( "crypto" );
const { fbUnchanged, fvaWrite } = require( "../scripts/agents-sync-records.js" );
const { fsLine } = require( "../scripts/agents-sync.js" );

// @proves s-3nhune
/* {#ut-r23fmi} */ test( "fbUnchanged compares complete output bytes and rejects a missing old file", () => {
  const yExpected = Buffer.from( "same bytes\n" );

  expect( fbUnchanged({ yOld: Buffer.from( yExpected ), yAgent: yExpected }))
    .toBe( true );
  expect( fbUnchanged({ yOld: null, yAgent: yExpected })).toBe( false );
  expect( fbUnchanged({ yOld: yExpected, yAgent: Buffer.from( "different" )}))
    .toBe( false );
});

// @proves s-s6hpya
// @proves s-lx979r
// @proves s-ghzjhx
// @proves s-sjq95s
// @proves s-utqlgq
// @proves s-ct9wos
/* {#ut-qsgnhg} */ test( "fvaWrite plans only changed files and generates canonical records", () => {
  const fsHash = ( y ) => crypto.createHash( "sha256" ).update( y ).digest( "hex" );
  const yAlpha = Buffer.from( "new alpha bytes\n" );
  const yBeta = Buffer.from( "same beta bytes\n" );
  const aPlan = [
    {
      sName: "alpha.md", yOld: Buffer.from( "old alpha bytes\n" ),
      yAgent: yAlpha
    },
    { sName: "beta.md", yOld: yBeta, yAgent: Buffer.from( yBeta ) }
  ];
  const sRetainedHash = "a".repeat( 64 );
  const sRecordExpected = JSON.stringify({
    "alpha.md": fsHash( yAlpha ),
    "beta.md": fsHash( yBeta ),
    "retired.md": sRetainedHash
  }, null, 2 ) + "\n";
  const vaWrite = fvaWrite(
    aPlan,
    { "retired.md": sRetainedHash },
    Buffer.from( "old record\n" )
  );

  expect( vaWrite.map(( aWrite ) => aWrite.sName )).toEqual([
    "alpha.md", ".concord-agents-sync.json"
  ]);
  expect( vaWrite[ 0 ].y ).toEqual( yAlpha );
  expect( vaWrite[ 1 ].y.toString( "utf8" )).toBe( sRecordExpected );
  expect( fvaWrite( aPlan, { "retired.md": sRetainedHash }, null )[ 1 ].y )
    .toEqual( vaWrite[ 1 ].y );

  const yGamma = Buffer.from( "gamma bytes\n" );
  const vaReplacement = fvaWrite([
    { sName: "gamma.md", yOld: null, yAgent: yGamma }
  ], {}, Buffer.from( "not JSON\n" ));
  expect( vaReplacement.map(( aWrite ) => aWrite.sName )).toEqual([
    "gamma.md", ".concord-agents-sync.json"
  ]);
  expect( JSON.parse( vaReplacement[ 1 ].y.toString( "utf8" )))
    .toEqual({ "gamma.md": fsHash( yGamma ) });

  const yCurrentRecord = Buffer.from(JSON.stringify({
    "alpha.md": fsHash( yAlpha ),
    "beta.md": fsHash( yBeta )
  }, null, 2 ) + "\n");
  expect( fvaWrite([
    { sName: "alpha.md", yOld: yAlpha, yAgent: yAlpha },
    { sName: "beta.md", yOld: yBeta, yAgent: yBeta }
  ], {
    "alpha.md": fsHash( yAlpha ),
    "beta.md": fsHash( yBeta )
  }, yCurrentRecord )).toEqual([]);
});

// @proves s-jmhct4
/* {#ut-lixi7l} */ test( "fsLine reports the target path and whether its bytes changed", () => {
  const aPlan = {
    sName: "architect.md",
    agentDir: { fsShown: ( sName ) => "agents/" + sName },
    yOld: null,
    yAgent: Buffer.from( "new bytes" )
  };

  expect( fsLine( aPlan )).toBe( "wrote agents/architect.md" );
  expect( fsLine({ ...aPlan, yOld: Buffer.from( "new bytes" ) }))
    .toBe( "unchanged agents/architect.md" );
});

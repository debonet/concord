"use strict";

const {
  fcApplyWritePlans, fsRecordText, fsSha
} = require( "../scripts/agents-sync.js" );

const faWriteRecord = ( vaPlan, aOption = {}) => {
  const vaWritten = [];
  const agentDir = {
    sDir: aOption.sDir || "/agents",
    fsShown: ( sName ) => "agents/" + sName,
    fsNameFailed: ( vaWrite ) => {
      vaWritten.push([ "check", vaWrite.map(( aWrite ) => aWrite.sName )]);
      return vaWrite.some(( aWrite ) => aWrite.sName === aOption.sFailedName )
        ? aOption.sFailedName
        : null;
    },
    fbWritten: ( sName, y ) => {
      vaWritten.push([ "write", sName, y ]);
      return sName !== aOption.sWriteFailure;
    }
  };
  const aRecord = Object.fromEntries( vaPlan.map(( aPlan ) => [
    aPlan.sName, fsSha( aPlan.yAgent )
  ]));
  return {
    aRecord: {
      agentDir, aRead: { aRecord, bWell: true },
      vaPlan: vaPlan.map(( aPlan ) => ({ ...aPlan, agentDir })),
      yOld: Buffer.from( fsRecordText( aRecord ), "utf8" )
    },
    vaWritten
  };
};

// @proves s-8e60a5
/* {#it-4dcge4} */ test( "only changed agent files are written", () => {
  const ySame = Buffer.from( "same bytes" );
  const aWrite = faWriteRecord([
    { sName: "unchanged.md", yAgent: ySame, yOld: ySame },
    {
      sName: "changed.md", yAgent: Buffer.from( "new bytes" ),
      yOld: Buffer.from( "old bytes" )
    }
  ]);

  expect( fcApplyWritePlans([ aWrite.aRecord ], () => {} )).toBe( 0 );
  expect( aWrite.vaWritten.filter(([ sKind ]) => sKind === "write" )
    .map(([ , sName ]) => sName )).toEqual([ "changed.md" ]);
});

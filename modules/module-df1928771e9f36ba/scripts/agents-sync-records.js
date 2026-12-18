"use strict";

const crypto = require( "crypto" );

const sFileRecord = ".concord-agents-sync.json";
const reHash = /^[0-9a-f]{64}$/;

// @implements s-5c2csd
// @tested-by #ut-gocwyo
// #im-38bb4f0e
const fsSha = ( y ) => (
  crypto.createHash( "sha256" ).update( y ).digest( "hex" )
);

// @implements s-uh951k
// #im-efdd40d7
// @tested-by #ut-ah4a7g
const fbRecordWell = ( x ) => (
  x !== null && typeof x === "object" && !Array.isArray( x )
  && Object.values( x ).every(( s ) => (
    typeof s === "string" && reHash.test( s )
  ))
);

// @implements s-0woned
// #im-891a2b1e
// @tested-by #ut-rfaeii
const fxJsonParsed = ( sText ) => {
  try{ return JSON.parse( sText );}
  catch( xErr ){ return null;}
};

// @implements s-kn4es1
// @tested-by #it-cajq6j
// @tested-by #it-jeyl5x
// @tested-by #ut-dywp5t
// #im-a042a5e1
const faRecordForDir = ( agentDir ) => {
  const yRecord = agentDir.fyRead( sFileRecord );
  if( yRecord === null ){ return { aRecord: {}, bWell: true };}
  const xRecord = fxJsonParsed( yRecord.toString( "utf8" ));
  return fbRecordWell( xRecord )
    ? { aRecord: xRecord, bWell: true }
    : { aRecord: {}, bWell: false };
};

// @implements s-j4tine
// @implements s-kn4es1
// #im-1d00588e
// @tested-by #it-qanf9y
// @tested-by #it-h6cy45
// @tested-by #it-cajq6j
// @tested-by #ut-l5ncan
const fbHandEdited = ( aPlan, aRecord ) => (
  aPlan.yOld !== null
  && !aPlan.yOld.equals( aPlan.yAgent )
  && fsSha( aPlan.yOld ) !== aRecord[ aPlan.sName ]
);

// @implements s-3nhune
// #im-48379e94
// @tested-by #ut-r23fmi
const fbUnchanged = ( aPlan ) => (
  aPlan.yOld !== null && aPlan.yOld.equals( aPlan.yAgent )
);

// @implements s-j789n1
// @implements s-cmdkv2
// @tested-by #ut-a6phnv
// @tested-by #ut-o4jhlm
// @tested-by #it-cqjif3
// #im-540059ed
const fsRecordText = ( aRecord ) => JSON.stringify(
  Object.fromEntries( Object.entries( aRecord ).sort(([ sA ], [ sB ]) => (
    sA < sB ? -1 : sA > sB ? 1 : 0
  ))), null, 2
) + "\n";

// @implements s-s6hpya
// @implements s-ghzjhx
// @implements s-lx979r
// @implements s-sjq95s
// @implements s-utqlgq
// @implements s-ct9wos
// #im-1bbacc84
// @tested-by #it-rk8vjn
// @tested-by #ut-qsgnhg
const fvaWrite = ( vaPlan, aRecordBase, yRecordOld ) => {
  const sRecord = fsRecordText({
    ...aRecordBase,
    ...Object.fromEntries( vaPlan.map(( aPlan ) => [
      aPlan.sName, fsSha( aPlan.yAgent )
    ]))
  });
  const bRecordSame = (
    yRecordOld !== null && yRecordOld.toString( "utf8" ) === sRecord
  );
  return vaPlan
    .filter(( aPlan ) => !fbUnchanged( aPlan ))
    .map(( aPlan ) => ({ sName: aPlan.sName, y: aPlan.yAgent }))
    .concat( bRecordSame ? [] : [{ sName: sFileRecord, y: sRecord }]);
};

// @implements s-xleijr
// #im-5d304255
// @tested-by #ut-qupm12
// @tested-by #ut-ra86bf
const faRecordsFor = ( vaAgentDir, vaPlan ) => vaAgentDir.map(( agentDir ) => ({
  agentDir, aRead: agentDir.faRecord(), yOld: agentDir.fyRead( sFileRecord ),
  vaPlan: vaPlan.filter(( aPlan ) => aPlan.agentDir.sDir === agentDir.sDir)
}));

module.exports = {
  sFileRecord,
  fsSha,
  fbRecordWell,
  fxJsonParsed,
  faRecordForDir,
  fbHandEdited,
  fbUnchanged,
  fsRecordText,
  fvaWrite,
  faRecordsFor
};

"use strict";

const assert = require( "assert" );
const {
  TargetHasher, fsHashForBytes, fsHashForText, fsNormalForFile
} = require( "../scripts/spec-map-index.js" );

// @proves s-h9tc2m
/* {#ut-vne3qe} */ test( "hashes sidecar targets as raw bytes and other files as normalized text", () => {
  const sPath = "assets/data.json";
  const yRaw = Buffer.from( "{ \"value\": 1 }\r\n", "utf8" );
  const vaRead = [];
  const faHasher = ( aCode, fyBytes ) => new TargetHasher(
    { vaCode: aCode },
    { aFiles: {
      fsTextAt: ( sReadPath ) => {
        vaRead.push([ "text", sReadPath ]);
        return "must not be used for a sidecar target";
      },
      fyBytesAt: ( sReadPath ) => {
        vaRead.push([ "bytes", sReadPath ]);
        return fyBytes;
      }
    }}
  );

  const aSide = faHasher([{ bSide: true, sPath, sTextSidecar:"old directives" }], yRaw);
  assert.strictEqual( aSide.fsHashForFile( sPath ), fsHashForBytes( yRaw ));
  assert.deepStrictEqual( vaRead, [[ "bytes", sPath ]] );

  const aChangedSidecar = faHasher([
    { bSide: true, sPath, sTextSidecar:"different directives" }
  ], yRaw);
  assert.strictEqual(
    aChangedSidecar.fsHashForFile( sPath ), aSide.fsHashForFile( sPath )
  );

  const yChangedByte = Buffer.from( "{ \"value\": 2 }\r\n", "utf8" );
  const aChangedArtifact = faHasher([{ bSide:true, sPath }], yChangedByte);
  assert.notStrictEqual(
    aChangedArtifact.fsHashForFile( sPath ), aSide.fsHashForFile( sPath )
  );

  const sCodePath = "src/example.js";
  const sCode = "const answer = 42;\r\n";
  const aCode = faHasher([], Buffer.alloc( 0 ));
  aCode.aEnv.aFiles.fsTextAt = () => sCode;
  assert.strictEqual(
    aCode.fsHashForFile( sCodePath ),
    fsHashForText( fsNormalForFile( sCodePath, sCode ))
  );
});

"use strict";

const { TargetHasher } = require( "../scripts/artifact-target-hashing.js" );
const { fsHashForText } = require( "../scripts/artifact-text-identity.js" );

const faModel = ( vaMarker, vaSpecParsed = [] ) => {
  const avaMarkerForId = new Map();
  const avaMarkerForBody = new Map();
  vaMarker.forEach(( aMarker ) => {
    const vaId = avaMarkerForId.get( aMarker.sId ) || [];
    avaMarkerForId.set( aMarker.sId, vaId.concat([ aMarker ]));
    const sBody = aMarker.sId.slice( 2 );
    const vaBody = avaMarkerForBody.get( sBody ) || [];
    avaMarkerForBody.set( sBody, vaBody.concat([ aMarker ]));
  });
  return { vaMarker, avaMarkerForId, avaMarkerForBody, vaSpecParsed };
};

// @proves s-zqlnzb
/* {#ut-uy4l4m} */ test( "hashes a uniquely resolved pointer target and rejects missing or duplicate ids", () => {
  const aTarget = {
    sId: "p-abcdef", sType: "p", sTargets: null, bMalformed: false,
    sHash: "1234567"
  };
  const aEnv = { aFiles: {} };

  expect( new TargetHasher( faModel([ aTarget ]), aEnv ).fsHash( "p-abcdef" ))
    .toBe( "1234567" );
  expect( new TargetHasher( faModel([]), aEnv ).fsHash( "p-abcdef" ))
    .toBeNull();
  expect( new TargetHasher( faModel([ aTarget, aTarget ]), aEnv )
    .fsHash( "p-abcdef" )).toBeNull();
});

// @proves s-a4iq36
/* {#ut-q3h7ka} */ test( "hashes target files, directories and indexed statement targets", () => {
  const aStatement = {
    sId: "s-aaaaaa", sBody: "aaaaaa", sPath: "specs/target.md",
    nLine: 4, sType: "s", sHash: "7654321", bMalformed: false
  };
  const aModel = {
    vaMarker: [ aStatement ],
    vaCode: [],
    vaCodeRef: [],
    vaSpecParsed: [],
    avaMarkerForId: new Map([[ "s-aaaaaa", [ aStatement ] ]]),
    avaMarkerForBody: new Map([[ "aaaaaa", [ aStatement ] ]])
  };
  const aFiles = {
    fbPathInSpec: ( sPath ) => sPath.startsWith( "specs/" ),
    fvaSpecCollection: () => ({ vsPath: [], sReason: null }),
    fsKind: ( sPath ) => sPath === "src/a.js" ? "file"
      : sPath === "src" ? "dir" : null,
    fsTextAt: jest.fn(() => "const value = 1;\n"),
    fyBytesAt: jest.fn(() => Buffer.from( "const value = 1;\n" )),
    fvsPathFile: jest.fn(() => [ "src/a.js" ])
  };
  const fvaTargetForModel = jest.fn(() => []);
  const aHasher = new TargetHasher( aModel, {
    aFiles,
    fbExists: () => true,
    fvaTargetForModel,
    fsNormalForFile: ( sPath, sText ) => sText
  });

  expect( aHasher.fsHash( "s-aaaaaa" )).toBe( "7654321" );
  expect( aHasher.fsHash( "src/a.js" )).toBe(
    fsHashForText( "const value = 1;\n" )
  );
  expect( aHasher.fsHash( "src" )).toBe(fsHashForText(
    "a.js " + fsHashForText( "const value = 1;\n" )
  ));
  expect( aFiles.fsTextAt ).toHaveBeenCalledTimes( 1 );
  expect( aFiles.fvsPathFile ).toHaveBeenCalledTimes( 1 );
  expect( fvaTargetForModel ).toHaveBeenCalledTimes( 1 );
  expect( fvaTargetForModel ).toHaveBeenCalledWith( aModel, expect.any( Object ));
});

"use strict";

const { faModel } = require( "../scripts/relationship-index.js" );

// @proves s-3uwmnn
/* {#ut-s2my3t} */ test( "model resolves the stable legacy unit id from path and source location", () => {
  const sSource = [
    'test( "legacy unit", () => {',
    '  expect( true ).toBe( true );',
    "});",
    ""
  ].join( "\n" );
  const faLegacyId = ( sPath, sText = sSource ) => {
    const aModel = faModel({
      vaSpec: [],
      vaTest: [{ sPath, sText }]
    });
    return aModel.vaTestParsed[ 0 ].vaCall.find(( aCall ) => (
      aCall.sKind === "test"
    )).sLegacyUnitId;
  };
  const sId = faLegacyId( "test/a.test.js" );

  expect( sId ).toMatch( /^tu-[0-9a-f]{8}$/ );
  expect( faLegacyId( "test/a.test.js" )).toBe( sId );
  expect( faLegacyId( "test/b.test.js" )).not.toBe( sId );
  expect( faLegacyId( "test/a.test.js", "\n" + sSource )).not.toBe( sId );
});

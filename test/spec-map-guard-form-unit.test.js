"use strict";

const assert = require( "assert" );
const { faMap } = require( "../scripts/spec-map-index.js" );
const { aFormGuard } = require( "../scripts/spec-map-guard-form.js" );

// @proves s-4o88k8
/* {#ut-7eaq9m} */ test( "only line-comment guard directives are read, including malformed ones", () => {
  assert.deepStrictEqual( aFormGuard, {
    reText: aFormGuard.reText,
    reLine: aFormGuard.reLine,
    reLoose: aFormGuard.reLoose,
    bGuard: true
  });
  assert.strictEqual( aFormGuard.reText.test( "@guards s-abc123" ), true );
  assert.deepStrictEqual(
    aFormGuard.reLine.exec( "// @guards s-abc123@1234567" )?.slice( 1 ),
    [ "s-abc123", "1234567" ]
  );
  const sText = [
    "  // @guards s-abc123@1234567",
    "// @guards not a valid link",
    "/* @guards s-abc123@1234567 */",
    'const sString = "// @guards s-abc123@1234567";',
    "const sTemplate = `// @guards s-abc123@1234567`;",
    '/* {#ut-abc123} */ test( "dummy", () => {} );'
  ].join( "\n" );
  const aMap = faMap({
    vaSpec: [],
    vaTest: [{ sPath: "test/one.test.js", sText }]
  });

  assert.deepStrictEqual(
    aMap.vaLinkBad.map(( aRef ) => ({
      nLine: aRef.nLine,
      sText: aRef.sText,
      bGuard: aRef.bGuard,
      bWell: aRef.bWell,
      sReason: aRef.sReason
    })),
    [
      {
        nLine: 1,
        sText: "// @guards s-abc123@1234567",
        bGuard: true,
        bWell: true,
        sReason: "no such statement"
      },
      {
        nLine: 2,
        sText: "// @guards not a valid link",
        bGuard: true,
        bWell: false,
        sReason: "malformed"
      }
    ]
  );
});

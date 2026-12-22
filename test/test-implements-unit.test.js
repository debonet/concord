"use strict";

const assert = require( "assert" );
const { faModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/relationship-index.js" );
const { fsHashForText } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/artifact-text-identity.js" );

const sTextFirst = "First statement.";
const sTextSecond = "Second statement.";
const sHashFirst = fsHashForText( sTextFirst );
const sHashSecond = fsHashForText( sTextSecond );

const faMapTest = ( sTextTest ) => faModel({
  vaSpec: [{
    sPath: "specs/a.md",
    sText: "# A\n\n* {#s-abc123} " + sTextFirst
      + "\n* {#s-def456} " + sTextSecond + "\n"
  }],
  vaTest: [{ sPath: "test/a.test.js", sText: sTextTest }]
});

// @proves s-fiabr2
// @proves s-nlzsly
// @proves s-ljxzt6
// @proves s-dssqhc
/* {#it-cqbjzb} */ test( "test implementations need an intersecting proof in their region", () => {
  const aMap = faMapTest([
    "// @spec specs/a.md",
    "// @proves s-abc123@" + sHashFirst,
    "// @implements s-abc123@" + sHashFirst,
    '/* {#ut-aaa111} */ test( "proves and implements", () => {} );',
    "// @proves s-def456@" + sHashSecond,
    "// @implements s-abc123@" + sHashFirst,
    '/* {#ut-bbb222} */ test( "implements without proof", () => {} );',
    "// @proves s-def456@" + sHashSecond,
    "// @implements s-abc123@" + sHashFirst,
    ""
  ].join( "\n" ));

  assert.deepStrictEqual(
    aMap.aLines.vaImplements.map(( aRef ) => ({
      sPath: aRef.sPath,
      nLine: aRef.nLine,
      sTarget: aRef.sTarget,
      sReason: aRef.sReason
    })),
    [{
      sPath: "test/a.test.js",
      nLine: 3,
      sTarget: "s-abc123",
      sReason: null
    }]
  );
  assert.deepStrictEqual(
    aMap.aLines.vaCodeRefBad.map(( aRef ) => ({
      sPath: aRef.sPath,
      nLine: aRef.nLine,
      sTarget: aRef.sTarget,
      sReason: aRef.sReason
    })),
    [
      {
        sPath: "test/a.test.js",
        nLine: 6,
        sTarget: "s-abc123",
        sReason: "no test it covers proves the statement"
      },
      {
        sPath: "test/a.test.js",
        nLine: 9,
        sTarget: "s-abc123",
        sReason: "no test it covers proves the statement"
      }
    ]
  );
});

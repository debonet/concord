"use strict";

const { faModel } = require( "../scripts/relationship-index.js" );

const sId = "s-examp1";

// @proves s-8zibli
// @proves s-9wbr29
// @proves s-bnd040
// @proves s-fiabr2
// @proves s-i6cch2
// @proves s-v0q6n1
// @proves s-nlzsly
/* {#ut-qgat03} */ test( "test linking keeps identities, proofs, guards and test implementations separate", () => {
  const sTest = [
    "// @proves s-examp1",
    "// @guards s-examp1",
    "// @implements s-examp1",
    '/* {#ut-abc123} */ test( "first", () => {} );',
    "// @proves s-missng",
    "// @guards s-missng",
    "// @implements s-examp1",
    '/* {#ut-def456} */ test( "second", () => {} );',
    ""
  ].join( "\n" );
  const aFiles = {
    aConfig: { nImplementationIdentityVersion: 1 },
    fsKind: () => null,
    fsTextAt: () => null,
    fvsPathFile: () => [],
    fbPathInSpec: ( sPath ) => sPath === "specs"
      || sPath.startsWith( "specs/" )
      || sPath === "intent" || sPath.startsWith( "intent/" ),
    fvaSpecCollection: () => ({
      vsPath: [], sReason: "no collection reader"
    })
  };
  const aLinked = faModel({
    vaSpec: [{ sPath: "specs/example.md",
      sText: "* {#s-examp1} Example statement.\n" }],
    vaTest: [{ sPath: "test/example.test.js", sText: sTest }],
    aFiles
  }).vaTestParsed[ 0 ];
  const aStatement = aLinked.vaLink[ 0 ].aStmt;
  expect( aLinked.vaLink[ 0 ]).toMatchObject({ sReason: null, bStale: false });
  expect( aLinked.vaLink[ 1 ]).toMatchObject({
    sReason: "no such statement", bIdAbsent: true
  });
  expect( aLinked.vaCall[ 0 ]).toMatchObject({
    sUnitId: "ut-abc123",
    sTestKind: "unit",
    vaStmt: [ aStatement ],
    vaStmtLinked: [ aStatement ]
  });
  expect( aLinked.vaCall[ 1 ]).toMatchObject({
    sUnitId: "ut-def456",
    sTestKind: "unit",
    vaStmt: [],
    vaStmtLinked: []
  });
  expect( aLinked.vaGuard.map(( aGuard ) => [
    aGuard.sReason, aGuard.bStale, aGuard.bIdAbsent
  ])).toEqual([
    [ null, false, false ],
    [ "no such statement", false, true ]
  ]);
  expect( aLinked.vaImplements.map(( aImpl ) => [ aImpl.sReason, aImpl.sId ]))
    .toEqual([
      [ null, sId ],
      [ "no test it covers proves the statement", sId ]
    ]);

  const aMoved = faModel({
    vaSpec: [{ sPath: "specs/example.md",
      sText: "* {#s-examp1} Example statement.\n" }],
    vaTest: [{ sPath: "test/example.test.js",
      sText: "// unrelated line\n" + sTest }],
    aFiles
  }).vaTestParsed[ 0 ];
  expect( aMoved.vaCall[ 0 ].sUnitId ).toBe( aLinked.vaCall[ 0 ].sUnitId );
});

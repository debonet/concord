"use strict";

const { faCreateTestProofResolution } = require(
  "../scripts/test-proof-resolution.js"
);

const aStmt = ( sId ) => ({ sId });
const aReference = ( aStatement, nRegionStart, nRegionEnd ) => ({
  sId: aStatement.sId,
  sHash: "",
  bWell: true,
  nLine: 1,
  nRegionStart,
  nRegionEnd
});

// @proves s-0e75fk
// @proves s-p6dv3k
// @proves s-tfl0l5
// @proves s-bnd072
// @proves s-v3q9bp
// @proves s-8usccv
/* {#ut-evncl7} */ test( "counts only backed overlapping guards and deduplicates their statements", () => {
  const aLinked = aStmt( "s-linked" );
  const aGuarded = aStmt( "s-guarded" );
  const aOtherGuarded = aStmt( "s-other" );
  const aCall = { sKind: "test", sName: "guarded test", nLine: 0,
    nStart: 20, nEnd: 40 };
  const aOtherCall = { sKind: "test", sName: "backs guard", nLine: 1,
    nStart: 50, nEnd: 60 };
  const faFile = ( sPath, vaCall, vaLink, vaGuard ) => ({
    sPath,
    sText: "x".repeat( 60 ),
    vaCall,
    vaLink,
    vaGuard,
    vaImplements: [],
    vaTestIdentity: []
  });
  const aTest = faFile( "test/a.test.js", [ aCall ], [
    aReference( aLinked, 0, 40 ), aReference( aGuarded, 0, 40 )
  ], [
    aReference( aGuarded, 0, 25 ),
    aReference( aGuarded, 30, 50 ),
    aReference( aOtherGuarded, 39, 45 ),
    aReference( aStmt( "s-unbacked" ), 0, 50 ),
    aReference( aStmt( "s-before" ), 0, 20 ),
    aReference( aStmt( "s-after" ), 40, 50 )
  ]);
  const aOtherTest = faFile( "test/b.test.js", [ aOtherCall ], [
    aReference( aOtherGuarded, 0, 60 )
  ], []);
  const avaMarkerForId = new Map(
    [ aLinked, aGuarded, aOtherGuarded, aStmt( "s-unbacked" ),
      aStmt( "s-before" ), aStmt( "s-after" ) ]
      .map(( aStatement ) => [ aStatement.sId, [{
        ...aStatement, sType: "s"
      }]])
  );
  const aResolution = faCreateTestProofResolution({
    faParseTest: ( aFile ) => aFile,
    fTestSourceRelations: ({ aTestUnits, aProofGroups }) => ({
      vaTestProofRelation: aTestUnits.flatMap(( aTestUnit ) => (
        aProofGroups.map(( aGroup ) => ({ aTestUnit, aGroup }))
      )),
      vaTestImplementationRelation: []
    })
  });
  const [ aResult ] = aResolution.fvaTestResolved(
    [ aTest, aOtherTest ], { avaMarkerForId }
  );
  const aResolvedCall = aResult.vaCall[ 0 ];

  expect( aResolvedCall ).toMatchObject({
    sKind: "test", nStart: 20, nEnd: 40,
    vaStmtGuard: [ aGuarded, aOtherGuarded ],
    vaStmtLinked: [ aLinked, aGuarded ],
    vaStmtCounted: [ aLinked, aGuarded, aOtherGuarded ]
  });
  expect( aCall ).not.toHaveProperty( "vaStmtGuard" );
  expect( aCall ).not.toHaveProperty( "vaStmtCounted" );
});

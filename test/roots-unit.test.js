"use strict";

const { faRoots } = require( "../scripts/specification-roots.js" );

// @proves s-13qcjo
// @proves s-q2g7k8
// @proves s-6p2zp4
// @proves s-8haq5h
// @proves s-cid631
// @proves s-cp0cte
// @proves s-gymqyq
// @proves s-jie6z5
// @proves s-jvsu3w
// @proves s-kgnjaq
// @proves s-lqyq1i
// @proves s-irfhbh
// @proves s-rq89wb
// @proves s-4qzv8p
/* {#ut-1cv493} */ test( "assembles root conclusions, satisfaction, arch entries, and re-derive lists", () => {
  const fMarker = ( sId, sType, sPath = "specs/a.md" ) => ({
    sId, sType, sPath, sHash: "current", nLine: 5,
    sToken: "{#" + sId + "}", sLabel: null, bPlaceholder: false
  });
  const aMotive = fMarker( "m-goal1", "m" );
  const aRoot = fMarker( "s-root01", "s" );
  const aProved = fMarker( "s-good01", "s" );
  const aUnproved = fMarker( "s-bad001", "s" );
  const aIncluded = fMarker( "s-inc001", "s" );
  const aUnstamped = fMarker( "s-open01", "s" );
  const aArch = fMarker( "s-arch01", "s" );
  const aArchMotive = fMarker( "m-arch01", "m" );
  const aOptional = fMarker( "s-opt001", "s" );
  const aMalformed = fMarker( "s-mal001", "s" );
  const fReference = ( aTarget, sId, sStamp ) => ({
    aTarget, sId, sStamp
  });
  const fList = ( aMarker, vaRef = [], aMore = {} ) => ({
    aMarker, vaRef, sReason: null, sReasonBase: null,
    bArch: false, bIdAbsent: false, ...aMore
  });
  const aMalformedList = fList( aMalformed, [], {
    sReason: "names an id marked nowhere", sReasonBase: "malformed",
    bIdAbsent: true
  });
  const aRootRefs = {
    vaList: [
      fList( aProved, [ fReference( aMotive, "m-goal1", "current" ) ]),
      fList( aUnproved, [ fReference( aRoot, "s-root01", "old" ) ]),
      fList( aUnstamped, [ fReference( aRoot, "s-root01", null ) ]),
      fList( aArch, [], { bArch: true }),
      fList( aArchMotive, [], { bArch: true }),
      aMalformedList
    ],
    vaInclusion: [{
      aMarker: aIncluded, aTarget: aRoot, sWritten: "{s-root01}",
      sReason: null, bIdAbsent: false
    }]
  };
  const aModel = {
    aRootRefs,
    vaMarker: [
      aMotive, aRoot, aProved, aUnproved, aIncluded, aUnstamped,
      aArch, aArchMotive, aOptional, aMalformed
    ],
    aLines: { asMarkerSatisfiedOwn: new Set([ aArch ]) }
  };

  const aRoots = faRoots( aModel, new Set([ "s-good01", "s-inc001" ]));
  const aMotiveRoot = aRoots.vaRoot.find(( aEntry ) => aEntry.aMarker === aMotive );
  const aStatementRoot = aRoots.vaRoot.find(( aEntry ) => aEntry.aMarker === aRoot );

  expect( aRoots.asMarkerRoot ).toEqual(new Set([ aMotive, aRoot ]));
  expect( aMotiveRoot ).toMatchObject({
    cSatisfied: 1, bCovered: true,
    vaConclusion: [{ aMarker: aProved, bSatisfied: true }]
  });
  expect( aStatementRoot ).toMatchObject({
    cSatisfied: 1, bCovered: false,
    vaConclusion: [
      { aMarker: aUnproved, bSatisfied: false },
      { aMarker: aUnstamped, bSatisfied: false },
      { aMarker: aIncluded, bSatisfied: true }
    ]
  });
  expect( aRoots.fbSatisfied( aArch )).toBe( true );
  expect( aRoots.asMarkerRoot ).not.toContain( aArch );
  expect( aRoots.asMarkerRoot ).not.toContain( aOptional );
  expect( aRoots.vaArch ).toEqual([
    { sPath: "specs/a.md", aMarker: aArch, vsRef: [] },
    { sPath: "specs/a.md", aMarker: aArchMotive, vsRef: [] }
  ]);
  expect( aRoots.vaRootBad ).toEqual([{
    sPath: "specs/a.md", nLine: 5, sText: "{#s-mal001}",
    sReason: "names an id marked nowhere", bIdAbsent: true
  }]);
  expect( aRoots.vaRederive ).toEqual([{
    sPath: "specs/a.md", aMarker: aUnproved,
    aRef: fReference( aRoot, "s-root01", "old" )
  }]);
  expect( aRoots.vaUnstamped ).toEqual([{
    sPath: "specs/a.md", aMarker: aUnstamped,
    aRef: fReference( aRoot, "s-root01", null )
  }]);
  expect( aRoots.vaRederive ).not.toContain( aRoots.vaInclusion[ 0 ]);
  expect( aRoots.vaUnstamped ).not.toContain( aRoots.vaInclusion[ 0 ]);
  expect( aRoots.alistForMarker.get( aMalformed )).toBeUndefined();
});

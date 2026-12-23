"use strict";

const { Proposer } = require( "../scripts/link-propose-evidence.js" );

// @proves s-a92xug
/* {#ut-f31hsp} */ test( "sibling evidence increments each other implementation path", () => {
  const proposer = Object.create( Proposer.prototype );
  proposer.fvaSibling = jest.fn(() => [
    { sId: "s-sibling" },
    { sId: "s-shared" },
    { sId: "s-unimplemented" }
  ]);
  proposer.avsPathForId = new Map([
    [ "s-sibling", new Set([ "src/sibling.js" ]) ],
    [ "s-shared", new Set([ "src/sibling.js", "src/shared.js" ]) ],
    [ "s-unimplemented", new Set() ]
  ]);
  const amCandidate = new Map();
  const faCandidate = ( sPath ) => {
    if( !amCandidate.has( sPath )){ amCandidate.set( sPath, { cSibling: 0 });}
    return amCandidate.get( sPath );
  };
  const aMarker = { sId: "s-current" };

  proposer.fAddSiblings( faCandidate, aMarker );

  expect( proposer.fvaSibling ).toHaveBeenCalledWith( aMarker );
  expect( amCandidate ).toEqual(new Map([
    [ "src/sibling.js", { cSibling: 2 } ],
    [ "src/shared.js", { cSibling: 1 } ]
  ]));
});

// @proves s-nx74d5
/* {#ut-bynjz7} */ test( "sibling lookup excludes the current statement within its heading", () => {
  const proposer = Object.create( Proposer.prototype );
  proposer.aSpecForPath = new Map([
    [ "specs/module.md", {
      sPath: "specs/module.md",
      vsKind: [ "heading", "text", "text", "text", "text", "heading", "text" ]
    }],
    [ "specs/plain.md", {
      sPath: "specs/plain.md", vsKind: [ "text", "text" ]
    }]
  ]);
  const aCurrent = { sId: "s-current", sPath: "specs/module.md", nLine: 4 };
  const aSibling = { sId: "s-sibling", sPath: "specs/module.md", nLine: 5 };
  const aOtherHeading = { sId: "s-other", sPath: "specs/module.md", nLine: 7 };
  const aUnheadedCurrent = { sId: "s-unheaded", sPath: "specs/plain.md", nLine: 1 };
  const aUnheadedSibling = { sId: "s-unheaded-sibling", sPath: "specs/plain.md", nLine: 2 };
  proposer.avaSibling = new Map([
    [ "specs/module.md:0", [ aCurrent, aSibling ] ],
    [ "specs/module.md:5", [ aOtherHeading ] ],
    [ "specs/plain.md:-", [ aUnheadedCurrent, aUnheadedSibling ] ]
  ]);

  expect( proposer.fvaSibling( aCurrent )).toEqual([ aSibling ]);
  expect( proposer.fvaSibling( aUnheadedCurrent )).toEqual([ aUnheadedSibling ]);
});

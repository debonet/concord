"use strict";

const { Proposer } = require( "../scripts/link-propose-evidence.js" );

// @proves s-055024
/* {#ut-byuy8l} */ test( "term index keeps declared identifiers distinct from other mentions", () => {
  const aFactForPath = new Map([
    [ "src/count.js", {
      sCode: "function fzCount(){ return 1; }",
      asDefine: new Set([ "fzCount" ])
    }],
    [ "src/call.ts", {
      sCode: "const fzCaller = fzCount();",
      asDefine: new Set([ "fzCaller" ])
    }]
  ]);
  const graph = {
    faFacts: jest.fn(( sPath ) => aFactForPath.get( sPath ))
  };
  const proposer = Object.create( Proposer.prototype );
  proposer.evidence = {
    vsPathImpl: [ "src/count.js", "src/call.ts" ],
    graph
  };
  proposer.aasDefineForPath = new Map();

  proposer.fIndexTerms([{ sText: "The `fzCount` statement" }]);

  expect( proposer.fasPathForTerm( "fzCount" )).toEqual(new Set([
    "src/count.js", "src/call.ts"
  ]));
  expect( proposer.aasDefineForPath.get( "src/count.js" )).toEqual(
    new Set([ "fzCount" ])
  );
  expect( proposer.aasDefineForPath.get( "src/call.ts" )).toEqual(
    new Set([ "fzCaller" ])
  );
  expect( graph.faFacts ).toHaveBeenCalledWith( "src/count.js" );
  expect( graph.faFacts ).toHaveBeenCalledWith( "src/call.ts" );
});

// @proves s-055024
/* {#ut-t1tnqt} */ test( "candidate terms are marked as defines only in declaring files", () => {
  const proposer = Object.create( Proposer.prototype );
  proposer.aasDefineForPath = new Map([
    [ "src/count.js", new Set([ "fzCount" ]) ],
    [ "src/call.ts", new Set([ "fzCaller" ]) ]
  ]);
  proposer.fasPathForTerm = ( sTerm ) => sTerm === "fzCount"
    ? new Set([ "src/count.js", "src/call.ts" ])
    : new Set();
  const maCandidate = new Map();
  const faCandidate = ( sPath ) => {
    if( !maCandidate.has( sPath )){
      maCandidate.set( sPath, { avsTerm: { defines: [], names: [] }});
    }
    return maCandidate.get( sPath );
  };

  proposer.fAddTerms( faCandidate, { sText: "The `fzCount` statement" });

  expect( maCandidate.get( "src/count.js" ).avsTerm ).toEqual({
    defines: [ "fzCount" ], names: []
  });
  expect( maCandidate.get( "src/call.ts" ).avsTerm ).toEqual({
    defines: [], names: [ "fzCount" ]
  });
});

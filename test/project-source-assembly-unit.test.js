"use strict";

jest.mock( "../scripts/relationship-index.js", () => ({
  faContextModel: jest.fn(),
  faModel: jest.fn(( aInput ) => ({ aInput }))
}));

const { faModel } = require( "../scripts/relationship-index.js" );
const {
  faInputForReader, faModelForReader
} = require( "../scripts/project-source-assembly.js" );

// @proves s-3a72d9
/* {#ut-hv6r2j} */ test( "reader input exposes fields and delegates existence checks", () => {
  const vaSpec = [ { sPath: "specs/example.md" } ];
  const vaTest = [ { sPath: "test/example.test.js" } ];
  const vaRecord = [ { sPath: "records/example.json" } ];
  const aFilesRead = {
    vaCiter: [ "citer" ],
    vaGuided: [ "guided" ],
    vaSideBad: [ "sidecar" ]
  };
  const aObservationInput = { observations: true };
  const aParseCache = new Map();
  const reader = {
    sDirRoot: "/project",
    aParseCache,
    fvaTest: jest.fn( () => vaTest ),
    faFilesRead: jest.fn( () => aFilesRead ),
    fvaRecord: jest.fn( () => vaRecord ),
    fbExists: jest.fn( ( sPath ) => sPath === "specs/example.md" ),
    faObservationInput: jest.fn( () => aObservationInput )
  };

  const input = faInputForReader( reader, vaSpec );

  expect( input ).toEqual({
    sDirRoot: "/project",
    vaSpec,
    vaTest,
    ...aFilesRead,
    vaRecord,
    fbExists: expect.any( Function ),
    aFiles: reader,
    aObsInput: aObservationInput,
    aParseCache
  });
  expect( input.vaSpec ).toBe( vaSpec );
  expect( input.fbExists( "specs/example.md" )).toBe( true );
  expect( reader.fbExists ).toHaveBeenCalledWith( "specs/example.md" );
  expect( input.fbExists( "missing.md" )).toBe( false );
  expect( reader.fbExists ).toHaveBeenCalledWith( "missing.md" );
});

// @proves s-bw1k3y
// @proves s-6f3t1q
/* {#ut-pfxh6x} */ test( "builds model input from the current reader inventory", () => {
  let vaCurrentSpec = [ "specifications" ];
  const reader = {
    sDirRoot: "/project",
    fvaSpec: jest.fn(() => vaCurrentSpec),
    fvaTest: jest.fn(() => [ "tests" ]),
    faFilesRead: jest.fn(() => ({ vaCode: [ "implementations" ] })),
    fvaRecord: jest.fn(() => [ "records" ]),
    fbExists: jest.fn(( sPath ) => sPath === "present"),
    faObservationInput: jest.fn(() => ({ aObservation: "observations" })),
    aParseCache: { cache: true }
  };

  const aWithTests = faModelForReader( reader, true );
  expect( aWithTests ).toEqual({ aInput: expect.objectContaining({
    sDirRoot: "/project",
    vaSpec: [ "specifications" ],
    vaTest: [ "tests" ],
    vaCode: [ "implementations" ],
    vaRecord: [ "records" ],
    aFiles: reader,
    aObsInput: { aObservation: "observations" },
    aParseCache: { cache: true }
  }) });
  expect( aWithTests.aInput.fbExists( "present" )).toBe( true );
  expect( aWithTests.aInput.fbExists( "absent" )).toBe( false );

  const aWithoutTests = faModelForReader( reader, false );
  expect( aWithoutTests.aInput.vaTest ).toEqual([]);

  vaCurrentSpec = [
    "specifications/removed.md", "specifications/current.md"
  ];
  const aBeforeRemoval = faModelForReader( reader, false );
  expect( aBeforeRemoval.aInput.vaSpec ).toEqual([
    "specifications/removed.md", "specifications/current.md"
  ]);

  vaCurrentSpec = [ "specifications/current.md" ];
  const aCurrentInventory = faModelForReader( reader, false );
  expect( aCurrentInventory.aInput.vaSpec ).toEqual([
    "specifications/current.md"
  ]);
  expect( aCurrentInventory.aInput.vaSpec )
    .not.toContain( "specifications/removed.md" );
  expect( faModel ).toHaveBeenCalledTimes( 4 );
});

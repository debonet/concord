"use strict";

const fs = require( "fs" );
const path = require( "path" );

jest.mock( "../scripts/spec-coverage-map.js", () => ({
  LinkReader: class {
    faLinks(){ return { aTestIndex: new Map() };}
  },
  faMapJoined: jest.fn()
}));

const { faMapJoined } = require( "../scripts/spec-coverage-map.js" );
const { fzMeasure } = require( "../scripts/spec-coverage-measure.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/coverage-measure-no-write-unit-" )
);
const vsProtected = [
  "data/keep.json",
  "specs/keep.md",
  "implementation_notes/keep.md",
  "src/keep.js",
  "test/keep.test.js",
  "package.json",
  "jest.config.js",
  "spec-coverage-review.md"
];

const fWriteProtected = () => vsProtected.forEach(( sPath, n ) => {
  const sPathAbs = path.join( sDirRoot, sPath );
  fs.mkdirSync( path.dirname( sPathAbs ), { recursive: true });
  fs.writeFileSync( sPathAbs, "protected " + n + "\n" );
});

const faProtectedSnapshot = () => Object.fromEntries(
  vsProtected.map(( sPath ) => [
    sPath,
    fs.readFileSync( path.join( sDirRoot, sPath ), "utf8" )
  ])
);

const aCoverage = {
  vsCommandBefore: [],
  vaRun: [
    { sName: "root", sDirRun: ".", sRunner: "jest" },
    { sName: "web", sDirRun: "site", sRunner: "jest" }
  ],
  vsDirSource: []
};
const runner = {
  fbCommand: jest.fn(() => true),
  faRunSuite: jest.fn(() => ({
    aSummary: {
      cPassed: 1, cFailed: 0, cSkipped: 0,
      cSuiteRuntimeError: 0, vsPathSuiteError: []
    }
  })),
  ftGit: jest.fn(() => ({ sRevision: "fixture-revision", bDirty: false }))
};

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-dokd3g
// @proves s-sb9jpz
// @proves s-il6j8g
/* {#ut-gmlce4} */ test( "fzMeasure runs declared suites, writes only under tmp and preserves the last measurement on unresolved calls", () => {
  fWriteProtected();
  fs.mkdirSync( path.join( sDirRoot, "tmp", "spec-coverage" ), {
    recursive: true
  });
  const aProtectedBefore = faProtectedSnapshot();
  const fWriteErr = jest.fn();
  faMapJoined.mockReturnValue({ vaAttributionProblem: [] });

  expect( fzMeasure({
    sDirRoot,
    aConfig: {},
    aCoverage,
    runner,
    fWriteErr,
    fsTime: () => "fixture-time"
  })).toBe( 0 );
  expect( runner.faRunSuite.mock.calls.map(([ aSuiteDef ]) => aSuiteDef.sSuite ))
    .toEqual([ "root", "web" ]);
  expect( faProtectedSnapshot()).toEqual( aProtectedBefore );

  const sPathMeasurement = path.join(
    sDirRoot, "tmp", "spec-coverage", "measurement.json"
  );
  fs.writeFileSync( sPathMeasurement, "previous measurement\n" );
  faMapJoined.mockReturnValue({ vaAttributionProblem: [{
    sSuite: "root",
    sName: "missing callsite",
    sPathTest: "test/unknown.test.js",
    sReason: "unmapped-callsite"
  }] });

  expect( fzMeasure({
    sDirRoot,
    aConfig: {},
    aCoverage,
    runner,
    fWriteErr,
    fsTime: () => "fixture-time"
  })).toBe( 1 );
  expect( fWriteErr.mock.calls.at( -1 )[ 0 ]).toContain(
    "the root suite did not run to completion (test invocation "
      + "missing callsite in test/unknown.test.js"
  );
  expect( fs.readFileSync( sPathMeasurement, "utf8" ))
    .toBe( "previous measurement\n" );
  expect( faProtectedSnapshot()).toEqual( aProtectedBefore );
});

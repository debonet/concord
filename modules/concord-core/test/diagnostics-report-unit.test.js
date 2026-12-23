"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );
const fzReport = ( reader, sPath, fWrite ) => fzDiagnostics(
  sPath === undefined ? [] : [ sPath ], reader.sDirRoot, fWrite, fWrite
);
const { fWriteConcord, fzCommandInProcess } = require(
  "../../../test/concord-fixture.js"
);

const sRoot = path.join( __dirname, "../../../tmp/report-modularization-unit" );
const sRootReport = path.join( __dirname, "../../../tmp/report-diagnostics-unit" );

afterEach(() => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.rmSync( sRootReport, { recursive: true, force: true });
});

// @proves s-6ls2oh
// @proves s-bxs0rr
// @proves s-l0wfl7
// @proves s-1fwxnq
// @proves s-vcpu9h
// @proves s-e287lm
// @proves s-sfuntg
/* {#ut-d6856n} */ test( "reports pointer, check, observation, and test-unit findings", () => {
  fs.rmSync( sRootReport, { recursive: true, force: true });
  fs.mkdirSync( path.join( sRootReport, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRootReport, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sRootReport, "test" ), { recursive: true });
  fWriteConcord( sRootReport, {
    spec_directories: [ "specs" ],
    test_directories: [ "test" ],
    read_directories: [ "specs", "src", "test" ],
    languages: [ "javascript" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    observations_file: "observations.md",
    rules_files: []
  });

  const sTextA = "The first behavior is available.";
  const sTextB = "The second behavior is available.";
  fs.writeFileSync( path.join( sRootReport, "specs", "report.md" ), [
    "# Report fixture", "", "## Rules", "",
    `* {#s-aaa001 <arch} ${sTextA}`,
    `* {#s-bbb001 <arch} ${sTextB}`,
    "* {#p-pnt001 >specs/missing.md} This pointer is unresolved.",
    "* {#i-check1} **Do:** inspect the page. **Look for:** the heading.", ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sRootReport, "observations.md" ), [
    "# Observations", "", "## {#o-obs001} A report fixture observation", "",
    "The report preserves this observation.", ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sRootReport, "src", "a.js" ), [
    "// @implements s-aaa001",
    "// #im-00000001", "// @tested-by #ut-aaa001",
    "// @tested-by #it-bbb001", "export const a = 1;", ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sRootReport, "src", "b.js" ), [
    "// @implements s-bbb001",
    "// #im-00000002", "// @tested-by #it-bbb001",
    "export const b = 2;", ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sRootReport, "test", "report.test.js" ), [
    "// @spec specs/report.md",
    "// @proves s-aaa001",
    "/* {#ut-aaa001} */ test( 'unit', () => expect( true ).toBe( true ));",
    "// @proves s-aaa001",
    "// @proves s-bbb001",
    "/* {#it-bbb001} */ test( 'integration', () => expect( true ).toBe( true ));",
    ""
  ].join( "\n" ));

  expect( fzCommandInProcess(
    [ "remap" ], sRootReport, () => {}, () => {}
  )).toBe( 0 );
  const aContext = faContextModel( sRootReport );
  expect( aContext.sProblem ).toBe( null );
  let sAll = "";
  expect( fzReport( aContext.reader, undefined, ( s ) => { sAll += s; } ))
    .toBe( 0 );
  expect( sAll ).toContain( "dangling targets" );
  expect( sAll ).toContain( "interactive checks with no implementation link" );
  expect( sAll ).toContain( "Observations: 1" );
  expect( sAll ).toContain( "1 unit test" );
  expect( sAll ).toContain( "1 integration test" );
  expect( sAll ).toContain( "0 integration tests spanning modules" );

  let sForSpec = "";
  expect( fzReport( aContext.reader, "specs/report.md", ( s ) => {
    sForSpec += s;
  })).not.toBe( 0 );
  expect( sForSpec ).toContain( "dangling targets" );
  expect( sForSpec ).not.toContain( "Observations:" );

  fs.writeFileSync( path.join( sRootReport, "specs", "unclosed.md" ), [
    "# Unclosed fence fixture", "", "* {#s-unc001} Before.", "",
    "~~~text", "Inside.", ""
  ].join( "\n" ));
  let sForUnclosed = "";
  expect( fzReport( aContext.reader, "specs/unclosed.md", ( s ) => {
    sForUnclosed += s;
  })).not.toBe( 0 );
  expect( sForUnclosed ).toContain( "unclosed" );

  let sForMissing = "";
  expect( fzReport( aContext.reader, "specs/missing.md", ( s ) => {
    sForMissing += s;
  })).not.toBe( 0 );
  expect( sForMissing ).toBe( "diagnostics: no spec at specs/missing.md\n" );
});

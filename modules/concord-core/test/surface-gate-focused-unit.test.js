"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { sPathConcord, fWriteConcord } = require( "../../../test/concord-fixture.js" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );

const { fzGate } = require( "../scripts/validate.js" );

const aTestGateOptions = {
  vaModuleIssue: [],
  fvaRuntimeCoverageFinding: () => []
};

const sDirFixture = path.join(
  __dirname, "..", "tmp", "surface-gate-focused-unit-" + process.pid
);

afterEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

const fWriteIntegrityBaseline = ( sSpecText ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  fs.mkdirSync( path.join( sDirFixture, "specs" ), { recursive: true });
  fs.writeFileSync( path.join( sDirFixture, "specs/a.md" ), sSpecText );
  const aRemap = spawnSync(
    process.execPath, [ sPathConcord, "remap" ], {
      cwd: sDirFixture, encoding: "utf8"
    }
  );
  expect( aRemap.status ).toBe( 0 );
};

// @proves s-nktt4y
/* {#ut-y6kb3t} */ test( "a lone derived surface adds no parent-missing gate entry", () => {
  const sSpecText = [
    "# A", "", "Statement ids: complete", "", "## API", "",
    "* {#s-sf0000} A permission question is plain text.",
    "* {#s-sf0001 <arch surface=browser} {s-sf0000} applied to the browser.", ""
  ].join( "\n" );
  fWriteIntegrityBaseline( sSpecText );
  const reader = {
    sDirRoot: sDirFixture,
    fvsDirExpanded: () => [ "specs" ],
    fvaSpec: () => [{
      sPath: "specs/a.md",
      sText: sSpecText
    }],
    fvaTest: () => [],
    faFilesRead: () => ({ vaCiter: [], vaGuided: [], vaSideBad: [] }),
    fvaRecord: () => [],
    fbExists: () => false,
    faObservationInput: () => ({
      sPathObs: null, sTextObs: null, vaRules: [], vaCode: []
    })
  };

  let sOutput = "";
  const cExit = fzGate( reader, ( sText ) => { sOutput += sText; },
    aTestGateOptions
  );
  expect( cExit ).toBe( 1 );
  expect( sOutput ).not.toContain( "s-sf0000" );
  expect( sOutput ).toContain( "Gate: refused" );
});

// @proves s-6e627b
// @proves s-b4ace0
/* {#ut-llxv7r} */ test( "an incomplete specification blocks the gate", () => {
  const sSpecText = [
    "# A", "", "Statement ids: open", "", "## Requirements", "",
    "* {#s-open01} A pending requirement.", ""
  ].join( "\n" );
  fWriteIntegrityBaseline( sSpecText );
  const reader = {
    sDirRoot: sDirFixture,
    aConfig: { dirs_specs: [ "specs" ], dirs_intents: [] },
    fvsDirExpanded: () => [ "specs" ],
    fvaSpec: () => [{
      sPath: "specs/a.md",
      sText: sSpecText
    }],
    fvaTest: () => [],
    faFilesRead: () => ({ vaCiter: [], vaGuided: [], vaSideBad: [] }),
    fvaRecord: () => [],
    fbExists: () => false,
    faObservationInput: () => ({
      sPathObs: null, sTextObs: null, vaRules: [], vaCode: []
    })
  };

  let sOutput = "";
  const cExit = fzGate( reader, ( sText ) => { sOutput += sText; }, {
    ...aTestGateOptions, bStrict: true
  });

  expect( cExit ).toBe( 1 );
  expect( sOutput ).toContain( "specification is incomplete" );
  expect( sOutput ).toMatch( /Gate: refused, \d+ entries\n$/ );
});

// @proves s-ofpack
// @proves s-91be28
// @proves s-19b75a
// @proves s-5558fm
// @proves s-31sdut
// @proves s-x77vur
/* {#ut-pvfrnf} */ test( "the whole-project gate reports ordinary and strict refusals", () => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  fs.mkdirSync( path.join( sDirFixture, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sDirFixture, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sDirFixture, "test" ), { recursive: true });

  const sTextA = "A required behavior in the first spec.";
  const sTextB = "A required behavior in the second spec.";
  const sTextC = "A planned behavior without an implementation.";
  const sTextD = "An incomplete-spec finding is report-only.";
  const sHashB = fsHashForText( sTextB );
  fs.writeFileSync( path.join( sDirFixture, "specs/a.md" ), [
    "# A", "", "Statement ids: complete", "", "## API", "",
    `* {#s-gatv01} ${sTextA}`,
    `* {#s-gatv03 not-yet-implemented} ${sTextC}`, ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirFixture, "specs/b.md" ), [
    "# B", "", "Statement ids: complete", "", "## API", "",
    `* {#s-gatv02} ${sTextB}`, ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirFixture, "specs/incomplete.md" ), [
    "# Incomplete", "", "Statement ids: open", "", "## API", "",
    `* {#s-gatv04} ${sTextD}`, ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirFixture, "src/b.js" ), [
    `// @implements s-gatv02@${sHashB}`,
    "// #im-12345678",
    "const behavior = () => true;",
    ""
  ].join( "\n" ));

  const aContext = faContextModel( sDirFixture );
  let sOutput = "";
  const cExit = fzGate( aContext.reader, ( sText ) => { sOutput += sText; }, {
    ...aTestGateOptions, bStrict: true
  });

  expect( cExit ).toBe( 1 );
  expect( sOutput ).toContain( "(7) s-gatv01  specs/a.md:7" );
  expect( sOutput ).toContain( "(7) s-gatv03  not-yet-implemented  specs/a.md:8" );
  expect( sOutput ).toContain( "(7) s-gatv04  specs/incomplete.md:7" );
  expect( sOutput ).toContain( "(31) specs/incomplete.md" );
  expect( sOutput ).toContain( "(42) src/b.js" );
  expect( sOutput ).toContain( "run concord migrate link-refine --next" );
  expect( sOutput ).toContain( "(43) src/b.js" );
  expect( sOutput ).toContain( "run concord migrate test-refine --next" );
  expect( sOutput ).toMatch( /Gate: refused, \d+ entries\n$/ );

  const sReferencesSpec = [
    "# References", "", "Statement ids: complete", "", "## Links", "",
    "* {#s-pres01} A present statement.",
    "* {#s-root01} A statement with a dangling inclusion {s-miss01}.",
    ""
  ].join( "\n" );
  fWriteIntegrityBaseline( sReferencesSpec );
  fWriteConcord( sDirFixture, { observations_file: "observations.md" });
  fs.mkdirSync( path.join( sDirFixture, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sDirFixture, "assets" ), { recursive: true });
  fs.mkdirSync( path.join( sDirFixture, "test" ), { recursive: true });
  fs.writeFileSync( path.join( sDirFixture, "src/reference.js" ), [
    "// @implements s-miss02",
    "const aReference = true;", ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirFixture, "test/reference.test.js" ), [
    "// @spec specs/a.md",
    "// @proves s-pres01@0000000",
    "// @proves s-miss03",
    "/* {#it-ref001} */ test( \"references an absent statement\", () => {} );", ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirFixture, "src/reference.json" ), "{}\n" );
  fs.writeFileSync( path.join( sDirFixture, "src/reference.json.concord" ), [
    "@implements s-miss04", ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirFixture, "observations.md" ), [
    "# Observations", "",
    "## {#o-bad001 >s-miss05} An observation cites an absent statement.", ""
  ].join( "\n" ));

  const aReferenceContext = faContextModel( sDirFixture );
  let sBadReferenceOutput = "";
  const cBadReferenceExit = fzGate(
    aReferenceContext.reader, ( sText ) => { sBadReferenceOutput += sText; },
    aTestGateOptions
  );
  expect( cBadReferenceExit ).toBe( 1 );
  expect( sBadReferenceOutput ).toContain( "s-miss01" );
  expect( sBadReferenceOutput ).toContain( "s-miss02" );
  expect( sBadReferenceOutput ).toContain( "s-miss03" );
  expect( sBadReferenceOutput ).toContain( "s-miss04" );
  expect( sBadReferenceOutput ).toContain( "s-miss05" );
  expect( sBadReferenceOutput ).toContain( "legacy stamped specification link; remove the hash suffix" );
  expect( sBadReferenceOutput ).toContain( "src/reference.js" );
  expect( sBadReferenceOutput ).toContain( "test/reference.test.js" );
  expect( sBadReferenceOutput ).toContain( "src/reference.json.concord" );
  expect( sBadReferenceOutput ).toContain( "observations.md:3" );
});

// @proves s-rkd937
/* {#ut-4k3p9d} */ test( "the direct gate output sorts refusing lines by list, path, and line", () => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  fs.mkdirSync( path.join( sDirFixture, "specs", "nested" ), { recursive: true });
  fs.writeFileSync( path.join( sDirFixture, "specs/a.md" ), [
    "# A", "", "Statement ids: complete", "", "## API", "",
    "* {#s-ord001} First missing implementation.",
    "* {#s-ord002} Second missing implementation.", ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirFixture, "specs/nested/b.md" ), [
    "# B", "", "Statement ids: complete", "", "## API", "",
    "* {#s-ord003} Nested missing implementation.", ""
  ].join( "\n" ));
  const aRemap = spawnSync(
    process.execPath, [ sPathConcord, "remap" ], {
      cwd: sDirFixture, encoding: "utf8"
    }
  );
  expect( aRemap.status ).toBe( 0 );

  const aContext = faContextModel( sDirFixture );
  let sOutput = "";
  expect( fzGate( aContext.reader, ( sText ) => { sOutput += sText; },
    aTestGateOptions
  )).toBe( 1 );
  expect( sOutput.split( "\n" ).filter(( sLine ) => sLine.startsWith( "(7) " )) )
    .toEqual([
      "(7) s-ord001  specs/a.md:7",
      "(7) s-ord002  specs/a.md:8",
      "(7) s-ord003  specs/nested/b.md:7"
    ]);
});

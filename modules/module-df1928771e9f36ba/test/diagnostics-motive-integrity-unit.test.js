"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );
const { faContextModel } = require(
  "../project-index/scripts/project-relationship-context.js"
);
const { faSpecificationIntegrity } = require(
  "../scripts/specification-integrity.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "../scripts/specification-integrity-writer.js"
);
const { fzWriteMotiveIntegrity } = require(
  "../scripts/motive-integrity-writer.js"
);
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const faFixture = ( vaMotive ) => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/diagnostics-motive-integrity-" )
  );
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    intent_directories: [ "intent" ],
    read_directories: [ "specs", "intent", "test" ],
    ignored_directories: [],
    suites: [{ name: "root", directories: [ "test" ] }]
  });
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "intent" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "specs/rule.md" ), "# Rule\n" );
  vaMotive.forEach(( sText, i ) => fs.writeFileSync(
    path.join( sRoot, `intent/motive-${i}.md` ), `* ${sText}\n`
  ));
  const aContext = faContextModel( sRoot );
  fzWriteSpecificationIntegrity(
    sRoot, faSpecificationIntegrity( sRoot, aContext.aModel )
  );
  return sRoot;
};

const faRun = ( sRoot ) => {
  let sOutput = "";
  const cExit = fzDiagnostics(
    [], sRoot, ( sText ) => { sOutput += sText; }
  );
  return { cExit, sOutput };
};

const fzBaselineMotives = ( sRoot ) => {
  const aContext = faContextModel( sRoot );
  fzWriteMotiveIntegrity( sRoot, {
    aNext: {
      version: 1,
      motives: Object.fromEntries( aContext.aModel.vaMarker
        .filter(( a ) => a.sType === "m" && a.sId )
        .map(( a ) => [ a.sId, {
          hash: require( "../scripts/motive-integrity.js" )
            .fsMotiveHash( a ),
          status: "active"
        } ]))
    }
  });
};

// @spec modules/module-df1928771e9f36ba/specs/motive-integrity.md
// @spec modules/module-df1928771e9f36ba/specs/specification-immutability.md
// @proves s-mig033
// @proves s-mig034
// @proves s-84263e
/* {#ut-krs5h8} */ test( "diagnostics reports motive-ledger and identity violations", () => {
  const sMissing = faFixture([ "{#m-abc123} USER: Keep this exact intent." ]);
  try{
    const aRun = faRun( sMissing );
    expect( aRun.cExit ).toBe( 1 );
    expect( aRun.sOutput ).toContain(
      ".concord/motive-hashes.json is missing"
    );
  }
  finally{
    fs.rmSync( sMissing, { recursive: true, force: true });
  }

  const vaCase = [
    {
      sName: "malformed ledger schema",
      vaMotive: [ "{#m-abc123} USER: Keep this exact intent." ],
      aLedger: { version: 2, motives: {} },
      sExpected: "invalid motive-hashes.json schema"
    },
    {
      sName: "malformed motive record",
      vaMotive: [ "{#m-abc123} USER: Keep this exact intent." ],
      aLedger: { version: 1, motives: {
        "m-abc123": { hash: "bad", status: "active" }
      }},
      sExpected: "invalid motive integrity record for #m-abc123"
    },
    {
      sName: "retired identity reuse",
      vaMotive: [ "{#m-abc123} USER: Keep this exact intent." ],
      aLedger: { version: 1, motives: {
        "m-abc123": { hash: "a".repeat( 64 ), status: "retired" }
      }},
      sExpected: "retired motive id #m-abc123 may not be reused"
    }
  ];
  vaCase.forEach(({ vaMotive, aLedger, sExpected }) => {
    const sRoot = faFixture( vaMotive );
    try{
      fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
      fs.writeFileSync(
        path.join( sRoot, ".concord/motive-hashes.json" ),
        JSON.stringify( aLedger )
      );
      const aRun = faRun( sRoot );
      expect( aRun.cExit ).toBe( 1 );
      expect( aRun.sOutput ).toContain( sExpected );
    }
    finally{
      fs.rmSync( sRoot, { recursive: true, force: true });
    }
  });

  const sChanged = faFixture([ "{#m-abc123} USER: Keep this exact intent." ]);
  try{
    fzBaselineMotives( sChanged );
    fs.writeFileSync( path.join( sChanged, "intent/motive-0.md" ),
      "* {#m-abc123} USER: Changed intent.\n" );
    const aRun = faRun( sChanged );
    expect( aRun.cExit ).toBe( 1 );
    expect( aRun.sOutput ).toContain(
      "immutable motive #m-abc123 has changed"
    );
  }
  finally{
    fs.rmSync( sChanged, { recursive: true, force: true });
  }

  const sDuplicate = faFixture([
    "{#m-abc123} USER: First copy.",
    "{#m-abc123} USER: Second copy."
  ]);
  try{
    const aRun = faRun( sDuplicate );
    expect( aRun.cExit ).toBe( 1 );
    expect( aRun.sOutput.match( /duplicate motive id #m-abc123/g ) )
      .toHaveLength( 2 );
  }
  finally{
    fs.rmSync( sDuplicate, { recursive: true, force: true });
  }

  const sDeleted = faFixture([ "{#m-abc123} USER: Keep this exact intent." ]);
  try{
    fzBaselineMotives( sDeleted );
    fs.rmSync( path.join( sDeleted, "intent/motive-0.md" ));
    const aRun = faRun( sDeleted );
    expect( aRun.cExit ).toBe( 1 );
    expect( aRun.sOutput ).toContain(
      "motive #m-abc123 was removed; run concord remap"
    );
  }
  finally{
    fs.rmSync( sDeleted, { recursive: true, force: true });
  }
});

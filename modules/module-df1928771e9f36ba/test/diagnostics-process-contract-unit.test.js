"use strict";

const fs = require( "fs" );
const path = require( "path" );
const assert = require( "assert" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );
const { faContextModel } = require( "../project-index/scripts/project-relationship-context.js" );
const { faSpecificationIntegrity } = require(
  "../scripts/specification-integrity.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "../scripts/specification-integrity-writer.js"
);
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @spec specs/concord-process.md
// @proves s-vl53fd
// @proves s-f1np35
/* {#ut-3453iz} */ test( "diagnostics accepts no path or one spec path", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/diagnostics-process-contract-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [ "specs" ],
      ignored_directories: []
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "specs", "only.md" ), [
      "# Only", "", "Statement ids: complete", "", "## Rules", "",
      "* {#s-only01 <arch} This spec is selected by its path.",
      "* {#p-only01 >specs/missing.md} The selected report has one pointer.", ""
    ].join( "\n" ));
    fs.writeFileSync( path.join( sDirRoot, "specs", "other.md" ), [
      "# Other", "", "Statement ids: complete", "", "## Rules", "",
      "* {#s-other01 <arch} This spec appears only in the whole-tree report.",
      "* {#p-other01 >specs/other-missing.md} This pointer is out of scope.", ""
    ].join( "\n" ));
    const aContext = faContextModel( sDirRoot );
    fzWriteSpecificationIntegrity(
      sDirRoot, faSpecificationIntegrity( sDirRoot, aContext.aModel )
    );

    let sAll = "";
    assert.strictEqual(
      fzDiagnostics( [], sDirRoot, ( s ) => { sAll += s; }), 0
    );
    assert.match( sAll, /dangling targets/ );
    assert.match( sAll, /specs\/only\.md/ );
    assert.match( sAll, /specs\/other\.md/ );
    assert.match( sAll, /specs\/other-missing\.md/ );

    let sSelected = "";
    const cSelected = fzDiagnostics(
      [ "specs/only.md" ], sDirRoot, ( s ) => { sSelected += s; }
    );
    assert.notStrictEqual( cSelected, 0 );
    assert.match( sSelected, /specs\/only\.md/ );
    assert.doesNotMatch( sSelected, /specs\/other\.md/ );
    assert.doesNotMatch( sSelected, /specs\/other-missing\.md/ );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

// @spec modules/module-df1928771e9f36ba/specs/relationship-analysis.md
// @proves s-ggaonb
/* {#ut-4pwc3h} */ test( "the unlinked-test report covers all files or only the selected spec", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/diagnostics-unlinked-scope-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "specs", "test" ],
      ignored_directories: []
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
    [ [ "a", "ut-unl001" ], [ "b", "ut-unl002" ] ].forEach(
      ([ sName, sId ]) => {
        fs.writeFileSync( path.join( sDirRoot, "specs", sName + ".md" ),
          `# ${sName}\n\nStatement ids: complete\n` );
        fs.writeFileSync(
          path.join( sDirRoot, "test", sName + ".test.js" ),
          `// @spec specs/${sName}.md\n/* {#${sId}} */ `
            + `test( "${sName}", () => {} );\n`
        );
      }
    );
    const aContext = faContextModel( sDirRoot );
    fzWriteSpecificationIntegrity(
      sDirRoot, faSpecificationIntegrity( sDirRoot, aContext.aModel )
    );

    let sAll = "";
    assert.strictEqual(
      fzDiagnostics( [], sDirRoot, ( s ) => { sAll += s; }), 0
    );
    assert.match( sAll, /test\/a\.test\.js  1/ );
    assert.match( sAll, /test\/b\.test\.js  1/ );
    assert.match( sAll, /Unlinked tests: 2 of 2/ );

    let sSelected = "";
    fzDiagnostics( [ "specs/a.md" ], sDirRoot, ( s ) => { sSelected += s; });
    assert.match( sSelected, /test\/a\.test\.js  1/ );
    assert.doesNotMatch( sSelected, /test\/b\.test\.js/ );
    assert.match( sSelected, /Unlinked tests: 1 of 1/ );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

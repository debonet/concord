"use strict";

const {
  ftMaskRust,
  ftMaskForPath,
  fsNormalForFile,
  faProgramForPath,
  faModel,
  fsReasonForTargetForm,
  fnAfterTemplate,
  fnRustBlockEnd,
  fsNameAt,
  fvsTargetForMarker,
  TargetHasher,
  fsJsonForScript,
  TreeReader,
  aFilesNone,
  aListNoTestedBy,
  aListCodeRefBad
} = require( "../scripts/spec-map.js" );

// @proves s-zcb6gq@fdaa5bb
// @proves s-1a9ecj@2117295
// @proves s-me9dys@227966a
describe( "source text used for target hashes", () => {
  /* {#t-lbmygb} */ test( "normalises JavaScript, CSS, HTML, Rust and TypeScript source", () => {
    const sJs = "const value = 1; // ignore me\nvalue++";
    const sCss = "a { color: 'red\\'blue'; /* hidden */ }";
    const sHtml = "<script>const value = 1;</script>";
    const sRs = "let value = r##\"hidden\"##; // comment\nvalue += 1;";
    const sTs = "import type { Thing } from 'types';\n"
      + "interface Shape { width: number }\nconst width: number = 1;";
    expect( fsNormalForFile( "src/a.js", sJs )).not.toContain( "ignore me" );
    expect( fsNormalForFile( "src/a.css", sCss )).not.toContain( "hidden" );
    expect( fsNormalForFile( "src/a.html", sHtml )).toContain( "value" );
    expect( fsNormalForFile( "src/a.rs", sRs )).not.toContain( "comment" );
    expect( fsNormalForFile( "src/a.rs", sRs )).toContain( "hidden" );
    expect( fsNormalForFile( "src/a.ts", sTs )).toContain( "const width=1" );
  });

  // @proves s-z6r8qu@bc64f8c
  // @proves s-p069rs@d53d867
  /* {#t-q4z9lq} */ test( "classifies Rust comments, nested comments, raw strings and byte strings", () => {
    const sSource = "// line\n/* outer /* nested */ end */\n"
      + "let raw = br##\"text // stays literal\"##;\nlet byte = b\"x\";\n"
      + "let ch = 'x';";
    const [ sMasked, vnComment, vnBlock, aRange ] = ftMaskRust( sSource );
    expect( vnComment ).toHaveLength( 1 );
    expect( vnBlock ).toHaveLength( 1 );
    expect( aRange.vtLiteral ).toHaveLength( 3 );
    expect( sMasked ).not.toContain( "nested" );
    expect( ftMaskForPath( sSource, "src/a.rs" )[ 0 ] ).toBe( sMasked );
  });

  /* {#t-m2bvb2} */ test( "reads TypeScript syntax nodes when valid and declines a broken program", () => {
    expect( faProgramForPath(
      "import type { Thing } from 'types'; interface Shape {}",
      "src/a.ts"
    ) ).not.toBeNull();
    expect( faProgramForPath( "const = ;", "src/b.tsx" ) ).toBeNull();
    expect( faProgramForPath( "const value = 1;", "src/a.js" ) ).toBeNull();
  });

  // @proves s-6dpng1@58d403a
  // @proves s-7llevg@6c2799e
  /* {#t-jp0kz1} */ test( "pending status is hash-neutral and is rejected on a placeholder", () => {
    const aModel = faModel({
      vaSpec: [{
        sPath: "specs/a.md",
        sText: "# A\n\n## API\n\n"
          + "* {#s-abc123} Planned behavior.\n"
          + "* {#s-def456 not-yet-implemented} Planned behavior.\n"
          + "* {#s-? not-yet-implemented} Placeholder.\n"
          + "* {#p-ghi789 >specs/a.md not-yet-implemented} Invalid pointer flag.\n"
      }],
      vaTest: []
    });
    const aPlain = aModel.vaMarker.find(( aMarker ) => aMarker.sId === "s-abc123");
    const aPending = aModel.vaMarker.find(( aMarker ) => aMarker.sId === "s-def456");
    const aBadPlaceholder = aModel.vaMarker.find(( aMarker ) => aMarker.bPlaceholder);
    expect( aPending.bNotImplemented ).toBe( true );
    expect( aPending.sHash ).toBe( aPlain.sHash );
    expect( aBadPlaceholder.vsReasonAttr ).toContain(
      "not-yet-implemented flag on a placeholder"
    );
    expect( aModel.vaMarker.find(( aMarker ) => aMarker.sId === "p-ghi789")
      .vsReasonAttr ).toContain( "not-yet-implemented flag on a line of type pointer (p)" );
  });

  // @proves s-dhs2hx@db209fb
  // @proves s-7h4j0s@512c0f5
  /* {#t-ba240n} */ test( "recognizes only the supported child spec collection form", () => {
    expect( fsReasonForTargetForm( "packages/*/specs/" )).toBeNull();
    expect( fsReasonForTargetForm( "packages/name/specs/" )).toBeNull();
    expect( fsReasonForTargetForm( "packages/*/spec/" )).toBeNull();
    expect( fsReasonForTargetForm( "packages/*/src/" )).not.toBeNull();
    expect( fsReasonForTargetForm( "packages/*/other/*/spec/" )).not.toBeNull();
  });

  // @proves s-j8ahje@91cc810
  /* {#t-xfsi7c} */ test( "an in-memory map with no collection reader cannot resolve child projects", () => {
    const aModel = faModel({
      vaSpec: [{
        sPath: "specs/a.md",
        sText: "# A\n\n## API\n\n"
          + "* {#p-abc123 >packages/*/specs/} Child specs.\n"
      }],
      vaTest: []
    });
    expect( aModel.aLines.vaTarget.map(( aEntry ) => aEntry.sReason ))
      .toContain( "no collection reader" );
  });

  // @proves s-vjgnay@5c0f583
  // @proves s-dhs2hx@db209fb
  /* {#t-y6yxez} */ test( "accepts a spec path and a heading target, and hashes the heading", () => {
    const aModel = faModel({
      vaSpec: [{
        sPath: "specs/a.md",
        sText: "# Alpha\n\n## Heading\n\nSome text.\n"
      }],
      vaTest: []
    });
    const hasher = new TargetHasher( aModel, {
      aFiles: {}, fbExists: () => true
    });
    expect( fsReasonForTargetForm( "specs/a.md" )).toBeNull();
    expect( hasher.fsHash( "specs/a.md#heading" )).toMatch( /^[0-9a-f]{7}$/ );
    expect( hasher.fsHash( "unknown target" )).toBeNull();
    const aFiles = {
      fsKind: ( sPath ) => sPath === "specs/a.md" ? "file" : null,
      fsTextAt: () => "# Alpha\n\n## Heading\n\nSome text.\n",
      fvsPathFile: () => []
    };
    expect( new TargetHasher( aModel, {
      aFiles, fbExists: () => true
    }).fsHash( "specs/a.md" )).toMatch( /^[0-9a-f]{7}$/ );
  });

  /* {#t-o8pqox} */ test( "an unterminated table template extends to the end of text", () => {
    expect( fnAfterTemplate( "`table ${value}", 0 ) ).toBe( 15 );
  });

  // @proves s-cwbb50@b1fa155
  /* {#t-6bej1q} */ test( "an unterminated string test name has no parsed name", () => {
    expect( fsNameAt( "\"unterminated name", 0 )).toBeNull();
  });

  /* {#t-gyuigs} */ test( "a Rust block scan stops at its close or at end of source", () => {
    expect( fnRustBlockEnd( "fn a() { { } }", 7 )).toBe( 14 );
    expect( fnRustBlockEnd( "fn a() { { }", 7 )).toBe( 12 );
  });

  // @proves s-vjgnay@5c0f583
  /* {#t-kzyaqr} */ test( "a missing target list is empty and a target list splits on commas", () => {
    expect( fvsTargetForMarker({ sTargets: null })).toEqual([]);
    expect( fvsTargetForMarker({ sTargets: "specs/a.md,s-id1234" }))
      .toEqual([ "specs/a.md", "s-id1234" ]);
  });

  // @proves s-i5r6dl@fd54b50
  /* {#t-0bnaeg} */ test( "the worklist serialiser escapes JavaScript line separators", () => {
    const sScript = fsJsonForScript( "before\u2028after\u2029end" );
    expect( sScript ).toBe( '"before\\u2028after\\u2029end"' );
  });

  // @proves s-w75973@e58d191
  /* {#t-27ttx9} */ test( "an interactive check target list is malformed even without an implementation reader", () => {
    expect( aFilesNone.fsKind( "src/missing.js" )).toBeNull();
    expect( aFilesNone.fsTextAt( "src/missing.js" )).toBeNull();
    expect( aFilesNone.fvsPathFile( "src" )).toEqual([]);
    expect( faModel({ vaSpec: [], vaTest: [] }).vaCodeRef ).toEqual([]);
    const aModel = faModel({
      vaSpec: [{
        sPath: "specs/a.md",
        sText: "# A\n\n* {#i-abc123 >src/missing.js} **Do:** open it. "
          + "**Look for:** a box.\n"
      }],
      vaTest: []
    });
    expect( aModel.aLines.vaCheck ).toHaveLength( 1 );
    expect( aModel.aLines.vaCheck[ 0 ].aMarker.vsReasonAttr ).toContain(
      "target list on a line of type interactive check (i)"
    );
  });

  // @proves s-4hsltb@ebe272b
  /* {#t-pc0vx3} */ test( "report rows name untested files and preserve bad reference locations", () => {
    const aFile = { sPath: "src/untested.js" };
    const aRef = { sPath: "src/bad.js", nLine: 4, sText: "bad reference" };
    expect( aListNoTestedBy.fsLine( aFile )).toBe( "src/untested.js" );
    expect( aListNoTestedBy.faPlace( aFile )).toEqual({
      sPath: "src/untested.js", nLine: 1
    });
    expect( aListCodeRefBad.faPlace( aRef )).toBe( aRef );
  });

  /* {#t-k25e06} */ test( "hashes every sorted source file beneath an implementation directory", () => {
    const aFiles = {
      fsKind: ( sPath ) => sPath === "src/tree" ? "dir" : "file",
      fsTextAt: ( sPath ) => sPath.endsWith( ".js" )
        ? "const value = 1;" : "a { color: red; }",
      fvsPathFile: () => [ "src/tree/b.css", "src/tree/a.js" ]
    };
    const hasher = new TargetHasher( {}, { aFiles });
    expect( hasher.fsHash( "src/tree" )).toMatch( /^[0-9a-f]{7}$/ );
  });

  // @proves s-oy6kxo@4b8acb4
  /* {#t-dwmwy2} */ test( "merges overlapping and adjacent check-reference ranges before hashing", () => {
    const sPath = "src/check.js";
    const sText = [ "const a = 1;", "const b = 2;", "const c = 3;",
      "const d = 4;", "const e = 5;", "const f = 6;", "" ].join( "\n" );
    const fRef = ( nSourceStartLine, nSourceEndLine ) => ({
      sKind: "checks", sReason: null, sId: "i-abc123", sPath,
      nSourceStartLine, nSourceEndLine
    });
    const aHasherForRanges = ( vaCodeRef ) => new TargetHasher({
      vaCode: [{ sPath, sText }], vaCodeRef
    }, { aFiles: {} });
    const sOverlapping = aHasherForRanges([
      fRef( 4, 6 ), fRef( 1, 3 ), fRef( 2, 5 ), fRef( 6, 7 )
    ]).fsHashForCheckTarget( sPath, "i-abc123" );
    const sMergedRanges = aHasherForRanges([
      fRef( 1, 6 ), fRef( 6, 7 )
    ]).fsHashForCheckTarget( sPath, "i-abc123" );
    expect( sOverlapping ).toBe( sMergedRanges );
  });

  /* {#t-jpkbmz} */ test( "hashes a unique marked id", () => {
    const aModel = faModel({ vaSpec: [{
      sPath: "specs/a.md",
      sText: "# Alpha\n\n* {#s-abc123} A rule.\n"
    }], vaTest: [] });
    const hasher = new TargetHasher( aModel, { aFiles: {}, fbExists: () => true });
    expect( hasher.fsHash( "s-abc123" )).toMatch( /^[0-9a-f]{7}$/ );
  });

  // @proves s-ai27le@cd405d1
  /* {#t-lidb5s} */ test( "reads valid test-unit identities from virtual sidecar directives", () => {
    const aModel = faModel({ vaSpec: [], vaTest: [{
      sPath: "test/side.test.js",
      sText: "test( \"works\", () => {} );\n",
      bSide: true,
      sPathSidecar: "test/side.test.js.concord",
      vaOverlayDirective: [
        { sText: "{#t-abc123}", nVirtualLine: 1 },
        { sText: "not a test identity", nVirtualLine: 3 }
      ]
    }] });
    expect( aModel.vaTestParsed[ 0 ].vaCall[ 0 ].sUnitId ).toBe( "t-abc123" );
    expect( aModel.vaTestParsed[ 0 ].vaTestIdentity ).toEqual([
      expect.objectContaining({ sId: "t-abc123", bSide: true })
    ]);
  });

  // @proves s-j8ahje@91cc810
  // @proves s-bqioq5@e78161a
  // @proves s-5un01z@b74caaa
  /* {#t-9ynue2} */ test( "a check reference naming a specification reports its wrong line type", () => {
    const aModel = faModel({
      vaSpec: [{
        sPath: "specs/a.md",
        sText: "# A\n\n## API\n\n* {#s-abc123} A rule.\n"
      }],
      vaTest: [],
      vaCiter: [{
        sPath: "src/a.js",
        sText: "// @checks s-abc123@0000000\nconst value = 1;\n"
      }]
    });
    expect( aModel.aLines.vaCodeRef[ 0 ].sReason )
      .toMatch( /^names a line of type/ );
  });

  // @proves s-gkhfa4@3deac5b
  // @proves s-z28ucn@585ecdf
  /* {#t-uesmf2} */ test( "an in-memory source with no registered language has no code or follows links", () => {
    const aFile = {
      sPath: "src/unknown.data",
      sText: "ordinary text with no language reader\n"
    };
    const aModel = faModel({
      vaSpec: [], vaTest: [], vaCiter: [ aFile ], vaGuided: [ aFile ]
    });
    expect( aModel.vaCodeRef ).toEqual([]);
    expect( aModel.aLines.vaFollows ).toEqual([]);
  });
});

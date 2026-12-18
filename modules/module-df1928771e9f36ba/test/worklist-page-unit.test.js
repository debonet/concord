// @spec modules/module-df1928771e9f36ba/specs/worklist-page-rendering.md
// @spec specs/concord-process.md
"use strict";
const fs = require( "node:fs" );
const path = require( "node:path" );
const { fsPageForChecks } = require( "../../../test/query-test-api.js" );
const {
  asEntityForChar, asWhyForReason, faWorklistPageRenderers
} = require( "../scripts/worklist-page-rendering.js" );

describe( "worklist page renderer", () => {
  // @proves s-fcd83b
  /* {#ut-v2m6q8} */ test( "maps HTML-special characters to entities", () => {
    expect( asEntityForChar ).toEqual({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;",
      "'": "&#39;"
    });
  });

  // @proves s-5osko4
  /* {#ut-z8m3p4} */ test( "maps reset reasons to their explanatory text", () => {
    expect( asWhyForReason ).toEqual({
      reworded: "Reworded since its pass on ",
      code: "The code it checks changed since its pass on "
    });
  });

  // @proves s-su7q4e
  // @proves s-3q9f1m
  // @proves s-3m5iin
  // @proves s-3y9yt4
  // @proves s-5406e5
  // @proves s-q7m4bx
  /* {#ut-pilaqh} */ test( "renders one escaped card per check in order with target hashes", () => {
    const sTemplate = fs.readFileSync(
      path.join( __dirname, "../scripts/worklist-page.html" ), "utf8"
    );
    const vaCheck = [ "a", "b" ].map(( sId ) => ({
      aMarker: { sId, sHash: "hash-" + sId, sPath: "spec/a.md", nLine: 7 },
      sDo: "**Do** " + sId,
      sLook: "Look for <dialog> & " + sId,
      vaRecord: []
    }));
    const hasher = {
      aModel: { vaCodeRef: [
        { sKind: "checks", sReason: null, sId: "a", sPath: "src/a.js" },
        { sKind: "checks", sReason: null, sId: "b", sPath: "src/b.js" }
      ] },
      fsHashForCheckTarget: ( sPath, sId ) => sPath + "-" + sId
    };

    const sOriginalCwd = process.cwd();
    let sPage;
    try{
      process.chdir( path.join( __dirname, "../../../tmp" ));
      sPage = fsPageForChecks( sTemplate, "A & <B>", vaCheck, hasher );
    } finally{
      process.chdir( sOriginalCwd );
    }
    const sScript = fs.readFileSync(
      path.join( __dirname, "../scripts/worklist-page-script.js" ), "utf8"
    );
    const [ sScriptBeforeData, sScriptAfterData ] = sScript.split( "__DATA__" );

    expect( sPage ).toContain( sScriptBeforeData.trim() );
    expect( sPage ).toContain( sScriptAfterData.trim() );
    expect( sPage ).toContain( "<title>A &amp; &lt;B&gt; hand checks</title>" );
    expect( sPage.indexOf( 'data-id="a"' ) )
      .toBeLessThan( sPage.indexOf( 'data-id="b"' ));
    expect( sPage.match( /<section class="q" data-id=/g )).toHaveLength( 2 );
    expect( sPage ).toContain( "<span class=\"do\">Do a</span>" );
    expect( sPage ).toContain( "Look for &lt;dialog&gt; &amp; a" );
    expect( sPage ).toContain( "Pass — Look for &lt;dialog&gt; &amp; a" );
    expect( sPage ).toContain( "value=\"fail\"><span>Fail</span>" );
    expect( sPage ).toContain( "value=\"unable\"><span>Couldn&#39;t check</span>" );
    expect( sPage ).toContain( '<textarea placeholder="Note (optional)"></textarea>' );
    expect( sPage ).toContain( '"sId":"a","sHash":"hash-a"' );
    expect( sPage ).toContain( '"src/a.js":"src/a.js-a"' );
    expect( sPage ).not.toContain( "__NAME__" );
    expect( sPage ).not.toContain( "__CARDS__" );
    expect( sPage ).not.toContain( "__DATA__" );
  });

  // @proves s-g8fb3h
  /* {#ut-k5y6r2} */ test( "worklist renderer factory returns each page operation", () => {
    const aRenderers = faWorklistPageRenderers({
      asEntityForChar: {}, fvtSpanForText: () => [], asWhyForReason: {},
      fsPlace: () => "", fasHashForTargets: () => [],
      fsOwnToolPath: () => ""
    });
    expect( Object.keys( aRenderers ).sort()).toEqual([
      "fsCardHtml", "fsHtmlEscaped", "fsJsonForScript", "fsOptionHtml",
      "fsPageForChecks", "fsPlainForSpec", "fsWhyForCheck"
    ]);
    expect( Object.values( aRenderers ).every(( fRenderer ) => (
      typeof fRenderer === "function"
    ))).toBe( true );
  });

  // @proves s-su7q4e
  // @proves s-ezm2c1
  /* {#ut-bkwuok} */ test( "renders an explicit empty state when no checks remain", () => {
    const sTemplate = fs.readFileSync(
      path.join( __dirname, "../scripts/worklist-page.html" ), "utf8"
    );
    const sPage = fsPageForChecks(
      sTemplate,
      "Project",
      [],
      { aModel: { vaCodeRef: [] } }
    );

    expect( sPage ).toContain( '<p class="empty">Nothing to check.</p>' );
    expect( sPage ).not.toContain( '<section class="q" data-id=' );
    expect( sPage ).toContain( "const vaCheck = [];" );
  });
});

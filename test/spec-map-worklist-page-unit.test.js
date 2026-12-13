"use strict";

const fs = require( "node:fs" );
const path = require( "node:path" );
const { fsPageForChecks } = require( "./spec-map-query-api.js" );

// @proves s-iz8176
// @proves s-5406e5
// @proves s-i5r6dl
// @proves s-3m5iin
// @proves s-ezm2c1
// @proves s-3y9yt4
describe( "worklist page renderer", () => {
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

    const sPage = fsPageForChecks( sTemplate, "A & <B>", vaCheck, hasher );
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
    expect( sPage ).toContain( '"sId":"a","sHash":"hash-a"' );
    expect( sPage ).toContain( '"src/a.js":"src/a.js-a"' );
    expect( sPage ).not.toContain( "__NAME__" );
    expect( sPage ).not.toContain( "__CARDS__" );
    expect( sPage ).not.toContain( "__DATA__" );
  });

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

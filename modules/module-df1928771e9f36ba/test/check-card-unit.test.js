"use strict";

const { fsCardHtml, fsOptionHtml } = require( "../../../test/query-test-api.js" );

// @proves s-3m5iin
// @proves s-4kpjgj
/* {#ut-67i2uq} */ test( "renders check instructions, response controls, and escaped plain text", () => {
  const sCard = fsCardHtml({
    aMarker: { sId: "i-dialog", sPath: "specs/ui.md", nLine: 12 },
    sDo: "**Click** the `open` button.",
    sLook: "The `<dialog>` stays open.",
    vaRecord: []
  }, 1, 3 );

  expect( sCard ).toContain( "CHECK 2 OF 3 · specs/ui.md:12 · i-dialog" );
  expect( sCard ).toContain(
    '<b>Do:</b> <span class="do">Click the open button.</span>'
  );
  expect( sCard ).toContain(
    '<b>Look for:</b> <span class="look">The &lt;dialog&gt; stays open.</span>'
  );
  expect( sCard ).toContain( 'name="i-dialog" value="pass"' );
  expect( sCard ).toContain( "Pass — The &lt;dialog&gt; stays open." );
  expect( sCard ).toContain( 'name="i-dialog" value="fail"' );
  expect( sCard ).toContain( 'name="i-dialog" value="unable"' );
  expect( sCard ).toContain( "Couldn&#39;t check" );
  expect( sCard ).toContain( '<textarea placeholder="Note (optional)"></textarea>' );
  expect( sCard ).not.toContain( "<dialog>" );
  expect( sCard ).not.toContain( "**" );
  expect( sCard ).not.toContain( "`" );
});

// @proves s-3m5iin
/* {#ut-kczxbz} */ test( "renders each check response as its radio option label", () => {
  expect( fsOptionHtml( "i-check1", "pass", "Pass — expected text" ) )
    .toBe(
      '<label class="opt"><input type="radio" name="i-check1" value="pass">'
        + "<span>Pass — expected text</span></label>"
    );
  expect( fsOptionHtml( "i-check1", "fail", "Fail" ) ).toContain(
    'name="i-check1" value="fail"><span>Fail</span>'
  );
  expect( fsOptionHtml( "i-check1", "unable", "Couldn&#39;t check" ) )
    .toContain( 'value="unable"><span>Couldn&#39;t check</span>' );
});

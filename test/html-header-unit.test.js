"use strict";

const fCreateHtml = require( "../scripts/languages/html.js" );

// @spec specs/concord-process.md
// @proves s-qb233y
/* {#ut-eim20k} */ test( "HTML header ends at first non-comment non-doctype line", () => {
  const fHtml = fCreateHtml({});
  expect( fHtml.faHeader({
    sText: "<!-- note -->\n<!DOCTYPE html>\n<p>body</p>"
  })).toEqual({ nLineCode: 2, nLineDoc: 0 });
  expect( fHtml.faHeader({
    sText: "\n<!-- note -->\n<!DOCTYPE html>"
  })).toEqual({ nLineCode: Infinity, nLineDoc: 0 });
  expect( fHtml.faHeader({
    sText: "<!-- note -->\n<div>code</div>\n<!DOCTYPE html>"
  })).toEqual({ nLineCode: 1, nLineDoc: 0 });
});

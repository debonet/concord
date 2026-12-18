"use strict";

const { fvnMarkerForText } = require(
  "../scripts/artifact-reference-syntax.js"
);

// @proves s-8yzzoh
// @proves s-gry2es
/* {#ut-gra2yi} */ test( "finds every marker opener outside inline code spans", () => {
  const sText = "{#s-aaaaaa} `{#m-bbbbbb}` {#p-?} {#x-bad} `open {#g-cccccc}";
  expect( fvnMarkerForText( sText )).toEqual([
    sText.indexOf( "{#s-" ),
    sText.indexOf( "{#p-" ),
    sText.indexOf( "{#x-" ),
    sText.indexOf( "{#g-" )
  ]);
});

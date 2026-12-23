"use strict";

const { fvsLineSplit } = require( "../../../test/migration-test-api.js" );

// @proves s-5fldjm
/* {#ut-2kgynb} */ test( "removes part lists and inserts derived bullets after each block", () => {
  const vsLine = [
    "# Split source",
    "* {#s-first <m-root@1234567 parts=alpha,beta probe} First statement.",
    "  First continuation.",
    "- {#s-second parts=web,cli} Second statement."
  ];
  const sFirstToken = "{#s-first <m-root@1234567 parts=alpha,beta probe}";
  const sSecondToken = "{#s-second parts=web,cli}";
  const nSecondLineStart = vsLine.slice( 0, 3 )
    .reduce(( nTotal, sLine ) => nTotal + sLine.length + 1, 0 );
  const aSpec = {
    vsLine,
    vaBlock: [
      { sKind: "bullet", vnLine: [ 1, 2 ] },
      { sKind: "bullet", vnLine: [ 3 ] }
    ]
  };
  const aSplitFirst = {
    aMarker: {
      nBlock: 0, nLine: 2,
      nOffset: vsLine[ 0 ].length + 1 + vsLine[ 1 ].indexOf( sFirstToken ),
      sToken: sFirstToken, sParts: "alpha,beta", sId: "s-first", bProbe: true
    },
    vtLabel: [[ "alpha", "s-alpha" ], [ "beta", "s-beta" ]]
  };
  const aSplitSecond = {
    aMarker: {
      nBlock: 1, nLine: 4,
      nOffset: nSecondLineStart + vsLine[ 3 ].indexOf( sSecondToken ),
      sToken: sSecondToken, sParts: "web,cli", sId: "s-second", bProbe: false
    },
    vtLabel: [[ "web", "s-web" ], [ "cli", "s-cli" ]]
  };

  expect( fvsLineSplit( aSpec, [ aSplitFirst, aSplitSecond ])).toEqual([
    "# Split source",
    "* {#s-first <m-root@1234567 probe} First statement.",
    "  First continuation.",
    "* {#s-alpha surface=alpha probe} {s-first} applied to the alpha.",
    "* {#s-beta surface=beta probe} {s-first} applied to the beta.",
    "- {#s-second} Second statement.",
    "- {#s-web surface=web} {s-second} applied to the web.",
    "- {#s-cli surface=cli} {s-second} applied to the cli."
  ]);
});

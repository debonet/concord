"use strict";

const { faEntryForHeading } = require( "../scripts/observation-entries.js" );

const faEntry = ( sLine, aKit ) => faEntryForHeading({
  sPath: "observations.md",
  vsLine: [ sLine ],
  vnLineStart: [ 0 ]
}, 0, aKit );

const aKit = {
  faMarkerForId: ( sId ) => ({ sId, sHash: "7654321" }),
  fsTypeLine: ( sType ) => sType,
  fbLegacySpecificationLinkHashes: () => true,
  fbBodyInSpec: () => false
};

// @proves s-awl70k
// @proves s-s94pmp
// @proves s-k9m4v2
/* {#ut-p08ypo} */ test( "parses observation heading markers, titles and optional targets", () => {
  const aMarked = faEntry(
    "## {#o-abc123 >s-aaa111@1234567,i-bbb222} A valid observation",
    aKit
  );
  expect( aMarked ).toMatchObject({
    sPath: "observations.md",
    nLine: 1,
    sHeading: "{#o-abc123 >s-aaa111@1234567,i-bbb222} A valid observation",
    nOffset: 3,
    sId: "o-abc123",
    bPlaceholder: false,
    bTargets: true,
    sToken: "{#o-abc123 >s-aaa111@1234567,i-bbb222}",
    sTitle: "A valid observation",
    vaTarget: [
      { sId: "s-aaa111", sType: "s", sStamp: "1234567", bForm: true },
      { sId: "i-bbb222", sType: "i", sStamp: null, bForm: true }
    ],
    sReason: null
  });

  const aPlaceholder = faEntry( "## {#o-?} Pending title", aKit );
  expect( aPlaceholder ).toMatchObject({
    sId: null,
    bPlaceholder: true,
    bTargets: false,
    sTitle: "Pending title",
    vaTarget: [],
    sReason: null
  });

  expect( faEntry( "## {#o-ABC123} Invalid marker", aKit )).toMatchObject({
    sId: null,
    sTitle: "",
    sReason: "heading does not open with an observation marker"
  });
  expect( faEntry( "## {#o-abc123}   ", aKit ).sReason ).toBe( "empty title" );
  expect( faEntry(
    "## {#o-abc123 >s-aaa111, i-bbb222} Bad target spacing", aKit
  ).sReason ).toBe( "target list in another form" );
});

"use strict";

const { fvaCitationForMarkdown } = require(
  "../scripts/observations.js"
);
const { fvnLineStart, fnLineAt } = require(
  "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js"
);

// @proves s-h01tkj
/* {#ut-l2grl9} */ test( "a Markdown file contributes its observation citations", () => {
  const sText = "A requirement cites [o-abc123].\n";
  const aKit = {
    fvsKindForLines: ( vsLine ) => vsLine.map(() => "paragraph"),
    fvaBlockForKind: ( vsKind ) => [
      { vnLine: vsKind.map(( sKind, nLine ) => nLine ) }
    ],
    fvtSpanForText: () => [],
    fvnLineStart,
    fbInSpan: () => false,
    fnLineAt
  };
  expect( fvaCitationForMarkdown({
    sPath: "spec/example.md", sText
  }, false, aKit )).toEqual([{
    sPath: "spec/example.md",
    nLine: 1,
    nPos: sText.indexOf( "[o-abc123]" ),
    sId: "o-abc123",
    bRules: false,
    sLine: "spec/example.md:1  o-abc123"
  }]);
});

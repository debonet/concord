"use strict";

const assert = require( "assert" );
const { fvaLikeForRules } = require(
  "../scripts/spec-map-observations-rules.js"
);

// @proves s-b6pwed
/* {#ut-7y1efz} */ test( "missing declared rules files are named as missing", () => {
  const vaRules = [
    { sPath: "AGENTS.md", sText: null },
    { sPath: "CLAUDE.md", sText: null }
  ];

  assert.deepStrictEqual( fvaLikeForRules( vaRules, {} ), [
    { sPath: "AGENTS.md", nLine: 0, sLine: "AGENTS.md  (missing)" },
    { sPath: "CLAUDE.md", nLine: 0, sLine: "CLAUDE.md  (missing)" }
  ]);
});

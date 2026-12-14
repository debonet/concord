"use strict";

const { fvsSectionStmt } = require(
  "../scripts/diagnostic-report-composition.js"
).faReportComposition();

// @proves s-emmdvh
// @proves s-0yoabr
/* {#it-pyh7p0} */ test( "renders each statement-list category and its source detail", () => {
  const vsSection = fvsSectionStmt({
    vaMarkerBad: [{ sPath: "specs/a.md", nLine: 4,
      sText: "{#s-bad}", sReason: "malformed marker" }],
    vaUnproved: [{ sId: "s-unproved", bNotImplemented: true,
      sPath: "specs/a.md", nLine: 5 }],
    vaLinkBad: [{ sPath: "src/a.js", nLine: 7,
      sText: "@implements s-missing", sReason: "no such statement" }],
    vaStale: [{ sPath: "src/a.js", nLine: 8, sId: "s-stale",
      sHash: "1111111", aStmt: { sHash: "2222222" },
      nSourceStartLine: 9, nSourceEndLine: 10 }],
    vaIncomplete: [{ sLine: "specs/a.md:10 unmarked statement" }],
    vaRemovable: [{ sPath: "test/a.test.js", nLine: 1,
      sText: "// @spec specs/a.md" }],
    vaPlaceholder: [{ sPath: "specs/a.md", nLine: 11,
      sText: "A statement awaiting an assigned id." }],
    vaFenceUnclosed: [{ sPath: "specs/a.md", nLine: 12, sText: "```" }],
    vaUnbacked: [
      { sPath: "specs/a.md", nLine: 13, sId: "s-guard",
        aStmt: { sPath: "specs/a.md" } },
      { sPath: "specs/b.md", nLine: 19, sId: "s-other-guard",
        aStmt: { sPath: "specs/b.md" } }
    ]
  });

  expect( vsSection ).toEqual(expect.arrayContaining([
    expect.stringContaining(
      "malformed markers and duplicate ids (1):\n"
        + "  specs/a.md:4  {#s-bad}  (malformed marker)"
    ),
    expect.stringContaining(
      "statements no test proves (1):\n"
        + "  s-unproved  not-yet-implemented  specs/a.md:5"
    ),
    expect.stringContaining(
      "link lines that do not resolve (1):\n"
        + "  src/a.js:7  @implements s-missing  (no such statement)"
    ),
    expect.stringContaining(
      "stale links (1):\n  src/a.js:8    lines 9-9  s-stale"
        + "  legacy stamped specification link; remove the hash suffix"
    ),
    expect.stringContaining(
      "completeness failures (1):\n  specs/a.md:10 unmarked statement"
    ),
    expect.stringContaining(
      "removable owner lines (1):\n"
        + "  test/a.test.js:1  // @spec specs/a.md"
    ),
    expect.stringContaining(
      "placeholders (1):\n"
        + "  specs/a.md:11  A statement awaiting an assigned id."
    ),
    expect.stringContaining(
      "unclosed fences (1):\n  specs/a.md:12  ```"
    ),
    expect.stringContaining(
      "unbacked guard lines (2):\n"
        + "  specs/a.md:13  s-guard  specs/a.md\n"
        + "  specs/b.md:19  s-other-guard  specs/b.md"
    )
  ]));
});

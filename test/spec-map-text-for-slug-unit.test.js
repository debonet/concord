"use strict";

const { fsTextForSlug } = require( "../scripts/spec-map-index.js" );

// @proves s-u2gns6
/* {#ut-9x5e2u} */ test( "extracts the section at a matching heading slug at any level", () => {
  const aModel = {
    vaSpecParsed: [
      {
        sPath: "specs/a.md",
        vsLine: [
          "# Overview", "Prose.", "### API", "API text.",
          "#### Calls", "Call text.", "## Errors", "Error text."
        ],
        vsKind: [
          "heading", "paragraph", "heading", "paragraph",
          "heading", "paragraph", "heading", "paragraph"
        ]
      },
      {
        sPath: "specs/b.md",
        vsLine: [ "# API", "Other project text." ],
        vsKind: [ "heading", "paragraph" ]
      }
    ]
  };

  expect( fsTextForSlug( aModel, "specs/a.md#api" )).toBe([
    "### API", "API text.", "#### Calls", "Call text."
  ].join( "\n" ));
  expect( fsTextForSlug( aModel, "specs/b.md#api" )).toBe(
    "# API\nOther project text."
  );
});

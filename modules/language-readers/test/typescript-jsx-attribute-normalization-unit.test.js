"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );
const { fsCodeNormal } = require(
  "../../project-index/scripts/code-text-normalization.js"
);

// @spec specs/concord-process.md
// @proves s-ijgfvl
/* {#ut-qunfw1} */ test( "TypeScript fsNormal preserves JSX attribute string values exactly", () => {
  const sSource = '<div title="a  b" />;';
  const sNormalized = fCreateTypeScript({ fsCodeNormal })
    .fsNormal( "src/view.tsx", sSource );

  expect( sNormalized ).toContain( 'title="a  b"' );
});

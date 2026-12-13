"use strict";

const { ftMaskForPath, fsCodeNormal } = require( "../scripts/spec-map-index.js" );

// @proves s-m7xrlq
// @proves s-rv4wbq
/* {#ut-u4e8mi} */ test( "language masks identify comments and hide literals", () => {
  const aCases = [
    {
      sPath: "src/example.js",
      sText: 'const text = "// @implements ignored";\n// @implements s-abc123@1234567\n'
    },
    {
      sPath: "src/example.ts",
      sText: 'const text: string = "// @implements ignored";\n// @implements s-abc123@1234567\n'
    },
    {
      sPath: "src/example.rs",
      sText: 'const TEXT: &str = r#"// @implements ignored"#;\n// @implements s-abc123@1234567\n'
    },
    {
      sPath: "src/example.jsx",
      sText: 'const node = <div title="// @implements ignored" />;\n// @implements s-abc123@1234567\n'
    }
  ];

  aCases.forEach(({ sPath, sText }) => {
    const [ sMasked, asnComment ] = ftMaskForPath( sText, sPath );
    expect( sMasked ).toHaveLength( sText.length );
    expect( asnComment.size ).toBeGreaterThan( 0 );
    expect( sMasked ).not.toContain( "@implements" );
  });

  const [ sUnknown, asnUnknown ] = ftMaskForPath(
    "// @implements stays\n", "src/example.unknown"
  );
  expect( sUnknown ).toBe( "// @implements stays\n" );
  expect( asnUnknown ).toEqual(new Set());
});

// @proves s-zcb6gq
/* {#ut-iafj8d} */ test( "code normalization preserves literal whitespace and collapses code whitespace", () => {
  const sText = "alpha   beta ;  'two  spaces' <Comp    />";
  const vsClass = Array( sText.length ).fill( "c" );
  const nLiteralStart = sText.indexOf( "'" );
  const nLiteralEnd = sText.indexOf( "'", nLiteralStart + 1 );
  for( let n = nLiteralStart; n <= nLiteralEnd; n++ ){ vsClass[ n ] = "s";}
  const nJsxStart = sText.indexOf( "Comp" );
  for( let n = nJsxStart + 4; n < sText.indexOf( "/>" ); n++ ){
    if( /\s/.test( sText[ n ])){ vsClass[ n ] = "j";}
  }

  expect( fsCodeNormal( sText, vsClass )).toBe( "alpha beta;'two  spaces'<Comp />" );
});

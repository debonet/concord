"use strict";

const { faCreateLanguageRegistry } = require(
  "../scripts/language-registry.js"
);
const { ftMaskForPath } = faCreateLanguageRegistry(() => ({}));

// @proves s-m7xrlq
// @proves s-rv4wbq
// @proves s-6h2vqd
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

"use strict";

const fCreateCss = require( "../scripts/languages/css.js" );

// @proves s-rh750h
// @proves s-k9xdwy
/* {#it-udjihm} */ test( "CSS reading is exported by its own language module", () => {
  const aReader = fCreateCss({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass })
  });

  expect( fCreateCss.sLanguageName ).toBe( "css" );
  expect( aReader.sName ).toBe( "css" );
  expect( aReader.vsExtension ).toEqual([ ".css" ]);
});

// @proves s-py0bhu
/* {#it-mi7j3q} */ test( "CSS dependency parser returns import references", () => {
  expect( fCreateCss.faDependenciesForPath(
    '@import "./local.css";\n'
  )).toEqual({
    bParsed: true,
    vaDependency: [{
      sSpecifier: "./local.css", nLine: 1, sKind: "CSS @import"
    }],
    vaUnexamined: []
  });
});

// @proves s-k9xdwy
/* {#it-9m9cym} */ test( "CSS reader exposes the language module contract", () => {
  const fCss = fCreateCss({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass })
  });

  expect( fCss.sName ).toBe( "css" );
  expect( fCss.vsExtension ).toEqual([ ".css" ]);
  expect( fCss.vsTestSuffix ).toEqual( [] );
  expect( fCss.fbHasTestFiles()).toBe( false );

  for( const sOperation of [
    "faSource", "faHeader", "fvaTestUnit", "fsNormal", "fvsClass",
    "fvaNamedFunction", "fvaCodeReference", "fvaFollows", "ftComments",
    "freCallWrapper", "fbDirectiveGapLine"
  ]){
    expect( typeof fCss[ sOperation ]).toBe( "function" );
  }

  const sCss = "/* note */ .x { content: \"literal\"; }";
  const aSource = fCss.faSource( sCss );
  expect( aSource ).toEqual({ sMasked: sCss, asnComment: new Set() });
  expect( fCss.fvaTestUnit({})).toEqual( [] );

  const aNormal = fCss.fsNormal( "src/page.css", sCss );
  expect( aNormal.sText ).toBe( sCss );
  expect( aNormal.vsClass[ sCss.indexOf( "note" )]).toBe( "m" );
  expect( aNormal.vsClass[ sCss.indexOf( "literal" )]).toBe( "l" );
  expect( fCss.fvsClass( "src/page.css", sCss )).toEqual( aNormal.vsClass );
  expect( fCss.ftComments({ sText: sCss })).toEqual([
    [], [ sCss.indexOf( "/* note */" ) ]
  ]);
});

// @proves s-py0bhu
/* {#it-a1j4y9} */ test( "CSS dependency reader extracts static imports outside comments", () => {
  const fCss = fCreateCss({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass })
  });
  expect( fCss.fvaDependencies({
    sPath: "src/page.css",
    sText: '/* @import "./comment.css"; */\n@import "./local.css";\n'
  })).toEqual({
    bParsed: true,
    vaDependency: [{ sSpecifier: "./local.css", nLine: 2, sKind: "CSS @import" }],
    vaUnexamined: []
  });
});

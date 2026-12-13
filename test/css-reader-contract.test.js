"use strict";

const fCreateCss = require( "../scripts/languages/css" );

// @proves s-rh750h
// @proves s-k9xdwy
/* {#ut-njg5sk} */ test( "CSS language name is declared by its dedicated module", () => {
  expect( require.resolve( "../scripts/languages/css.js" ))
    .toMatch( /[\\/]scripts[\\/]languages[\\/]css\.js$/ );
  expect( fCreateCss.sLanguageName ).toBe( "css" );
});

// @proves s-k9xdwy
// @proves s-xp3ei7
// @proves s-2t4tbs
// @proves s-cn3oqp
/* {#ut-ebhshn} */ test( "CSS reader instance declares its language name", () => {
  const aCss = fCreateCss({});
  expect( aCss.sName ).toBe( "css" );
  expect( aCss.vsExtension ).toEqual([ ".css" ]);
  expect( aCss.fbHasTestFiles()).toBe( false );
  expect( aCss.fvaTestUnit({ sText: "test()", sMasked: "test()" })).toEqual( [] );
});

// @proves s-ytxfg0
/* {#ut-5zwrww} */ test( "CSS normalization preserves source and distinguishes comments from literals", () => {
  const aCss = fCreateCss({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass })
  });
  const sText = '.x { content: "literal"; } /* note */';
  const aNormal = aCss.fsNormal( "src/page.css", sText );

  expect( aNormal.sText ).toBe( sText );
  expect( aNormal.vsClass[ sText.indexOf( "literal" )]).toBe( "l" );
  expect( aNormal.vsClass[ sText.indexOf( "note" )]).toBe( "m" );
});

// @proves s-ytxfg0
/* {#ut-krjc9c} */ test( "CSS class reading distinguishes comments and literals", () => {
  const aCss = fCreateCss({});
  const sText = '.x { content: "literal"; } /* note */';
  const vsClass = aCss.fvsClass( "src/page.css", sText );

  expect( vsClass[ sText.indexOf( "literal" )]).toBe( "l" );
  expect( vsClass[ sText.indexOf( "note" )]).toBe( "m" );
});

// @proves s-ovyl2e
/* {#ut-n9xwnw} */ test( "CSS reader returns only actual comment offsets", () => {
  const fCss = fCreateCss({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass })
  });
  const sCss = ".x { content: \"/* literal */\"; } /* first *//* second */";

  expect( fCss.ftComments({ sPath: "src/page.css", sText: sCss })).toEqual([
    [], [ sCss.indexOf( "/* first */" ), sCss.indexOf( "/* second */" ) ]
  ]);
});

// @proves s-ovyl2e
/* {#ut-l3sqy3} */ test( "CSS comment locator excludes comment-like string content", () => {
  const sCss = '.x { content: "/* literal */"; } /* actual */';

  expect( fCreateCss.fvnCommentCss( sCss )).toEqual([
    sCss.indexOf( "/* actual */" )
  ]);
});

// @proves s-ovyl2e
/* {#ut-d008h4} */ test( "CSS reader delegates guidance lookup with the source file", () => {
  const aFile = { sPath: "src/page.css", sText: "/* @follows g-abc123 */" };
  const aCss = fCreateCss({
    fvaFollowsForCommentReader: ( aInput ) => [{
      sPath: aInput.sPath, sTarget: "g-abc123"
    }]
  });

  expect( aCss.fvaFollows( aFile )).toEqual([
    { sPath: "src/page.css", sTarget: "g-abc123" }
  ]);
});

// @proves s-py0bhu
/* {#ut-9nb0j2} */ test( "CSS reader returns source dependency candidates", () => {
  const fCss = fCreateCss({});

  expect( fCss.fvaDependencies({
    sPath: "src/page.css",
    sText: '@import "./local.css";'
  })).toEqual({
    bParsed: true,
    vaDependency: [{ sSpecifier: "./local.css", nLine: 1, sKind: "CSS @import" }],
    vaUnexamined: []
  });
});

// @proves s-py0bhu
/* {#ut-uvrj89} */ test( "CSS dependency candidates preserve source specifiers and ignore comments and strings", () => {
  const sCss = [
    '@import "../shared.css";',
    '@import url( "https://cdn.example.test/theme.css" ) screen;',
    '.x { content: "@import \'./literal.css\';"; }',
    '/* @import "./comment.css"; */'
  ].join( "\n" );

  expect( fCreateCss.faDependenciesForPath( sCss )).toEqual({
    bParsed: true,
    vaDependency: [
      { sSpecifier: "../shared.css", nLine: 1, sKind: "CSS @import" },
      {
        sSpecifier: "https://cdn.example.test/theme.css",
        nLine: 2,
        sKind: "CSS @import"
      }
    ],
    vaUnexamined: []
  });
  expect( fCreateCss.faDependenciesForPath( ".x { color: red; }" )).toEqual({
    bParsed: true,
    vaDependency: [],
    vaUnexamined: []
  });
});

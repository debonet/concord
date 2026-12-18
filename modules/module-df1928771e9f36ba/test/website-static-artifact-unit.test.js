"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { JSDOM } = require( "jsdom" );

const sSite = path.join( __dirname, "../../../site" );

// @spec modules/module-df1928771e9f36ba/specs/website.md
// @proves s-vxeurt
// @proves s-8iibco
/* {#ut-06dwwp} */ test( "the landing page uses only local site assets as runtime resources", () => {
  const sHtml = fs.readFileSync( path.join( sSite, "index.html" ), "utf8" );
  const { document } = new JSDOM( sHtml ).window;

  expect( document.doctype?.name ).toBe( "html" );
  expect( document.querySelector( "meta[property='og:url']" )?.content )
    .toBe( "https://inconcord.dev/" );

  const vaResource = Array.from(document.querySelectorAll(
    "img[src], script[src], link[href], iframe[src], source[src], video[src], audio[src]"
  ));
  expect( vaResource.length ).toBeGreaterThan( 0 );
  vaResource.forEach(( eResource ) => {
    const sUrl = eResource.getAttribute( "src" )
      || eResource.getAttribute( "href" );
    const aUrl = new URL( sUrl, "https://inconcord.dev/" );
    expect( aUrl.origin ).toBe( "https://inconcord.dev" );
    expect( aUrl.pathname ).toMatch( /^\/assets\// );
    const sAssetRoot = path.resolve( sSite, "assets" );
    const sAssetPath = path.resolve( sSite, "." + aUrl.pathname );
    expect( sAssetPath.startsWith( sAssetRoot + path.sep )).toBe( true );
    expect( fs.existsSync( sAssetPath )).toBe( true );
  });

  const sStyle = Array.from(document.querySelectorAll( "style" ), ( eStyle ) => (
    eStyle.textContent
  )).join( "\n" );
  expect( sStyle ).not.toMatch( /@import\s|url\(\s*['"]?(?:https?:)?\/\//i );
});

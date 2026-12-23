"use strict";

const assert = require( "assert" );
const path = require( "path" );
const { pathToFileURL } = require( "url" );

const sRoot = path.join( __dirname, "../../.." );
const sSite = path.join( sRoot, "site" );
process.env.PLAYWRIGHT_BROWSERS_PATH ||= path.join( sRoot, "tmp/playwright-browsers" );
const { chromium } = require( "playwright" );
let aBrowser;
let aPage;

beforeAll( async() => {
  aBrowser = await chromium.launch();
  aPage = await aBrowser.newPage({ viewport: { width: 1440, height: 1000 }});
  await aPage.goto( pathToFileURL( path.join( sSite, "index.html" )).href );
  await aPage.evaluate(() => document.fonts.ready );
});

afterAll( async() => {
  await aBrowser?.close();
}, 15000 );

// @proves s-9zr7xw
// @proves s-r2252i
/* {#ut-mt68n5} */ test( "renders the specified hero headline and two-column anti-slop mark", async() => {
  await aPage.setViewportSize({ width: 1440, height: 1000 });
  const aHero = await aPage.evaluate(() => {
    const aTitle = document.querySelector( ".hero-title" ).getBoundingClientRect();
    const aMark = document.querySelector( ".no-slop-mark" ).getBoundingClientRect();
    return {
      aHeadline: document.querySelector( ".hero-title-copy" ).innerText.split( "\n" ),
      sDescription: document.querySelector( ".hero-lede" ).innerText,
      aMarkText: document.querySelector( ".no-slop-copy" ).innerText.split( "\n" ),
      sMarkColor: getComputedStyle( document.querySelector( ".no-slop-copy" )).color,
      nMarkLeftDelta: aMark.x - ( aTitle.x + aTitle.width * .45 ),
      bMarkWithinTitle: aMark.right <= aTitle.right,
      nCircleStroke: Number( getComputedStyle(
        document.querySelector( ".no-slop-ring circle" )).strokeWidth.replace( "px", "" )),
      nSlashStroke: Number( getComputedStyle(
        document.querySelector( ".no-slop-slash line" )).strokeWidth.replace( "px", "" )),
      nSlashLayer: Number( getComputedStyle(
        document.querySelector( ".no-slop-slash" )).zIndex ),
      nTextLayer: Number( getComputedStyle(
        document.querySelector( ".no-slop-copy" )).zIndex ),
      nRingLayer: Number( getComputedStyle(
        document.querySelector( ".no-slop-ring" )).zIndex )
    };
  });
  assert.deepStrictEqual( aHero.aHeadline, [ "concord", "stops", "AI slop." ] );
  assert.match( aHero.sDescription,
    /agentic engineering discipline that eliminates context breakdown by continuously aligning motives, specs, tests, and code/ );
  assert.deepStrictEqual( aHero.aMarkText, [ "AI", "slop" ] );
  assert.strictEqual( aHero.sMarkColor, "rgb(255, 255, 255)" );
  assert.ok( Math.abs( aHero.nMarkLeftDelta ) < 1 );
  assert.ok( aHero.bMarkWithinTitle );
  assert.strictEqual( aHero.nCircleStroke, 10 );
  assert.strictEqual( aHero.nSlashStroke, 12 );
  assert.ok( aHero.nSlashLayer > aHero.nTextLayer );
  assert.ok( aHero.nRingLayer > aHero.nTextLayer );
});

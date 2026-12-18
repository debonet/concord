"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { JSDOM } = require( "jsdom" );

const sIndex = path.join( __dirname, "../../../site/index.html" );

// @spec modules/module-df1928771e9f36ba/specs/website.md
// @proves s-ihhmbi
// @proves s-ip8hlm
/* {#ut-cfki62} */ test( "the purpose pillars follow the install links and precede big-project guidance", () => {
  const aDom = new JSDOM( fs.readFileSync( sIndex, "utf8" ));
  const aDoc = aDom.window.document;
  const aHeroLinks = aDoc.querySelector( ".hero-links" );
  const aPillars = aDoc.querySelector( "#pillars" );
  const aBigProjects = aDoc.querySelector( "#big-projects" );

  assert.ok( aHeroLinks, "the installation links are present" );
  assert.ok( aPillars, "the purpose pillars section is present" );
  assert.ok( aBigProjects, "the big-projects section is present" );
  assert.ok( aHeroLinks.compareDocumentPosition( aPillars )
    & aDom.window.Node.DOCUMENT_POSITION_FOLLOWING );
  assert.ok( aPillars.compareDocumentPosition( aBigProjects )
    & aDom.window.Node.DOCUMENT_POSITION_FOLLOWING );

  const aPillarImage = aPillars.querySelector( "figure img" );
  assert.ok( aPillarImage, "the pillars are illustrated" );
  assert.match( aPillarImage.alt,
    /Preservation.*Verification.*Comprehensiveness.*Consistency/ );
  assert.strictEqual( aPillars.querySelector( "figcaption" ).textContent,
    "Preservation · Verification · Comprehensiveness · Consistency" );
  aDom.window.close();
});

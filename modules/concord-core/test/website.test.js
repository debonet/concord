"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { execFileSync } = require( "child_process" );
const { pathToFileURL } = require( "url" );

const sRoot = path.join( require("path").resolve(__dirname, "../../../test"), ".." );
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
  await aPage.screenshot({
    path: path.join( sRoot, "tmp/website-playwright.png" ), fullPage: true
  });
});

afterAll( async() => {
  await aBrowser?.close();
}, 60000 );

// @proves s-9zr7xw
// @proves s-r2252i
// @proves s-wnqo2u
// @proves s-5jn7va
// @proves s-jncvuz
// @proves s-ihhmbi
// @proves s-ip8hlm
// @proves s-tqu2kz
// @proves s-0mj7lm
// @proves s-psszeb
// @proves s-ktgp7c
// @proves s-n3b9z5
// @proves s-l6ql8m
/* {#it-lct5tl} */ test( "the rendered landing page presents the design and content in order", async() => {
  const aDesktop = await aPage.evaluate(() => {
    const fRect = ( sSelector ) => {
      const { x, y, width, height, right } = document.querySelector( sSelector )
        .getBoundingClientRect();
      return { x, y, width, height, right };
    };
    const aTitle = fRect( ".hero-title" );
    const aLineRight = Array.from( document.querySelectorAll( ".hero-title-copy > span" ) )
      .map(( aLine ) => aLine.getBoundingClientRect().right );
    return {
      aTitle,
      aLineRight,
      aMark: fRect( ".no-slop-mark" ),
      sHeadline: document.querySelector( ".hero-title-copy" ).innerText,
      sMarkText: document.querySelector( ".no-slop-copy" ).innerText,
      sMarkColor: getComputedStyle( document.querySelector( ".no-slop-copy" )).color,
      sMarkFontSize: getComputedStyle( document.querySelector( ".no-slop-copy" )).fontSize,
      sHeadlineFontSize: getComputedStyle( document.querySelector( ".hero-title-copy" )).fontSize,
      nSlashLayer: Number( getComputedStyle( document.querySelector( ".no-slop-slash" )).zIndex ),
      nTextLayer: Number( getComputedStyle( document.querySelector( ".no-slop-copy" )).zIndex ),
      nRingLayer: Number( getComputedStyle( document.querySelector( ".no-slop-ring" )).zIndex ),
      nCircleStroke: Number( getComputedStyle( document.querySelector( ".no-slop-ring circle" )).strokeWidth.replace( "px", "" )),
      nSlashStroke: Number( getComputedStyle( document.querySelector( ".no-slop-slash line" )).strokeWidth.replace( "px", "" )),
      nCircleOpacity: Number( getComputedStyle( document.querySelector( ".no-slop-ring circle" )).opacity ),
      nSlashOpacity: Number( getComputedStyle( document.querySelector( ".no-slop-slash line" )).opacity ),
      aSlashEnds: [ "x1", "y1", "x2", "y2" ].map(( sName ) => Number(
        document.querySelector( ".no-slop-slash line" ).getAttribute( sName ) )),
      sCommitCondition: document.querySelector( ".commit-condition" ).innerText,
      sScaleLead: document.querySelector( ".big-projects-copy strong" ).innerText,
      sExistingHeading: document.querySelector( ".existing h2" ).innerText,
      sDescription: document.querySelector( ".hero-lede" ).innerText,
      aAgentSteps: Array.from( document.querySelectorAll( ".agent-steps > li" ) )
        .map(( aStep ) => aStep.innerText.trim() ),
      sAgentsHref: document.querySelector( ".agent-steps a" ).href,
      sCopyButton: document.querySelector( ".copy-prompt" ).innerText,
      aHeroLinks: Array.from( document.querySelectorAll( ".hero-links a" ) )
        .map(( aLink ) => aLink.innerText ),
      aSections: Array.from( document.querySelectorAll( "main > section" ) )
        .map(( aSection ) => aSection.id ),
      bPillarImageLoaded: document.querySelector( ".pillars-figure img" ).naturalWidth > 0,
      bModelImageLoaded: document.querySelector( ".model-figure img" ).naturalWidth > 0
    };
  });

  const nX35 = aDesktop.aTitle.x + aDesktop.aTitle.width * .35;
  const nX45 = aDesktop.aTitle.x + aDesktop.aTitle.width * .45;
  assert.deepStrictEqual( aDesktop.sHeadline.split( "\n" ), [ "concord", "stops", "AI slop." ] );
  assert.deepStrictEqual( aDesktop.sMarkText.split( "\n" ), [ "AI", "slop" ] );
  assert.ok( aDesktop.aLineRight.every(( nRight ) => Math.abs( nRight - nX35 ) < 1 ));
  assert.ok( Math.abs( aDesktop.aMark.x - nX45 ) < 1 );
  assert.ok( aDesktop.aMark.right <= aDesktop.aTitle.right );
  assert.strictEqual( aDesktop.sMarkColor, "rgb(255, 255, 255)" );
  assert.ok( Math.abs( Number( aDesktop.sMarkFontSize.replace( "px", "" ))
    / Number( aDesktop.sHeadlineFontSize.replace( "px", "" )) - 1.37 ) < .01 );
  assert.ok( aDesktop.nSlashLayer > aDesktop.nTextLayer );
  assert.ok( aDesktop.nRingLayer > aDesktop.nTextLayer );
  assert.strictEqual( aDesktop.nCircleStroke, 10 );
  assert.strictEqual( aDesktop.nSlashStroke, 12 );
  assert.strictEqual( aDesktop.nCircleOpacity, .85 );
  assert.strictEqual( aDesktop.nSlashOpacity, .85 );
  assert.deepStrictEqual( aDesktop.aSlashEnds, [ 21.75, 21.75, 78.25, 78.25 ] );
  assert.strictEqual( aDesktop.sCommitCondition,
    "Alignment isn't an aspiration. It's a condition of every commit." );
  assert.strictEqual( aDesktop.sScaleLead, "Code generation scales. Context doesn't." );
  assert.strictEqual( aDesktop.sExistingHeading, "Reconcile the past. Protect the future." );
  assert.match( aDesktop.sDescription,
    /agentic engineering discipline that eliminates context breakdown by continuously aligning motives, specs, tests, and code/ );
  assert.deepStrictEqual( aDesktop.aAgentSteps, [
    "Install Concord globally with npm install -g @debonet/concord.",
    "Run concord init from the project root.",
    "Follow Concord's instructions in AGENTS.md."
  ]);
  assert.strictEqual( aDesktop.sAgentsHref,
    "https://github.com/debonet/concord/blob/main/AGENTS.md" );
  assert.strictEqual( aDesktop.sCopyButton, "Copy prompt" );
  await aPage.evaluate(() => {
    Object.defineProperty( navigator, "clipboard", {
      configurable: true,
      value: { writeText: async( sText ) => { window.__copiedPrompt = sText; } }
    });
  });
  await aPage.locator( ".copy-prompt" ).click();
  assert.strictEqual( await aPage.evaluate(() => window.__copiedPrompt ), [
    "1. Install Concord globally with npm install -g @debonet/concord.",
    "2. Run concord init from the project root.",
    "3. Follow Concord's instructions in AGENTS.md. (https://github.com/debonet/concord/blob/main/AGENTS.md)"
  ].join( "\n" ));
  assert.strictEqual( await aPage.locator( ".copy-status" ).innerText(),
    "Copied. Paste it into your coding agent." );
  assert.deepStrictEqual( aDesktop.aHeroLinks, [ "GitHub", "Documentation", "npm" ] );
  assert.deepStrictEqual( aDesktop.aSections, [
    "pillars", "big-projects", "existing-projects", "concord-model", "learn-more"
  ] );
  assert.ok( aDesktop.bPillarImageLoaded && aDesktop.bModelImageLoaded );

  await aPage.setViewportSize({ width: 390, height: 844 });
  const aMobile = await aPage.evaluate(() => ({
    nViewportWidth: window.innerWidth,
    nDocumentWidth: document.documentElement.scrollWidth,
    aTitle: document.querySelector( ".hero-title" ).getBoundingClientRect().toJSON(),
    aMark: document.querySelector( ".no-slop-mark" ).getBoundingClientRect().toJSON()
  }));
  assert.ok( aMobile.nDocumentWidth <= aMobile.nViewportWidth );
  assert.ok( aMobile.aMark.x >= aMobile.aTitle.x );
  assert.ok( aMobile.aMark.right <= aMobile.aTitle.right );
});

// @proves s-8iibco
// @proves s-kscpcg
// @proves s-ld8r6k
/* {#it-wmkuyx} */ test( "the website is an independent static artifact with a site-only Pages deployment", () => {
  assert.ok( fs.existsSync( path.join( sSite, "index.html" ) ) );
  assert.strictEqual( fs.readFileSync( path.join( sSite, "CNAME" ), "utf8" ).trim(),
    "inconcord.dev" );
  for ( const sAsset of [
    "assets/concord-purpose-pillars.svg", "assets/concord-link-model.svg"
  ]) {
    assert.ok( fs.existsSync( path.join( sSite, sAsset ) ), `${sAsset} exists` );
  }
  const sWorkflow = fs.readFileSync(
    path.join( sRoot, ".github/workflows/deploy-site.yml" ), "utf8"
  );
  assert.match( sWorkflow, /rsync -a --exclude='\*\.concord' site\// );
  assert.match( sWorkflow,
    /actions\/upload-pages-artifact@v4[\s\S]*?path: \$\{\{ runner\.temp \}\}\/concord-site/ );
  assert.match( sWorkflow, /actions\/deploy-pages@v5/ );
  assert.doesNotMatch( sWorkflow, /npm (?:install|publish|pack)|npm publish/ );
});

// @proves s-4h3884
// @proves s-wt0i3l
// @proves s-hlhd1s
// @proves s-la30r5
// @proves s-lqs85s
// @proves s-8sc4e5
// @proves s-hrjjx9
// @proves s-u066m4
/* {#it-qqt0v8} */ test( "the website is excluded from the npm package tarball", () => {
  const sSkillPath = path.join( sRoot, "skills/concord/SKILL.md" );
  const sSkill = fs.readFileSync( sSkillPath, "utf8" );
  const sSkillSidecar = fs.readFileSync( sSkillPath + ".concord", "utf8" );
  assert.doesNotMatch( sSkill, /@(?:implements|tested-by|proves|checks)\b|\{#(?:m|s|g)-/ );
  assert.match( sSkill,
    /project adopts Concord, as indicated by the Concord adoption line in its root AGENTS\.md/
  );
  assert.match( sSkill, /root .+AGENTS\.md/ );
  assert.match( sSkill, /specifications and roles/ );
  assert.match( sSkill, /concord diagnostics/ );
  assert.match( sSkill, /concord query/ );
  assert.match( sSkill, /concord validate/ );
  assert.match( sSkill, /concord migrate/ );
  assert.match( sSkill, /does not replace or duplicate their rules/ );
  assert.match( sSkill, /continue to use .AGENTS\.md. directly/ );
  assert.match( sSkillSidecar, /^\+@implements s-la30r5$/m );
  const aPackage = JSON.parse( fs.readFileSync( path.join( sRoot, "package.json" ), "utf8" ) );
  assert.ok( Array.isArray( aPackage.files ) );
  assert.ok( !aPackage.files.some(( sEntry ) => (
    sEntry === "site" || sEntry === "site/" || sEntry.startsWith( "site/" )
  )) );

  const sNpmCache = path.join( sRoot, "tmp/npm-cache" );
  fs.mkdirSync( sNpmCache, { recursive: true } );
  const aPacked = JSON.parse( execFileSync( "npm", [
    "pack", "--dry-run", "--json", "--cache", sNpmCache
  ], {
    cwd: sRoot, encoding: "utf8", stdio: [ "ignore", "pipe", "pipe" ],
    maxBuffer: 64 * 1024 * 1024
  }))[ 0 ];
  assert.ok( aPacked.files.length > 0 );
  assert.ok( !aPacked.files.some(( aFile ) => aFile.path.startsWith( "site/" ) ) );
  assert.ok( !aPacked.files.some(( aFile ) => aFile.path === "package.json.concord" ) );
  assert.ok( aPacked.files.some(( aFile ) => (
    aFile.path === "skills/concord/SKILL.md"
  )) );
  assert.ok( !aPacked.files.some(( aFile ) => (
    aFile.path === "skills/concord/SKILL.md.concord"
  )) );
});

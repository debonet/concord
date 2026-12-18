"use strict";

const assert = require( "assert" );
const { fzContext } = require( "../scripts/context.js" );

// @spec modules/module-df1928771e9f36ba/specs/context.md
// @proves s-cejf8l
// @proves s-nota3s
// @proves s-kwrho8
// @proves s-6htuib
/* {#it-iovhtr} */ test( "sparse context intents are rejected before loading the project", () => {
  const sGuidance = "Please generalize and elaborate it into 2–3 complete "
    + "paragraphs describing the underlying capability or domain, affected "
    + "area, desired outcome, and known constraints. Preserve the user's "
    + "request, distinguish inferences from stated requirements, and do not "
    + "invent requirements; then retry concord context with the fuller "
    + "description.";
  const fRun = ( sIntent ) => {
    let sOut = "", sErr = "", cRead = 0;
    const cExit = fzContext([
      "--for", "architect", "--intent", sIntent, "--budget", "1000"
    ], ".", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
      faContextModel: () => {
        cRead += 1;
        throw new Error( "project map should not be read" );
      }
    });
    return { cExit, sOut, sErr, cRead };
  };

  const sTwentyTerms = "alpha bravo charlie delta echo foxtrot golf hotel "
    + "india juliet kilo lima mike november oscar papa quebec romeo sierra tango";
  const aOneParagraph = fRun( sTwentyTerms );
  assert.strictEqual( aOneParagraph.cExit, 2 );
  assert.strictEqual( aOneParagraph.sOut, "" );
  assert.strictEqual( aOneParagraph.sErr,
    "context: the provided intent is too sparse. " + sGuidance + "\n"
  );
  assert.strictEqual( aOneParagraph.cRead, 0 );

  const sNineteenTerms = "alpha bravo charlie delta echo foxtrot golf hotel "
    + "india juliet\n\n" + "kilo lima mike november oscar papa quebec romeo sierra";
  const aTooFewTerms = fRun( sNineteenTerms );
  assert.strictEqual( aTooFewTerms.cExit, 2 );
  assert.strictEqual( aTooFewTerms.sOut, "" );
  assert.strictEqual( aTooFewTerms.sErr,
    "context: the provided intent is too sparse. " + sGuidance + "\n"
  );
  assert.strictEqual( aTooFewTerms.cRead, 0 );

  const sAtThreshold = "alpha bravo charlie delta echo foxtrot golf hotel "
    + "india juliet\n\n" + "kilo lima mike november oscar papa quebec romeo sierra tango";
  const aAtThreshold = fRun( sAtThreshold );
  assert.strictEqual( aAtThreshold.cExit, 1 );
  assert.strictEqual( aAtThreshold.cRead, 1 );
  assert.strictEqual( aAtThreshold.sOut, "" );
  assert.match( aAtThreshold.sErr, /project map should not be read/ );
  assert.doesNotMatch( aAtThreshold.sErr, /provided intent is too sparse/ );
});

// @proves s-cejf8l
// @proves s-nota3s
// @proves s-kwrho8

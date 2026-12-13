"use strict";

const { fWriteAdoptionLine } = require( "../scripts/concord-init-adoption.js" );

// @proves s-tyykqo
/* {#ut-l4g8kn} */ test( "the adoption writer handles a missing file, changed content and unchanged content", () => {
  const sAgents = "/project/AGENTS.md";
  const sAdoption = "Read @/package/AGENTS.md before work; this project uses Concord.";
  const vaWrite = [];
  const fWriteFile = ( ...vaArg ) => vaWrite.push( vaArg );

  fWriteAdoptionLine(
    { bChanged: false, sText: "" }, sAgents, sAdoption, () => false,
    fWriteFile
  );
  expect( vaWrite ).toEqual([
    [ sAgents, "# Project instructions\n\n" + sAdoption + "\n" ]
  ]);

  vaWrite.length = 0;
  const sChanged = "# Preserve this context\n" + sAdoption + "\n";
  fWriteAdoptionLine(
    { bChanged: true, sText: sChanged }, sAgents, sAdoption, () => true,
    fWriteFile
  );
  expect( vaWrite ).toEqual([[ sAgents, sChanged ]]);

  vaWrite.length = 0;
  fWriteAdoptionLine(
    { bChanged: false, sText: "" }, sAgents, sAdoption, () => true,
    fWriteFile
  );
  expect( vaWrite ).toEqual([]);
});

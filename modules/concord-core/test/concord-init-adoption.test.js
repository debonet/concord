"use strict";

const { fasAdoptionUpdate } = require( "../scripts/concord-init-adoption.js" );

const sAdoption = "Read @/installed/concord/AGENTS.md before any other work; this project uses Concord.";

// @proves s-ppyrc4
/* {#ut-hc5x3o} */ test( "init replaces one legacy adoption marker and rejects ambiguous markers", () => {
  const sLegacyAdoption = "Read @~/@concord/AGENTS.md before any other work; this project uses ConcordSTC.";
  const aAdoption = fasAdoptionUpdate( "# Project\n" + sLegacyAdoption + "\n", sAdoption );
  expect( aAdoption ).toEqual({
    sText: "# Project\n" + sAdoption + "\n",
    bChanged: true,
    sProblem: null
  });

  const aOptOut = fasAdoptionUpdate( "# Project\nThis project does not use ConcordSTC.\n", sAdoption );
  expect( aOptOut.sText ).toBe( "# Project\n" + sAdoption + "\n" );
  expect( aOptOut.bChanged ).toBe( true );
  expect( aOptOut.sProblem ).toBeNull();

  const sDuplicate = sLegacyAdoption + "\n" + sLegacyAdoption + "\n";
  expect( fasAdoptionUpdate( sDuplicate, sAdoption ) ).toEqual({
    sText: sDuplicate,
    bChanged: false,
    sProblem: "conflicting or hand-written adoption markers"
  });

  const sHandWritten = "This project uses Concord.\n";
  expect( fasAdoptionUpdate( sHandWritten, sAdoption ) ).toEqual({
    sText: sHandWritten,
    bChanged: false,
    sProblem: "conflicting or hand-written adoption markers"
  });
});

// @proves s-ppyrc4
/* {#ut-7y912h} */ test( "init adds the canonical adoption line when none exists and leaves it unchanged when present", () => {
  expect( fasAdoptionUpdate( "", sAdoption ) ).toEqual({
    sText: sAdoption + "\n",
    bChanged: true,
    sProblem: null
  });
  expect( fasAdoptionUpdate( "# Project\n", sAdoption ) ).toEqual({
    sText: "# Project\n" + sAdoption + "\n",
    bChanged: true,
    sProblem: null
  });
  expect( fasAdoptionUpdate( sAdoption + "\n", sAdoption ) ).toEqual({
    sText: sAdoption + "\n",
    bChanged: false,
    sProblem: null
  });
});

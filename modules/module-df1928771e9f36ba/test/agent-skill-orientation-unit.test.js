// @spec modules/module-df1928771e9f36ba/specs/agent-skill.md
"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sSkill = fs.readFileSync(
  path.join( __dirname, "../../../skills/concord/SKILL.md" ), "utf8"
);

// @proves s-lqs85s
/* {#ut-zwacpw} */ test( "routes Concord project orientation through its AGENTS and relevant docs", () => {
  expect( sSkill ).toContain(
    "Start with the project's root `AGENTS.md` and follow its Concord adoption line to the installed Concord `AGENTS.md`."
  );
  expect( sSkill ).toContain(
    "Read only the relevant specifications and roles it points to; those files define the workflow."
  );
});

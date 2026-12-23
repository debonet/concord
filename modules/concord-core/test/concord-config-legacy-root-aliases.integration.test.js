"use strict";

const { faConfigForText } = require( "../../project-index/scripts/concord-config.js" );

const aConfigReadable = {
  name: "Fixture",
  suites: [ { name: "root", directories: [ "test" ]} ],
  languages: [ "javascript" ],
  read_directories: [ "scripts", "test" ],
  ignored_directories: [ "node_modules" ],
  record_file: "test/interactive-passes.jsonl",
  coverage: {
    runs: [ { name: "root", directory: "."} ],
    commands_before: [],
    source_directories: [ "scripts" ],
    review_file: "spec-coverage-review.md"
  }
};

// @proves s-ijn7io
/* {#it-gzl4tf} */ test( "accepts dirs_intents as the legacy intent directory key", () => {
  const aInput = { ...aConfigReadable, dirs_intents: [ "intent" ] };
  delete aInput.intent_directories;

  const aRead = faConfigForText( JSON.stringify( aInput ));

  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.dirs_intents ).toEqual([ "intent" ]);
  expect( aRead.vaWarning ).toContainEqual({
    sLegacyPath: "dirs_intents", sCanonicalPath: "intent_directories"
  });

  const aInvalid = faConfigForText( JSON.stringify({
    ...aConfigReadable, dirs_intents: "intent"
  }));
  expect( aInvalid.sProblem ).toBe(
    "concord.json: intent_directories is not a non-empty array of non-empty strings"
  );
});

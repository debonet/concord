"use strict";

const { faConfigForText } = require( "../../project-index/scripts/concord-config.js" );

const sValidConfig = JSON.stringify({
  name: "root-object fixture",
  suites: [{ name: "root", directories: [ "test" ]}],
  languages: [ "javascript" ],
  read_directories: [ "src" ],
  ignored_directories: [],
  record_file: "tmp/interactive-passes.jsonl"
});

// @proves s-zstgty
// @proves s-wz50rh
// @proves s-y64nb6
/* {#it-vvt0vn} */ test( "concord.json must parse as an object with its required members", () => {
  const aValid = faConfigForText( sValidConfig );
  expect( aValid.sProblem ).toBeNull();
  expect( aValid.aConfig.sName ).toBe( "root-object fixture" );

  [ "[]", "null", "1", '"text"', "true" ].forEach(( sText ) => {
    const aRead = faConfigForText( sText );
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toBe( "concord.json is not one JSON object" );
  });

  const aMissingRequiredMember = faConfigForText( "{}" );
  expect( aMissingRequiredMember.aConfig ).toBeNull();
  expect( aMissingRequiredMember.sProblem ).toContain( "name" );

  const aInvalidConfig = JSON.parse( sValidConfig );
  aInvalidConfig.name = 3;
  const aInvalidMember = faConfigForText(
    JSON.stringify( aInvalidConfig )
  );
  expect( aInvalidMember.aConfig ).toBeNull();
  expect( aInvalidMember.sProblem ).toContain( "name" );

  const aUnknownConfig = JSON.parse( sValidConfig );
  aUnknownConfig.xOther = 1;
  const aUnknownMember = faConfigForText(
    JSON.stringify( aUnknownConfig )
  );
  expect( aUnknownMember.aConfig ).toBeNull();
  expect( aUnknownMember.sProblem ).toContain( "xOther" );
});

// @proves s-zstgty
/* {#it-fcafoj} */ test( "faConfigForText accepts one JSON object and rejects malformed JSON", () => {
  const aValid = faConfigForText( sValidConfig );
  expect( aValid.sProblem ).toBeNull();
  expect( aValid.aConfig.sName ).toBe( "root-object fixture" );

  const aMalformed = faConfigForText( "{" );
  expect( aMalformed.aConfig ).toBeNull();
  expect( aMalformed.sProblem ).toBe( "concord.json is not one JSON object" );
});

// @proves s-zstgty
// @proves s-y64nb6
/* {#it-ynupcg} */ test( "faConfigForText rejects JSON roots that are not objects", () => {
  const aValid = faConfigForText( sValidConfig );
  expect( aValid.sProblem ).toBeNull();

  [ "[]", "null", "1", '\"text\"', "true" ].forEach(( sText ) => {
    const aRead = faConfigForText( sText );
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toBe( "concord.json is not one JSON object" );
  });

  const aMissingMember = faConfigForText( "{}" );
  expect( aMissingMember.aConfig ).toBeNull();
  expect( aMissingMember.sProblem ).toContain( "name" );

  const aInvalidMemberConfig = JSON.parse( sValidConfig );
  aInvalidMemberConfig.name = 3;
  const aInvalidMember = faConfigForText(
    JSON.stringify( aInvalidMemberConfig )
  );
  expect( aInvalidMember.aConfig ).toBeNull();
  expect( aInvalidMember.sProblem ).toBe( "concord.json: name is not a non-empty string" );

  const aUnknownMemberConfig = JSON.parse( sValidConfig );
  aUnknownMemberConfig.extra = true;
  const aUnknownMember = faConfigForText(
    JSON.stringify( aUnknownMemberConfig )
  );
  expect( aUnknownMember.aConfig ).toBeNull();
  expect( aUnknownMember.sProblem ).toContain( "extra" );
});

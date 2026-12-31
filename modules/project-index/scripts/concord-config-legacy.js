"use strict";

const asCanonicalKey = {
  sName: "name",
  nImplementationIdentityVersion: "implementation_identity_version",
  dirs_specs: "spec_directories",
  dirs_intents: "intent_directories",
  dirs_guidance: "guidance_directories",
  dirs_module_parent: "module_parent_directories",
  vsDirTest: "test_directories",
  vsPathTest: "test_files",
  vaSuite: "suites",
  vsLanguage: "languages",
  vsDirRead: "read_directories",
  vsDirIgnored: "ignored_directories",
  vsPathFileWideExceptions: "file_wide_relationship_exceptions",
  sPathRecord: "record_file",
  sPathObservations: "observations_file",
  vsPathRules: "rules_files",
  vsDir: "directories",
  aCoverage: "coverage",
  vaRun: "runs",
  sDirRun: "directory",
  sRunner: "runner",
  vsCommandBefore: "commands_before",
  vsDirSource: "source_directories",
  vsPathExcludedSource: "excluded_source_files",
  vsEnvironment: "environment_variables",
  sPathReview: "review_file"
};

const fbObject = ( x ) => x !== null && typeof x === "object"
  && !Array.isArray( x );

// @implements s-np5ty8
// @tested-by #it-jxb2p3
// @tested-by #it-b9ea9j
// @tested-by #ut-r6dyqc
// #im-56ff8ade
const fsMemberJoined = ( sOuter, sMember ) => (
  sOuter === "" ? sMember : sOuter + "." + sMember
);

const fsCanonicalMember = ( sMember ) => sMember.replace(
  /\b[a-zA-Z][a-zA-Z0-9_]*\b/g,
  ( sKey ) => asCanonicalKey[ sKey ] || sKey
);

const vaAliasConfigRoot = [
  [ "sName", "name" ],
  [ "nImplementationIdentityVersion", "implementation_identity_version" ],
  [ "dirs_specs", "spec_directories" ],
  [ "dirs_intents", "intent_directories" ],
  [ "dirs_guidance", "guidance_directories" ],
  [ "dirs_module_parent", "module_parent_directories" ],
  [ "vsDirTest", "test_directories" ],
  [ "vsPathTest", "test_files" ],
  [ "vaSuite", "suites" ],
  [ "vsLanguage", "languages" ],
  [ "vsDirRead", "read_directories" ],
  [ "vsDirIgnored", "ignored_directories" ],
  [ "vsPathFileWideExceptions", "file_wide_relationship_exceptions" ],
  [ "sPathRecord", "record_file" ],
  [ "sPathObservations", "observations_file" ],
  [ "vsPathRules", "rules_files" ],
  [ "aCoverage", "coverage" ]
];

const vaAliasConfigSuite = [
  [ "sName", "name" ], [ "vsDir", "directories" ]
];

const vaAliasConfigCoverage = [
  [ "vaRun", "runs" ],
  [ "vsCommandBefore", "commands_before" ],
  [ "vsDirSource", "source_directories" ],
  [ "vsPathExcludedSource", "excluded_source_files" ],
  [ "vsEnvironment", "environment_variables" ],
  [ "sPathReview", "review_file" ]
];

const vaAliasConfigRun = [
  [ "sName", "name" ], [ "sDirRun", "directory" ],
  [ "sRunner", "runner" ]
];

const faNormalizeMembers = (
  aInput, vaAlias, sInputPath, sCanonicalBasePath, vaWarning
) => {
  if( !fbObject( aInput )){ return { aValue: aInput, aProblem: null };}
  const aValue = { ...aInput };
  for( const [ sLegacy, sCanonical ] of vaAlias ){
    const bLegacy = Object.hasOwn( aInput, sLegacy );
    const bCanonical = Object.hasOwn( aInput, sCanonical );
    const sLegacyPath = fsMemberJoined( sInputPath, sLegacy );
    const sCanonicalPath = fsMemberJoined( sCanonicalBasePath, sCanonical );
    if( bLegacy && bCanonical ){
      return {
        aValue: null,
        aProblem: {
          sMember: sCanonicalPath,
          sProblem: "conflicts with legacy key " + sLegacyPath
        }
      };
    }
    if( bLegacy ){
      vaWarning.push({ sLegacyPath, sCanonicalPath });
    }
    if( bCanonical ){
      aValue[ sLegacy ] = aValue[ sCanonical ];
      delete aValue[ sCanonical ];
    }
  }
  return { aValue, aProblem: null };
};

module.exports = {
  fsCanonicalMember,
  fsMemberJoined,
  vaAliasConfigRoot,
  vaAliasConfigSuite,
  vaAliasConfigCoverage,
  vaAliasConfigRun,
  faNormalizeMembers
};

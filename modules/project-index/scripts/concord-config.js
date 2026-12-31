"use strict";

const path = require( "path" );
const { asLanguageName } = require( "../../language-readers/scripts/languages/index" );
const {
  fsCanonicalMember,
  fsMemberJoined,
  vaAliasConfigRoot,
  vaAliasConfigSuite,
  vaAliasConfigCoverage,
  vaAliasConfigRun,
  faNormalizeMembers
} = require( "./concord-config-legacy.js" );

const sFileConfig = "concord.json";
const sSegmentAny = "*";
const sDirSpecs = "specs";
const vsLanguageKnown = asLanguageName;
const syTestDirectoriesDeclared = Symbol( "test_directories declared" );

// @implements s-zstgty
// #im-dd3b992f
// @tested-by #it-r2g254
// @tested-by #it-vvt0vn
// @tested-by #it-ynupcg
// @tested-by #ut-ntk19z
const fbObject = ( x ) => (
  x !== null && typeof x === "object" && !Array.isArray( x )
);

const fbStringFull = ( x ) => typeof x === "string" && x !== "";

// @implements s-am7qu4
// #im-489d3817
// @tested-by #it-6k5ewj
// @tested-by #ut-pcx7fi
const fsProblemString = ( x ) => (
  fbStringFull( x ) ? null : "is not a non-empty string"
);

// @implements s-p0hy2x
// #im-3ce47d7e
// @tested-by #it-pahjbk
// @tested-by #it-0j4dkp
// @tested-by #it-phxkpp
// @tested-by #ut-z4lbou
const fbProjectRelativePath = ( sPath ) => {
  const sPathPosix = fsPathPosix( sPath );
  return !path.posix.isAbsolute( sPath )
    && !/^[A-Za-z]:[\\/]/.test( sPath )
    && !sPath.includes( "\\" )
    && sPathPosix !== "." && sPathPosix !== ".."
    && !sPathPosix.startsWith( "../" )
    && !sPathPosix.split( "/" ).includes( ".." )
    && sPathPosix === sPath;
};

const fsProblemCoverageDirectory = ( x ) => (
  x === "." ? null : fsProblemProjectRelativePath( x )
);

const fsProblemTestDirectory = ( x ) => {
  const sProblem = fsProblemString( x );
  if( sProblem !== null ){ return sProblem;}
  return x === "." || ( fbProjectRelativePath( x ) && !x.includes( "*" ))
    ? null : "is not a project-relative directory path";
};

const fsProblemTestFile = ( x ) => (
  typeof x === "string" && x.includes( "*" )
    ? "is not an exact project-relative file path"
    : fsProblemProjectRelativePath( x )
);

const ffsProblemTestDirectories = ( x ) => {
  if( !Array.isArray( x ) || x.length === 0 ){
    return "is not a non-empty array of project-relative directory paths";
  }
  return x.map( fsProblemTestDirectory ).find(( sProblem ) => (
    sProblem !== null
  )) || null;
};

const ffsProblemTestFiles = ( x ) => {
  if( !Array.isArray( x )){ return "is not an array of project-relative paths";}
  return x.map( fsProblemTestFile ).find(( sProblem ) => (
    sProblem !== null
  )) || null;
};

// @implements s-4e02kl
// #im-61ac15d8
// @tested-by #it-0j4dkp
// @tested-by #ut-a8tp0r
const fsNormalizeTestPath = ( sPath ) => {
  if( typeof sPath !== "string" || sPath.includes( "\\" )
    || path.posix.isAbsolute( sPath )
    || sPath.split( "/" ).includes( ".." )
  ){
    return sPath;
  }
  const sNormalized = path.posix.normalize( sPath );
  return sNormalized === "./" ? "." : sNormalized;
};

const fsProblemProjectRelativePath = ( x ) => {
  const sProblem = fsProblemString( x );
  if( sProblem !== null ){ return sProblem;}
  return fbProjectRelativePath( x )
    ? null : "is not a project-relative path";
};

const ffsProblemProjectRelativePaths = ( bFull ) => ( x ) => {
  const sProblem = ffsProblemStrings( bFull )( x );
  if( sProblem !== null ){ return sProblem;}
  return x.every( fbProjectRelativePath )
    ? null : "contains a path that is not project-relative";
};

// @implements s-p0hy2x
// @implements s-z5kxid
// #im-1751b270
// @tested-by #ut-wz99wo
const fsProblemFileWideExceptionPath = ( x ) => {
  if( typeof x === "string" && x.includes( "*" )){
    return "is not an exact project-relative source-file path";
  }
  return fsProblemProjectRelativePath( x );
};

// @implements s-od2axj
// #im-130022b8
// @tested-by #ut-lc95mr
const ffsProblemFileWideExceptions = ( x ) => {
  if( !Array.isArray( x ) || x.length === 0 ){
    return "is not a non-empty array of exact project-relative source-file paths";
  }
  return x.map( fsProblemFileWideExceptionPath ).find(( sProblem ) => (
    sProblem !== null
  )) || null;
};

const fsProblemCoverageRunner = ( x ) => (
  x === "bash" || x === "pytest"
    ? null : "must be `bash` or `pytest` when present"
);

// @implements s-1okgj5
// #im-0fccf461
// @tested-by #it-2sa81m
// @tested-by #ut-6dw2ay
const fsProblemImplementationIdentityVersion = ( x ) => (
  x === 1 ? null : "must be the supported implementation identity version 1"
);

const fsProblemProjectId = ( x ) => typeof x === "string"
  && /^project-[a-f0-9]{16}$/u.test( x )
  ? null : "must be project- followed by 16 lowercase hexadecimal characters";
const fsProblemChildModuleId = ( x ) => typeof x === "string"
  && /^module-[a-f0-9]{16}$/u.test( x )
  ? null : "must be module- followed by 16 lowercase hexadecimal characters";

const aSchemaChildProject = {
  project_id: { bRequired: true, fsProblem: fsProblemProjectId },
  module_id: { bRequired: false, fsProblem: fsProblemChildModuleId },
  path: { bRequired: true, fsProblem: fsProblemProjectRelativePath },
  kind: { bRequired: true, fsProblem: ( x ) => (
    x === "git-subproject" || x === "subtree"
      ? null : "must be `git-subproject` or `subtree`"
  )},
  required: { bRequired: true, fsProblem: ( x ) => (
    typeof x === "boolean" ? null : "must be a boolean"
  )}
};

const ffsProblemChildProjects = ( x ) => {
  if( !Array.isArray( x )){ return "is not an array of child-project records"; }
  for( const [ n, aChild ] of x.entries() ){
    const aProblem = faProblemForObject(
      aSchemaChildProject, aChild, `child_projects[${n}]`
    );
    if( aProblem ){ return aProblem; }
  }
  const vsPath = x.map(( aChild ) => fsPathPosix( aChild.path ));
  if( new Set( vsPath ).size !== vsPath.length ){
    return "contains duplicate normalized child paths";
  }
  const vsId = x.map(( aChild ) => aChild.project_id );
  if( new Set( vsId ).size !== vsId.length ){
    return "contains duplicate child project ids";
  }
  const vsModuleId = x.map(( aChild ) => aChild.module_id ).filter( Boolean );
  if( new Set( vsModuleId ).size !== vsModuleId.length ){
    return "contains duplicate child module ids";
  }
  return x.some(( aChild ) => aChild.module_id && !aChild.required )
    ? "a child-project module backing must be required" : null;
};

const ffsProblemStrings = ( bFull ) => ( x ) => (
  Array.isArray( x )
  && ( !bFull || x.length > 0 )
  && x.every( fbStringFull )
    ? null
    : "is not a " + ( bFull ? "non-empty " : "" )
      + "array of non-empty strings"
);

// @implements s-4al561
// #im-4a5befad
// @tested-by #ut-sv747e
const fsPathPosix = ( sPath ) => path.posix.normalize(
  sPath.split( path.sep ).join( "/" )
);

const fsProblemPathSpecs = ( x ) => {
  const sProblem = ffsProblemStrings( true )( x );
  if( sProblem !== null ){ return sProblem;}
  return x.some(( sPattern ) => {
    const sPath = fsPathPosix( sPattern );
    return path.posix.isAbsolute( sPattern )
      || /^[A-Za-z]:[\\/]/.test( sPattern )
      || sPattern.includes( "\\" )
      || sPath === "." || sPath === ".." || sPath.startsWith( "../" )
      || sPath !== sPattern
      || sPattern.split( "/" ).some(( sSegment ) => (
        sSegment.includes( "*" ) && sSegment !== sSegmentAny
      ));
  }) ? "contains an invalid project-relative directory pattern" : null;
};

const fsProblemModuleParentDirectories = ( x ) => {
  if( !Array.isArray( x ) || x.length === 0 ){
    return "is not a non-empty array of project-relative directory paths";
  }
  const sInvalid = x.find(( sPath ) => (
    fsProblemProjectRelativePath( sPath ) !== null
      || sPath.includes( "*" )
  ));
  if( sInvalid !== undefined ){
    return "contains an unsafe project-relative directory path";
  }
  return new Set( x ).size === x.length
    ? null : "contains a duplicate directory path";
};

// @implements s-wenl9f
// @implements s-v8p2yk
// #im-0a591faf
// @tested-by #it-14nyz8
// @tested-by #it-ntqv6u
// @tested-by #ut-ft7ewf
const fsProblemLanguage = ( x ) => {
  const sProblem = ffsProblemStrings( true )( x );
  if( sProblem !== null ){ return sProblem;}
  return x.every(( sLanguage ) => vsLanguageKnown.includes( sLanguage ))
    ? null
    : "names a language other than " + vsLanguageKnown.join( ", " );
};

// @implements s-omxrw6
// #im-5f685117
// @tested-by #it-dth3de
// @tested-by #ut-8pr5yp
const fsProblemNamesTwice = ( va ) => (
  new Set( va.map(( a ) => a.sName )).size < va.length
    ? "names one name twice"
    : null
);

const ffsProblemObjects = ( aSchema ) => ( x, sMember ) => {
  if( !Array.isArray( x ) || x.length === 0 ){
    return { sMember, sProblem: "is not a non-empty array of objects" };
  }
  const aFound = x
    .map(( xItem, n ) => faProblemForObject(
      aSchema, xItem, sMember + "[" + n + "]"
    ))
    .find(( a ) => a !== null );
  if( aFound !== undefined ){ return aFound;}
  const sProblem = fsProblemNamesTwice( x );
  return sProblem === null ? null : { sMember, sProblem };
};

// @implements s-56dxwc
// @implements s-k17i03
// #im-1e2e1c8b
// @tested-by #ut-bn3pjc
const aSchemaSuite = {
  sName: { bRequired: true, fsProblem: fsProblemString },
  vsDir: {
    bRequired: true, fsProblem: ffsProblemProjectRelativePaths( true )
  }
};

// @implements s-3zm4so
// @implements s-pyrun1
// @implements s-n7g8m3
// #im-3d051fdb
// @tested-by #ut-cph1oy
const aSchemaRun = {
  sName: { bRequired: true, fsProblem: fsProblemString },
  sDirRun: { bRequired: true, fsProblem: fsProblemCoverageDirectory },
  sRunner: { bRequired: false, fsProblem: fsProblemCoverageRunner }
};

// @implements s-6kb9rp
// @implements s-q7nlcz
// @implements s-gh2v4k
// @implements s-7wugmz
// @implements s-c8n4kp
// @implements s-5z7ahn
// @implements s-dyli1g
// @tested-by #ut-cpqjq3
// #im-0b71415e
const aSchemaCoverage = {
  vaRun: {
    bRequired: true, faProblem: ffsProblemObjects( aSchemaRun )
  },
  vsCommandBefore: { bRequired: true, fsProblem: ffsProblemStrings( false )},
  vsDirSource: {
    bRequired: true, fsProblem: ffsProblemProjectRelativePaths( true )
  },
  vsPathExcludedSource: {
    bRequired: false,
    fsProblem: ( x ) => {
      if( !Array.isArray( x )){
        return "is not an array of exact project-relative source-file paths";
      }
      const sProblem = x.map( fsProblemFileWideExceptionPath ).find(( s ) => (
        s !== null
      ));
      if( sProblem !== undefined ){ return "contains a path that " + sProblem;}
      return new Set( x ).size === x.length
        ? null : "contains duplicate paths";
    }
  },
  vsEnvironment: {
    bRequired: false,
    fsProblem: ( x ) => {
      if( !Array.isArray( x )){
        return "is not an array of unique environment variable names";
      }
      if( x.some(( s ) => typeof s !== "string"
        || !/^[A-Za-z_][A-Za-z0-9_]*$/u.test( s ))){
        return "contains a value that is not an environment variable name";
      }
      return new Set( x ).size === x.length
        ? null : "contains duplicate environment variable names";
    }
  },
  sPathReview: { bRequired: true, fsProblem: fsProblemProjectRelativePath }
};

const aSchemaConfig = {
  // @implements s-6g7x51
  // @implements s-6g7x52
  // @implements s-6g7x53
  // @implements s-6g7x54
  // @implements s-6g7x5c
  // @implements s-6g7x4n
  // @implements s-6g7x4c
  // @implements s-6g7x4e
  // @implements s-6g7x4g
  // @implements s-6g7x5l
  // @implements s-6g7x5s
  // @tested-by #ut-prjbd4
  // @tested-by #ut-prjbd5
  // @tested-by #ut-prjbd4
  // #im-2b9fd54e
  project_id: { bRequired: false, fsProblem: fsProblemProjectId },
  child_projects: { bRequired: false, fsProblem: ffsProblemChildProjects },
  // @implements s-am7qu4
  // #im-91277e6f
  // @tested-by #it-6k5ewj
  // @tested-by #ut-el0ykg
  // @tested-by #ut-alrymu
  sName: { bRequired: true, fsProblem: fsProblemString },
  // @tested-by #it-bp7ab2
  // @tested-by #it-xhvv02
  // @tested-by #it-2sa81m
  // @tested-by #ut-x6cjbz
  // @implements s-1okgj5
  // @implements s-1ndqsv
  // #im-a1113bdd
  nImplementationIdentityVersion: {
    bRequired: false, fsProblem: fsProblemImplementationIdentityVersion
  },
  // @tested-by #ut-exa4de
  // @implements s-waf6ar
  // @implements s-ar5eof
  // #im-7187f497
  dirs_specs: { bRequired: false, fsProblem: fsProblemPathSpecs },
  // @tested-by #it-aclyp9
  // @tested-by #ut-msioft
  // @tested-by #it-y9qwtc
  // @tested-by #it-58xddk
  // @tested-by #it-rxxll0
  // @implements s-ci3l4w
  // @implements s-bd65u8
  // @implements s-d4cr5r
  // #im-58bbceed
  dirs_intents: { bRequired: false, fsProblem: fsProblemPathSpecs },
  // @tested-by #it-xm3sqe
  // @tested-by #it-k1jhek
  // @tested-by #it-3vlr75
  // @tested-by #it-dwlnog
  // @tested-by #it-4ywi94
  // @tested-by #it-1azlou
  // @tested-by #ut-85mmuh
  // @implements s-heb3sm
  // #im-62390271
  dirs_guidance: { bRequired: false, fsProblem: fsProblemPathSpecs },
  // @implements s-parcfg
  // @implements s-parsaf
  // @tested-by #ut-mpar01
  // #im-8d9c613a
  dirs_module_parent: {
    bRequired: false, fsProblem: fsProblemModuleParentDirectories
  },
  // @tested-by #it-0j4dkp
  // @tested-by #it-a3wc9a
  // @tested-by #ut-g1at12
  // @implements s-f8wslg
  // #im-d08aa4ee
  vsDirTest: { bRequired: false, fsProblem: ffsProblemTestDirectories },
  // @tested-by #it-phxkpp
  // @tested-by #it-a3wc9a
  // @tested-by #it-4yu0f8
  // @tested-by #ut-beqz9q
  // @implements s-wm74ag
  // #im-f4b70e27
  vsPathTest: { bRequired: false, fsProblem: ffsProblemTestFiles },
  // @tested-by #it-dth3de
  // @tested-by #ut-lexob6
  // @tested-by #ut-g70c8y
  // @implements s-i0n88z
  // @implements s-usekkl
  // #im-7ebcaef3
  vaSuite: {
    bRequired: true, faProblem: ffsProblemObjects( aSchemaSuite )
  },
  // @tested-by #it-14nyz8
  // @tested-by #it-ntqv6u
  // @tested-by #ut-nc0i72
  // @implements s-wenl9f
  // @implements s-v8p2yk
  // #im-4116618a
  vsLanguage: { bRequired: true, fsProblem: fsProblemLanguage },
  // @tested-by #it-57syfq
  // @tested-by #ut-ih3cpe
  // @implements s-re769l
  // #im-b617b150
  vsDirRead: { bRequired: true, fsProblem: ffsProblemStrings( false )},
  vsDirIgnored: { bRequired: true, fsProblem: ffsProblemStrings( false )},
  vsPathFileWideExceptions: {
    bRequired: false, fsProblem: ffsProblemFileWideExceptions
  },
  // @tested-by #it-pffp29
  // @tested-by #ut-5jhl6x
  // @implements s-wu6tv6
  // #im-f2c2a6ba
  sPathRecord: {
    bRequired: true, fsProblem: fsProblemProjectRelativePath
  },
  // @tested-by #it-pahjbk
  // @tested-by #it-qhu4vo
  // @tested-by #ut-8exs4r
  // @implements s-pwo03p
  // #im-18ec86ba
  sPathObservations: {
    bRequired: false, fsProblem: fsProblemProjectRelativePath
  },
  // @tested-by #ut-v9gfk2
  // @implements s-bqv6fu
  // @implements s-0w4rbg
  // #im-15885bd8
  vsPathRules: {
    bRequired: false, fsProblem: ffsProblemProjectRelativePaths( false )
  },
  // @tested-by #it-t1wza9
  // @tested-by #ut-vf7m80
  // @implements s-kjbai1
  // #im-7273383d
  aCoverage: {
    bRequired: false,
    faProblem: ( x, sMember ) => faProblemForObject(
      aSchemaCoverage, x, sMember
  )}
};

// @implements s-ijn7io
// @implements s-yjs8mx
// @implements s-qfibyy
// @implements s-qrfqw2
// @implements s-wfarvc
// @implements s-se5t5i
// @implements s-jp5vdm
// @implements s-zar0m0
// @implements s-lu8ks3
// @implements s-axp77r
// @implements s-1rrgwe
// @implements s-yir92r
// @implements s-b6ub92
// @implements s-v91yy7
// @implements s-rdpdbw
// @implements s-ucd6ya
// @implements s-4cw7ps
// #im-639d493f
// @tested-by #it-may6l2
// @tested-by #it-gzl4tf
// @tested-by #ut-dj65be
// @tested-by #ut-8icu6p
// @tested-by #ut-09y1wb
// @tested-by #ut-axulty
// @tested-by #ut-di5a86
// @tested-by #ut-yqvrk4
// @tested-by #ut-mqekxn
// @tested-by #ut-i33vyo
const faNormalizeConfig = ( aInput ) => {
  const vaWarning = [];
  if( !fbObject( aInput )){
    return { aConfig: aInput, vaWarning, aProblem: null };
  }
  const aRoot = faNormalizeMembers(
    aInput, vaAliasConfigRoot, "", "", vaWarning
  );
  if( aRoot.aProblem !== null ){
    return { aConfig: null, vaWarning, aProblem: aRoot.aProblem };
  }
  const aConfig = aRoot.aValue;
  if( aConfig.dirs_module_parent === undefined ){
    aConfig.dirs_module_parent = [ "modules" ];
  }
  const sSuitesPathInput = Object.hasOwn( aInput, "vaSuite" )
    ? "vaSuite" : "suites";
  if( Array.isArray( aConfig.vaSuite )){
    for( const [ n, aSuite ] of aConfig.vaSuite.entries() ){
      const aRead = faNormalizeMembers(
        aSuite,
        vaAliasConfigSuite,
        sSuitesPathInput + "[" + n + "]",
        "suites[" + n + "]",
        vaWarning
      );
      if( aRead.aProblem !== null ){
        return { aConfig: null, vaWarning, aProblem: aRead.aProblem };
      }
      aConfig.vaSuite[ n ] = aRead.aValue;
    }
  }
  const bTestDirectoriesDeclared = Object.hasOwn( aConfig, "vsDirTest" );
  if( Array.isArray( aConfig.vsDirTest )){
    aConfig.vsDirTest = Array.from( new Set(
      aConfig.vsDirTest.map( fsNormalizeTestPath )
    ));
  }
  if( Array.isArray( aConfig.vsPathTest )){
    aConfig.vsPathTest = Array.from( new Set(
      aConfig.vsPathTest.map( fsNormalizeTestPath )
    ));
  } else if( aConfig.vsPathTest === undefined ){
    aConfig.vsPathTest = [];
  }
  if( !bTestDirectoriesDeclared ){
    aConfig.vsDirTest = Array.from( new Set(
      ( Array.isArray( aConfig.vaSuite ) ? aConfig.vaSuite : [] )
        .filter( fbObject )
        .flatMap(( aSuite ) => Array.isArray( aSuite.vsDir )
          ? aSuite.vsDir : [])
    ));
  }
  Object.defineProperty( aConfig, syTestDirectoriesDeclared, {
    value: bTestDirectoriesDeclared
  });
  const xCoverageInput = Object.hasOwn( aInput, "aCoverage" )
    ? aInput.aCoverage : aInput.coverage;
  const sCoveragePathInput = Object.hasOwn( aInput, "aCoverage" )
    ? "aCoverage" : "coverage";
  if( fbObject( aConfig.aCoverage )){
    const aCoverage = faNormalizeMembers(
      aConfig.aCoverage,
      vaAliasConfigCoverage,
      sCoveragePathInput,
      "coverage",
      vaWarning
    );
    if( aCoverage.aProblem !== null ){
      return { aConfig: null, vaWarning, aProblem: aCoverage.aProblem };
    }
    const sRunsPathInput = fbObject( xCoverageInput )
      && Object.hasOwn( xCoverageInput, "vaRun" )
        ? "vaRun" : "runs";
    if( Array.isArray( aCoverage.aValue.vaRun )){
      for( const [ n, aRun ] of aCoverage.aValue.vaRun.entries() ){
        const aRead = faNormalizeMembers(
          aRun,
          vaAliasConfigRun,
          sCoveragePathInput + "." + sRunsPathInput + "[" + n + "]",
          "coverage.runs[" + n + "]",
          vaWarning
        );
        if( aRead.aProblem !== null ){
          return { aConfig: null, vaWarning, aProblem: aRead.aProblem };
        }
        aCoverage.aValue.vaRun[ n ] = aRead.aValue;
      }
    }
    aConfig.aCoverage = aCoverage.aValue;
  }
  return { aConfig, vaWarning, aProblem: null };
};

// @implements s-y64nb6
// @tested-by #it-g54r52
// @tested-by #ut-d4bioj
// #im-da5d5ba9
const faProblemForMember = ( aRule, x, sMember ) => {
  if( aRule.faProblem !== undefined ){ return aRule.faProblem( x, sMember );}
  const sProblem = aRule.fsProblem( x );
  return sProblem === null ? null : { sMember, sProblem };
};

// @tested-by #ut-efruly
// @implements s-zstgty
// @implements s-wz50rh
// @implements s-y64nb6
// #im-9fdf490c
const faProblemForObject = ( aSchema, x, sOuter ) => {
  if( !fbObject( x )){
    return { sMember: sOuter, sProblem: "is not a JSON object" };
  }
  const sUnknown = Object.keys( x ).find(( sKey ) => (
    !Object.hasOwn( aSchema, sKey )
  ));
  if( sUnknown !== undefined ){
    return {
      sMember: fsMemberJoined( sOuter, sUnknown ),
      sProblem: "is not a member Concord names"
    };
  }
  const sMissing = Object.keys( aSchema ).find(( sKey ) => (
    aSchema[ sKey ].bRequired && !Object.hasOwn( x, sKey )
  ));
  if( sMissing !== undefined ){
    return {
      sMember: fsMemberJoined( sOuter, sMissing ),
      sProblem: "is missing"
    };
  }
  const aFound = Object.keys( x )
    .map(( sKey ) => faProblemForMember(
      aSchema[ sKey ], x[ sKey ], fsMemberJoined( sOuter, sKey )
    ))
    .find(( a ) => a !== null );
  return aFound === undefined ? null : aFound;
};

const fsLineForProblem = ( aProblem ) => (
  aProblem.sMember === ""
    ? sFileConfig + " is not one JSON object"
    : sFileConfig + ": " + fsCanonicalMember( aProblem.sMember )
      + " " + aProblem.sProblem
);

// @tested-by #ut-cf5e28
    // @implements s-nd0f73
    // #im-b1765cb0
const faProblemRulesObservations = ( aConfig ) => {
  if( aConfig.sPathObservations === undefined ){ return null;}
  const sPathObs = fsPathPosix( aConfig.sPathObservations );
  return ( aConfig.vsPathRules || []).some(( sPath ) => (
    fsPathPosix( sPath ) === sPathObs
  ))
    ? { sMember: "vsPathRules", sProblem: "names the observations file" }
    : null;
};

const fxJsonParsed = ( sText ) => {
  try{ return { x: JSON.parse( sText )};}
  catch( xErr ){ return null;}
};

// @tested-by #it-3vlr75
// @tested-by #it-r2g254
// @tested-by #it-a3wc9a
// @tested-by #it-fcafoj
// @tested-by #it-vvt0vn
// @tested-by #it-ynupcg
    // @implements s-zstgty
    // @implements s-z2z2j1
    // @implements s-y64nb6
    // #im-60f00752
    // @tested-by #ut-0w1hi1
const faConfigForText = ( sText ) => {
  const aParsed = fxJsonParsed( sText );
  if( aParsed === null ){
    return {
      aConfig: null, sProblem: sFileConfig + " is not one JSON object"
    };
  }
  const aNormalized = faNormalizeConfig( aParsed.x );
  if( aNormalized.aProblem !== null ){
    return {
      aConfig: null,
      sProblem: fsLineForProblem( aNormalized.aProblem ),
      vaWarning: aNormalized.vaWarning
    };
  }
  const aProblem = faProblemForObject( aSchemaConfig, aNormalized.aConfig, "" )
    || faProblemRulesObservations( aNormalized.aConfig );
  return aProblem === null
    ? {
      aConfig: aNormalized.aConfig,
      sProblem: null,
      vaWarning: aNormalized.vaWarning
    }
    : {
      aConfig: null,
      sProblem: fsLineForProblem( aProblem ),
      vaWarning: aNormalized.vaWarning
    };
};

module.exports = {
  sFileConfig,
  sSegmentAny,
  sDirSpecs,
  syTestDirectoriesDeclared,
  fbObject,
  faConfigForText,
  faProblemForObject,
  faProblemForMember,
  fsProblemString,
  fsProblemLanguage,
  fsProblemImplementationIdentityVersion,
  fsPathPosix
};
const { ConfigReader } = require( "./concord-config-reader.js" );
const { fnPrefixMatched } = require( "./concord-path-scope.js" );

class ConfigStore {
  constructor(){
    this.aaConfigForRoot = new Map();
  }

  faConfig( sDirRoot ){
    if( !this.aaConfigForRoot.has( sDirRoot )){
      this.aaConfigForRoot.set(
        sDirRoot, new ConfigReader( sDirRoot ).faConfig()
      );
    }
    return this.aaConfigForRoot.get( sDirRoot );
  }
}

module.exports.ConfigReader = ConfigReader;
module.exports.fnPrefixMatched = fnPrefixMatched;
module.exports.configStore = new ConfigStore();

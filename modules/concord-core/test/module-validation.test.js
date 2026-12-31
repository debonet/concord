"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faReadActiveModuleMap, faValidateModuleMap } = require(
  "../scripts/module-validation.js"
);
const { fzMain } = require( "../scripts/validate-modules.js" );

const sModuleA = "module-4a54c738331d3656";
const sModuleB = "module-a8976e5bcf0afaf4";
const sDirA = `modules/concord-validation-test-agent-${process.pid}`;
const sDirB = `modules/concord-validation-test-observation-${process.pid}`;

const fModel = ( aOptions = {}) => {
  const vaName = aOptions.vaName || [ "a", "b" ];
  const vaMarker = vaName.map(( sName, n ) => ({
    sType: "s", sId: "s-" + sName,
    sPath: ( n === 0 ? sDirA : sDirB ) + "/spec/" + sName + ".md",
    nLine: 1, bMalformed: false, bPlaceholder: false
  }));
  const vaImplements = vaName.map(( sName, n ) => ({
    sPath: ( n === 0 ? sDirA : sDirB ) + "/src/" + sName + ".js",
    sPathCode: null, sReason: null,
    sId: aOptions.vaSpecByCode?.[ sName ]?.[ 0 ] || "s-" + sName,
    sImplementationId: sName.padStart( 8, "0" ),
    nSourceStartLine: 1, nSourceEndLine: 4,
    ...( aOptions.vaSpecByCode?.[ sName ]
      ? { vsId: aOptions.vaSpecByCode[ sName ] } : {} )
  }));
  const vaCallTest = vaName.map(( sName, n ) => ({
    sKind: "test", sUnitId: "ut-" + sName.padStart( 6, "0" ),
    sTestKind: "unit",
    sPath: ( n === 0 ? sDirA : sDirB ) + "/test/" + sName + ".test.js",
    nFirstLine: 2, vaStmtLinked: []
  }));
  if( aOptions.bIntegration ){
    vaCallTest.push({ sKind: "test", sUnitId: "it-abcdef",
      sTestKind: "integration", sPath: sDirA + "/test/integration.test.js",
      nFirstLine: 7, vaStmtLinked: [] });
  }
  const vaCode = vaName.map(( sName, n ) => ({
    sPath: ( n === 0 ? sDirA : sDirB ) + "/src/" + sName + ".js",
    sText: aOptions.maCode?.[ sName ] || "export const value = 1;\n"
  }));
  return {
    vaMarker, aLines: { vaImplements }, vaCallTest, vaCode,
    aFiles: {
      aConfig: { vsDirRead: [ "modules" ], vaSuite: [] },
      fvsPathFile: () => vaCode.map(( aFile ) => aFile.sPath )
    }
  };
};

const fModule = ( sId, sDirectory ) => ({
  id: sId, name: sId, purpose: "module", directory: sDirectory,
  dependencies: []
});
const fMap = () => ({
  schema_version: 2,
  modules: [ fModule( sModuleA, sDirA ), fModule( sModuleB, sDirB ) ],
  reviewed_external_dependencies: [], retired_modules: []
});

const faRootProject = () => {
  const sTmp = path.join( __dirname, "../../../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-module-validation-" ));
  [ sDirA, sDirB ].forEach(( sDir ) => fs.mkdirSync(
    path.join( sRoot, sDir ), { recursive: true }
  ));
  fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
  return { sRoot, fClean: () => fs.rmSync( sRoot, { recursive: true, force: true }) };
};

describe( "accepted directory-root module validation", () => {
  beforeAll(() => [ sDirA, sDirB ].forEach(( sDir ) => fs.mkdirSync(
    path.join( process.cwd(), sDir ), { recursive: true }
  )));
  afterAll(() => [ sDirA, sDirB ].forEach(( sDir ) => fs.rmSync(
    path.join( process.cwd(), sDir ), { recursive: true, force: true }
  )));
  // @proves s-y6p2c4
  // @proves s-0842a8
  // @proves s-t4n8w2
  // @proves s-55ace7
  // @proves s-fa5b45
  /* {#ut-mvld01} */ test( "assigns module artifacts from their file paths and reports unassigned artifacts", () => {
    const aModel = fModel({ bIntegration: true });
    aModel.vaMarker.push({ sType: "s", sId: "s-orphan", sPath: "other/spec.md",
      nLine: 1, bMalformed: false, bPlaceholder: false });
    aModel.aLines.vaImplements.push({ sPath: "other/src/orphan.js", sReason: null,
      sId: "s-orphan", sImplementationId: "orphan001", nSourceStartLine: 1,
      nSourceEndLine: 2 });
    aModel.vaCallTest.push({ sKind: "test", sUnitId: "ut-orphan",
      sTestKind: "unit", sPath: "other/test/orphan.test.js", nFirstLine: 1,
      vaStmtLinked: [] });
    const aResult = faValidateModuleMap( aModel, fMap());
    assert.strictEqual( aResult.bValid, false );
    assert.deepStrictEqual( aResult.vaUnassigned, {
      specification_ids: [ "s-orphan" ], implementation_ids: [ "#im-orphan001" ],
      unit_test_ids: [ "#ut-orphan" ], integration_test_ids: [ "#it-abcdef" ]
    });
  });

  // @proves s-xpvyrx
  // @proves s-gexzl9
  // @proves s-qh7ynb
  /* {#ut-mdval1} */ test( "keeps readable stored roots authoritative and flags legacy hash roots", () => {
    const { sRoot, fClean } = faRootProject();
    try {
      const aMap = fMap();
      aMap.modules[ 0 ].name = "Renamed Display";
      aMap.modules[ 0 ].directory = sDirA;
      const aReadable = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.strictEqual( aReadable.vaIssue.some(( a ) => a.code === "legacy-module-directory" ), false );
      aMap.modules[ 0 ].directory = `modules/${sModuleA}`;
      fs.mkdirSync( path.join( sRoot, aMap.modules[ 0 ].directory ), { recursive: true });
      const aLegacy = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.ok( aLegacy.vaIssue.some(( a ) => a.code === "legacy-module-directory" ));

      aMap.modules[ 0 ].directory = sDirA;
      fs.rmSync( path.join( sRoot, sDirA ), { recursive: true, force: true });
      fs.symlinkSync( sDirB, path.join( sRoot, sDirA ), "dir" );
      const aSymlink = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.ok( aSymlink.vaIssue.some(( a ) => a.code === "module-directory"
        && a.message.includes( "symbolic link" )));
    }
    finally { fClean(); }
  });

  // @proves s-4d8b1c
  // @proves s-9c3a7f
  // @proves s-t4n8w2
  // @proves s-55ace7
  /* {#ut-1olvas} */ test( "normalizes unique existing source-file assignments outside module roots", () => {
    const { sRoot, fClean } = faRootProject();
    try {
      fs.mkdirSync( path.join( sRoot, "site" ), { recursive: true });
      fs.writeFileSync( path.join( sRoot, "site/CNAME" ), "inconcord.dev\n" );
      const aMap = fMap();
      aMap.modules[ 0 ].source_files = [ "./site/CNAME" ];
      const aAccepted = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.strictEqual( aAccepted.bValid, true );

      aMap.modules[ 1 ].source_files = [ "site/CNAME" ];
      const aShared = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.ok( aShared.vaIssue.some(( aIssue ) => (
        aIssue.code === "shared-file" && aIssue.path === "site/CNAME"
      )));

      aMap.modules[ 1 ].source_files = [ "site/missing" ];
      const aMissing = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.ok( aMissing.vaIssue.some(( aIssue ) => (
        aIssue.code === "missing-module-source-file"
          && aIssue.path === "site/missing"
      )));

      aMap.modules[ 1 ].source_files = [ "../outside.js" ];
      const aEscaping = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.ok( aEscaping.vaIssue.some(( aIssue ) => (
        aIssue.code === "module-source-files" && aIssue.path === "../outside.js"
      )));

      aMap.modules[ 1 ].source_files = [ "site/CNAME", "./site/CNAME" ];
      const aDuplicate = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.ok( aDuplicate.vaIssue.some(( aIssue ) => (
        aIssue.code === "module-source-files" && aIssue.path === "site/CNAME"
      )));

      aMap.modules[ 1 ].source_files = [ `${sDirA}/src/a.js` ];
      const aNestedOwner = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.ok( aNestedOwner.vaIssue.some(( aIssue ) => (
        aIssue.code === "overlapping-module-source"
          && aIssue.path === `${sDirA}/src/a.js`
      )));
    }
    finally { fClean(); }
  });

  // @proves s-b77f27
  // @proves s-9d8f93
  // @proves s-6647e7
  // @proves s-eed545
  // @proves s-d94f7c
  /* {#ut-mvld02} */ test( "accepts a valid private child root and assigns its files only to the child", () => {
    const { sRoot, fClean } = faRootProject();
    try {
      const aMap = fMap();
      const sChildRoot = `${sDirA}/modules/private-child`;
      aMap.modules[ 1 ].directory = sChildRoot;
      aMap.modules[ 1 ].parent_module_id = sModuleA;
      fs.mkdirSync( path.join( sRoot, sChildRoot ), { recursive: true });
      const aModel = fModel();
      [ aModel.vaMarker[ 1 ], aModel.aLines.vaImplements[ 1 ],
        aModel.vaCode[ 1 ], aModel.vaCallTest[ 1 ] ].forEach(( aEntry ) => {
        aEntry.sPath = aEntry.sPath.replace( sDirB, sChildRoot );
      });
      const aNested = faValidateModuleMap( aModel, aMap, { sRoot });
      assert.strictEqual( aNested.bValid, true,
        JSON.stringify( aNested.vaIssue, null, 2 ));
      assert.deepStrictEqual( aNested.vaUnassigned, {
        specification_ids: [], implementation_ids: [], unit_test_ids: [],
        integration_test_ids: []
      });

      aMap.modules[ 1 ].directory = `${sDirA}/nested`;
      const aWrongRoot = faValidateModuleMap( aModel, aMap, { sRoot });
      assert.ok( aWrongRoot.vaIssue.some(( aIssue ) => (
        aIssue.code === "invalid-module-nesting"
      )));

      aMap.modules[ 1 ].directory = sChildRoot;
      aMap.modules[ 1 ].parent_module_id = "module-9999999999999999";
      const aMissingParent = faValidateModuleMap( aModel, aMap, { sRoot });
      assert.ok( aMissingParent.vaIssue.some(( aIssue ) => (
        aIssue.code === "module-parent-missing"
      )));

      aMap.modules[ 1 ].parent_module_id = 17;
      const aMalformedParent = faValidateModuleMap( aModel, aMap, { sRoot });
      assert.ok( aMalformedParent.vaIssue.some(( aIssue ) => (
        aIssue.code === "module-parent-reference"
      )));

      aMap.modules[ 0 ].parent_module_id = aMap.modules[ 1 ].id;
      aMap.modules[ 1 ].parent_module_id = aMap.modules[ 0 ].id;
      const aCycle = faValidateModuleMap( aModel, aMap, { sRoot });
      assert.ok( aCycle.vaIssue.some(( aIssue ) => (
        aIssue.code === "module-parent-cycle"
      )));

      aMap.modules[ 0 ].parent_module_id = undefined;
      aMap.modules[ 1 ].parent_module_id = sModuleA;
      aMap.modules[ 1 ].directory = "../outside";
      const aEscapingRoot = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.ok( aEscapingRoot.vaIssue.some(( aIssue ) => (
        aIssue.code === "module-directory"
          && aIssue.message.includes( "project-relative root directory" )
      )));

      aMap.modules[ 1 ].directory = "missing/module";
      const aMissingRoot = faValidateModuleMap( fModel(), aMap, { sRoot });
      assert.ok( aMissingRoot.vaIssue.some(( aIssue ) => (
        aIssue.code === "missing-module-directory"
          && aIssue.path === "missing/module"
      )));
    }
    finally { fClean(); }
  });

  // @proves s-f658c1
  /* {#ut-mvld18} */ test( "rejects access to a private child from an unrelated module", () => {
    const sParent = "modules/parent", sChild = sParent + "/modules/child";
    const sPeer = "modules/peer";
    const aModel = fModel({ vaName: [] });
    aModel.vaCode = [
      { sPath: sParent + "/src/parent.js", sText: "export const parent = true;\n" },
      { sPath: sChild + "/src/child.js", sText: "export const child = true;\n" },
      { sPath: sPeer + "/src/peer.js", sText: "import { child } from '../../parent/modules/child/src/child.js';\n" }
    ];
    aModel.aLines.vaImplements = aModel.vaCode.map(( aFile, n ) => ({
      sPath: aFile.sPath, sId: "s-dep" + n, sReason: null,
      sImplementationId: String( n ).padStart( 8, "0" ),
      nSourceStartLine: 1, nSourceEndLine: 2
    }));
    aModel.aFiles.fvsPathFile = () => aModel.vaCode.map(( aFile ) => aFile.sPath );
    const aMap = { schema_version: 2, modules: [
      { ...fModule( sModuleA, sParent ), dependencies: [] },
      { ...fModule( sModuleB, sPeer ), dependencies: [] },
      { ...fModule( "module-cccccccccccccccc", sChild ),
        parent_module_id: sModuleA, dependencies: [] }
    ], reviewed_external_dependencies: [] };
    const aResult = faValidateModuleMap( aModel, aMap, { sRoot: process.cwd() });
    assert.ok( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "private-module-visibility"
        && aIssue.module_ids.includes( sModuleB )
        && aIssue.module_ids.includes( "module-cccccccccccccccc" )
    )), JSON.stringify( aResult.vaIssue, null, 2 ));
  });

  // @proves s-y6c4p8
  // @proves s-p8x4m2
  // @proves s-m9r4w2
  /* {#ut-mvld16} */ test( "rejects malformed and duplicate module entries", () => {
    const aMalformedMap = faValidateModuleMap( fModel(), null );
    assert.ok( aMalformedMap.vaIssue.some(( aIssue ) => (
      aIssue.code === "module-map-shape"
    )));

    const aNonObjectEntry = fMap();
    aNonObjectEntry.modules[ 0 ] = null;
    assert.ok( faValidateModuleMap( fModel(), aNonObjectEntry ).vaIssue.some(( aIssue ) => (
      aIssue.code === "module-shape"
    )));

    const aBadFields = fMap();
    aBadFields.modules[ 0 ] = {
      ...aBadFields.modules[ 0 ], name: " ",
      purpose: "\t", directory: "../outside"
    };
    const aFieldResult = faValidateModuleMap( fModel(), aBadFields );
    assert.ok( aFieldResult.vaIssue.some(( aIssue ) => aIssue.code === "module-name" ));
    assert.ok( aFieldResult.vaIssue.some(( aIssue ) => aIssue.code === "module-purpose" ));
    assert.ok( aFieldResult.vaIssue.some(( aIssue ) => aIssue.code === "module-directory" ));

    const fResolve = path.resolve;
    path.resolve = ( ...vaPath ) => vaPath.length === 2 && vaPath[ 1 ] === "C:/outside"
      ? "/outside" : fResolve( ...vaPath );
    try {
      const aDrivePath = fMap();
      aDrivePath.modules[ 0 ].directory = "C:/outside";
      assert.ok( faValidateModuleMap( fModel(), aDrivePath ).vaIssue.some(( aIssue ) => (
        aIssue.code === "module-directory"
          && aIssue.message.includes( "must be below the project root" )
      )));
    }
    finally { path.resolve = fResolve; }

    const aBadId = fMap();
    aBadId.modules[ 0 ].id = "module-short";
    assert.ok( faValidateModuleMap( fModel(), aBadId ).vaIssue.some(( aIssue ) => (
      aIssue.code === "module-id"
    )));

    const aLongName = fMap();
    aLongName.modules[ 0 ].name = "one two three four five";
    assert.ok( faValidateModuleMap( fModel(), aLongName ).vaIssue.some(( aIssue ) => (
      aIssue.code === "module-name"
    )));

    const aNonArrayDependencies = fMap();
    aNonArrayDependencies.modules[ 0 ].dependencies = "module-b";
    assert.ok( faValidateModuleMap( fModel(), aNonArrayDependencies ).vaIssue.some(( aIssue ) => (
      aIssue.code === "module-dependencies"
    )));

    const aNonStringDependency = fMap();
    aNonStringDependency.modules[ 0 ].dependencies = [ 12 ];
    assert.ok( faValidateModuleMap( fModel(), aNonStringDependency ).vaIssue.some(( aIssue ) => (
      aIssue.code === "module-dependencies"
    )));

    const aNonArraySourceFiles = fMap();
    aNonArraySourceFiles.modules[ 0 ].source_files = "src/service.js";
    assert.ok( faValidateModuleMap( fModel(), aNonArraySourceFiles ).vaIssue.some(( aIssue ) => (
      aIssue.code === "module-source-files"
    )));

    const aNonStringSourceFile = fMap();
    aNonStringSourceFile.modules[ 0 ].source_files = [ "src/service.js", 12 ];
    assert.ok( faValidateModuleMap( fModel(), aNonStringSourceFile ).vaIssue.some(( aIssue ) => (
      aIssue.code === "module-source-files"
    )));

    const aDuplicateId = fMap();
    aDuplicateId.modules[ 1 ].id = aDuplicateId.modules[ 0 ].id;
    const aDuplicate = faValidateModuleMap( fModel(), aDuplicateId );
    assert.strictEqual( aDuplicate.vaIssue.filter(( aIssue ) => (
      aIssue.code === "duplicate-module-id"
    )).length, 1 );
  });

  // @proves s-4z8c1m
  // @proves s-4z8c1r
  /* {#ut-mvld17} */ test( "validates an absent map as one non-persisted whole-project module", () => {
    const aResult = faValidateModuleMap( fModel(), null, {
      sRoot: process.cwd(), bImplicitWholeProject: true
    });
    assert.strictEqual( aResult.bValid, true );
    assert.strictEqual( aResult.bImplicitWholeProject, true );
    assert.deepStrictEqual( aResult.vaUnassigned.specification_ids, []);
    assert.deepStrictEqual( aResult.vaUnassigned.implementation_ids, []);
    assert.deepStrictEqual( aResult.vaUnassigned.unit_test_ids, []);
    const aEmptyMap = faValidateModuleMap( fModel(), {
      schema_version: 2, modules: [], reviewed_external_dependencies: []
    });
    assert.strictEqual( aEmptyMap.bValid, true );
    assert.strictEqual( aEmptyMap.bImplicitWholeProject, true );
  });

  // @proves s-x6q3va
  // @proves s-a7n4kz
  /* {#ut-mvld03} */ test( "reports a specification relationship crossing module directories", () => {
    const aModel = fModel({ vaSpecByCode: { b: [ "s-a" ] }});
    const aResult = faValidateModuleMap( aModel, fMap());
    assert.ok( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "cross-module-relationship"
        && aIssue.artifact_id === "#im-0000000b"
        && aIssue.target_id === "s-a"
    )), JSON.stringify( aResult.vaIssue ));
  });

  // @proves s-r6w2qy
  /* {#ut-yhtdmc} */ test( "assigns sidecar artifacts to the module containing their target file", () => {
    const aModel = fModel();
    aModel.vaMarker[ 0 ].sPath = `${sDirA}/spec/a.md`;
    aModel.vaMarker[ 0 ].sPathSidecar = "site/generated.spec.concord";
    const aResult = faValidateModuleMap( aModel, fMap());
    assert.strictEqual( aResult.bValid, true );
    assert.deepStrictEqual( aResult.vaUnassigned.specification_ids, [] );
  });

  // @proves s-7ad418
  // @proves s-bae177
  // @proves s-bb4aa3
  /* {#ut-mvld04} */ test( "recomputes dependency edges and reports an ordered cycle", () => {
    const sAToB = path.relative( path.join( sDirA, "src" ), path.join( sDirB, "src/b.js" )).replace( /\\/g, "/" );
    const sBToA = path.relative( path.join( sDirB, "src" ), path.join( sDirA, "src/a.js" )).replace( /\\/g, "/" );
    const aModel = fModel({ maCode: {
      a: `import "${sAToB}";\n`, b: `import "${sBToA}";\n`
    }});
    const { sRoot, fClean } = faRootProject();
    try {
      const aResult = faValidateModuleMap( aModel, fMap(), { sRoot });
      assert.strictEqual( aResult.bValid, false );
      const aCycle = aResult.vaIssue.find(( aIssue ) => aIssue.code === "dependency-cycle" );
      assert.deepStrictEqual( aCycle.cycle,
        [ sModuleA, sModuleB, sModuleA ]);
      assert.deepStrictEqual( aResult.vaDependency.map(( aEdge ) => [ aEdge.from, aEdge.to ]), [
        [ sModuleA, sModuleB ], [ sModuleB, sModuleA ]
      ]);
      assert.ok( aCycle.vaEdge.every(( aEdge ) => aEdge.path && aEdge.line ));

      const aAcyclicModel = fModel({ maCode: { a: `import "${sAToB}";\n` }});
      const aAcyclic = faValidateModuleMap( aAcyclicModel, fMap(), { sRoot });
      assert.strictEqual( aAcyclic.vaCycles.length, 0 );
      assert.deepStrictEqual( aAcyclic.vaDependency.map(( aEdge ) => [
        aEdge.from, aEdge.to
      ]), [[ sModuleA, sModuleB ]]);
    }
    finally { fClean(); }
  });

  // @proves s-f4w8n2
  // @proves s-755698
  /* {#ut-mvld05} */ test( "leaves integration-test identities unassigned", () => {
    const aResult = faValidateModuleMap( fModel({ bIntegration: true }), fMap());
    assert.strictEqual( aResult.bValid, true );
    assert.deepStrictEqual( aResult.vaUnassigned.integration_test_ids, [ "#it-abcdef" ]);
  });

  // @proves s-b4559b
  // @proves s-k7m2v9
  // @proves s-w8q3m1
  // @proves s-a8q3n6
  /* {#ut-mvld06} */ test( "reads the active map and distinguishes missing, retired, and malformed maps", () => {
    const { sRoot, fClean } = faRootProject();
    try {
      const aMissing = faReadActiveModuleMap( sRoot );
      assert.strictEqual( aMissing.bMissing, true );
      assert.strictEqual( aMissing.sProblem, null );
      fs.mkdirSync( path.dirname( aMissing.sPath ), { recursive: true });
      fs.writeFileSync( aMissing.sPath, JSON.stringify({ ...fMap(), modules: [] }));
      const aRead = faReadActiveModuleMap( sRoot );
      assert.strictEqual( aRead.sProblem, null );
      assert.deepStrictEqual( aRead.aMap.modules, []);

      fs.writeFileSync( aRead.sPath, JSON.stringify({ schema_version: 1 }));
      const aRetired = faReadActiveModuleMap( sRoot );
      assert.match( aRetired.sProblem, /retired per-tag module map/ );
      assert.match( aRetired.sProblem, /concord propose-modules --prompt/ );

      fs.writeFileSync( aRead.sPath, "{ invalid json\n" );
      const aMalformed = faReadActiveModuleMap( sRoot );
      assert.match( aMalformed.sProblem, /invalid or unreadable JSON/ );
      assert.ok( aMalformed.sProblem.includes( aRead.sPath ));

      fs.writeFileSync( aRead.sPath, JSON.stringify({ schema_version: 2,
        modules: "not-an-array" }));
      const aInvalidSchema = faReadActiveModuleMap( sRoot );
      assert.match( aInvalidSchema.sProblem, /invalid module-map schema/ );

      fs.writeFileSync( aRead.sPath, JSON.stringify({ schema_version: 2,
        modules: [{ source_files: [ 1 ] }] }));
      const aInvalidSourceFiles = faReadActiveModuleMap( sRoot );
      assert.match( aInvalidSourceFiles.sProblem, /invalid module-map schema/ );

      fs.writeFileSync( aRead.sPath, JSON.stringify({ schema_version: 2,
        modules: [], retired_modules: "not-an-array" }));
      assert.match( faReadActiveModuleMap( sRoot ).sProblem, /invalid module-map schema/ );

      fs.writeFileSync( aRead.sPath, JSON.stringify({ schema_version: 2,
        modules: [], reviewed_external_dependencies: "not-an-array" }));
      assert.match( faReadActiveModuleMap( sRoot ).sProblem, /invalid module-map schema/ );

      fs.rmSync( aRead.sPath );
      fs.mkdirSync( aRead.sPath );
      const aUnreadable = faReadActiveModuleMap( sRoot );
      assert.match( aUnreadable.sProblem, /invalid or unreadable JSON/ );
      assert.ok( aUnreadable.sProblem.includes( aRead.sPath ));
    }
    finally { fClean(); }
  });

  // @proves s-v7qc2x
  // @proves s-c3r9vt
  // @proves s-a9m6k3
  /* {#ut-mvld13} */ test( "reports unknown dependency evidence and separates external packages", () => {
    const aModel = fModel({ maCode: {
      a: [ 'import "package-name";', 'import "node:fs";',
        'import "./missing.js";', "require(makePath());" ].join( "\n" ) + "\n"
    }});
    const aResult = faValidateModuleMap( aModel, fMap());
    assert.strictEqual( aResult.bValid, false );
    assert.ok( aResult.vaUnexaminedDependency.some(( aItem ) => (
      aItem.sSpecifier === "./missing.js" && aItem.path.endsWith( "/a.js" )
    )));
    assert.deepStrictEqual( aResult.vaExternalDependency.map(( aItem ) => [
      aItem.sSpecifier, aItem.sExternalKind
    ]), [[ "node:fs", "runtime built-in" ], [ "package-name", "external package" ]]);
  });

  // @proves s-r4v8n2
  // @proves s-x6p3m9
  // @proves s-b7k2w4
  // @proves s-p3v7k1
  // @proves s-t8q2m5
  /* {#ut-mvld14} */ test( "accepts exact reviewed dependency evidence and rejects stale reviews", () => {
    const aModel = fModel({ maCode: { a: "require(makePath());\n" }});
    const aEvidence = require( "../scripts/modularization-dependencies.js" )
      .faDependenciesByFile( aModel ).vaUnexamined[ 0 ];
    const aReview = {
      path: aEvidence.path, line: aEvidence.nLine,
      kind: aEvidence.sKind || null, specifier: aEvidence.sSpecifier || null,
      reason: aEvidence.sReason, rationale: "Reviewed extension boundary."
    };
    const aMap = fMap();
    aMap.reviewed_external_dependencies = [ aReview ];
    assert.strictEqual( faValidateModuleMap( aModel, aMap ).bValid, true );
    aMap.reviewed_external_dependencies = [{ ...aReview, line: aReview.line + 1 }];
    const aStale = faValidateModuleMap( aModel, aMap );
    assert.strictEqual( aStale.bValid, false );
    assert.ok( aStale.vaIssue.some(( aIssue ) => (
      aIssue.code === "stale-reviewed-dependency"
    )));

    aMap.reviewed_external_dependencies = [{
      path: aReview.path, line: aReview.line, reason: aReview.reason
    }];
    const aMalformedReview = faValidateModuleMap( aModel, aMap);
    assert.ok( aMalformedReview.vaIssue.some(( aIssue ) => (
      aIssue.code === "reviewed-dependency-shape"
    )));

    aMap.reviewed_external_dependencies = [ aReview, { ...aReview,
      path: `./${aReview.path}` } ];
    const aDuplicateReview = faValidateModuleMap( aModel, aMap);
    assert.ok( aDuplicateReview.vaIssue.some(( aIssue ) => (
      aIssue.code === "duplicate-reviewed-dependency"
    )));
  });

  // @proves s-bnd015
  // @proves s-bnd017
  // @proves s-bnd014
  // @proves s-q8c4m6
  /* {#ut-b7xbyw} */ test( "validates generated-file source ownership and copied tag inventory", () => {
    const { sRoot, fClean } = faRootProject();
    const sSource = `${sDirA}/src/a.js`;
    try {
      fs.mkdirSync( path.dirname( path.join( sRoot, sSource )), { recursive: true });
      fs.writeFileSync( path.join( sRoot, sSource ), "// @implements s-a\n" );
      const aModel = fModel();
      aModel.vaGeneratedOutput = [{
        path: "site/generated.js", source_paths: [ sSource ],
        source_path: sSource, marker_lines: [ 1 ], tags_match: true,
        bExcludeFromIndexes: true
      }];
      assert.strictEqual( faValidateModuleMap( aModel, fMap(), { sRoot }).bValid, true );

      const aMissing = { ...aModel, vaGeneratedOutput: [{
        ...aModel.vaGeneratedOutput[ 0 ], source_paths: [ "modules/missing/source.js" ],
        source_path: "modules/missing/source.js"
      }] };
      assert.ok( faValidateModuleMap( aMissing, fMap(), { sRoot }).vaIssue.some(( aIssue ) => (
        aIssue.code === "generated-source-reference"
          && aIssue.message.includes( "missing source file" )
      )));

      fs.writeFileSync( path.join( sRoot, "outside.js" ), "// @implements s-a\n" );
      const aOutside = { ...aModel, vaGeneratedOutput: [{
        ...aModel.vaGeneratedOutput[ 0 ], source_paths: [ "outside.js" ],
        source_path: "outside.js"
      }] };
      assert.ok( faValidateModuleMap( aOutside, fMap(), { sRoot }).vaIssue.some(( aIssue ) => (
        aIssue.code === "generated-source-reference"
          && aIssue.message.includes( "does not belong to exactly one module" )
      )));

      const aMismatch = { ...aModel, vaGeneratedOutput: [{
        ...aModel.vaGeneratedOutput[ 0 ], tags_match: false
      }] };
      assert.ok( faValidateModuleMap( aMismatch, fMap(), { sRoot }).vaIssue.some(( aIssue ) => (
        aIssue.code === "generated-tags-mismatch"
          && aIssue.path === "site/generated.js"
      )));

      const aNoSource = { ...aModel, vaGeneratedOutput: [{
        ...aModel.vaGeneratedOutput[ 0 ], source_paths: [], source_path: null
      }] };
      assert.ok( faValidateModuleMap( aNoSource, fMap(), { sRoot }).vaIssue.some(( aIssue ) => (
        aIssue.code === "generated-source-reference"
          && aIssue.message.includes( "exactly one" )
      )));

      const aInvalidSource = { ...aModel, vaGeneratedOutput: [{
        ...aModel.vaGeneratedOutput[ 0 ], source_paths: [ "../outside.js" ],
        source_path: "../outside.js"
      }] };
      assert.ok( faValidateModuleMap( aInvalidSource, fMap(), { sRoot }).vaIssue.some(( aIssue ) => (
        aIssue.code === "generated-source-reference"
          && aIssue.message.includes( "invalid generated source path" )
      )));
    }
    finally { fClean(); }
  });
});

describe( "validate-modules command", () => {
  // @proves s-4z8c1n
  // @proves s-4z8c1m
  /* {#ut-mvld07} */ test( "validates a missing map using the implicit project module and recommends modularization", () => {
    const sTmp = path.join( __dirname, "../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-validate-modules-" ));
    try {
      fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
      require( "../../../test/concord-fixture.js" ).fWriteConcord( sRoot, {
        spec_directories: [ "specs" ], read_directories: [ "specs" ],
        ignored_directories: [], suites: [{ name: "root", directories: [ "test" ] }]
      });
      let sOutput = "";
      assert.strictEqual( fzMain( [], sRoot, ( sText ) => { sOutput += sText; }), 0 );
      assert.match( sOutput, /implicit whole-project module/ );
      assert.match( sOutput, /concord propose-modules --prompt/ );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });
});

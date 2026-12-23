"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../modules/project-index/scripts/project-relationship-context.js" );
const { fWriteConcord } = require( "../concord-fixture.js" );

const sRoot = path.join( __dirname, "..", "tmp",
  `concord-context-model-incremental-${process.pid}` );

const faWithSourceReadCount = ( vsPath, fWork ) => {
  const fsReadFile = fs.readFileSync;
  const asPath = new Set( vsPath.map(( sPath ) => path.resolve( sPath )));
  const vsRead = [];
  fs.readFileSync = function( sPath, ...aArg ){
    if( typeof sPath === "string" && asPath.has( path.resolve( sPath ))){
      vsRead.push( path.resolve( sPath ));
    }
    return fsReadFile.call( this, sPath, ...aArg );
  };
  try{
    return { xResult: fWork(), vsRead };
  }
  finally{
    fs.readFileSync = fsReadFile;
  }
};

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec modules/project-index/specs/module-reference-resolution.md
// @proves s-1222cf
// @proves s-6cb339
// @proves s-3a22d5
// @proves s-126b1d
// @proves s-2541a9
// @proves s-4be2d1
// @proves s-84263e
/* {#it-21yfl8} */ test( "project context reads only changed source files and rebuilds cross-file relationships", () => {
  fWriteConcord( sRoot, {
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "src", "test" ]
  });
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "specs", "index.md" ),
    "# Index\n\n* {#s-ctx001} First.\n* {#s-ctx002} Second.\n"
      + "* {#s-ctx003} Third.\n" );
  const sPathFirst = path.join( sRoot, "src", "first.js" );
  const sPathSecond = path.join( sRoot, "src", "second.js" );
  fs.writeFileSync( sPathFirst,
    "// @implements s-ctx001\nfunction first(){ return 1; }\n" );

  const aInitial = faContextModel( sRoot );
  expect( aInitial.aModel.vaCodeRef.map(( aRef ) => aRef.sId ))
    .toContain( "s-ctx001" );

  const { xResult: aCached, vsRead: vsUnchangedRead } = faWithSourceReadCount(
    [ path.join( sRoot, "specs", "index.md" ), sPathFirst ],
    () => faContextModel( sRoot )
  );
  expect( vsUnchangedRead ).toEqual([]);
  expect( aCached.aModel.vaCodeRef.map(( aRef ) => aRef.sId ))
    .toContain( "s-ctx001" );

  const vsProjectSource = [
    path.join( sRoot, "specs", "index.md" ), sPathFirst
  ];
  const { vsRead: vsCommandRead } = faWithSourceReadCount(
    vsProjectSource,
    () => {
      require( "../../modules/concord-core/scripts/diagnostics.js" )
        .fzMain( [], sRoot, () => {}, () => {} );
      require( "../../modules/concord-core/scripts/validate-command.js" )
        .fzMain( [], sRoot, () => {}, () => {} );
    }
  );
  expect( vsCommandRead ).toEqual([]);

  fs.writeFileSync( sPathFirst,
    "// @implements s-ctx002\nfunction first(){ return false; }\n" );
  fs.writeFileSync( sPathSecond,
    "// @implements s-ctx003\nfunction second(){ return 3; }\n" );
  const { xResult: aUpdated, vsRead: vsChangedRead } = faWithSourceReadCount(
    [ path.join( sRoot, "specs", "index.md" ), sPathFirst, sPathSecond ],
    () => faContextModel( sRoot )
  );
  expect( vsChangedRead.sort()).toEqual([ sPathFirst, sPathSecond ].sort());
  expect( aUpdated.aModel.vaCodeRef.map(( aRef ) => aRef.sId ).sort())
    .toEqual([ "s-ctx002", "s-ctx003" ]);

  fs.rmSync( sPathFirst );
  const { xResult: aDeleted, vsRead: vsDeletedRead } = faWithSourceReadCount(
    [ path.join( sRoot, "specs", "index.md" ), sPathSecond ],
    () => faContextModel( sRoot )
  );
  expect( vsDeletedRead ).toEqual([]);
  expect( aDeleted.aModel.vaCodeRef.map(( aRef ) => aRef.sId ))
    .toEqual([ "s-ctx003" ]);
});

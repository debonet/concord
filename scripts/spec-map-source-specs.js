"use strict";

const path = require( "path" );
const fs = require( "fs" );

const faSpecMethods = ({ ConfigReader, sFileConfig, fsPosix, fsPathClean }) => ({
  // @implements s-n7ky2n
  // @implements s-ky5glg
  // @implements s-omlrtx
  // @implements s-tc24wl
  // @implements s-lvs6lm
  // @implements s-7pgdkm
  // @implements s-l2jw03
  // @implements s-8s6i8z
  // @implements s-3wexx9
  // @implements s-e93ylr
  // @implements s-7416wc
  // @implements s-73dkbo
  // #im-1b80f209
  // @tested-by #it-gkxfo2
  // @tested-by #it-xm3sqe
  // @tested-by #it-0onyda
  // @tested-by #it-x6pwfp
  // @tested-by #it-n5j1ba
  // @tested-by #it-8w2he4
  // @tested-by #it-mebvx8
  // @tested-by #ut-ituxui
  // @tested-by #ut-4q9bo3
  fvaSpec(){
    const vsDirSpecs = this.fvsDirExpanded( this.aConfig.dirs_specs || [
      "specs"
    ]);
    const vsDirIntents = this.fvsDirExpanded(
      this.aConfig.dirs_intents || []
    );
    const vsDirGuidance = this.fvsDirExpanded(
      this.aConfig.dirs_guidance || []
    );
    const vsPath = Array.from( new Set(
      vsDirSpecs.concat( vsDirIntents, vsDirGuidance )
      .flatMap(( sDir ) => (
      this.fvsPathUnder( sDir, ( sPath ) => sPath.endsWith( ".md" ))
    )).filter(( sPath ) => !this.fbUnderChildProject( sPath )).values()));
    return this.fvaFile( vsPath );
  },

  // @implements s-n7ky2n
  // @implements s-ky5glg
  // #im-c7d4509d
  // @tested-by #ut-w4f9s4
  // @tested-by #ut-91u39l
  fbPathInSpec( sPath ){
    const sPathClean = fsPathClean( sPath );
    return !this.fbUnderChildProject( sPathClean )
      && this.fvsDirExpanded(
        ( this.aConfig.dirs_specs || [ "specs" ]).concat(
          this.aConfig.dirs_intents || []
        ).concat(
          this.aConfig.dirs_guidance || []
        )
      )
      .some(( sDir ) => {
        const sDirClean = fsPathClean( sDir );
        return sPathClean === sDirClean
          || sPathClean.startsWith( sDirClean + "/" );
      });
  },

  // @implements s-n7ky2n
  // #im-f8e2c98e
  // @tested-by #ut-ocsq3n
  fbUnderChildProject( sPath ){
    const vsSegment = fsPathClean( sPath ).split( "/" );
    return vsSegment.slice( 1 ).some(( _, n ) => {
      const sDir = vsSegment.slice( 0, n + 1 ).join( "/" );
      const sPathConfig = path.join( this.sDirRoot, sDir, sFileConfig );
      return fs.existsSync( sPathConfig )
        && fs.statSync( sPathConfig ).isFile();
    });
  },

  // @implements s-n7ky2n
  // @implements s-rrjuyz
  // @implements s-df9lk4
  // @implements s-x1kbkj
  // @implements s-zkmk3f
  // #im-781836bf
  // @tested-by #it-hcsjkf
  // @tested-by #ut-q9ga41
  // @tested-by #ut-21tux6
  fvaSpecCollection( sTarget ){
    const vsTarget = sTarget.split( "/" ).filter( Boolean );
    const sDirSpecsChild = vsTarget.at( -1 );
    const sPrefix = vsTarget.slice( 0, -2 ).join( "/" );
    const vsRoot = this.configReader.fvsDirChild(
      sPrefix.replace( /\/$/, "" ), this.aConfig.vsDirIgnored
    );
    const vsPath = [];
    for( const sRoot of vsRoot ){
      const configReaderChild = new ConfigReader(
        path.join( this.sDirRoot, sRoot )
      );
      const aChild = configReaderChild.faConfig();
      if( aChild.sProblem !== null ){
        return {
          vsPath: [],
          sReason: "matched directory is not a child project with a specs directory"
        };
      }
      const vsChildSpecRoots = aChild.aConfig.dirs_specs.flatMap((
        sPattern
      ) => configReaderChild.fvsDirExpanded(
        sPattern, aChild.aConfig.vsDirIgnored
      )).map( fsPosix );
      if( !vsChildSpecRoots.includes( sDirSpecsChild )){
        return {
          vsPath: [],
          sReason: "child project does not declare the collection spec directory"
        };
      }
      const sDirSpec = path.join( sRoot, sDirSpecsChild );
      const sDirSpecAbs = path.join( this.sDirRoot, sDirSpec );
      if( !fs.existsSync( sDirSpecAbs )
        || !fs.statSync( sDirSpecAbs ).isDirectory()
      ){
        return { vsPath: [], sReason: "matched child project has no specs directory" };
      }
      const vsFile = fs.readdirSync(
        sDirSpecAbs, { recursive: true }
      ).map(( sFile ) => path.join( sDirSpec, sFile ))
        .filter(( sPathFile ) => sPathFile.endsWith( ".md" ))
        .filter(( sPathFile ) => fs.statSync(
          path.join( this.sDirRoot, sPathFile )
        ).isFile());
      if( vsFile.length === 0 ){
        return { vsPath: [], sReason: "matched child project has no .md spec file" };
      }
      vsPath.push( ...vsFile.map( fsPosix ));
    }
    return { vsPath: vsPath.sort(), sReason: null };
  },

  fvsDirExpanded( vsPattern ){
    return vsPattern.flatMap(( sPattern ) => this.configReader.fvsDirExpanded(
      sPattern, this.aConfig.vsDirIgnored
    ));
  }
});

module.exports = { faSpecMethods };

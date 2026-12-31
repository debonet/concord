"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faReaders } = require( "../../language-readers/scripts/languages/index" );
const {
  sFileConfig, sSegmentAny, sDirSpecs, syTestDirectoriesDeclared,
  faConfigForText, fsPathPosix
} = require( "./concord-config.js" );

const maReaderForTestValidation = faReaders(() => ({}));

class ConfigReader {
  constructor( sDirRoot ){
    this.sDirRoot = sDirRoot;
  }

  faConfig(){
// @tested-by #it-ip8kth
// @tested-by #it-dwgwez
// @tested-by #ut-355dw6
    // @implements s-jrmhcf
    // @implements s-dy2oqn
    // #im-3419696b
    const sPath = path.join( this.sDirRoot, sFileConfig );
// @tested-by #ut-g7i4yf
    // @implements s-2fs4an
    // @implements s-si50ho
    // #im-5c226f65
    // @tested-by #it-dal7u5
    if( !fs.existsSync( sPath )){
      return {
        aConfig: null,
        sProblem: sFileConfig + " is missing from the working directory; "
          + "this project is not initialized for Concord. "
          + "To initialize it, run `concord init` from the project root. "
          + "It creates the project settings and baseline integration; "
          + "review any conflicts or failures it reports."
      };
    }
    try{
      const aRead = faConfigForText( fs.readFileSync( sPath, "utf8" ));
    // @tested-by #ut-53erx9
    // @tested-by #ut-1qudrm
      // @implements s-ulp42m
      // @implements s-tafb01
      // @implements s-36656r
      // #im-d7e8b6d9
      ( aRead.vaWarning || []).forEach(( aWarning ) => {
        process.stderr.write(
          sFileConfig + ": " + aWarning.sLegacyPath
          + " is deprecated; use " + aWarning.sCanonicalPath
          + " (see specs/concord-process.md#the-settings-file)\n"
        );
      });
    // @tested-by #ut-i1ln6x
    // @implements s-6qvfw8
    // @implements s-parsaf
    // @tested-by #ut-7kstxo
    // #im-f1abc67d
      if( aRead.sProblem !== null ){ return aRead;}
      const aConfig = aRead.aConfig;
      const sProblemTestLocations = fsProblemConfiguredTestLocations(
        this.sDirRoot, aConfig
      );
      if( sProblemTestLocations !== null ){
        return {
          aConfig: null,
          sProblem: sProblemTestLocations
        };
      }
      const sProblemModuleParents = this.fsProblemModuleParentLocations(
        this.sDirRoot, aConfig.dirs_module_parent
      );
      if( sProblemModuleParents !== null ){
        return { aConfig: null, sProblem: sProblemModuleParents };
      }
    // @tested-by #ut-9yfbhx
    // @tested-by #ut-9vmnar
    // @tested-by #ut-c2wcwy
    // @implements s-0h4a2x
    // #im-c7848101
      const sBadFileWideException = ( aConfig.vsPathFileWideExceptions || [])
        .find(( sPathException ) => {
          try{
            return !fs.statSync(
              path.join( this.sDirRoot, sPathException )
            ).isFile();
          } catch( xError ){
            return true;
          }
        });
      if( sBadFileWideException !== undefined ){
        return {
          aConfig: null,
          sProblem: sFileConfig + ": file_wide_relationship_exceptions path "
            + "does not name a regular file: " + sBadFileWideException
        };
      }
      // @tested-by #it-0onyda
      // @tested-by #ut-2jw0s9
      // @implements s-tc24wl
      // @implements s-lvs6lm
      // #im-43594faa
      const bDeclared = aConfig.dirs_specs !== undefined;
      aConfig.dirs_specs = aConfig.dirs_specs || [ sDirSpecs ];
      // @tested-by #ut-0ldfua
      // @implements s-j06xe6
      // #im-488c35a7
      const bIntentsDeclared = aConfig.dirs_intents !== undefined;
      aConfig.dirs_intents = aConfig.dirs_intents || [];
      // @tested-by #it-b1v2jg
      // @tested-by #it-dwlnog
      // @tested-by #it-f3j4cb
      // @tested-by #ut-oxg75p
      // @implements s-sj3jyi
      // #im-80a8254a
      const bGuidanceDeclared = aConfig.dirs_guidance !== undefined;
      aConfig.dirs_guidance = aConfig.dirs_guidance || [];
      const vsDirSpecs = this.fvsConfiguredDirectories(
        aConfig.dirs_specs, aConfig.vsDirIgnored
      );
      // @tested-by #it-0dv1v0
      // @tested-by #it-i36zfp
      // @tested-by #ut-4cqr6c
      // @implements s-se75my
      // @implements s-toyshz
      // #im-e3af658b
      const bLiteralMissing = bDeclared && aConfig.dirs_specs.some((
        sPattern
      ) => (
        !sPattern.split( "/" ).includes( sSegmentAny )
        && !vsDirSpecs.includes( sPattern )
      ));
      if( bLiteralMissing ){
        return {
          aConfig: null,
          sProblem: sFileConfig
            + ": spec_directories literal pattern does not name an existing "
            + "directory"
        };
      }
      const vsDirIntents = Array.from( new Set(
        aConfig.dirs_intents.flatMap(( sPattern ) => this.fvsDirExpanded(
          sPattern, aConfig.vsDirIgnored
        )).filter(( sDir ) => {
          const sDirAbs = path.join( this.sDirRoot, sDir );
          return fs.existsSync( sDirAbs )
            && fs.statSync( sDirAbs ).isDirectory();
        })
      ));
      const bIntentLiteralMissing = bIntentsDeclared
        && aConfig.dirs_intents.some(( sPattern ) => (
          !sPattern.split( "/" ).includes( sSegmentAny )
          && !vsDirIntents.includes( sPattern )
        ));
      if( bIntentLiteralMissing ){
        return {
          aConfig: null,
          sProblem: sFileConfig
            + ": intent_directories literal pattern does not name an existing "
            + "directory"
        };
      }
      // @tested-by #it-0dv1v0
      // @tested-by #it-xm3sqe
      // @tested-by #it-k1jhek
      // @tested-by #it-8vy8xv
      // @tested-by #it-hslud6
      // @tested-by #it-4ywi94
      // @tested-by #it-1azlou
      // @tested-by #ut-ysxrr3
      // @implements s-heb3sm
      // #im-617f0bb6
      const vsDirGuidance = Array.from( new Set(
        aConfig.dirs_guidance.flatMap(( sPattern ) => this.fvsDirExpanded(
          sPattern, aConfig.vsDirIgnored
        )).filter(( sDir ) => {
          const sDirAbs = path.join( this.sDirRoot, sDir );
          return fs.existsSync( sDirAbs )
            && fs.statSync( sDirAbs ).isDirectory();
        })
      ));
      const bGuidanceLiteralMissing = bGuidanceDeclared
        && aConfig.dirs_guidance.some(( sPattern ) => (
          !sPattern.split( "/" ).includes( sSegmentAny )
          && !vsDirGuidance.includes( sPattern )
        ));
      if( bGuidanceLiteralMissing ){
        return {
          aConfig: null,
          sProblem: sFileConfig
            + ": guidance_directories literal pattern does not name an "
            + "existing directory"
        };
      }
      // @tested-by #it-clqhhz
      // @tested-by #it-lcubi0
      // @tested-by #it-s0ivw8
      // @tested-by #ut-k4dc6d
      // @implements s-bglnq0
      // @implements s-05w2v7
      // #im-78996d26
      if( aConfig.sPathObservations !== undefined ){
        const sPathObs = fsPathPosix( aConfig.sPathObservations );
        const sDirObs = vsDirSpecs.concat( vsDirIntents, vsDirGuidance )
          .find(( sDir ) => (
          sPathObs === sDir || sPathObs.startsWith( sDir + "/" )
        ));
        if( sDirObs !== undefined ){
          return {
            aConfig: null,
            sProblem: sFileConfig + ": observations_file lies under "
              + sDirObs + "/"
          };
        }
      }
      return aRead;
    }
    // @tested-by #ut-eryfig
    // @implements s-znxg52
    // #im-b88b738d
    catch( xErr ){
      return { aConfig: null, sProblem: sFileConfig + " cannot be read" };
    }
  }

  // @tested-by #ut-upgflg
  // @implements s-nst7o0
  // @implements s-zupjie
  // #im-58383732
  fvsDirExpanded( sPattern, vsDirIgnored ){
    return sPattern.split( "/" ).filter(( s ) => s !== "" ).reduce((
      vsDir, sSegment
    ) => vsDir.flatMap(( sDir ) => (
      sSegment === sSegmentAny
        ? this.fvsDirChild( sDir, vsDirIgnored )
        : [ sDir === "" ? sSegment : path.join( sDir, sSegment )]
    )), [ "" ]);
  }

  // @tested-by #ut-kltp5w
  // @implements s-joa2po
  // #im-1ed1915d
  fvsConfiguredDirectories( vsPattern, vsDirIgnored ){
    return Array.from( new Set(
      vsPattern.flatMap(( sPattern ) => this.fvsDirExpanded(
        sPattern, vsDirIgnored
      )).filter(( sDir ) => {
        const sDirAbs = path.join( this.sDirRoot, sDir );
        return fs.existsSync( sDirAbs ) && fs.statSync( sDirAbs ).isDirectory();
      })
    ));
  }

  // @tested-by #it-o4fn63
  // @tested-by #ut-cd6l4t
  // @implements s-bpzckm
  // #im-1284dbdf
  fvsDirChild( sDir, vsDirIgnored ){
    const sDirAbs = path.join( this.sDirRoot, sDir );
    if( !fs.existsSync( sDirAbs )){ return [];}
    if( !fs.statSync( sDirAbs ).isDirectory()){ return [];}
    return fs.readdirSync( sDirAbs, { withFileTypes: true })
      .filter(( aEntry ) => aEntry.isDirectory())
      .filter(( aEntry ) => !vsDirIgnored.includes( aEntry.name ))
      .map(( aEntry ) => path.join( sDir, aEntry.name ));
  }

  // @implements s-parsaf
  // @tested-by #ut-ebnt1a
  // #im-1259bf0f
  fsProblemModuleParentLocations( sDirRoot, vsParent ){
    let sRootReal;
    let bRootResolved = true;
    try { sRootReal = fs.realpathSync( sDirRoot ); }
    catch { bRootResolved = false; }
    if( !bRootResolved ){ return sFileConfig + ": project root cannot be resolved"; }
    for( const sParent of vsParent ){
      let sCurrent = sRootReal;
      let bMissing = false;
      for( const sSegment of sParent.split( "/" )){
        sCurrent = path.join( sCurrent, sSegment );
        if( bMissing || !fs.existsSync( sCurrent )){
          bMissing = true;
          continue;
        }
        let sResolved;
        let bEntryResolved = true;
        try { sResolved = fs.realpathSync( sCurrent ); }
        catch { bEntryResolved = false; }
        if( !bEntryResolved ){
          return sFileConfig + ": module_parent_directories entry is not "
            + "resolvable: " + sParent;
        }
        if( sResolved !== sRootReal
          && !sResolved.startsWith( sRootReal + path.sep )
        ){
          return sFileConfig + ": module_parent_directories entry resolves "
            + "outside the project root: " + sParent;
        }
        let bDirectory = false;
        try { bDirectory = fs.statSync( sCurrent ).isDirectory(); }
        catch { bDirectory = false; }
        if( !bDirectory ){
          return sFileConfig + ": module_parent_directories component is "
            + "not a directory: " + sParent;
        }
      }
    }
    return null;
  }
}

// @implements s-hm6w7v
// #im-e9066755
// @tested-by #it-yrub66
// @tested-by #ut-ppvkjo
// @tested-by #ut-evq9tu
// @tested-by #ut-y4u72f
// @tested-by #ut-d1smmj
// @tested-by #ut-6gmob6
const fsProblemConfiguredTestLocations = ( sDirRoot, aConfig ) => {
  const sBadTestDir = aConfig[ syTestDirectoriesDeclared ]
    ? aConfig.vsDirTest.find(( sDir ) => {
      try{
        return !fs.statSync( path.join( sDirRoot, sDir )).isDirectory();
      } catch( xError ){
        return true;
      }
    }) : undefined;
  if( sBadTestDir !== undefined ){
    return sFileConfig + ": test_directories path does not name an "
      + "existing directory: " + sBadTestDir;
  }
  const sBadTestFile = aConfig.vsPathTest.find(( sPathTest ) => {
    const sAbsolute = path.join( sDirRoot, sPathTest );
    let sText;
    try{
      if( !fs.statSync( sAbsolute ).isFile() ){ return true;}
      sText = fs.readFileSync( sAbsolute, "utf8" );
    } catch( xError ){
      return true;
    }
    return !aConfig.vsLanguage.some(( sLanguage ) => {
      const aReader = maReaderForTestValidation.get( sLanguage );
      return aReader !== undefined && (
        typeof aReader.fbCanReadPath === "function"
          ? aReader.fbCanReadPath( sAbsolute, sText )
          : aReader.vsExtension.some(( sExtension ) => (
            sAbsolute.endsWith( sExtension )
          ))
      );
    });
  });
  return sBadTestFile === undefined ? null
    : sFileConfig + ": test_files path does not name a regular "
      + "file in a configured language: " + sBadTestFile;
};

module.exports = { ConfigReader };

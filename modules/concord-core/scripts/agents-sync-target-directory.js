"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faRecordForDir } = require( "./agents-sync-records.js" );

class AgentDir {
  constructor( sDirShown, sDirWork ){
    this.sDirShown = sDirShown;
    this.sDir = path.resolve( sDirWork, sDirShown );
  }

  fsShown( sName ){
    return this.sDirShown.endsWith( "/" )
      ? this.sDirShown + sName
      : this.sDirShown + "/" + sName;
  }

  fyRead( sName ){
    const sPath = path.join( this.sDir, sName );
    return fs.existsSync( sPath ) ? fs.readFileSync( sPath ) : null;
  }

  // @implements s-pfpvge
  // @implements s-r9znne
  // @implements s-7ul58j
  // @implements s-77wdzb
  // #im-8f7afcba
  // @tested-by #ut-n2f1zp
  // @tested-by #it-ogmzhj
  fbWritten( sName, y ){
    try{
      fs.writeFileSync( path.join( this.sDir, sName ), y );
      return true;
    }
    catch( xErr ){ return false;}
  }

  // @implements s-s0yl79
  // #im-b64bea92
  // @tested-by #ut-p7ykfg
  // @tested-by #ut-92ks1w
  fsNameFailed( vaWrite ){
    for( const aWrite of vaWrite ){
      const sPath = path.join( this.sDir, aWrite.sName );
      let aStat;
      try{ aStat = fs.lstatSync( sPath );}
      catch( xErr ){
        if( xErr.code !== "ENOENT" ){ return aWrite.sName;}
        try{ fs.accessSync( path.dirname( sPath ), fs.constants.W_OK );}
        catch( xAccess ){ return aWrite.sName;}
        continue;
      }
      try{
        if( aStat.isDirectory() ){ return aWrite.sName;}
        fs.accessSync( sPath, fs.constants.W_OK );
        if( aStat.isSymbolicLink() && !fs.statSync( sPath ).isFile() ){
          return aWrite.sName;
        }
      }
      catch( xErr ){ return aWrite.sName;}
    }
    return null;
  }

  faRecord(){ return faRecordForDir( this ); }
}

// @implements s-6y1g40
// #im-12ed14eb
// @tested-by #ut-9nh2py
const faAgentDirs = ( agentDirClaude, agentDirCodex ) => {
  const vaAgentDir = [ agentDirClaude ];
  if( agentDirCodex.sDir !== agentDirClaude.sDir ){
    vaAgentDir.push( agentDirCodex );
  }
  return vaAgentDir;
};

// @implements s-ua32e1
// #im-84024336
// @tested-by #ut-c4w8mw
const fsFailedWrite = ( agentDir, sName ) => (
  "agents-sync: " + agentDir.fsShown( sName ) + " needed a write that could"
  + " not be made; run agents-sync where the target directory is writable\n"
);

// @implements s-i1uuvg
// @tested-by #ut-gfyyk4
// #im-03266517
const fcEnsureTargetDirectories = ( vaRecord, fWriteErr ) => {
  for( const { agentDir } of vaRecord ){
    try{
      if( !fs.existsSync( agentDir.sDir )){
        fs.mkdirSync( agentDir.sDir, { recursive: true });
      }
    }
    catch( xErr ){
      fWriteErr( fsFailedWrite( agentDir, "." ));
      return 3;
    }
  }
  return 0;
};

module.exports = {
  AgentDir,
  faAgentDirs,
  fsFailedWrite,
  fcEnsureTargetDirectories
};

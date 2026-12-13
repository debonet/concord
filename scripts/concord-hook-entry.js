"use strict";

const { fzMain } = require( "./concord-hook.js" );

// @implements s-92u5vq
// #im-b18cdcbf
// @tested-by #ut-8b4ltu
const fzRunEntry = ( aProcess = process, faMain = fzMain ) => {
  aProcess.exitCode = faMain(
    aProcess.argv.slice( 2 ),
    aProcess.cwd(),
    ( s ) => aProcess.stdout.write( s ),
    ( s ) => aProcess.stderr.write( s ),
    aProcess.env
  );
};

module.exports = { fzRunEntry };

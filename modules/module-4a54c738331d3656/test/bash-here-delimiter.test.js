"use strict";

const assert = require( "assert" );
const aBash = require( "../scripts/languages/bash.js" );

// @proves s-mfkc16
/* {#ut-thfva6} */ test( "Bash removes quotes from concatenated here-document delimiter words", () => {
  for( const sWord of [ "'EOF'", '"EOF"', 'E"O"F', "E\\OF", 'E"O"\\F' ]){
    assert.deepStrictEqual(
      aBash.faHereDelimiterForPath( sWord, 0 ),
      { sDelimiter: "EOF" }
    );
  }
});

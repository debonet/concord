// @------

// @implements s-trjdbr
// @tested-by #ut-fsz3da
// #im-72b3ba9e
const fvsLineGrouped = ( vaEntry, fvsLine ) => vaEntry.flatMap((
  aEntry, n
) => (
  n === 0 || vaEntry[ n - 1 ].sPath !== aEntry.sPath ? [ aEntry.sPath ] : []
).concat( fvsLine( aEntry )));

module.exports = { fvsLineGrouped };


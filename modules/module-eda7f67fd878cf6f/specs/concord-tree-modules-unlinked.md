* {#s-d9v2hp <m-h4v9kx} When a tag relationship crosses module roots, the tree displays the involved module names and the relationship as a validation finding rather than merging module membership.
* {#s-h2k6mv <m-h4v9kx} The tree does not use a cached tag-ownership signature to determine module membership; a tag belongs to the module whose root contains its source file.
* {#s-p7c3wr <m-h4v9kx} A change to tags or their line positions within unchanged module roots does not rename a module or make its saved module identity stale.
* {#s-r7k2mc <m-h4v9kx} The tree's module tab reads accepted module root directories and derives the current specification, implementation, and unit-test tags from files beneath each root.

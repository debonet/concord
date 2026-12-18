# File-set module definition

* {#m-k8v4za} USER: "No. That's a terrible way to define a module. Every change would require updating that signautre.

A module should be a set of files. Period. A set of files.

To be well formed, the set of files must have the property that no module-level-tag (#s, #im., #ut) refers to a module-level-tag (mlt) outside the module, and no mlt from outside the module refers to an mlt in the module."

* {#m-h4v9kx} USER: "Why not use directories for modules? all the files in a directory are exclusive to that directory. Everything. Code. Specs. Tests. etc."

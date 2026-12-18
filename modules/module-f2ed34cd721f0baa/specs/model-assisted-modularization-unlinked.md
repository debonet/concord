* {#s-f6q2ra <m-k8v4za} Static source dependencies between files in different proposed modules create directed module dependency edges, which must form a directed acyclic graph.
* {#s-g3k6wp <m-h4v9kx} The model-assisted workflow proposes semantic module roots; Concord validates the proposal and never silently changes the accepted module roots.
* {#s-h4j8qp <m-k8v4za} A module is a named set of project files; its identity and saved name do not derive from the tags or statements currently found in those files.
* {#s-j6t3wv <m-h4v9kx} A proposal is valid only when each current module-level identity is beneath exactly one proposed root and no module-level relationship enters or leaves a module root.
* {#s-n5q8vr <m-h4v9kx} Every helper file beneath a proposed module root belongs to that module whether or not it contains a module-level tag.
* {#s-p3m8yz <m-k8v4za} Integration-test files and `#it-` identities may span modules and remain unassigned; integration-test relationships do not create module ownership edges.
* {#s-p8x5rq <m-h4v9kx} The modularizer derives each `#s-`, `#im-`, and `#ut-` identity and every relationship among them from the current index and the proposal's directory roots rather than accepting separate per-tag ownership lists.
* {#s-y3c7mn <m-h4v9kx} A proposed module lists its stable module id, human-readable name, purpose, one project-relative root directory, and direct module dependencies.

# concord-hook — Commit Hook

Statement ids: complete


# concord-hook: installing the pre-commit gate
## The hook

  {#s-xe1n21 <arch} The project includes that file in version control, so every
  clone carries it.


  {#s-8rml94 <arch} When evaluated, the gate line runs `bin/concord validate` when
  `bin/concord` is executable and `scripts/spec-map.js` exists; otherwise it
  runs `concord validate`.


  {#s-v1vaew <m-b2shvm@ff5b09c} When the selected validation command exits nonzero, the hook
  exits 1.


  {#s-p6zait <arch} Git runs the configured hook before each commit and refuses
  the commit when the hook exits non-zero.

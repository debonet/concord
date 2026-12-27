# concord-hook — Commit Hook

Statement ids: complete


# concord-hook: installing the pre-commit gate
## The hook

  {#s-xe1n21 <arch} The project includes that file in version control, so every
  clone carries it.


  {#s-tk8tas <m-sirx20} When evaluated, the gate line runs the globally installed
  `concord validate` command from the adopting project root and exits 1 when
  that command returns nonzero.


  {#s-v1vaew <m-b2shvm} When the selected validation command exits nonzero, the hook
  exits 1.


  {#s-p6zait <arch} Git runs the configured hook before each commit and refuses
  the commit when the hook exits non-zero.

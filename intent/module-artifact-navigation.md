# Module artifact navigation

{#m-vxy55d} USER: Modules view should show ALL tags for a module, not just specs. Group them into sub-collapable groups:

module-name
  Specs
    heading     <-- a link to the heading
      #s-xxx    <-- link to the snippet
  Tests
    file        <-- a link to the file
      #ut-xxx   <-- link to the snippet
  Code
    file        <-- a link to the file
      #im-xxx   <-- link to the snippet

This is for both the left and right panes. In the right pane you can group tags into multiple columns so that they take up less vertical space, e.g.:

module-name
  Specs
    heading
      #s-xxx #s-yyy #s-zzz
      #s-xxx #s-yyy #s-zzz
      #s-xxx #s-yyy #s-zzz

And make sure you record this motive and derived specs and tests and code.

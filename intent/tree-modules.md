# Modules and proposed modularization in the tree

* {#m-n8jbfb} USER: Yes. Color is the right mechanism. And the tree should have a modules tab as the first tab on the left side.

  It would be great to have modules have names, but the `concord` tool can't do that. We could ask the model to (e.g. "here are the modules I've identified, please name them with a short 1-4 word description")

  Showing the modules tab should show a list of all the specs that define it.

  `concrod modularize` then need to produce a proposed module changes report that, if it exists, the tree can incorporate it as a suggested changes tab. When clicking on a suggested change, the view changes. A split can be shown by converting a color into different color-pairs, e.g. a red module [red],  becomes [red|blue] and [red|green], [red|white] etc. so they are both visually tied and visually distintive. A merge can be shown by converting both to the shared color-pair, e.g. merging [red] and [green] would convert all the proposed merged items into [red|green]

* {#m-ebj7z0} USER: "when you click on a spec in the module view, DO NOT change to the spec view. Yes, this is generally inconsistent. I get it. What I want you do do is: if your last view was the module view, then all clicks on specs open it in the module view. If your last view was the spec view, then clicks on specs open it in the spec view."

* {#m-dg1el7} USER: "modules need human names. When running the module maker, you should ask the model for names for each model. E.g. 'give me a name for the module consisting of s-123, s-345, then run concord modualize --next (or whatever)"

* {#m-p64n2g} USER:
  1) I don't see named modules. You should store and use the names that the model gives back. Only re-ask if the module composition changes.

  2) clicking on a spec needs to highlight it

  3) modules should expand and collapse just like files do

  4) once selected, clicking on the spec again should not re-open it (and not add it again to the history!)

  5) color the specs, implementation, test, etc. with their module color, everywhere the tags show up. Use a background rounded rectangle to color them. If the color is dark (R+G+B < 127*3), make the font white, if the background is light, make the font black.

* {#m-75f660} USER: “Keying module names to the specs they contain is a TERRIBLE idea. The specs are going to constantly change as we add/remove/change them.”
* {#m-b40d23} USER: “The module listings in the tree should keep the headings in the spec files, like the specs view does, but just aggregate them for specs that come from multiple files.”
* {#m-k6hmk6} USER: The right hand pane view for a module should also be similarly grouped, but that view should also show the files in which each spec lives. So:

  File    <--- link to file
     Heading  <--- link to heading in file
        #s-xxxx  <--- link to spec snippet

# The guidance query

Statement ids: complete


{#s-3g9qus <arch} It writes nothing. 
* {#s-prcyne <arch,m-xjun0a} With
  `--for`, the query prints no guidance reference line (no file, line or
  stale mark) and nothing else but the selected lines and their spec
  groupings.
* {#s-zi228u <arch,m-xjun0a} Given `--for <label>` after it, the query prints only
  the guidance lines whose audience list holds that label, each with its whole
  normalised text in place of its opening words, so the main thread can put
  them in an agent's prompt as printed. 

* {#s-5swn88 <m-xjun0a} Guidance query output identifies guidance delivered through prompts separately from guidance cited by code.
* {#s-1xpgsb <arch} **The guidance query.** `--guidance` is a query form. It
  prints every guidance line, grouped by spec, with its line, id,
  audience labels and opening words, then one line per guidance reference naming it, giving
  the file, the line and whether it is stale, and exits 0.
  
# Query forms

Statement ids: complete


{#s-eel840} **Query forms.** `--hash <id>` prints the statement's
  current hash alone on one line and exits 0. 

{#s-kz8d46 <arch} `--hash <id>` answers for a line of any type.
* {#s-6gfnun} `--sid <id>`
  prints the spec and line where the id is marked, including its marker
  flags, then one line per
  test-region link and implementation reference naming the id, giving the file,
  the marker line, the owned source line range when applicable, the recorded hash and whether it is stale; when
  none names it, it says so; it exits 0. 





{#s-o4q3m9 <arch,m-tpuy30} `--sid <id>` on a non-statement line prints
  that line's specification path, line number and type, then exits 0.




* {#s-4c6s2h <arch,m-tpuy30} For a project-collection target, `--sid <id>`
  prints every discovered child specification path.
* {#s-67viow <arch,m-tpuy30} `--sid <id>` on a definition line prints the
  defined term and the specification path and line number of each block that
  uses it.
* {#s-cvfgqg <arch,m-tpuy30} `--sid <id>` on a guidance line prints each
  guidance reference that names it and whether that reference is stale.
* {#s-l1rarj <arch,m-tpuy30} `--sid <id>` on a motive line prints the
  information that `--root <id>` prints for that motive.
  * {#s-ojtgvf <arch,m-tpuy30} `--sid <id>` on an interactive-check line
  prints its status and every record that names it.
{#s-vh5sez <arch,m-tpuy30} `--sid <id>` on a pointer line prints each
  target and whether it resolves.



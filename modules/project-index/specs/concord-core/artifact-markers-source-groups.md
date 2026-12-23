# Source groups

Statement ids: complete


* {#s-fbqdbv <arch,m-qu5x9t,m-wacjw4,m-s984lp,m-2xr2e6} **Source groups.** A body group of one or more directives of the same relationship type (`@implements`, `@tested-by` or `@checks`) applies to the source region after the group through the line before the next group of that type at the same or a lesser indentation, or the end of file. Groups at deeper indentation add their links to the enclosing groups; a group at the same indentation replaces that level and closes deeper groups. Tabs advance to the next column divisible by eight when comparing indentation. Other relationship types do not end a group's region. Each group resolves its own links independently, so the same link may be named by several groups in one file.
  
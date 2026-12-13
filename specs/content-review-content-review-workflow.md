# content-review — Content Review Workflow

Statement ids: complete


# Concord: content review
## Command and queue

* {#s-7hxhcm <m-fs0ztp@06ec497} The calling model starts with `concord review-content`
  and launches as many generated `content-reviewer` agents concurrently as
  its harness allows while the eligible count is positive. Each reviewer runs
  `concord review-content --nextreview` at startup, examines exactly the
  handed-out candidate and returns its evidence-based verdict and the startup
  `remaining_count` to the coordinator without recording the verdict itself.
  The coordinator records the returned verdict with `--mark`, after checking
  that it matches the assigned candidate. When `remaining_count` is positive,
  the caller launches another reviewer. A reviewer may find no candidate
  because another agent received the last eligible item. The loop ends when no
  eligible candidates remain;
  findings requiring correction are then handled through the normal
  architect-then-fixer process, and human-clarification findings are brought
  to the human with the missing context clearly identified.

# content-review — Content Review Rules

Statement ids: complete


# Concord: content review
## Review judgments

* {#s-u0vjti <m-fs0ztp@06ec497} A reviewer does not rewrite or split specifications.
  Specification statements are immutable: a needs-splitting finding proposes
  replacement obligations, and the project architect creates new statements
  and removes the obsolete broad statement under the normal specs-before-code
  process. A motive remains verbatim; when its referent is recoverable, a
  correction preserves the quotation and supplies the context. When its
  referent cannot be established, the finding requires human clarification;
  the old motive remains available as historical context and is not used as a
  basis for new active requirements until clarified.


# Concord: content review
## Safety and scope

* {#s-ps31xh <m-fs0ztp@06ec497} A content reviewer may not edit project files,
  record verdicts, infer a missing human referent, or mark a finding adequate
  merely because existing tests pass. The coordinator records only the verdict
  returned for the matching review id, using the command.

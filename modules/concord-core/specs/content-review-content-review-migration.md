# content-review — Content Review Migration

Statement ids: complete


# Concord: content review
## Existing projects

* {#s-65go90 <m-nzyzxk} A project updating from a Concord release earlier than 0.0.9 applies the dated content-review migration before recording that migration date as complete.


* {#s-pwk5mn <m-nzyzxk} The content-review migration is complete only after every current motive and specification statement has a verdict recorded through the review queue.


* {#s-nnu108 <m-nzyzxk} Before marking the content-review migration complete, the project follows the migration's remediation steps for each verdict other than `adequate`.


* {#s-1xokz9 <m-nzyzxk} A `human-clarification` verdict leaves the content-review migration incomplete until a human supplies the missing context or decides how to retire the affected motive.


* {#s-6lhni1 <m-nzyzxk} A candidate changed during remediation requires its own review verdict before the content-review migration is complete.

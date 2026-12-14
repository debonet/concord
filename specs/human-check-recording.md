# Human-check recording

Statement ids: complete


# Recording human-check answers
## Answering a check

* {#s-6zslo8 <m-58bbc0} A card whose check has an answer saved
  in the page moves into a collapsed group headed `Already answered`.


* {#s-kglaz5 <arch} Each answer is saved in the page's db under `answers/<id>`
  as an object of `sId`, `sHash` and `asHashForTarget` as the page was
  written, `sKey` (`pass`, `fail` or `unable`) and `sNote`; a few seconds
  after the last change the page sends one comment to Claude whose text
  is a JSON array of every answer changed since its previous comment, in
  the form `--answers` reads.

# Specification Immutability

Statement ids: complete

* {#s-2a7d9c <m-e43adf} A newly authored statement id is an opaque unique value chosen from the six-character lowercase-letter-or-digit id space; the author checks it against all indexed ids and chooses another value on collision. Its value is not derived from statement text, so editing or moving other artifacts cannot recalculate it.

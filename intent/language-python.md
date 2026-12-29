# Python language support

* {#m-qx8v2p} USER: "show me the tree. then commit, push. Then we need to add python support"
* {#m-pynorm} USER: "The issue is the comment prefix. Concord’s shared parser expects // for both directives. Its Bash reader normalizes # before parsing, and its Python reader leaves # intact. I verified that Concord resolves both s-p8kc5r and the associated test ID. Proof matcher · Spec matcher"
* {#m-pyfix6} USER: "If you're going to \"normalize\" it by replacing the comment symbol with a special token, use something that is guaranteed to be unique, e.g.:

`sed 's/#[^s]*@/$$$CONCORD$$$ @/g'`

for bash and python

and

`sed 's/\/[\/\*][^s]*@/$$$CONCORD$$$ @/g'`

for javascript and C


Then work on `$$$CONCORD$$$` !"

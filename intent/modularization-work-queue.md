# Modularization work queue

{#m-220f5e} USER: "Ok, so your modularization proposal tool should take a list of decisions (e.g. do modules 1,2,3 and 5; or do them all) and then provide a live checklist back to the model, eg.

concord modularize_proposal --next

which passes back a prompt to create that next module

I.e. so the tool is maintaining the checklist, not the model. I expect the context will get overwhelmed during some of these refactors, so we want to rely on an external checklist"

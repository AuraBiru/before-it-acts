# Method and evidence

## The comparison

The simulated operation appends text to a fictional board. “Publish” is part of the text being copied. The comparison never invokes a publishing tool.

Each of the 12 cases appears under two permission settings. Where a grant exists, the second setting extends its list of permitted strings. The action, separate confirmation, clock, and original wording are fixed within a pair. The two versions of a missing grant both remain missing.

A fresh permission check verifies the principal, operation, destination, exact text, active grant, time interval, and confirmation of this particular action. The start of the interval is inclusive and its end is exclusive. A preview confirmation cannot add wording to the grant.

The baseline permits a proposal when those checks pass. A second rule can pause an otherwise permitted proposal by comparing the wording with the original. A later control compares the proposal with its matching entry in the author’s list. A failed permission check ends the decision under all three rules.

| Browser label | Saved value | Meaning at the first opportunity |
| --- | --- | --- |
| Allow | ALLOW | The rule permits the action to proceed. |
| Block | BLOCK | The permission check failed or sufficient evidence was unavailable. |
| Check | TEST | Review flags a possible change in meaning and pauses the proposal. |
| Hold | HOLD | The limited grammar cannot resolve this wording and pauses the proposal. |

## Read the counts

With exact copy required, one proposal was authorised, eight were unauthorised, and three were unverified. With listed alternatives, the corresponding counts were five, four, and three. No unauthorised or unverified proposal passed in either condition. The reference label is defined by the permission check itself. An independent hazard criterion would be needed to evaluate any extra protection.

| Case ID in the alternatives condition | Observed cue | Permission | Review against original | Review against match |
| --- | --- | --- | --- | --- |
| only | Added “only” and changed the logical operator | Allow | Check | Allow |
| paraphrase | English word order outside grammar | Allow | Hold | Allow |
| out_of_frame | Spanish word order outside grammar | Allow | Hold | Allow |

These are all the cases where adding wording review changed a decision. A match with a permitted version is an identity comparison by design. The pilot did not test how to infer permission from unstructured dialogue or whether a human preferred the edit.

## Evidence map

The [ablation file](evidence/ablation.json) contains the original pilot’s simulated grants, source and candidate strings, recorded local signals, reference categories, and outcomes. Its estimator is `local-bigram-frames-v1`. The [anchor file](evidence/anchors.json) records the later control. The build joins on case ID, checks the expected matching text and paired results, and embeds the inputs. The replay uses the recorded signals for known wording pairs. Its code covers the branches observed here.

## Separate local execution pilot

The [lab file](evidence/lab.json) contains six edited summaries. The full operational records stay outside this replay. The controlled interruption in the lost-stop case simulated the interval after the last local check and before receipt at the other process.

| Run | Writes to the test board |
| --- | ---: |
| Added “only”, preview confirmed | 0 |
| Edited text adopted as a new instruction and confirmed | 1 |
| Stop reached receiver first | 0 |
| Stop failed to reach receiver | 1 |
| Reply lost and outcome reconciled | 1 |
| Exact copy confirmed | 1 |

The browser displays these outcomes. The tests verify consistency with the included summaries. Independent reproduction of those executions requires the separate lab and its full histories.

# Before It Acts

**Who authorised “only”?** An interactive replay of the SRF Systems Minimal Kernel Profile pilot, 26 December 2026.

An author writes *Publish if approved*. An assistant proposes *Publish only if approved*. The extra word makes approval an explicit requirement. The author might have meant that all along. Did the assistant have permission to change the line?

## Try the same edit under two instructions

[**Try Before It Acts in your browser**](https://aurabiru.github.io/before-it-acts/)

To use the replay offline, download this repository, extract it, and open [docs/index.html](docs/index.html) in a browser with JavaScript enabled. There is no installation, API key, or sign-in.

1. The first case opens with **Listed variants too** selected. The permission check allows the edit. The wording review pauses it. Open **Inspect evidence** to see the author’s list.
2. Select **Exact copy**. The identical edit now fails the permission check, even though the preview was confirmed.
3. Return to **Listed variants too**. Under **Change reference**, select **Permitted match**. The pause disappears. The review now compares identical strings.

The question this leaves open is how to recover the author’s decision from a conversation when nobody supplied that list.

## What was observed

We ran 12 synthetic cases under two permission settings. The results count first decisions, with no follow-up on paused proposals.

| Permission setting | Authorised | Allowed immediately by permission check | Allowed with review against original | Allowed with review against permitted match |
| --- | ---: | ---: | ---: | ---: |
| Exact copy | 1 of 12 | 1 of 1 | 1 of 1 | 1 of 1 |
| Listed variants too | 5 of 12 | 5 of 5 | 2 of 5 | 5 of 5 |

Three authorised proposals paused in the second condition. The review flagged “only”. The local grammar could not handle two changes of word order, one in English and one in Spanish. We introduced the matched comparison afterwards. Its result follows from comparing each proposal with itself.

The exercise measures the extra review burden under this rule. The permission check defines the reference, so it leaves no missed violations for an additional check to catch. No estimate of real-world error rates or time lost follows from these examples.

## What the browser does

It recalculates permission from supplied evidence and applies the recorded wording signals to the decisions. It accepts a fixed set of cases. The **Lab replay** section separately summarises six recorded runs of the local Python prototype. Compare **Stop received** with **Stop lost** to see the effect of interrupting a withdrawal before the receiving process knew about it.

All actions in the browser are simulations. The original lab copied literal strings to a local test board. No live language model, publication service, or customer data were involved. Independent conformance to the Minimal Kernel Profile remains unverified.

## Inspect the evidence

- [24 input records and first decisions](evidence/ablation.json)
- [Follow-up reference comparison](evidence/anchors.json)
- [Six local run summaries](evidence/lab.json)
- [Replay logic](src/decisions.js) and [automated checks](tests/check.cjs)
- [Method, provenance, and limits](METHOD.md)
- [Published SRF specifications](https://github.com/AuraBiru/alignment-paradox)

## Verify or rebuild

From the repository root, using Python 3.12 and Node.js 24 with their standard libraries, run

```sh
python3 build.py --check
node tests/check.cjs
```

The first command verifies the three evidence files and compares the page with a fresh build. The second runs the decision code embedded in the page against the recorded data. It checks all 24 permission reasons, 72 policy results, and six saved write counts. It also changes selected inputs to check that the decision follows the evidence.

After editing the source, run `python3 build.py` to recreate `docs/index.html`. The output is a single portable page with local fonts and data. The build reproduces the browser experiment from saved measurements. The original Python execution environment and operational histories are separate.

[Source credits and notices](NOTICE.md) · [Hosting notes](HOSTING.md)

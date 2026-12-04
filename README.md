# EvidenceBound

EvidenceBound studies how AI-generated cybersecurity investigations cite evidence, draw conclusions and express uncertainty. Research Studio lets readers inspect those distinctions through the study aggregates and clearly labeled fictional cases.

[![Preprint DOI 10.5281/zenodo.24803905](assets/zenodo-doi.svg)](https://doi.org/10.5281/zenodo.24803905)

![EvidenceBound Studio overview showing the lead finding and three evaluator coverage layers](assets/screenshots/studio-overview.png)

[Read the scientific preprint](https://doi.org/10.5281/zenodo.24803905) · [Aggregate reproduction package](https://doi.org/10.5281/zenodo.24834593) · [Archived PDF](research/manuscript/EvidenceBound-zenodo-24803905.pdf) · [Run Studio locally](#getting-started) · [Reproduce the results](REPRODUCIBILITY.md)

## What the experiments found

- **Some nonexistent references came from a different field.** In 14 strictly accepted historical development reports, 46 of 225 classifiable citation occurrences named nonexistent identifiers. All 46 exactly matched action values visible in the evidence. The occurrences are clustered within reports and cases.
- **Reference integrity and report acceptance moved separately.** Of 48 scheduled evidence-sufficiency calls, 36 passed strict validation. With explicit citation instructions, 256/256 citation occurrences were visible in accepted reports, compared with 225/243 without the instruction. Strict acceptance was 17/24 with instructions and 19/24 without them. The namespace experiment likewise yielded 3/6 post hoc composite successes in each arm, with different failure profiles.
- **Visible references could accompany unfavorable semantic ratings.** In the endpoint-specific analysis, automated evaluators classified 366 of 1,228 repeated factual-entry ratings (29.8%) involving exclusively visible cited identifiers as unsupported or contradicted. Entries could be rated by several services and passes. Independent factual correctness remains unestablished.
- **Response formatting changed what could be measured.** The original contract admitted 242/480 evaluator judgments. Retrospective recovery raised full contract validity to 370/480 and yielded 380/480 usable target labels. It added 128 fully valid judgments and 10 endpoint-only classifications. Another 100 assignments remained without usable target labels.

![Studio findings showing 242 original strict judgments, 370 fully contract-valid after recovery, and 380 usable target labels](assets/screenshots/recovery-coverage.png)

In the endpoint-specific analysis, the incomplete-evidence range was 57–69 of 180 assignments and the complete-evidence range was 5–21 of 180. Holding available labels fixed leaves a minimum separation of 20 percentage points. These are logical missing-label bounds for scheduled ratings.

![Canonical missing-label sensitivity figure with six ranges across the original and recovered analytical layers](research/figures/missing-label-bounds.svg)

## Research Studio

**Evidence Explorer** preserves record identity, time and availability as you inspect a case. **Claim Inspector** pairs a proposition with the cited record and the authored support assessment. In the example below, the record establishes an authenticated session while leaving the human operator unresolved.

![Evidence Explorer displaying the authored endpoint collection-gap case](assets/screenshots/evidence-explorer.png)

![Claim Inspector pairing a fictional operator proposition with its relevant but insufficient authentication record](assets/screenshots/claim-inspector.png)

The guided walkthrough holds the revocation question fixed. The request makes the question investigable. The completion record establishes whether the revocation finished before the cutoff.

| Incomplete evidence | Complete evidence |
| --- | --- |
| ![Authored scenario with the request visible and the completion record withheld](assets/screenshots/incomplete-evidence.png) | ![Same authored scenario with successful completion recorded before the cutoff](assets/screenshots/complete-evidence.png) |

## Architecture

Studio is a static React and TypeScript application built with Vite. Its research views read a versioned JSON projection of the aggregates. The investigation views read a separate authored fixture export containing records, claims, evidence relationships and diagnostic probes. The browser renders those projections and supports local navigation and downloads. Studio performs no live inference.

The [architecture guide](docs/ARCHITECTURE.md) describes the data boundary, static routing and build output. [Deployment notes](docs/DEPLOYMENT.md) cover hosting the verified static build.

## Getting started

Use Node.js 24 and npm. The development server listens on loopback.

```sh
cd studio
npm ci
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). To test the production build, run `npm run build` and `npm run preview`. Browser checks use `npx playwright install chromium` followed by `npm test`.

## Reproducing the research

Use Python 3.12 or newer from the repository root. Reproduction uses only the standard library.

```sh
python -B -m research.reproduction.reproduce --check
```

The command recomputes the descriptive measurements and verifies nine canonical SVGs byte for byte from the public counts. The [reproduction guide](REPRODUCIBILITY.md) explains the denominators, data layout and separate requirements for verifying original captures. The [manuscript source](research/manuscript/main.tex) can be rebuilt with pdfLaTeX and BibTeX.

## Research boundaries

The generation studies use a small fictional case set and a single local model. Supplementary judgments came from five recorded consumer AI interfaces in shared conversations. Assessments recur across cases, reports and passes. Contract rejection and retrospective recovery changed coverage. Independent expert adjudication and operational validation remain open. The manuscript describes the use of AI assistance in implementation, analysis, writing and internal critique.

## Citation and use

Cite the [scientific preprint](https://doi.org/10.5281/zenodo.24803905), version 1.0 under CC BY 4.0, for the findings. Cite the [aggregate reproduction package](https://doi.org/10.5281/zenodo.24834593) when using the dataset or scripts. See [CITATION.cff](CITATION.cff) for citation metadata, [LICENSE](LICENSE) for component rights, and the [third-party notices](studio/public/licenses/third-party.txt) for dependencies and fonts.

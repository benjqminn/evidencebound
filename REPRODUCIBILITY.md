# Reproducing the descriptive research

[Scientific preprint](https://doi.org/10.5281/zenodo.24803905) · [Aggregate reproduction package](https://doi.org/10.5281/zenodo.24834593) · [Archived version 1.0 PDF](research/manuscript/EvidenceBound-zenodo-24803905.pdf) · [Aggregate datasets](research/aggregates) · [Canonical figures](research/figures)

## Run the public package

Zenodo links the companion dataset to the preprint as a supplement. Use Python 3.12 or newer. The [dependency specification](research/reproduction/requirements.txt) has no third-party packages. Run these commands from this root or from the extracted companion package.

```sh
python -B -m research.reproduction.reproduce --check --output reproduced
python -B -m unittest research.reproduction.test_reproduction
sha256sum -c research/SHA256SUMS
```

The command regenerates nine SVGs and writes `reproduced/descriptive-results.json`. It preserves scheduled and accepted denominators, makes undefined rates explicit and recalculates the six missing-label intervals from the scheduled, usable and observed counts. The layer comparison includes entry ratings and report-label repeatability. The proposed prospective study is outside these data.

| Input | Supports |
| --- | --- |
| [Historical and namespace counts](research/aggregates/historical-and-namespace.json) | Historical concentration, paired namespace rates, strict acceptance and post hoc composite |
| [Sufficiency counts](research/aggregates/sufficiency.json) | 48-cell scheduled grid, citation and report acceptance comparisons, coverage and paired mechanical outcomes |
| [Original evaluation counts](research/aggregates/strict-evaluation.json) | Service and stage coverage, jointly assessable agreement, aggregate failure modes |
| [Recovery counts](research/aggregates/recovery.json) | Original and expanded label availability, factual and recommendation ratings, repeatability and fixed-label bounds |

These projections come from the sealed study analysis. The sufficiency grid retains published case, evidence-state and condition labels while omitting prompt and response locators. The evaluator projection keeps only the counts required for the reported comparisons. The historical action-value equality and individual pointer authenticity were checked against preserved originals and are reported in the manuscript. Claims requiring those joins cannot be reconstructed from the public projections.

## Interpretation

Strict generation admission counts scheduled calls. Citation integrity counts emitted occurrences in accepted reports. Stage comparisons use scheduled evaluator assignments or available ratings, as marked. Layer B retains fully contract-valid recoveries. Layer C additionally retains endpoint-specific labels. Assigning none or all missing labels to the target category yields the logical extremes, conditional on available labels being fixed.

The package reproduces descriptive calculations and figures. Verification of individual outputs, masked prompts, evaluator captures, retrospective transformations and authenticated custody requires restricted originals. Figures and app examples cannot establish independently verified factual correctness.

## Build the manuscript

From `research/manuscript`, run `pdflatex -no-shell-escape main.tex`, `bibtex main`, then pdfLaTeX twice. The five figure PDFs are vector exports of their matched canonical SVGs. `main.tex` uses TeX Live 2025, standard LaTeX packages and the included redistributable bibliography style. This rebuild reproduces the manuscript text. The archived PDF preserves the original Zenodo file bytes.

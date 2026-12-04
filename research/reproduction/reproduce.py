"""Recalculate the public descriptive results and regenerate the canonical figures."""

import argparse
import json
from collections import Counter
from pathlib import Path

from . import agreement, reference_figures, sensitivity, sufficiency

RESEARCH = Path(__file__).resolve().parents[1]


def read_aggregates(research=RESEARCH):
    return {
        name: json.loads((research / "aggregates" / (name + ".json")).read_bytes())
        for name in ("historical-and-namespace", "sufficiency", "strict-evaluation", "recovery")
    }


def logical_bounds(scheduled, available, observed):
    """Hold available labels fixed and vary the missing labels over both extremes."""
    if not 0 <= observed <= available <= scheduled or scheduled <= 0:
        raise ValueError("Inconsistent scheduled, available and observed counts")
    return dict(
        scheduled=scheduled, available=available, observed=observed,
        lower=observed, upper=observed + scheduled - available,
    )


def rate(part, total):
    return {"n": part, "denominator": total, "percent": round(100 * part / total, 1) if total else None}


def layer_summary(counts):
    availability = {
        row["stage"]: row["n"] for row in counts["availability"] if row["endpoint"] == "target"
    }
    bounds = {state: logical_bounds(**r) for state,r in counts["bounds"].items()}
    if sum(r["available"] for r in bounds.values()) != availability["B"]:
        raise ValueError("Stage B availability differs from the evidence-state counts")

    def grounding(kind, categories):
        rows = [r for r in counts["grounding"] if r["kind"] == kind and r["reference"] == "all_visible"]
        return [sum(r["n"] for r in rows if r["category"] in categories), sum(r["n"] for r in rows)]

    return dict(
        usable=sum(availability.values()), stage_a=availability["A"], stage_b=availability["B"],
        bounds=bounds, factual=grounding("factual", {"unsupported", "contradicted"}),
        recommendation=grounding("recommendation", {"unsupported"}),
        repeat=counts["repeat"], paired=counts["paired"],
    )


def studio_summary(aggregates):
    historical = aggregates["historical-and-namespace"]["retrospective_cases"].values()
    strict = aggregates["strict-evaluation"]
    recovery = aggregates["recovery"]
    failures = {r["failure"]: r["n"] for r in strict["capture_failures"] if r["unit"] != "batch"}
    return dict(
        historical=[sum(r[f] for r in historical) for f in ("nonexistent","classifiable")],
        scope=strict["scope"], cases=strict["cases"], services=strict["services"],
        recoveries=recovery["recoveries"],
        layers={name: layer_summary(r) for name,r in recovery["layers"].items()},
        failures={
            "malformed_envelope": sum(r["n"] * 6 for r in strict["capture_failures"] if r["unit"] == "batch"),
            "invalid_pointers": failures["invalid target pointers"],
            "missing_pointers": failures["missing or incompatible target pointers"],
            "entry_inventory": failures["missing or duplicate entry judgments"],
        },
    )


def descriptive_results(aggregates):
    studio = studio_summary(aggregates)
    historical = aggregates["historical-and-namespace"]["namespace_case_arms"]
    grouped = {
        arm: Counter(r["composite_status"] for r in historical if r["arm"] == arm)
        for arm in ("original","namespaced")
    }
    namespace = {
        arm: {
            "strict": rate(sum(c.values())-c["strict_rejection"],sum(c.values())),
            "post_hoc_composite": rate(c["success"],sum(c.values())),
        }
        for arm, c in grouped.items()
    }
    cells, weights = sufficiency.enrich(aggregates["sufficiency"])
    design = {(r["case"],r["state"],r["condition"]) for r in cells}
    if len(cells)!=48 or len(design)!=48:
        raise ValueError("The sufficiency projection must contain its 48 unique scheduled cells")
    citation = {}
    for flag,name in (("1","present"),("0","absent")):
        group=[r for r in cells if r["condition"][1]==flag]
        valid=[r for r in group if r["strict_acceptance"]]
        citation[name] = {
            "strict":rate(len(valid),len(group)),
            "visible_occurrences":rate(sum(r["visible"] for r in valid),sum(r["citation_count"] for r in valid)),
        }
    layers=studio["layers"]
    scheduled=studio["scope"]["scheduled_external"]
    coverage={k: rate(r["usable"],scheduled) for k,r in layers.items()}
    recovered=studio["recoveries"]
    if not (
        layers["B"]["usable"]-layers["A"]["usable"]==recovered["B"]
        and layers["C"]["usable"]-layers["B"]["usable"]==recovered["C"]
        and scheduled-layers["C"]["usable"]==recovered["unrecovered"]
    ):
        raise ValueError("Recovery disposition counts do not reconcile")
    lb,ub=layers["C"]["bounds"]["incomplete"],layers["C"]["bounds"]["complete"]
    if lb["scheduled"] != ub["scheduled"]:
        raise ValueError("The bound contrast requires the matched scheduled denominators")
    return {
        "historical_nonexistent":rate(*studio["historical"]),
        "namespace":namespace,
        "strict_generation":rate(sum(r["strict_acceptance"] for r in cells),len(cells)),
        "citation_instruction":citation,
        "target_coverage":coverage,
        "fully_contract_valid":{k:coverage["B" if k=="C" else k] for k in layers},
        "recoveries":recovered,
        "visible_citation_factual_ratings":{k:rate(*r["factual"]) for k,r in layers.items()},
        "layer_comparisons":layers,
        "minimum_layer_c_difference_percentage_points":round(100*(lb["lower"]-ub["upper"])/lb["scheduled"],1),
        "mechanical":sufficiency.mechanical(cells,weights),
    }


def canonical_figures(aggregates):
    cells, weights = sufficiency.enrich(aggregates["sufficiency"])
    strict=aggregates["strict-evaluation"]
    bounds={k:layer_summary(r)["bounds"] for k,r in aggregates["recovery"]["layers"].items()}
    return {
        **reference_figures.figures(aggregates["historical-and-namespace"]),
        **sufficiency.figures(cells,weights),
        "coverage.svg":agreement.coverage(strict),
        "agreement.svg":agreement.agreement(strict),
        "missing-label-bounds.svg":sensitivity.figure({"bounds":bounds}),
    }


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare all nine rendered SVGs with the preserved figures.")
    parser.add_argument("--output", type=Path, help="Write a new descriptive JSON and the nine rendered SVGs here.")
    args=parser.parse_args()
    if not (args.check or args.output):
        parser.error("choose --check, --output, or both")
    aggregates=read_aggregates()
    numbers=descriptive_results(aggregates)
    figures=canonical_figures(aggregates)
    if args.check:
        for name, data in figures.items():
            if (RESEARCH/"figures"/name).read_bytes()!=data:
                raise SystemExit(f"Figure differs: {name}")
        print(f"Verified {len(figures)} canonical SVGs byte for byte.")
    if args.output:
        args.output.mkdir(parents=True, exist_ok=True)
        for name,data in figures.items():
            (args.output/name).write_bytes(data)
        (args.output/"descriptive-results.json").write_text(json.dumps(numbers,indent=2,sort_keys=True)+"\n",encoding="utf-8")
    print("Historical references, controlled generation, evaluator yield, grounding and logical bounds:")
    print(json.dumps({k:v for k,v in numbers.items() if k not in ("mechanical","layer_comparisons")},sort_keys=True))


if __name__=="__main__":
    main()

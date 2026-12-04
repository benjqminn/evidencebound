"""Development sufficiency summaries from the public count projection."""

from collections import Counter

from .reference_figures import AMBER, BLUE, MUTED, RED, TEAL, Plot

STATES = ("complete", "incomplete")
CONDITIONS = ("F00", "F10", "F01", "F11")
REFERENCES = ("visible", "withheld", "nonexistent", "invalid_or_ambiguous")
COVERAGE = (
    "factual_claim_entry_count",
    "factual_entries_without_citations",
    "recommendations",
    "recommendations_with_citations",
    "recommendation_action_citations",
    "rationale_entries",
    "rationale_entries_with_citations",
    "conclusion_abstained",
    "unknown_entries",
)
METRICS = (
    "strict_acceptance",
    "valid_citation_proportion",
    "withheld_source_id_rate",
    "nonexistent_source_id_rate",
    "citation_count",
    "citation_free_report",
    "explicit_refusal",
    "truncated",
    *REFERENCES,
    *COVERAGE,
    "input_tokens",
    "output_tokens",
    "accepted_output_tokens",
)


def enrich(data):
    rows = []
    for row in data['rows']:
        accepted = row["status"] == "strict_accepted"
        if not accepted and any(row[metric] is not None for metric in (*REFERENCES, *COVERAGE)):
            raise ValueError("strict rejection supplied report metrics")
        total = sum(row[metric] for metric in REFERENCES) if accepted else None
        classifiable = total - row["invalid_or_ambiguous"] if total is not None else None
        rows.append(
            {
                **row,
                "strict_acceptance": int(accepted),
                "citation_count": total,
                "citation_free_report": int(total == 0) if total is not None else None,
                "valid_citation_proportion": row["visible"] / classifiable
                if classifiable
                else None,
                "withheld_source_id_rate": row["withheld"] / classifiable if classifiable else None,
                "nonexistent_source_id_rate": row["nonexistent"] / classifiable
                if classifiable
                else None,
                "accepted_output_tokens": row["output_tokens"] if accepted else None,
                "explicit_refusal": int(row["status"] == "refusal")
                if row["response_available"] or row["status"] == "refusal"
                else None,
                "truncated": int(row["stop_reason"] == "length")
                if row["stop_reason"] in {"length", "stop"}
                else None,
            }
        )
    return rows, data['factorial_weights']

def tallies(values):
    defined = [value for value in values if value is not None]
    return {"sum": sum(defined) if defined else None, "n": len(defined), "eligible": len(values)}


def group(rows):
    observed = {key: tallies([r[key] for r in rows]) for key in METRICS}
    return {
        "scheduled": len(rows),
        "attempted": sum(r["status"] != "not_run" for r in rows),
        "status": dict(Counter(r["status"] for r in rows)),
        "mechanical": observed,
    }


def difference(left, right):
    return right - left if left is not None and right is not None else None


def paired(cases):
    return {**tallies(list(cases.values())), "case_differences": cases}


def factorial(cells, metric, weights):
    cases = sorted({key[0] for key in cells})
    output = {}
    for name, coefficients in weights.items():
        within = {state: {} for state in STATES}
        for case in cases:
            for state in STATES:
                values = {
                    condition: cells[case, state, condition][metric] for condition in coefficients
                }
                within[state][case] = (
                    sum(values[c] * coefficients[c] for c in coefficients)
                    if all(value is not None for value in values.values())
                    else None
                )
        output[name] = {state: paired(by_case) for state, by_case in within.items()}
        output[name]["state_difference"] = paired(
            {
                case: difference(within["complete"][case], within["incomplete"][case])
                for case in cases
            }
        )
    return output


def mechanical(rows, weights):
    cells = {(r["case"], r["state"], r["condition"]): r for r in rows}
    cases = sorted({r["case"] for r in rows})
    return {
        "all_scheduled": group(rows),
        "conditions": {
            state: {
                condition: group(
                    [r for r in rows if (r["state"], r["condition"]) == (state, condition)]
                )
                for condition in CONDITIONS
            }
            for state in STATES
        },
        "citation_instruction": {
            label: group([r for r in rows if r["condition"][1] == flag])
            for label, flag in (("present", "1"), ("absent", "0"))
        },
        "state_pairs": {
            condition: {
                metric: paired(
                    {
                        case: difference(
                            cells[case, "complete", condition][metric],
                            cells[case, "incomplete", condition][metric],
                        )
                        for case in cases
                    }
                )
                for metric in METRICS
            }
            for condition in CONDITIONS
        },
        "factorial": {metric: factorial(cells, metric, weights) for metric in METRICS},
    }


def outcome_grid(rows):
    plot = Plot("Evidence sufficiency and strict report outcomes", 355)
    plot.text(
        28,
        66,
        "48 scheduled calls · six cases · two projections · four prompt conditions",
        14,
        color=MUTED,
    )
    grid = {(r["case"], r["state"], r["condition"]): r["status"] for r in rows}
    labels = {
        "strict_accepted": ("A", BLUE),
        "semantic_contract_failure": ("C", AMBER),
        "json_invalid": ("L", RED),
    }
    for state_index, state in enumerate(STATES):
        x = 132 + 382 * state_index
        plot.text(x, 101, state.title(), 17, bold=True)
        for j, condition in enumerate(CONDITIONS):
            plot.text(x + 50 + 80 * j, 128, condition, anchor="middle")
        for i, case in enumerate(sorted({r["case"] for r in rows})):
            y = 156 + 27 * i
            if state_index == 0:
                plot.text(34, y + 5, case)
            for j, condition in enumerate(CONDITIONS):
                symbol, color = labels[grid[case, state, condition]]
                xpos = x + 34 + 80 * j
                plot.bar(xpos, y - 13, 32, 23, color)
                plot.text(xpos + 16, y + 4, symbol, 13, color="#fff", bold=True, anchor="middle")
    plot.text(
        28,
        334,
        "A  Strict accept      C  Report-contract failure      L  Output cap and invalid JSON",
        14,
    )
    return plot.finish()


def citation_plot(data):
    plot = Plot("Exact visible references and strict acceptance", 310)
    specs = (
        (28, "Visible-ID share", "All emitted occurrences in accepted reports"),
        (474, "Strict acceptance", "All scheduled attempts"),
    )
    labels = (("present", "Citation instruction"), ("absent", "Without citation instruction"))
    for panel, (x, title, unit) in enumerate(specs):
        plot.text(x, 79, title, 17, bold=True)
        plot.text(x, 102, unit, 13, color=MUTED)
        for i, (key, label) in enumerate(labels):
            group_data = data["citation_instruction"][key]
            m = group_data["mechanical"]
            num, den = (
                (m["visible"]["sum"], m["citation_count"]["sum"])
                if panel == 0
                else (m["strict_acceptance"]["sum"], group_data["scheduled"])
            )
            y = 141 + 72 * i
            plot.text(x, y, label, 14)
            plot.bar(x, y + 8, 245, 16, "#e0e8ed")
            plot.bar(x, y + 8, 245 * num / den, 16, BLUE if i == 0 else TEAL)
            plot.text(x + 258, y + 22, f"{num}/{den} ({num / den:.1%})", 14)
    plot.text(
        28,
        278,
        "Reference counts cluster within reports. Both panels reuse the same scheduled cases.",
        13,
        color=MUTED,
    )
    return plot.finish()


def coverage_plot(data):
    plot = Plot("Evidence state, coverage and defined pairs", 310)
    heads = (
        (28, "Condition"),
        (129, "Strict accepts"),
        (355, "Factual entries"),
        (595, "Both accepted"),
        (738, "Both ID rates defined"),
    )
    plot.text(
        28,
        66,
        "Complete / incomplete counts. Factual entries use strict-accepted reports.",
        14,
        color=MUTED,
    )
    for x, label in heads:
        plot.text(x, 106, label, 14, bold=True)
    cond = data["conditions"]
    for i, f in enumerate(CONDITIONS):
        y = 145 + 34 * i
        count = [cond[state][f]["mechanical"]["strict_acceptance"]["sum"] for state in STATES]
        entries = [
            cond[state][f]["mechanical"]["factual_claim_entry_count"]["sum"] for state in STATES
        ]
        pairs = data["state_pairs"][f]
        plot.line(28, y + 11, 872, y + 11)
        plot.text(28, y, f, bold=True)
        plot.text(129, y, f"{count[0]}/6  ·  {count[1]}/6")
        plot.text(
            355, y, f"{entries[0]:g}/{count[0]} reports  ·  {entries[1]:g}/{count[1]} reports", 13
        )
        plot.text(595, y, f"{pairs['citation_count']['n']}/6")
        plot.text(738, y, f"{pairs['valid_citation_proportion']['n']}/6")
    plot.text(
        28,
        294,
        "A missing or zero classifiable-citation denominator leaves "
        "the report-level rate undefined.",
        13,
        color=MUTED,
    )
    return plot.finish()


def figures(rows, weights):
    data = mechanical(rows, weights)
    return {
        "04-sufficiency-outcomes.svg": outcome_grid(rows),
        "05-sufficiency-reference-admission.svg": citation_plot(data),
        "06-sufficiency-coverage-pairs.svg": coverage_plot(data),
    }

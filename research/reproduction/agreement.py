"""Service coverage and matched-report agreement figures."""

from .reference_figures import BLUE, GRID, INK, MUTED, TEAL, Plot

LANES = ["ChatGPT", "Claude", "Gemini", "DeepSeek", "Microsoft-Copilot"]


def count(data, name, *, author=False, **values):
    return sum(
        r["n"]
        for r in data[name]
        if (r.get("lane") == "author") == author and all(r[k] == v for k, v in values.items())
    )


def coverage(data):
    plot = Plot("Usable judgments differed by service and stage", 355)
    plot.text(30, 72, "Valid assignments / scheduled assignments, both passes", 16, color=MUTED)
    for col, (stage, den, label) in enumerate(
        [("A", 24, "Evidence only"), ("B", 72, "Evidence and report")]
    ):
        x = 200 + col * 325
        plot.text(x, 110, label, bold=True)
        for i, lane in enumerate(LANES):
            y = 138 + i * 40
            n = count(data, "coverage", lane=lane, stage=stage, status="valid")
            if col == 0:
                plot.text(30, y + 13, lane.replace("-", " "))
            plot.bar(x, y, 205, 16, GRID)
            plot.bar(x, y, 205 * n / den, 16, TEAL if col == 0 else BLUE)
            plot.text(x + 219, y + 13, f"{n}/{den}", 15)
    return plot.finish()


def agreement(data):
    plot = Plot("Report verdict agreement on jointly assessable reports", 445)
    plot.text(
        28,
        70,
        "Matching / jointly assessable reports. Each pair had 36 planned reports per pass.",
        15,
    )
    short = ["ChatGPT", "Claude", "Gemini", "DeepSeek", "Copilot"]
    for rep in (1, 2):
        offset = 27 + (rep - 1) * 440
        plot.text(offset, 110, f"Pass {rep}", 18, bold=True)
        for i, lane in enumerate(LANES):
            y = 156 + i * 44
            plot.text(offset, y + 20, short[i], 13)
            plot.text(offset + 97 + i * 62, 142, short[i], 11, anchor="middle")
            for k in range(i + 1, len(LANES)):
                row = next(
                    r
                    for r in data["agreement"]
                    if r["stage"] == "B"
                    and r["left"] == lane
                    and r["right"] == LANES[k]
                    and r["left_pass"] == rep
                )
                n, den = row["agree"], row["joint"]
                x = offset + 68 + k * 62
                v = n / den if den else 0
                color = "#" + "".join(f"{round(245 * (1 - v) + c * v):02x}" for c in (10, 97, 107))
                plot.bar(x, y, 59, 35, color)
                plot.text(
                    x + 29,
                    y + 23,
                    f"{n}/{den}" if den else "—",
                    14,
                    anchor="middle",
                    color="white" if v > 0.56 else INK,
                )
    plot.text(
        28,
        412,
        "Darker cells indicate higher agreement. Some fractions rely on very few reports.",
        14,
        color=MUTED,
    )
    return plot.finish()

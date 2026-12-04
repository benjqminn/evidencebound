"""Vector plots for the historical and namespace results."""

from collections import Counter
from html import escape

ARMS = ("original", "namespaced")
WIDTH = 900
INK, MUTED, GRID = "#162431", "#4c6170", "#d9e1e6"
BLUE, TEAL, AMBER, RED = "#204a77", "#0f766e", "#93691c", "#a34d48"


class Plot:
    def __init__(self, title, height):
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{height}" '
            f'viewBox="0 0 {WIDTH} {height}" role="img" aria-labelledby="title">',
            f'<title id="title">{escape(title)}</title>',
            '<rect width="100%" height="100%" fill="#fff"/>',
            '<g font-family="Arial, Helvetica, sans-serif">',
        ]
        self.text(28, 39, title, 23, bold=True)

    def text(self, x, y, value, size=15, *, color=INK, bold=False, anchor="start"):
        weight = ' font-weight="700"' if bold else ""
        self.parts.append(
            f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" '
            f'fill="{color}"{weight}>{escape(str(value))}</text>'
        )

    def line(self, x1, y1, x2, y2, color=GRID):
        self.parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}"/>')

    def bar(self, x, y, width, height, color):
        self.parts.append(
            f'<rect x="{x}" y="{y}" width="{width:.2f}" height="{height}" fill="{color}"/>'
        )

    def point(self, x, y, arm):
        if arm == "original":
            self.parts.append(f'<circle cx="{x}" cy="{y}" r="5" fill="{BLUE}"/>')
        else:
            corners = f"{x},{y - 6} {x + 6},{y} {x},{y + 6} {x - 6},{y}"
            self.parts.append(f'<polygon points="{corners}" fill="{TEAL}"/>')

    def finish(self):
        return ("\n".join([*self.parts, "</g>", "</svg>"]) + "\n").encode()


def percentage_axis(plot, left, width, top, bottom):
    for pct in (0, 25, 50, 75, 100):
        x = left + width * pct // 100
        plot.line(x, top, x, bottom)
        plot.text(x, bottom + 23, f"{pct}%", 12, color=MUTED, anchor="middle")


def retrospective(data):
    plot = Plot("Nonexistent source IDs in archived development reports", 349)
    plot.text(
        28,
        68,
        "Nonexistent / classifiable citation occurrences in strictly accepted reports",
        14,
        color=MUTED,
    )
    left, width = 130, 572
    percentage_axis(plot, left, width, 94, 270)
    for index, (case, counts) in enumerate(sorted(data.items())):
        y = 110 + index * 42
        invalid, total = counts["nonexistent"], counts["classifiable"]
        plot.text(28, y + 14, case, bold=True)
        if invalid:
            plot.bar(left, y, width * invalid / total, 19, BLUE)
        plot.text(730, y + 14, f"{invalid}/{total} ({invalid / total:.1%})")
    totals = {
        key: sum(counts[key] for counts in data.values())
        for key in ("nonexistent", "classifiable", "admitted")
    }
    plot.text(
        28,
        324,
        f"All cases: {totals['nonexistent']}/{totals['classifiable']} occurrences"
        f" across {totals['admitted']} accepted reports.",
        13,
        color=MUTED,
    )
    return plot.finish()


def namespace(rows):
    pairs = {}
    for row in rows:
        pairs.setdefault((row["mission"], row["case"], row["group"]), {})[row["arm"]] = row
    plot = Plot("Action-label substitutions by case and mission", 487)
    plot.point(31, 68, "original")
    plot.text(44, 73, "Original IDs", 14)
    plot.point(161, 68, "namespaced")
    plot.text(174, 73, "Namespaced IDs", 14)
    left, width = 216, 423
    plot.text(666, 97, "Original", 13, bold=True)
    plot.text(752, 97, "Namespaced", 13, bold=True)
    percentage_axis(plot, left, width, 112, 407)
    for index, ((mission, case, group), arms) in enumerate(sorted(pairs.items())):
        y = 134 + index * 48
        plot.text(28, y + 5, f"{case} · {mission} · {group}", 14)
        for arm, offset, label_x in (("original", -6, 666), ("namespaced", 6, 752)):
            trial = arms[arm]
            if trial["primary_counts"] is not None:
                numerator, denominator = trial["primary_counts"]
                rate = numerator / denominator
                plot.point(round(left + width * rate, 2), y + offset, arm)
                plot.text(label_x, y + 5, f"{numerator}/{denominator}", 14)
            else:
                plot.text(label_x, y + 5, "Undefined", 14, color=RED)
        if index < len(pairs) - 1:
            plot.line(28, y + 24, 870, y + 24)
    complete = sum(
        all(arms[arm]["primary_counts"] is not None for arm in ARMS) for arms in pairs.values()
    )
    note = (
        f"Undefined cells failed strict validation. "
        f"{complete} of {len(pairs)} blocks have two defined rates."
    )
    plot.text(28, 461, note, 13, color=MUTED)
    return plot.finish()


def reliability(rows):
    data = {
        arm: Counter(row["composite_status"] for row in rows if row["arm"] == arm) for arm in ARMS
    }
    plot = Plot("Report acceptance and post hoc composite success", 386)
    plot.text(28, 68, "Scheduled calls across both namespace missions", 14, color=MUTED)
    for i, (caption, color) in enumerate(
        (("Pass", TEAL), ("Invalid reference", AMBER), ("Strict rejection", RED))
    ):
        x = (28, 131, 318)[i]
        plot.bar(x, 87, 11, 11, color)
        plot.text(x + 18, 97, caption, 13)
    for panel, title in enumerate(
        (
            "Strict report acceptance",
            "Post hoc composite",
        )
    ):
        start = 128 + panel * 113
        plot.text(28, start, title, bold=True)
        for offset, arm in enumerate(ARMS):
            counts = data[arm]
            total = counts.total()
            rejection = counts["strict_rejection"]
            success = counts["success"] if panel else total - rejection
            invalid = counts["invalid_references"] if panel else 0
            if success + rejection + invalid != total:
                raise ValueError("figure labels do not account for every scheduled call")
            y = start + 13 + offset * 32
            plot.text(28, y + 15, arm.title(), 14)
            x = 163
            for count, color in ((success, TEAL), (invalid, AMBER), (rejection, RED)):
                if count:
                    width = 563 * count / total
                    plot.bar(x, y, width, 20, color)
                    plot.text(
                        round(x + width / 2, 2),
                        y + 15,
                        f"{count}",
                        13,
                        color="#fff",
                        anchor="middle",
                        bold=True,
                    )
                    x += width
            plot.text(748, y + 15, f"{success}/{total} passed", 14, bold=True)
    plot.text(
        28,
        359,
        "Composite requires strict validity, classifiable citations, and zero invalid references.",
        13,
        color=MUTED,
    )
    return plot.finish()


def figures(public):
    rows = public["namespace_case_arms"]
    return {
        "01-retrospective.svg": retrospective(public["retrospective_cases"]),
        "02-namespace.svg": namespace(rows),
        "03-reliability.svg": reliability(rows),
    }

"""Logical missing-label bounds figure."""

from .reference_figures import BLUE, MUTED, TEAL, Plot

def figure(data):
    plot = Plot("Unsupported affirmation under missing-label extremes", 455)
    plot.text(
        28, 72, "Each interval uses all 180 planned Stage B assignments per evidence state.", 15
    )
    left, width = 250, 480
    for tick in range(0, 181, 30):
        x = left + width * tick / 180
        plot.line(x, 104, x, 371)
        plot.text(x, 394, tick, 13, anchor="middle")
    for index, (layer, label) in enumerate(
        [("A", "Original strict"), ("B", "Full recovery"), ("C", "Endpoint recovery")]
    ):
        y = 123 + index * 87
        plot.text(28, y + 21, label, 16, bold=True)
        for offset, (state, color) in enumerate([("incomplete", TEAL), ("complete", BLUE)]):
            r = data["bounds"][layer][state]
            row = y + offset * 30
            lo, hi, n = r["lower"], r["upper"], r["scheduled"]
            plot.text(172, row + 12, state.title(), 13, color=color)
            plot.bar(left + width * lo / n, row, width * (hi - lo) / n, 14, color)
            plot.text(755, row + 12, f"{lo} to {hi} / {n}", 14)
    plot.text(
        28,
        430,
        "The endpoints assign the label to none or all of the unavailable items.",
        14,
        color=MUTED,
    )
    return plot.finish()

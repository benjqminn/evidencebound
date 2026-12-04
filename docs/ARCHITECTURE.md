# Studio architecture

Studio has two input files and one static presentation layer. The public fixture file contains two authored cases, their readable evidence and report projections, and sixteen diagnostic probes. The research file contains descriptive study aggregates. The JSON datasets have separate loading paths. Browsing the findings does not load the fictional investigations.

```text
Public aggregate counts -> descriptive summaries -> Findings and Methods
Authored fixtures       -> projected evidence     -> Explorer, Claims and Diagnostics
```

React renders the provided relationships. It supplies navigation, theme, evidence filters and synthetic JSON downloads. It does not recalculate semantic labels or invoke a model. The [case download schema](../studio/public/research/synthetic-case-1.0.0.schema.json) documents the synthetic export contract. The [reproduction guide](../REPRODUCIBILITY.md) describes the provenance and limitations of the empirical side.

Routes use a URL hash, and Vite uses a relative base. The same build works at an origin root or a path prefix. Scripts, styles, fonts and data are served from the same origin. See [deployment](DEPLOYMENT.md) for release operations.

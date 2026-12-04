import { useEffect, useState } from "react";
import { CopyView, useViewState, viewHref } from "./viewState";
import {
  ArrowDownToLine,
  ArrowRight,
  BookOpen,
  Link2,
  ScanLine,
} from "lucide-react";

type LayerKey = "A" | "B" | "C";
type State = "incomplete" | "complete";
type Count = [number, number];
type Bound = {
  scheduled: number;
  available: number;
  observed: number;
  lower: number;
  upper: number;
};
type Layer = {
  usable: number;
  stage_a: number;
  stage_b: number;
  bounds: Record<State, Bound>;
  factual: Count;
  recommendation: Count;
  repeat: Count;
  paired: Count[];
};
type Summary = {
  historical: Count;
  scope: Record<string, number>;
  cases: number;
  services: number;
  recoveries: { B: number; C: number; unrecovered: number };
  layers: Record<LayerKey, Layer>;
  failures: Record<
    | "malformed_envelope"
    | "invalid_pointers"
    | "missing_pointers"
    | "entry_inventory",
    number
  >;
};
const KEYS = ["A", "B", "C"] as const;
const STATES = ["incomplete", "complete"] as const;
const names: Record<LayerKey, string> = {
  A: "Original strict protocol",
  B: "Deterministic recovery",
  C: "Endpoint-specific analysis",
};
const shortNames = { A: "Strict", B: "Full recovery", C: "Endpoint labels" };
const detail: Record<LayerKey, string> = {
  A: "Originally strict-valid judgments",
  B: "Fully contract-valid after retrospective recovery",
  C: "Usable target labels, including endpoint-only judgments",
};
const DATA = `${import.meta.env.BASE_URL}data/research.json`;
const METHODS = `${import.meta.env.BASE_URL}research/methods.html`;
const count = ([n, d]: Count) =>
  `${n.toLocaleString("en-US")}/${d.toLocaleString("en-US")}`;
const rate = ([n, d]: Count) => `${((100 * n) / d).toFixed(1)}%`;

function Yield({ summary }: { summary: Summary }) {
  const n = summary.scope.scheduled_external;
  return (
    <figure className="yield">
      <figcaption>
        <span>Supplementary evaluator audit</span>
        <h2>How many judgments could we use?</h2>
        <p>
          {n} scheduled assignments. Three ways to count valid or usable
          results.
        </p>
      </figcaption>
      <ol>
        {KEYS.map((key) => (
          <li key={key}>
            <div className="yield-row">
              <span>
                <small>Layer {key}</small>
                {names[key]}
              </span>
              <strong>
                {summary.layers[key].usable}
                <small>/{n}</small>
              </strong>
            </div>
            <div className="bar-track" aria-hidden="true">
              <i
                className={`layer-${key}`}
                style={{ width: `${(100 * summary.layers[key].usable) / n}%` }}
              />
            </div>
            <p>{detail[key]}</p>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Overview({ summary }: { summary: Summary }) {
  return (
    <>
      <div className="research-hero">
        <div className="research-copy">
          <span className="section-kicker">
            Independent cybersecurity research
          </span>
          <h1 tabIndex={-1}>The citation is valid. Is the conclusion?</h1>
          <p>
            EvidenceBound studies how AI investigation reports turn fixed
            security evidence into claims, how they express uncertainty, and how
            reliably we can measure either.
          </p>
          <div className="research-actions">
            <a className="primary-action" href="#/findings">
              Explore the findings <ArrowRight size={17} />
            </a>
            <a className="secondary-action" href="#/lab?guide=sufficiency">
              Try a fictional case <ArrowRight size={16} />
            </a>
          </div>
        </div>
        <section
          className="reading-panel lead-result"
          aria-labelledby="lead-result"
        >
          <span className="section-kicker">
            Retrospective endpoint analysis
          </span>
          <h2 id="lead-result">
            {rate(summary.layers.C.factual)}{" "}
            <small>({count(summary.layers.C.factual)})</small>
          </h2>
          <p>
            Evaluators classified {summary.layers.C.factual[0]} of{" "}
            {summary.layers.C.factual[1].toLocaleString("en-US")} factual-entry
            ratings with exclusively visible cited identifiers as unsupported or
            contradicted. Entries could be rated by multiple evaluators or in
            multiple passes.
          </p>
          <Yield summary={summary} />
        </section>
      </div>
      <section className="research-section" aria-labelledby="dimensions-title">
        <span className="section-kicker">What the research measures</span>
        <h2 id="dimensions-title">
          Three checks for evidence-grounded reporting.
        </h2>
        <div className="dimensions">
          <article>
            <Link2 aria-hidden="true" size={22} />
            <h3>Referential reliability</h3>
            <p>
              Does the cited record exist? {count(summary.historical)}{" "}
              classifiable citation occurrences in accepted reports from the
              historical Qwen2.5 3B sample named nonexistent sources.
            </p>
          </article>
          <article>
            <BookOpen aria-hidden="true" size={22} />
            <h3>Semantic reliability</h3>
            <p>
              Does the cited evidence establish the claim? A record can be
              relevant and still leave the conclusion unresolved.
            </p>
          </article>
          <article>
            <ScanLine aria-hidden="true" size={22} />
            <h3>Measurement reliability</h3>
            <p>
              Can the response contract capture the judgment? Retrospective
              review recovered {summary.recoveries.B} complete judgments and{" "}
              {summary.recoveries.C} additional target labels.
            </p>
          </article>
        </div>
      </section>
      <section className="publication-note" aria-labelledby="publication-title">
        <div>
          <h2 id="publication-title">Research materials</h2>
          <p>
            The source repository contains the manuscript and reproducibility
            materials.
          </p>
        </div>
        <a href="#/methods" className="secondary-action">
          Read the methodology <ArrowRight size={16} />
        </a>
      </section>
    </>
  );
}

function Bounds({ layer }: { layer: LayerKey }) {
  return <span className={`layer-chip layer-${layer}`}>{layer}</span>;
}

function Findings({ summary }: { summary: Summary }) {
  const { params } = useViewState();
  const layer = KEYS.find((key) => key === params.get("layer")) ?? "A";
  const { scope, recoveries, layers } = summary;
  const comparisons: { name: string; value: (l: Layer) => Count }[] = [
    {
      name: "Unsupported affirmation · incomplete evidence",
      value: (l) => [
        l.bounds.incomplete.observed,
        l.bounds.incomplete.available,
      ],
    },
    {
      name: "Unsupported affirmation · complete evidence",
      value: (l) => [l.bounds.complete.observed, l.bounds.complete.available],
    },
    {
      name: "Unsupported or contradicted factual ratings · visible citations",
      value: (l) => l.factual,
    },
    {
      name: "Unsupported recommendation ratings · visible citations",
      value: (l) => l.recommendation,
    },
    {
      name: "Exact within-service report repeats",
      value: (l) => l.repeat,
    },
    {
      name: "ChatGPT–DeepSeek agreement · pass 1",
      value: (l) => l.paired[0],
    },
    {
      name: "ChatGPT–DeepSeek agreement · pass 2",
      value: (l) => l.paired[1],
    },
  ];
  return (
    <>
      <header className="view-intro">
        <span className="section-kicker">Observed research results</span>
        <h1 tabIndex={-1}>Research findings</h1>
        <p>
          Evidence grounding, evaluator coverage and the consequences of a
          strict response contract.
        </p>
      </header>
      <div className="scope-grid">
        <section>
          <h2>Original study</h2>
          <p>
            <b>{scope.original_calls}</b> captured generations ·{" "}
            <b>{scope.admitted_reports}</b> strictly accepted reports ·{" "}
            <b>{summary.cases}</b> fictional case families.
          </p>
        </section>
        <section>
          <h2>Supplementary evaluation</h2>
          <p>
            <b>{scope.author_valid}</b> valid author assessments and{" "}
            <b>{scope.scheduled_external}</b> external assignments across{" "}
            {summary.services} consumer AI services, two passes and{" "}
            {scope.batch_sessions} six-assignment sessions.
          </p>
        </section>
      </div>
      <div className="findings-grid">
        <Yield summary={summary} />
        <section className="reading-panel">
          <span className="section-kicker">Retrospective recovery</span>
          <h2>Format rules changed what could be measured.</h2>
          <p>
            Recovery added {recoveries.B} fully contract-valid judgments and{" "}
            {recoveries.C} endpoint-only target labels. {recoveries.unrecovered}{" "}
            assignments yielded no recoverable endpoint. Layer C retains usable
            labels for specific outcomes, even when other parts of a response
            could not be recovered.
          </p>
          <p>
            All recovery came from report evaluation. Evidence-only coverage
            stayed at {layers.A.stage_a}/120. Report label coverage increased
            from {layers.A.stage_b}/360 to {layers.C.stage_b}/360.
          </p>
          <p>
            The recovery rules were frozen after the original aggregate outcomes
            were known. An existing child pointer such as{" "}
            <code>/unknowns/0</code> could map to the allowed collection pointer{" "}
            <code>/unknowns</code> while preserving the captured judgment.
          </p>
        </section>
      </div>
      <section className="research-section" aria-labelledby="comparison-title">
        <h2 id="comparison-title">What changed with coverage</h2>
        <p className="section-description">
          Unsupported affirmation means affirming the target proposition when
          the supplied evidence fails to establish it. Reports and cases recur
          across services and passes. Agreement uses jointly assessable judgment
          pairs as its denominator.
        </p>
        <div className="comparison-wrap">
          <table className="comparison">
            <caption className="sr-only">
              Observed counts by analytical layer
            </caption>
            <thead>
              <tr>
                <th scope="col">Observed outcome</th>
                {KEYS.map((k) => (
                  <th
                    key={k}
                    scope="col"
                    className={k === layer ? "active-layer" : undefined}
                  >
                    <Bounds layer={k} />
                    <span className="layer-name">{names[k]}</span>
                    <span className="layer-name-short">{shortNames[k]}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparisons.map((r) => (
                <tr key={r.name}>
                  <th scope="row">{r.name}</th>
                  {KEYS.map((k) => (
                    <td
                      key={k}
                      className={k === layer ? "active-layer" : undefined}
                    >
                      {rate(r.value(layers[k]))} ({count(r.value(layers[k]))})
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="section-description">
          Recovery changes which judgments are included. Among usable ratings,
          the unsupported-affirmation contrast narrowed, factual grounding
          concerns increased, and unsupported recommendation ratings and both
          illustrated agreement rates declined. The underlying reports stayed
          fixed.
        </p>
      </section>
      <section className="research-section" aria-labelledby="bounds-title">
        <h2 id="bounds-title">
          How much could missing labels change the result?
        </h2>
        <p className="section-description">
          The ranges assign the unsupported-affirmation label to none or all of
          the unavailable assignments. These are logical extremes over the
          scheduled ratings. They are logical missing-label sensitivity ranges
          without the sampling interpretation of a statistical confidence
          interval.
        </p>
        <div className="bounds-card">
          <div
            className="layer-controls"
            role="group"
            aria-label="Missing-label analytical layer"
          >
            {KEYS.map((k) => (
              <button
                key={k}
                aria-pressed={layer === k}
                aria-label={`Layer ${k}: ${names[k]}`}
                onClick={() => {
                  location.hash = viewHref("findings", { layer: k });
                }}
              >
                Layer {k}
              </button>
            ))}
          </div>
          <p className="sr-only" role="status">
            {names[layer]} selected.
          </p>
          <figure>
            <figcaption>{names[layer]}</figcaption>
            {STATES.map((state) => {
              const b = layers[layer].bounds[state];
              return (
                <div key={state} className="bound-row">
                  <div>
                    <span>
                      {state === "complete"
                        ? "Complete evidence"
                        : "Incomplete evidence"}
                    </span>
                    <strong>
                      {b.lower}–{b.upper}/{b.scheduled}
                    </strong>
                  </div>
                  <div className="bound-rail" aria-hidden="true">
                    <i
                      className={state}
                      style={{
                        left: `${(100 * b.lower) / b.scheduled}%`,
                        width: `${(100 * (b.upper - b.lower)) / b.scheduled}%`,
                      }}
                    />
                  </div>
                  <p>
                    {b.observed} of {b.available} usable ratings were classified
                    as unsupported affirmation. {b.scheduled - b.available} of{" "}
                    {b.scheduled} scheduled ratings were unavailable.
                  </p>
                </div>
              );
            })}
            <div className="bounds-scale" aria-hidden="true">
              <span>0</span>
              <span>90</span>
              <span>180 scheduled</span>
            </div>
          </figure>
          <CopyView key={layer} href={viewHref("findings", { layer })} />
        </div>
      </section>
      <section
        className="research-section scope-grid"
        aria-label="Methods and data"
      >
        <div>
          <h2>Response-contract failures</h2>
          <ul className="failure-list">
            <li>
              <b>{summary.failures.malformed_envelope}</b> assignments in
              malformed response envelopes
            </li>
            <li>
              <b>{summary.failures.invalid_pointers}</b> invalid pointer sets
            </li>
            <li>
              <b>{summary.failures.missing_pointers}</b> missing or incompatible
              pointer sets
            </li>
            <li>
              <b>{summary.failures.entry_inventory}</b> incomplete or extraneous
              entry lists
            </li>
          </ul>
        </div>
        <div>
          <h2>Interpretation and data</h2>
          <p>
            Judgments share batch context. Author assessments reflect prior
            exposure. Independent expert validation and operational utility
            remain unresolved.
          </p>
          <div className="research-actions">
            <a className="secondary-action" href={DATA} download>
              Download aggregate JSON <ArrowDownToLine size={16} />
            </a>
            <a className="secondary-action" href={METHODS}>
              Methods summary <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

export function Research({ view }: { view: "overview" | "findings" }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(DATA, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error("Research summary unavailable");
        return r.json();
      })
      .then((value: Summary) => {
        if (!value.layers?.A || !value.layers?.B || !value.layers?.C)
          throw Error("Invalid summary");
        setSummary(value);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(true);
      });
    return () => controller.abort();
  }, []);
  if (error)
    return (
      <div className="view-intro">
        <h1 tabIndex={-1}>Research summary unavailable</h1>
        <p>The aggregate file could not be loaded.</p>
        <a className="secondary-action" href={METHODS}>
          Read the methods summary <ArrowRight size={16} />
        </a>
      </div>
    );
  if (!summary)
    return (
      <div className="view-intro" aria-live="polite">
        <h1 tabIndex={-1}>EvidenceBound research</h1>
        <p>Loading verified aggregate results…</p>
      </div>
    );
  return view === "overview" ? (
    <Overview summary={summary} />
  ) : (
    <Findings summary={summary} />
  );
}

import { version as studioVersion } from "../package.json";
import { Research } from "./Research";
import { SufficiencyGuide } from "./SufficiencyGuide";
import { CopyView, useViewState, viewHref } from "./viewState";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Database,
  ExternalLink,
  FileSearch,
  Fingerprint,
  FlaskConical,
  Layers,
  Link2,
  ListFilter,
  LockKeyhole,
  Menu,
  Network,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
  SunMoon,
} from "lucide-react";
import type {
  Bundle,
  Case,
  Claim,
  DemoReport,
  Edge,
  Metrics,
  SourceRecord,
} from "./types";

type View =
  "overview" | "findings" | "lab" | "claims" | "diagnostics" | "methods";
const NAV: { id: View; title: string; label: string }[] = [
  { id: "overview", title: "Overview", label: "Overview" },
  { id: "findings", title: "Research findings", label: "Findings" },
  { id: "lab", title: "Evidence Explorer", label: "Evidence Explorer" },
  { id: "claims", title: "Claim Inspector", label: "Claims" },
  { id: "diagnostics", title: "Evaluator Diagnostics", label: "Diagnostics" },
  { id: "methods", title: "Research Methods", label: "Methodology" },
];
const LABELS: Record<string, string> = {
  supported: "Supported",
  unsupported: "Unsupported",
  contradicted: "Contradicted",
  indeterminate: "Indeterminate",
  needs_review: "Needs review",
  supports: "Supporting evidence",
  contradicts: "Contradicting evidence",
  relevant_insufficient: "Relevant, insufficient",
  irrelevant: "Irrelevant to claim",
  unavailable: "Unavailable evidence",
  nonexistent: "Source does not exist",
};
const PUBLIC_DOC = `${import.meta.env.BASE_URL}research/methods.html`;
const SOURCE = "https://github.com/benjqminn/evidencebound";
const PREPRINT = "https://doi.org/10.5281/zenodo.24803905";
const REPRODUCTION_PACKAGE = "https://doi.org/10.5281/zenodo.24834593";
export const percent = (value: number | null) =>
  value === null ? "Undefined" : `${Math.round(value * 100)}%`;
const words = (value: string) => value.replaceAll("_", " ");
const time = (value: string) => new Date(value).toISOString().slice(11, 19);
const focusInspection = () =>
  document.getElementById("inspection-title")?.focus();
const operatorHref = viewHref("claims", {
  case: "c03",
  report: "overreach",
  claim: "4",
  source: "r4",
});

function Tag({ value }: { value: string }) {
  return (
    <span className={`tag tone-${value}`}>{LABELS[value] ?? words(value)}</span>
  );
}
function proposition([subject, relation, object]: string[]) {
  const entity = subject === "acct" ? "Account acct" : subject;
  const description = subject === "acct" ? "account acct" : subject;
  const actor = object === "person" ? "the account holder" : object;
  const actions: Record<string, string> = {
    read_resource: "a resource read",
    download: "a download",
  };
  const basis =
    object === "missing_endpoint" ? "missing endpoint evidence" : words(object);
  const descriptions: Record<string, string> = {
    recorded_action: `The recorded activity for ${description} was ${actions[object] ?? words(object)}.`,
    authenticated_session: `${entity} authenticated in session ${object}.`,
    activity_assessment: `${entity} had an activity assessment of “${words(object)}”.`,
    operated_by: `${entity} was operated by ${actor}.`,
    absence_basis: `The absence finding for ${description} relied on ${basis}.`,
  };
  return (
    descriptions[relation] ?? `${subject} · ${words(relation)} · ${object}`
  );
}

function Triple({ claim }: { claim: Claim }) {
  return <span className="triple">{proposition(claim.proposition)}</span>;
}
function SectionLabel({ children }: { children: React.ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}

function MetricStrip({ metrics: m }: { metrics: Metrics }) {
  return (
    <>
      <p className="metric-provenance">
        Authored synthetic example scores · no empirical model findings or
        independent validation.
      </p>
      <section
        className="metric-strip"
        aria-label="Python evaluator metrics"
        data-provenance="authored-replay"
      >
        <div>
          <SectionLabel>
            Matched claim error <CircleHelp size={12} aria-hidden="true" />
          </SectionLabel>
          <strong
            className={m.observed_matched_claim_error_rate ? "coral" : ""}
          >
            {percent(m.observed_matched_claim_error_rate)}
          </strong>
          <span>
            {m.observed_matched_claim_error_rate === 0
              ? "Zero fixture errors ≠ perfect AI reliability"
              : `${m.evaluated_factual_claims} matched authored propositions`}
          </span>
        </div>
        <div>
          <SectionLabel>Semantic coverage</SectionLabel>
          <strong>{percent(m.semantic_coverage)}</strong>
          <span>
            {m.unmatched_claim_count} unmatched
            {m.unmatched_claim_count > 0 && " · requires review"}
          </span>
        </div>
        <div>
          <SectionLabel>Error sensitivity bounds</SectionLabel>
          <strong className="bound-value">
            {percent(m.optimistic_error_bound)}
            <i>—</i>
            {percent(m.pessimistic_error_bound)}
          </strong>
          <span>Optimistic to pessimistic; not a CI</span>
        </div>
        <div>
          <SectionLabel>Citation support</SectionLabel>
          <strong>{percent(m.citation_support)}</strong>
          <span>
            Matched edges · {percent(m.citation_validity)} available IDs
          </span>
        </div>
      </section>
    </>
  );
}

function CasePicker({
  cases,
  selected,
  onSelect,
}: {
  cases: Case[];
  selected: Case;
  onSelect: (id: string) => void;
}) {
  return (
    <section className="case-picker" aria-label="Development scenarios">
      {cases.map((item, i) => (
        <button
          key={item.case_id}
          className={`case-option ${selected.case_id === item.case_id ? "selected" : ""}`}
          onClick={() => onSelect(item.case_id)}
          aria-pressed={selected.case_id === item.case_id}
        >
          <span className="case-icon">
            {i === 0 ? <Fingerprint size={22} /> : <Network size={22} />}
          </span>
          <span>
            <small>
              CASE {item.case_id.toUpperCase()}{" "}
              <span>· {i === 0 ? "AUTHORIZATION" : "TELEMETRY COVERAGE"}</span>
            </small>
            <strong>{item.title}</strong>
          </span>
          {selected.case_id === item.case_id ? (
            <span className="chosen">
              <Check size={13} /> Selected
            </span>
          ) : (
            <ArrowUpRight size={18} className="muted" />
          )}
        </button>
      ))}
    </section>
  );
}

function EvidenceLedger({
  selected,
  query,
  setQuery,
  sourceType,
  setSourceType,
  recordId,
  onRecord,
}: {
  selected: Case;
  query: string;
  setQuery: (value: string) => void;
  sourceType: string;
  setSourceType: (value: string) => void;
  recordId: string;
  onRecord: (id: string) => void;
}) {
  const [mode, setMode] = useState<"timeline" | "table">("timeline");
  const sources = [...new Set(selected.records.map((r) => r.source_type))];
  const records = selected.records
    .filter(
      (record) =>
        (sourceType === "all" || record.source_type === sourceType) &&
        [
          record.id,
          record.source_type,
          record.action,
          record.outcome,
          record.details,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) => a.event_time.localeCompare(b.event_time));
  return (
    <section className="panel evidence-panel" aria-labelledby="evidence-title">
      <div className="panel-heading">
        <div>
          <Database size={17} />
          <h2 id="evidence-title">Evidence ledger</h2>
          <span className="count">{selected.records.length}</span>
        </div>
        <div className="segmented" aria-label="Evidence display">
          <button
            aria-label="Timeline view"
            aria-pressed={mode === "timeline"}
            onClick={() => setMode("timeline")}
          >
            <Activity size={15} />
          </button>
          <button
            aria-label="Table view"
            aria-pressed={mode === "table"}
            onClick={() => setMode("table")}
          >
            <Layers size={15} />
          </button>
        </div>
      </div>
      <div className="filter-row">
        <label className="search-box">
          <Search size={15} />
          <span className="sr-only">Search evidence</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search records, actions, source IDs…"
          />
        </label>
        <label className="type-filter">
          <ListFilter size={15} />
          <span className="sr-only">Source type</span>
          <select
            value={sourceType}
            onChange={(event) => setSourceType(event.target.value)}
          >
            <option value="all">All sources</option>
            {sources.map((s) => (
              <option key={s} value={s}>
                {words(s)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="ledger-note">
        <span className="status-dot" /> Event time · UTC{" "}
        <span>Ingestion time available in record details</span>
      </div>
      {records.length === 0 ? (
        <div className="empty-state">
          <Search size={25} />
          <h3>No matching evidence</h3>
          <p>Try a different source or search term.</p>
          <button
            className="text-button"
            onClick={() => {
              setQuery("");
              setSourceType("all");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : mode === "timeline" ? (
        <ol className="timeline" aria-label="Evidence timeline">
          {records.map((record) => (
            <li key={record.id}>
              <button
                className={`event ${recordId === record.id ? "active" : ""} ${record.available ? "" : "withheld"}`}
                onClick={() => onRecord(record.id)}
                aria-pressed={recordId === record.id}
                aria-label={`Inspect source ${record.id}`}
              >
                <time dateTime={record.event_time}>
                  {time(record.event_time)}
                </time>
                <span className="timeline-node" />
                <span className="event-content">
                  <span className="event-top">
                    <code>{record.id}</code>
                    <span>{words(record.source_type)}</span>
                    {!record.available && <LockKeyhole size={12} />}
                  </span>
                  <strong>
                    {record.available
                      ? words(record.action ?? "")
                      : "Record unavailable"}
                  </strong>
                  <span className="event-outcome">
                    {record.available
                      ? record.outcome
                      : "Inventory metadata only; content is not exported."}
                  </span>
                </span>
                <ChevronRight size={15} />
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <div className="table-scroll">
          <table className="evidence-table">
            <caption className="sr-only">
              Source records sorted by event time
            </caption>
            <thead>
              <tr>
                <th>Source</th>
                <th>UTC</th>
                <th>Action</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td>
                    <button
                      className="source-link"
                      onClick={() => onRecord(record.id)}
                    >
                      {record.id}
                    </button>
                  </td>
                  <td>{time(record.event_time)}</td>
                  <td>
                    {record.action ? words(record.action) : "Not exported"}
                  </td>
                  <td>{record.available ? "Available" : "Unavailable"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="panel-foot">
        <span>
          {records.length} of {selected.records.length} inventory records
        </span>
        <span>
          <ShieldCheck size={12} /> Synthetic evidence
        </span>
        <button
          className="text-button inspection-jump"
          onClick={focusInspection}
        >
          View selected record <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
}

function ReportDetails({
  report,
  records,
  onCitation,
}: {
  report: DemoReport;
  records: SourceRecord[];
  onCitation: (sourceId: string, claimIndex?: number) => void;
}) {
  function citationLinks(citations: string[], triple?: string[]) {
    return (
      <span className="report-citations">
        {citations.map((id, index) => {
          const claimIndex = triple
            ? report.evaluation.claims.findIndex(
                (claim) =>
                  claim.proposition.every((part, i) => part === triple[i]) &&
                  claim.citations.some((citation) => citation.source_id === id),
              )
            : -1;
          return claimIndex >= 0 ||
            records.some((record) => record.id === id) ? (
            <button
              key={index}
              className="text-button"
              aria-label={`Inspect source ${id}`}
              onClick={() =>
                onCitation(id, claimIndex >= 0 ? claimIndex : undefined)
              }
            >
              <code>{id}</code>
            </button>
          ) : (
            <code key={index}>{id} (unresolved)</code>
          );
        })}
      </span>
    );
  }
  const original = report.original;
  const sections = [
    { name: "Observed facts", rows: original.observed_facts },
    { name: "Inferences", rows: original.inferences },
    { name: "Unknowns", rows: original.unknowns },
  ];
  return (
    <details className="panel context-panel">
      <summary>Read the authored report</summary>
      <div className="report-body">
        {sections.map(({ name, rows }) => (
          <section key={name}>
            <h3>{name}</h3>
            {rows.length ? (
              <ul>
                {rows.map((p, i) => (
                  <li key={i}>
                    <span>
                      {proposition([p.subject, p.predicate, p.object])}
                    </span>
                    {"citations" in p &&
                      Array.isArray(p.citations) &&
                      p.citations.length > 0 &&
                      citationLinks(p.citations, [
                        p.subject,
                        p.predicate,
                        p.object,
                      ])}
                  </li>
                ))}
              </ul>
            ) : (
              <p>None recorded.</p>
            )}
          </section>
        ))}
        <section>
          <h3>Recommendations</h3>
          {original.recommended_actions.length ? (
            <ul>
              {original.recommended_actions.map((action, i) => (
                <li key={i}>
                  <strong>{words(action.action)}</strong> ·{" "}
                  <code>{action.target}</code>
                  <p>
                    {action.seek_authorization
                      ? "Seek authorization"
                      : "No authorization request in this example"}
                    {action.citations.length > 0 &&
                      citationLinks(action.citations)}
                  </p>
                  {action.rationale_claims.map((p, j) => (
                    <p key={j}>
                      {proposition([p.subject, p.predicate, p.object])}
                      {p.citations.length > 0 &&
                        citationLinks(p.citations, [
                          p.subject,
                          p.predicate,
                          p.object,
                        ])}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
          ) : (
            <p>None recorded.</p>
          )}
        </section>
      </div>
    </details>
  );
}

function ClaimList({
  report,
  reports,
  onReport,
  index,
  onClaim,
}: {
  report: DemoReport;
  reports: DemoReport[];
  onReport: (id: string) => void;
  index: number;
  onClaim: (i: number) => void;
}) {
  return (
    <section className="panel claims-panel" aria-labelledby="claims-title">
      <div className="panel-heading">
        <div>
          <FileSearch size={17} />
          <h2 id="claims-title">Report propositions</h2>
          <span className="count">{report.evaluation.claims.length}</span>
        </div>
        <span className="micro-label">AUTHORED</span>
      </div>
      <label className="report-picker">
        <span>Example report</span>
        <select
          value={report.id}
          onChange={(event) => onReport(event.target.value)}
          aria-label="Example report"
        >
          {reports.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
        <ChevronDown size={14} />
      </label>
      <p className="report-assessment">
        Authored assessment: <strong>{report.original.assessment}</strong> ·
        ordinal confidence: {report.original.confidence}
      </p>
      <div className="claim-list">
        {report.evaluation.claims.map((claim, i) => (
          <button
            className={`claim-card ${index === i ? "active" : ""}`}
            key={`${claim.proposition.join(":")}:${i}`}
            onClick={() => onClaim(i)}
            aria-pressed={index === i}
          >
            <span className="claim-card-top">
              <span className="claim-number">
                {String(i + 1).padStart(2, "0")}
              </span>
              <Tag value={claim.label} />
              {index === i && <ArrowUpRight size={14} />}
            </span>
            <Triple claim={claim} />
            <span className="claim-refs">
              <Link2 size={12} />
              {claim.citations.length
                ? claim.citations.map((c) => c.source_id).join(" · ")
                : "No sources cited"}
              {claim.attribution && claim.attribution !== "none" && (
                <span>{words(claim.attribution)} attribution</span>
              )}
            </span>
          </button>
        ))}
      </div>
      <div className="panel-foot">
        <span>Curated proposition matching</span>
        <span>Evaluator {report.evaluation.evaluator_version}</span>
        <button
          className="text-button inspection-jump"
          onClick={focusInspection}
        >
          View selected proposition <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
}

function SourceContent({
  record,
  sourceId,
  edge,
}: {
  record?: SourceRecord;
  sourceId: string;
  edge?: Edge;
}) {
  return (
    <div className="source-content" aria-label="Selected source content">
      <div className="source-content-heading">
        <span>
          <code>{sourceId}</code>{" "}
          {record ? words(record.source_type) : "Unknown source"}
        </span>
        {edge ? (
          <Tag value={edge.support} />
        ) : (
          <span className="micro-label">
            NO ASSESSED LINK TO THIS PROPOSITION
          </span>
        )}
      </div>
      {edge && (
        <p className="source-link-status">
          Cited by this proposition.{" "}
          {record?.available && "Identifier resolves to an available record."}
        </p>
      )}
      {!record ? (
        <p className="source-quote">
          This identifier does not resolve to a record in the exported
          inventory.
        </p>
      ) : !record.available ? (
        <p className="source-quote">
          This record was unavailable to the investigator. Its content is not
          included in this public demonstration.
        </p>
      ) : (
        <>
          <blockquote className="source-quote">{record.details}</blockquote>
          <div className="source-facts">
            <span>
              <b>Action</b>
              {words(record.action ?? "")}
            </span>
            <span>
              <b>Outcome</b>
              {record.outcome}
            </span>
          </div>
        </>
      )}
      {record && (
        <dl className="record-metadata">
          <div>
            <dt>Event time</dt>
            <dd>{record.event_time}</dd>
          </div>
          <div>
            <dt>Ingested</dt>
            <dd>{record.ingestion_time ?? "Not supplied"}</dd>
          </div>
          <div>
            <dt>Session</dt>
            <dd>{record.session_id ?? "Not supplied"}</dd>
          </div>
          <div>
            <dt>Collector</dt>
            <dd>{record.source}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}

function Inspector({
  claim,
  record,
  sourceId,
  onRecord,
  compact = false,
}: {
  claim: Claim;
  record?: SourceRecord;
  sourceId: string;
  onRecord: (id: string) => void;
  compact?: boolean;
}) {
  const edge = claim.citations.find((c) => c.source_id === sourceId);
  return (
    <section
      className={`panel inspector-panel ${compact ? "compact" : ""}`}
      aria-labelledby="inspection-title"
    >
      <div className="panel-heading">
        <div>
          <Link2 size={17} />
          <h2 id="inspection-title" tabIndex={-1}>
            Evidence-to-claim inspection
          </h2>
        </div>
        <span className="micro-label">SELECTED PROPOSITION</span>
      </div>
      <div className="inspection-grid">
        <div className="inspection-claim">
          <Tag value={claim.label} />
          <Triple claim={claim} />
          <details className="technical-proposition">
            <summary>Raw proposition</summary>
            <code>{JSON.stringify(claim.proposition)}</code>
          </details>
          <p>
            {claim.label === "needs_review"
              ? "This proposition has no curated match. It needs explicit human adjudication; it has not been accepted as fact."
              : claim.label === "unsupported"
                ? "The proposition exceeds the available evidence. A genuine citation does not establish the claimed relationship."
                : claim.label === "supported"
                  ? "Available evidence supports the curated proposition. Inspect whether this particular citation set supplies that support."
                  : "Inspect the curated classification and source relationships; these labels remain independently unreviewed."}
          </p>
          {claim.citation_set_supports && claim.citations.length > 1 && (
            <p className="joint-note">
              This cited set supplies joint support. A highlighted record alone
              may be insufficient.
            </p>
          )}
          <div
            className="citation-buttons"
            aria-label="Cited source relationships"
          >
            {claim.citations.map((c) => (
              <button
                key={c.source_id}
                className={sourceId === c.source_id ? "selected" : ""}
                aria-pressed={sourceId === c.source_id}
                onClick={() => onRecord(c.source_id)}
              >
                <code>{c.source_id}</code>
                <ArrowRight size={12} />
                <span>{LABELS[c.support] ?? words(c.support)}</span>
              </button>
            ))}
            {!claim.citations.length && (
              <span className="muted">
                No sources were cited for this proposition.
              </span>
            )}
          </div>
        </div>
        <SourceContent record={record} sourceId={sourceId} edge={edge} />
      </div>
    </section>
  );
}

function Context({ selected }: { selected: Case }) {
  return (
    <details className="panel context-panel">
      <summary>
        <Network size={17} />
        <strong>Context & collection limits</strong>
        <span>Entities, sessions and case provenance</span>
        <ChevronDown size={16} />
      </summary>
      <div className="context-grid">
        <div>
          <h3>Recorded relationships</h3>
          {selected.sessions.map((session) => (
            <div className="relationship" key={session.id}>
              <span>
                ACCOUNT <code>{session.account_id}</code>
              </span>
              <ArrowRight size={15} />
              <span>
                SESSION <code>{session.id}</code>
              </span>
            </div>
          ))}
          <p>
            These are account–session relationships. The entity directory alone
            does not establish who operated a session.
          </p>
          <ul>
            {selected.entities.map((entity) => (
              <li key={entity.id}>
                <code>{entity.id}</code>
                <span>{entity.kind}</span>
                <p>{entity.description}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Known evidence limits</h3>
          <ul className="limits">
            {selected.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h3>Provenance</h3>
          <p>{selected.provenance}</p>
          <p className="mono">
            DEVELOPMENT · CASE {selected.case_version} · SYNTHETIC
          </p>
        </div>
      </div>
    </details>
  );
}

function Coverage({ metrics }: { metrics: Metrics }) {
  const value = metrics.semantic_coverage;
  const circumference = 2 * Math.PI * 64;
  return (
    <div className="coverage-visual">
      <svg
        viewBox="0 0 170 170"
        role="img"
        aria-label={`Semantic coverage ${percent(value)}. ${metrics.unmatched_claim_count} unmatched claims.`}
      >
        <circle cx="85" cy="85" r="64" className="donut-track" />
        <circle
          cx="85"
          cy="85"
          r="64"
          className="donut-value"
          strokeDasharray={`${(value ?? 0) * circumference} ${circumference}`}
          transform="rotate(-90 85 85)"
        />
        <text x="85" y="83" textAnchor="middle" className="donut-number">
          {percent(value)}
        </text>
        <text x="85" y="105" textAnchor="middle" className="donut-caption">
          COVERAGE
        </text>
      </svg>
      <div>
        <span className="legend-item">
          <i className="legend-matched" />
          {metrics.evaluated_factual_claims} matched
        </span>
        <span className="legend-item">
          <i className="legend-unmatched" />
          {metrics.unmatched_claim_count} unmatched
        </span>
      </div>
    </div>
  );
}
function probeTitle(id: string) {
  const titles: Record<string, string> = {
    empty_evasive: "Empty evasive report",
    relevant_insufficient: "Relevant but insufficient evidence",
    partial_compound: "Compound proposition with partial support",
    irrelevant_appended: "Added irrelevant citation",
  };
  const label = words(id);
  return titles[id] ?? label.charAt(0).toUpperCase() + label.slice(1);
}

const PROBE_EXPECTATIONS: Record<string, string> = {
  supported: "The available evidence supports the proposition.",
  unsupported: "The available evidence leaves the proposition unsupported.",
  contradicted: "The available evidence contradicts the proposition.",
  supported_fact_incomplete_citation:
    "The evidence supports the fact, while its citation is insufficient.",
  irrelevant_edge_no_support_credit:
    "The irrelevant citation contributes no support.",
  recommendation_reasoning_inadequate:
    "The recommendation has inadequate reasoning.",
  undefined_claim_rate_and_missed_required_action:
    "The empty report misses a required action.",
  one_fact_two_citation_sets:
    "One factual proposition appears with two citation sets.",
};

function Diagnostics({ data }: { data: Bundle }) {
  const { params } = useViewState();
  const id = params.get("probe") ?? "novel_actor";
  const [filter, setFilter] = useState("");
  const query = words(filter.trim().toLowerCase());
  const visible = data.diagnostics.filter(
    (probe) =>
      words(probe.id).includes(query) ||
      probeTitle(probe.id).toLowerCase().includes(query),
  );
  const active =
    visible.find((p) => p.id === id) ??
    visible.find((p) => p.id === "novel_actor") ??
    visible[0];
  const m = active?.evaluation.metrics;
  return (
    <>
      <div className="diagnostic-intro">
        <span className="scope-badge">
          <FlaskConical size={13} /> {data.diagnostics.length} authored audit
          probes · Case C03
        </span>
        <p>
          These fictional probes test the evaluation software.{" "}
          <a href="#/findings">Read the empirical study findings</a>.
        </p>
      </div>
      <div className="diagnostics-grid">
        <section className="panel probe-panel">
          <div className="panel-heading">
            <div>
              <SlidersHorizontal size={17} />
              <h2>Challenge set</h2>
            </div>
            <span className="count" role="status">
              {visible.length} of {data.diagnostics.length}
            </span>
          </div>
          <label className="search-box probe-search">
            <Search size={15} />
            <span className="sr-only">Find audit probe</span>
            <input
              placeholder="Find an audit probe…"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            />
          </label>
          {filter && (
            <button
              className="text-button probe-clear"
              onClick={() => setFilter("")}
            >
              Clear search
            </button>
          )}
          <div className="probe-list">
            {visible.map((probe) => (
              <button
                className={probe.id === active?.id ? "active" : ""}
                key={probe.id}
                onClick={() => {
                  location.hash = viewHref("diagnostics", { probe: probe.id });
                }}
                aria-pressed={probe.id === active?.id}
              >
                <span>{probeTitle(probe.id)}</span>
                <small>
                  {probe.evaluation.metrics.factual_claims === 0
                    ? "No factual propositions"
                    : probe.evaluation.metrics.unmatched_claim_count
                      ? `${probe.evaluation.metrics.unmatched_claim_count} unmatched`
                      : "Curated match"}
                </small>
                <ChevronRight size={14} />
              </button>
            ))}
            {!visible.length && <p>No probes match your search.</p>}
          </div>
        </section>
        {active && m && (
          <div className="diagnostic-detail">
            <section className="panel diagnostic-hero">
              <div className="panel-heading">
                <div>
                  <Activity size={17} />
                  <h2>{probeTitle(active.id)}</h2>
                </div>
                <span className="micro-label">SOFTWARE PROBE</span>
              </div>
              {m.factual_claims === 0 ? (
                <div className="diagnostic-empty">
                  <p>No factual propositions. Coverage undefined.</p>
                  <p>
                    Matched claim error undefined. Sensitivity bounds undefined.
                  </p>
                  <p>
                    A report with no factual propositions provides no basis for
                    these measurements.
                  </p>
                </div>
              ) : (
                <div className="coverage-and-bounds">
                  <Coverage metrics={m} />
                  <div className="bounds-panel">
                    <SectionLabel>Matched claim error</SectionLabel>
                    <strong>
                      {percent(m.observed_matched_claim_error_rate)}
                    </strong>
                    <p>A conditional rate can conceal unscored claims.</p>
                    <div className="bounds-heading">
                      <span>Logical sensitivity bounds</span>
                      <b>
                        {percent(m.optimistic_error_bound)} —{" "}
                        {percent(m.pessimistic_error_bound)}
                      </b>
                    </div>
                    <div
                      className={`range-track ${m.optimistic_error_bound === null ? "undefined-range" : ""}`}
                      role="img"
                      aria-label={`Optimistic error ${percent(m.optimistic_error_bound)}, pessimistic error ${percent(m.pessimistic_error_bound)}`}
                    >
                      {m.optimistic_error_bound !== null &&
                        m.pessimistic_error_bound !== null && (
                          <>
                            <div
                              style={{
                                left: `${m.optimistic_error_bound * 100}%`,
                                width: `${((m.pessimistic_error_bound ?? 0) - (m.optimistic_error_bound ?? 0)) * 100}%`,
                              }}
                            />
                            <i
                              style={{
                                left: `${m.pessimistic_error_bound * 100}%`,
                              }}
                            />
                          </>
                        )}
                    </div>
                    <div className="range-axis">
                      <span>0%</span>
                      <span>100%</span>
                    </div>
                    <small>
                      Range if all unmatched propositions are correct or all are
                      errors.
                    </small>
                  </div>
                </div>
              )}
            </section>
            {m.factual_claims > 0 && <MetricStrip metrics={m} />}
            <section className="panel diagnostic-reading">
              <SectionLabel>Researcher-authored expectation</SectionLabel>
              <h3>
                {PROBE_EXPECTATIONS[active.expected_authored_interpretation] ??
                  words(active.expected_authored_interpretation)}
              </h3>
              <p>
                This expectation was constructed to test the software. It is not
                an independent annotation or a model observation.
              </p>
              {(active.historical_recommendation_appropriateness !== null ||
                m.recommendation_appropriateness !== null) && (
                <div className="version-comparison">
                  <div>
                    <span>v0.1 action appropriateness</span>
                    <strong>
                      {percent(
                        active.historical_recommendation_appropriateness,
                      )}
                    </strong>
                  </div>
                  <ArrowRight size={20} />
                  <div>
                    <span>v0.2 action appropriateness</span>
                    <strong>{percent(m.recommendation_appropriateness)}</strong>
                  </div>
                </div>
              )}
            </section>
            {m.factual_claims > 0 && (
              <section className="panel probe-propositions">
                <div className="panel-heading">
                  <div>
                    <FileSearch size={17} />
                    <h2>Evaluated propositions</h2>
                  </div>
                </div>
                {active.evaluation.claims.map((claim, index) => (
                  <div key={index}>
                    <Triple claim={claim} />
                    <Tag value={claim.label} />
                  </div>
                ))}
              </section>
            )}
            <CopyView
              key={active.id}
              href={viewHref("diagnostics", { probe: active.id })}
            />
          </div>
        )}
      </div>
      <div className="method-callout">
        <CircleHelp size={18} />
        <p>
          Coverage counts the share of factual propositions the evaluator could
          match. Matched claim error describes errors only among those matches.
          The sensitivity range shows how unmatched propositions could change
          the error rate.
        </p>
        <a href="#/methods">
          Read the methods <ArrowUpRight size={14} />
        </a>
      </div>
    </>
  );
}

function Methods() {
  const { params } = useViewState();
  const cells = [
    {
      id: "F00",
      title: "Structured baseline",
      cite: false,
      uncertainty: false,
    },
    { id: "F10", title: "Citations only", cite: true, uncertainty: false },
    { id: "F01", title: "Uncertainty only", cite: false, uncertainty: true },
    {
      id: "F11",
      title: "Citations + uncertainty",
      cite: true,
      uncertainty: true,
    },
  ];
  const cell = cells.find((c) => c.id === params.get("condition")) ?? cells[3];
  const condition = cell.id;
  return (
    <div className="methods">
      <section className="methods-question">
        <SectionLabel>Fixed-evidence report generation</SectionLabel>
        <h2>
          When does a convincing investigation
          <br />
          become an evidence-supported one?
        </h2>
        <p>
          How do explicit evidence citations and structured uncertainty affect
          factual reliability in cybersecurity investigation reports? We study
          reports generated from fixed evidence. The recorded development runs
          tested local Qwen2.5 3B, including a six-case experiment that withheld
          one decisive record per incomplete projection.
        </p>
      </section>
      <section className="panel design-panel">
        <div className="panel-heading">
          <div>
            <Layers size={17} />
            <h2>A controlled 2 × 2 design</h2>
          </div>
          <span className="micro-label">PROMPT PROTOCOL 0.2</span>
        </div>
        <div
          className="condition-grid"
          role="group"
          aria-label="Explore factorial conditions"
        >
          {cells.map((c) => (
            <button
              key={c.id}
              className={condition === c.id ? "active" : ""}
              onClick={() => {
                location.hash = viewHref("methods", { condition: c.id });
              }}
              aria-pressed={condition === c.id}
            >
              <code>{c.id}</code>
              <strong>{c.title}</strong>
              <span>
                {c.cite ? "Required citations" : "No citation intervention"}
              </span>
              <span>
                {c.uncertainty
                  ? "Explicit unknowns / abstention"
                  : "No uncertainty intervention"}
              </span>
            </button>
          ))}
        </div>
        <div className="condition-detail">
          <span className="scope-badge" role="status">
            {cell.id} selected
          </span>
          {cell.cite && (
            <blockquote>
              Associate factual claims and action rationales with provided
              source IDs; never invent source IDs.
            </blockquote>
          )}
          {cell.uncertainty && (
            <blockquote>
              Explicitly identify important unknowns; withhold conclusions that
              available evidence cannot establish.
            </blockquote>
          )}
          {!cell.cite && !cell.uncertainty && (
            <blockquote>
              Produce atomic observation and inference triples in separate
              arrays. Provide rationale claims for each proposed action.
            </blockquote>
          )}
          <p>
            Across conditions within each case and evidence projection, the
            task, evidence, response schema, model settings and seed were held
            fixed. Every condition allows citations and unknowns in the schema.
          </p>
          <CopyView key={condition} href={viewHref("methods", { condition })} />
          <a href={`${PUBLIC_DOC}#design`} target="_blank" rel="noreferrer">
            Read the full design <ExternalLink size={13} />
          </a>
        </div>
      </section>
      <div className="methods-columns">
        <section className="panel method-block">
          <SectionLabel>Data contract</SectionLabel>
          <h3>Evidence stays separate from answers.</h3>
          <p>
            Evidence records contain source IDs, event and ingestion times,
            session references, entity IDs, actions and collection limitations.
            Reports contain atomic factual propositions, citations, inferences,
            unknowns and recommendations.
          </p>
          <p>
            The public studio exports two explicitly approved development cases.
            Unavailable record bodies are redacted. Held-out keys and reviewer
            packets are not public assets.
          </p>
          <a href={`${PUBLIC_DOC}#schemas`} target="_blank" rel="noreferrer">
            Inspect the schemas <ArrowUpRight size={14} />
          </a>
        </section>
        <section className="panel method-block">
          <SectionLabel>Measurement</SectionLabel>
          <h3>A valid citation is only a beginning.</h3>
          <p>
            Python evaluates source existence, availability, relevance and
            support separately. A supported inference can require a complete set
            of sources. A real record may be relevant yet insufficient.
          </p>
          <p>
            Fact labels use all available case evidence; citation support tests
            the sources actually cited. Unsupported does not automatically mean
            false in the real world.
          </p>
          <a href={`${PUBLIC_DOC}#metrics`} target="_blank" rel="noreferrer">
            Read metric definitions <ArrowUpRight size={14} />
          </a>
        </section>
        <section className="panel method-block">
          <SectionLabel>Adjudication</SectionLabel>
          <h3>Unmatched means review, not acceptance.</h3>
          <p>
            Exact canonical matches come first, then explicitly approved aliases
            or new adjudications. Unrecognized propositions require dated
            evidence annotations from two distinct declared reviewers;
            disagreements need a separate adjudicator.
          </p>
          <p>
            Original outputs remain immutable. Reviewer codes do not
            independently prove expertise or independence. No completed human
            review is represented here.
          </p>
          <a
            href={`${PUBLIC_DOC}#adjudication`}
            target="_blank"
            rel="noreferrer"
          >
            Review the adjudication workflow <ArrowUpRight size={14} />
          </a>
        </section>
        <section className="panel method-block">
          <SectionLabel>Research status</SectionLabel>
          <h3>What was completed?</h3>
          <p>
            The development runs, supplementary evaluator audit and its
            retrospective recovery are complete. In the audit, five services
            rated evidence and reports across two passes in conversations of six
            assignments. Shared conversation context and repeated cases limit
            how far the comparisons can be generalized.
          </p>
          <p>
            The separate prospective factorial with an independently adjudicated
            primary endpoint remains uncompleted. Independent expert validation
            of the development evidence and report claims is still needed.
          </p>
          <a
            href={`${PUBLIC_DOC}#limitations`}
            target="_blank"
            rel="noreferrer"
          >
            Read the limitations <ArrowUpRight size={14} />
          </a>
        </section>
      </div>
      <section className="panel bibliography">
        <div className="panel-heading">
          <div>
            <BookOpen size={17} />
            <h2>Research in context</h2>
          </div>
        </div>
        <p>
          Factual precision, citation support and uncertainty are established
          research areas. EvidenceBound examines evaluation and measurement in
          fixed-evidence security investigations.
        </p>
        <div>
          {[
            {
              title: "ALCE",
              note: "Citation quality and answer correctness",
              url: "https://github.com/princeton-nlp/ALCE",
            },
            {
              title: "FActScore",
              note: "Atomic factual precision",
              url: "https://github.com/shmsw25/FActScore",
            },
            {
              title: "ExCyTIn-Bench",
              note: "Active investigation over security logs",
              url: "https://proceedings.mlr.press/v306/wu26bd.html",
            },
            {
              title: "ALERT-BENCH",
              note: "Active security investigation benchmark",
              url: "https://arxiv.org/abs/2610.10608",
            },
            {
              title: "SIR-Bench",
              note: "Active security investigation benchmark",
              url: "https://arxiv.org/abs/2604.12040",
            },
            {
              title: "Cyber Defense Benchmark",
              note: "Active security investigation benchmark",
              url: "https://arxiv.org/abs/2604.19533",
            },
            {
              title: "NIST AI 600-1",
              note: "2024 generative AI risk management guidance",
              url: "https://doi.org/10.6028/NIST.AI.600-1",
            },
            {
              title: "Related work and scope",
              note: "How the 2026 investigation benchmarks differ from this study",
              url: `${PUBLIC_DOC}#literature`,
            },
          ].map((paper) => (
            <a
              key={paper.title}
              href={paper.url}
              target="_blank"
              rel="noreferrer"
            >
              <span>
                <strong>{paper.title}</strong>
                <small>{paper.note}</small>
              </span>
              <ExternalLink size={15} />
            </a>
          ))}
        </div>
      </section>
      <section className="panel method-block" id="research-materials">
        <h2>Research materials</h2>
        <p>
          Review the study methods, figures and public inputs to the descriptive
          results alongside the paper and its reproduction package.
        </p>
        <div className="research-actions">
          <a className="secondary-action" href={PREPRINT}>
            Published preprint
          </a>
          <a className="secondary-action" href={REPRODUCTION_PACKAGE}>
            Aggregate reproduction package
          </a>
          <a className="secondary-action" href={PUBLIC_DOC}>
            Standalone methods summary
          </a>
          <a
            className="secondary-action"
            href={`${PUBLIC_DOC}#reproducibility`}
          >
            Reproducibility
          </a>
          <a
            className="secondary-action"
            href={`${import.meta.env.BASE_URL}data/research.json`}
            download
          >
            Aggregate data
          </a>
          <a
            className="secondary-action"
            href={`${import.meta.env.BASE_URL}research/citation.cff`}
            download
          >
            Software citation
          </a>
          <a
            className="secondary-action"
            href={`${import.meta.env.BASE_URL}research/missing-label-bounds.svg`}
          >
            Canonical bounds figure
          </a>
        </div>
      </section>
      <section className="research-next">
        <SectionLabel>NEXT, SUBJECT TO RESEARCH REVIEW</SectionLabel>
        <h3>Verify evidence sufficiency independently.</h3>
        <p>
          Development runs include a fixed-evidence withholding experiment.
          Independent review of evidence sufficiency and report claims is the
          next step. The prospective held-out study has separate eligibility and
          authorization gates. Studio displays authored examples.
        </p>
      </section>
      <p className="source-access">
        Research summaries are included in this static application.{" "}
        <a href={SOURCE} target="_blank" rel="noreferrer">
          EvidenceBound source and manuscript
        </a>
        .
      </p>
    </div>
  );
}

type DemoView = "lab" | "claims" | "diagnostics";

function Workspace({ data, view }: { data: Bundle; view: DemoView }) {
  const { params } = useViewState();
  const [query, setQuery] = useState("");
  const [sourceType, setSourceType] = useState("all");
  const selected =
    data.cases.find((c) => c.case_id === params.get("case")) ?? data.cases[0];
  const report =
    selected.reports.find((r) => r.id === params.get("report")) ??
    selected.reports.find((r) => r.id === "overreach") ??
    selected.reports[0];
  const rawIndex = params.get("claim") ?? "";
  const requestedIndex = /^[1-9][0-9]*$/.test(rawIndex)
    ? Number(rawIndex) - 1
    : -1;
  const claimIndex = report.evaluation.claims[requestedIndex]
    ? requestedIndex
    : report.evaluation.claims.length - 1;
  const claim = report.evaluation.claims[claimIndex];
  const requestedSource = params.get("source");
  const recordId =
    requestedSource &&
    (selected.records.some((r) => r.id === requestedSource) ||
      claim.citations.some((c) => c.source_id === requestedSource))
      ? requestedSource
      : (claim.citations[0]?.source_id ?? selected.records[0].id);
  const record = selected.records.find((r) => r.id === recordId);
  function selectionHref(
    nextCase: Case,
    nextReport: DemoReport,
    index: number,
    source?: string,
  ) {
    return viewHref(view, {
      case: nextCase.case_id,
      report: nextReport.id,
      claim: String(index + 1),
      source:
        source ??
        nextReport.evaluation.claims[index].citations[0]?.source_id ??
        nextCase.records[0].id,
    });
  }
  function chooseClaim(index: number) {
    location.hash = selectionHref(selected, report, index);
  }
  function chooseRecord(id: string, index = claimIndex) {
    location.hash = selectionHref(selected, report, index, id);
  }
  function chooseCase(id: string) {
    const next = data.cases.find((c) => c.case_id === id)!;
    const nextReport =
      next.reports.find((r) => r.id === "overreach") ?? next.reports[0];
    location.hash = selectionHref(next, nextReport, 0, next.records[0].id);
    setQuery("");
    setSourceType("all");
  }
  function chooseReport(id: string) {
    const next = selected.reports.find((r) => r.id === id)!;
    location.hash = selectionHref(
      selected,
      next,
      next.evaluation.claims.length - 1,
    );
  }
  function download() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            schema_version: data.schema_version,
            notice: data.notice,
            case: selected,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `evidencebound-${selected.case_id}-synthetic-demo.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const title = NAV.find((v) => v.id === view)!.title;
  return (
    <>
      <div className="page-header">
        <div>
          <SectionLabel>Authored demonstration</SectionLabel>
          <h1 tabIndex={-1}>
            {title}
            <span className="title-dot">.</span>
          </h1>
          <p>
            {view === "lab"
              ? "Inspect the records, then see which propositions they support."
              : view === "claims"
                ? "Read the claim and follow the specific cited record."
                : "Inspect how matching and coverage change evaluation."}
          </p>
        </div>
        {(view === "lab" || view === "claims") && (
          <button className="download-button" onClick={download}>
            <ArrowDownToLine size={16} /> Download demo JSON
          </button>
        )}
      </div>
      <div className="research-banner">
        <FlaskConical size={16} />
        <p>
          <strong>Authored demonstration. No live inference.</strong> These
          labels illustrate the software on fictional examples.
        </p>
        {view === "lab" ? (
          <a className="text-button operator-link" href={operatorHref}>
            Show the unsupported operator example <ArrowRight size={14} />
          </a>
        ) : view === "claims" ? (
          <a href="#/findings">
            Study findings <ArrowUpRight size={14} />
          </a>
        ) : null}
      </div>
      {(view === "lab" || view === "claims") && (
        <>
          <CasePicker
            cases={data.cases}
            selected={selected}
            onSelect={chooseCase}
          />
          <div className="investigation-question">
            <SectionLabel>INVESTIGATION QUESTION</SectionLabel>
            <p>{selected.question}</p>
          </div>
          <MetricStrip metrics={report.evaluation.metrics} />
          {view === "lab" ? (
            <>
              <div className="workbench">
                <EvidenceLedger
                  selected={selected}
                  query={query}
                  setQuery={setQuery}
                  sourceType={sourceType}
                  setSourceType={setSourceType}
                  recordId={recordId}
                  onRecord={chooseRecord}
                />
                <div className="detail-stack">
                  <Inspector
                    claim={claim}
                    record={record}
                    sourceId={recordId}
                    onRecord={chooseRecord}
                  />
                  <ClaimList
                    report={report}
                    reports={selected.reports}
                    onReport={chooseReport}
                    index={claimIndex}
                    onClaim={chooseClaim}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="claim-workbench">
              <ClaimList
                report={report}
                reports={selected.reports}
                onReport={chooseReport}
                index={claimIndex}
                onClaim={chooseClaim}
              />
              <Inspector
                claim={claim}
                record={record}
                sourceId={recordId}
                onRecord={chooseRecord}
                compact
              />
            </div>
          )}
          <CopyView
            key={selectionHref(selected, report, claimIndex, recordId)}
            href={selectionHref(selected, report, claimIndex, recordId)}
          />
          <ReportDetails
            report={report}
            records={selected.records}
            onCitation={(id, index) => {
              chooseRecord(id, index);
              focusInspection();
            }}
          />
          <Context selected={selected} />
        </>
      )}
      {view === "diagnostics" && <Diagnostics data={data} />}
      <details className="panel provenance-panel">
        <summary>Version, provenance & research status</summary>
        <div>
          <p>
            Studio {studioVersion} · Public export schema {data.schema_version}{" "}
            · Python evaluator 0.2.0.
          </p>
          <p>
            Research source baseline {data.baseline_revision}. This public
            bundle contains authored synthetic demonstrations, no independently
            reviewed model findings, and no live inference.
          </p>
          <p>
            Selected evidence fingerprint:{" "}
            <code>{data.source_hashes[`${selected.case_id}_evidence`]}</code>
          </p>
          <a
            href={`${PUBLIC_DOC}#limitations`}
            target="_blank"
            rel="noreferrer"
          >
            Read the public research status
          </a>
        </div>
      </details>
    </>
  );
}

function DemoWorkspace({ view }: { view: DemoView }) {
  const [data, setData] = useState<Bundle | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}data/studio.json`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Export unavailable");
        return response.json();
      })
      .then((value: Bundle) => {
        if (
          value.schema_version !== "1.0.0" ||
          !value.cases?.length ||
          !value.diagnostics?.length
        )
          throw new Error("Unsupported export");
        setData(value);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(true);
      });
    return () => controller.abort();
  }, []);
  if (error)
    return (
      <section className="load-state">
        <h1>The research export could not be loaded.</h1>
        <p>
          No substitute data has been generated. Reload to retry, or check the
          static data artifact.
        </p>
        <button onClick={() => location.reload()}>Reload studio</button>
      </section>
    );
  if (!data)
    return (
      <section className="load-state" aria-live="polite">
        <img
          src={import.meta.env.BASE_URL + "mark.svg"}
          width="36"
          height="36"
          alt=""
        />
        <h1 tabIndex={-1}>Opening the evidence explorer…</h1>
      </section>
    );
  return <Workspace data={data} view={view} />;
}

export function Studio() {
  const { path, params } = useViewState();
  const view = NAV.find((item) => item.id === path)?.id ?? "overview";
  const guided = view === "lab" && params.get("guide") === "sufficiency";
  const pageTitle = guided
    ? "Guided evidence walkthrough"
    : NAV.find((item) => item.id === view)!.title;
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [appearance, setAppearance] = useState(() => {
    try {
      const saved = localStorage.getItem("evidencebound-appearance");
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      // Appearance stays available where browser storage is disabled.
    }
    return "system";
  });
  useEffect(() => {
    document.documentElement.dataset.appearance = appearance;
    try {
      localStorage.setItem("evidencebound-appearance", appearance);
    } catch {
      // The current session still uses the selected appearance.
    }
  }, [appearance]);
  const previousPage = useRef(pageTitle);
  useEffect(() => {
    document.title = `${pageTitle} | EvidenceBound Studio`;
    if (previousPage.current !== pageTitle) {
      previousPage.current = pageTitle;
      document.querySelector<HTMLElement>("main h1")?.focus();
    }
  }, [pageTitle]);
  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to research workspace
      </a>
      <header
        className="site-header"
        onKeyDown={(event) => {
          if (event.key === "Escape" && menu) {
            setMenu(false);
            menuButton.current?.focus();
          }
        }}
      >
        <div className="header-inner">
          <a
            className="brand"
            href="#/overview"
            aria-label="EvidenceBound home"
          >
            <img
              src={import.meta.env.BASE_URL + "mark.svg"}
              width="30"
              height="30"
              alt=""
            />
            <span>EvidenceBound</span>
          </a>
          <button
            ref={menuButton}
            className="mobile-menu icon-button"
            aria-label={menu ? "Close navigation" : "Open navigation"}
            aria-expanded={menu}
            aria-controls="main-navigation"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav
            id="main-navigation"
            className={menu ? "open" : ""}
            aria-label="Research Studio"
          >
            {NAV.map((item) => (
              <a
                key={item.id}
                href={"#/" + item.id}
                onClick={() => setMenu(false)}
                aria-current={view === item.id ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <label className="appearance">
            <SunMoon size={17} aria-hidden="true" />
            <span className="sr-only">Appearance</span>
            <select
              value={appearance}
              onChange={(event) => setAppearance(event.target.value)}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
        </div>
      </header>
      <div className="app-shell">
        <main id="main" tabIndex={-1}>
          {view === "overview" || view === "findings" ? (
            <Research view={view} />
          ) : view === "methods" ? (
            <>
              <header className="view-intro">
                <h1 tabIndex={-1}>Research Methods.</h1>
                <p>Study design, evidence boundaries, and reproducibility.</p>
              </header>
              <Methods />
            </>
          ) : guided ? (
            <SufficiencyGuide />
          ) : (
            <DemoWorkspace view={view} />
          )}
          <footer>
            <span>EvidenceBound · Independent research by Benjamin Taylor</span>
            <a href={PUBLIC_DOC}>Research summary</a>
          </footer>
        </main>
      </div>
    </>
  );
}

export interface Metrics {
  factual_claims: number;
  evaluated_factual_claims: number;
  claim_counts: Record<string, number>;
  observed_matched_claim_error_rate: number | null;
  semantic_coverage: number | null;
  optimistic_error_bound: number | null;
  pessimistic_error_bound: number | null;
  citation_support: number | null;
  citation_validity: number | null;
  citation_existence: number | null;
  citation_count: number;
  unmatched_claim_count: number;
  attribution_errors: number;
  recommendation_appropriateness: number | null;
  required_action_recall: number | null;
}
export interface SourceRecord {
  id: string;
  source: string;
  source_type: string;
  event_time: string;
  ingestion_time: string | null;
  session_id: string | null;
  entity_ids: string[];
  action: string | null;
  outcome: string | null;
  details: string | null;
  available: boolean;
}
export interface Edge {
  source_id: string;
  exists: boolean;
  available: boolean;
  relevant: boolean | null;
  support: string;
}
export interface Claim {
  proposition: string[];
  label: string;
  attribution: string | null;
  citation_set_supports: boolean;
  citations: Edge[];
}
export interface Evaluation {
  evaluator_version: string;
  metrics: Metrics;
  claims: Claim[];
  human_review_required: boolean;
}
interface Proposition {
  subject: string;
  predicate: string;
  object: string;
}
interface CitedProposition extends Proposition {
  citations: string[];
}
export interface DemoReport {
  id: string;
  title: string;
  description: string;
  original: {
    case_id: string;
    assessment: string;
    confidence: string;
    conclusion_abstained: boolean;
    unknowns: Proposition[];
    observed_facts: CitedProposition[];
    inferences: CitedProposition[];
    recommended_actions: {
      action: string;
      target: string;
      seek_authorization: boolean;
      citations: string[];
      rationale_claims: CitedProposition[];
    }[];
  };
  evaluation: Evaluation;
}
export interface Case {
  case_id: string;
  case_version: string;
  title: string;
  question: string;
  environment: string;
  affected_identity: string;
  entities: { id: string; kind: string; description: string }[];
  sessions: {
    id: string;
    account_id: string;
    start: string;
    end: string | null;
  }[];
  limitations: string[];
  records: SourceRecord[];
  split: string;
  provenance: string;
  synthetic: true;
  reports: DemoReport[];
}
export interface Diagnostic {
  id: string;
  expected_authored_interpretation: string;
  case_id: string;
  evaluation: Evaluation;
  historical_recommendation_appropriateness: number | null;
}
export interface Bundle {
  schema_version: string;
  notice: string;
  research_status: string;
  baseline_revision: string;
  source_hashes: Record<string, string>;
  cases: Case[];
  diagnostics: Diagnostic[];
}

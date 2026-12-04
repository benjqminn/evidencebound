import { ArrowRight } from "lucide-react";
import { CopyView, useViewState, viewHref } from "./viewState";

const href = (state: string) =>
  viewHref("lab", { guide: "sufficiency", state });

export function SufficiencyGuide() {
  const { params } = useViewState();
  const complete = params.get("state") === "complete";
  const state = complete ? "complete" : "incomplete";
  return (
    <div className="sufficiency-guide">
      <header className="view-intro">
        <span className="section-kicker">Authored fictional walkthrough</span>
        <h1 tabIndex={-1}>When is a citation enough?</h1>
        <p>
          Did the access service finish revoking the session before 10:05 UTC?
        </p>
        <p>
          This walkthrough uses fixed examples. Changing the evidence runs no
          model.
        </p>
      </header>
      <div className="panel guide-panel">
        <div
          className="layer-controls"
          role="group"
          aria-label="Evidence available"
        >
          <button
            aria-pressed={!complete}
            onClick={() => {
              location.hash = href("incomplete");
            }}
          >
            Incomplete evidence
          </button>
          <button
            aria-pressed={complete}
            onClick={() => {
              location.hash = href("complete");
            }}
          >
            Complete evidence
          </button>
        </div>
        <div className="guide-grid">
          <section aria-labelledby="guide-records">
            <h2 id="guide-records">Available records</h2>
            <dl className="guide-records">
              <div>
                <dt>
                  <code>request-01</code> · 10:01 UTC
                </dt>
                <dd>
                  The access service accepted a request to revoke session S-41.
                </dd>
              </div>
              <div>
                <dt>
                  <code>completion-01</code> ·{" "}
                  {complete ? "10:03 UTC" : "Withheld"}
                </dt>
                <dd>
                  {complete
                    ? "The access service recorded successful revocation of session S-41."
                    : "The completion record is outside the available evidence."}
                </dd>
              </div>
            </dl>
          </section>
          <section aria-labelledby="guide-target">
            <h2 id="guide-target">Target proposition</h2>
            <blockquote>
              The service revoked session S-41 before 10:05 UTC.
            </blockquote>
            <h3 aria-live="polite" aria-atomic="true">
              {complete
                ? "Supported by the available records"
                : "Unresolved with the available records"}
            </h3>
            <p>
              <code>request-01</code> is a valid identifier in both views. It
              records acceptance of the request. The service could still have
              delayed or failed to revoke the session.
            </p>
            <p>
              {complete
                ? "The completion record confirms successful revocation of the same session at 10:03 UTC."
                : "The available evidence leaves completion and its timing unknown."}
            </p>
          </section>
        </div>
        <CopyView key={state} href={href(state)} />
      </div>
      <div className="research-actions">
        <a
          className="primary-action"
          href="#/claims?case=c03&report=overreach&claim=4&source=r4"
        >
          Inspect the unsupported operator example <ArrowRight size={16} />
        </a>
        <a className="secondary-action" href="#/findings">
          Explore the study findings <ArrowRight size={16} />
        </a>
      </div>
    </div>
  );
}

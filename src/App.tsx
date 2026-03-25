import { useEffect, useMemo, useState } from "react";
import { THREATS, fetchThreatById, type Threat } from "./mockApi";
import "./App.css";

const CHECKLIST = [
  "Add GET /api/threats/{id}",
  "Fetch and render selected threat details",
  "Support close button, outside click, and Escape key",
  "Prevent stale async updates on rapid row switching",
  "Present polished loading and error states",
];

function severityClass(s: string) {
  if (s === "High")   return "sev-high";
  if (s === "Medium") return "sev-medium";
  return "sev-low";
}
function dotClass(s: string) {
  if (s === "High")   return "dot-high";
  if (s === "Medium") return "dot-medium";
  return "dot-low";
}

function InfoCard({ title, heading, body }: { title: string; heading: string; body: string }) {
  return (
    <div className="info-card">
      <div className="eyebrow">{title}</div>
      <h3>{heading}</h3>
      <p>{body}</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric">
      <div className="panel-label">{label}</div>
      <div className="metric-value">{value}</div>
    </div>
  );
}

export default function App() {
  const [threats, setThreats]       = useState<Threat[]>(THREATS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [details, setDetails]       = useState<Threat | null>(null);
  const [loading, setLoading]       = useState(false);
  const [panelError, setPanelError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Adjust `completed` as you implement each checklist item
  const completed = 3;
  const progress  = Math.round((completed / CHECKLIST.length) * 100);

  const activeThreat = useMemo(
    () => threats.find((t) => t.id === selectedId) ?? null,
    [threats, selectedId]
  );

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    setLoading(true);
    setPanelError("");
    setDetails(null);
    fetchThreatById(selectedId)
      .then((data) => { if (!cancelled) { setDetails(data); setLoading(false); } })
      .catch((err: Error) => { if (!cancelled) { setPanelError(err.message || "Unable to load."); setLoading(false); } });
    return () => { cancelled = true; };
  }, [selectedId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSelectedId(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setThreats((prev) =>
        prev.map((item, i) =>
          i === 0 ? { ...item, lastSeen: "Mar 17, 2026, 10:04 AM", source: "Feed refreshed" } : item
        )
      );
      setRefreshing(false);
    }, 900);
  };

  const closePanel = () => setSelectedId(null);

  return (
    <div className="app-shell">
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />

      <div className="page">
        <header className="topbar glass">
          <div className="brand">
            <div className="brand-badge">DG</div>
            <div>
              <div className="eyebrow">DREAMGROUP SECURITY PLATFORM</div>
              <h1>Threat Operations Console</h1>
            </div>
          </div>
          <div className="status-pill">
            <span className="status-dot" />
            Active
          </div>
        </header>

        <main className="layout">
          <section className="main-panel glass">
            <div className="cards">
              <InfoCard title="FRONTEND TASK" heading="Build the threat details panel workflow" body="Open the panel from the table and present a polished details experience." />
              <InfoCard title="BACKEND TASK" heading="Add a threat details endpoint" body="Return the selected threat by ID and handle the not-found case cleanly." />
              <InfoCard title="WHAT WE EVALUATE" heading="Safe async handling and clear structure" body="Think through loading, errors, and fast row switching while keeping the code maintainable." />
            </div>

            <div className="section-head">
              <div className="eyebrow">THREAT FEED</div>
              <button className="refresh-btn" onClick={handleRefresh}>
                {refreshing ? "Refreshing…" : "Refresh feed"}
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Indicator</th><th>Severity</th><th>Last seen</th></tr>
                </thead>
                <tbody>
                  {threats.map((threat) => (
                    <tr key={threat.id} className={selectedId === threat.id ? "selected-row" : ""} onClick={() => setSelectedId(threat.id)}>
                      <td>
                        <div className="indicator-cell">
                          <span className={`dot ${dotClass(threat.severity)}`} />
                          <div>
                            <div className="indicator-main">{threat.indicator}</div>
                            <div className="indicator-sub">{threat.id} · {threat.status.toLowerCase()}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className={`severity-pill ${severityClass(threat.severity)}`}>{threat.severity}</span></td>
                      <td>
                        <div className="last-seen">{threat.lastSeen}</div>
                        <div className="indicator-sub">{threat.source}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="side-panel glass">
            <div className="side-head">
              <div>
                <div className="eyebrow bright">EXERCISE CHECKLIST</div>
                <h2>Track completed work</h2>
              </div>
              <div className="percent-badge">{progress}%</div>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="checklist">
              {CHECKLIST.map((item, index) => {
                const done = index < completed;
                return (
                  <div className={`check-item${done ? " done" : ""}`} key={item}>
                    <div className={`checkbox${done ? " checked" : ""}`}>{done ? "✓" : ""}</div>
                    <span>{item}</span>
                  </div>
                );
              })}
            </div>
          </aside>
        </main>

        {selectedId && (
          <>
            <div className="overlay" onClick={closePanel} />
            <div className="drawer glass">
              <div className="drawer-head">
                <div>
                  <div className="eyebrow">THREAT DETAILS</div>
                  <h3>{activeThreat?.indicator ?? "Threat"}</h3>
                </div>
                <button className="icon-btn" onClick={closePanel} aria-label="Close">✕</button>
              </div>

              {loading && (
                <div className="state-card">
                  <div className="spinner" />
                  <div>
                    <div className="state-title">Loading details</div>
                    <div className="indicator-sub">Fetching threat information safely.</div>
                  </div>
                </div>
              )}

              {!loading && panelError && (
                <div className="state-card error">
                  <div>
                    <div className="state-title">Could not load threat</div>
                    <div className="indicator-sub">{panelError}</div>
                  </div>
                </div>
              )}

              {!loading && !panelError && details && (
                <div className="detail-stack">
                  <div className="detail-grid">
                    <Metric label="Severity"   value={details.severity} />
                    <Metric label="Score"      value={String(details.score)} />
                    <Metric label="Type"       value={details.type} />
                    <Metric label="First seen" value={details.firstSeen} />
                  </div>
                  <div className="panel-card">
                    <div className="panel-label">Summary</div>
                    <p>{details.notes}</p>
                  </div>
                  <div className="panel-card">
                    <div className="panel-label">Tags</div>
                    <div className="tag-row">
                      {details.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}
                    </div>
                  </div>
                  <div className="panel-card">
                    <div className="panel-label">Timeline</div>
                    <ul className="plain-list">
                      {details.timeline.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                  <div className="panel-card">
                    <div className="panel-label">Related hosts</div>
                    <ul className="plain-list">
                      {details.relatedHosts.map((host) => <li key={host}>{host}</li>)}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

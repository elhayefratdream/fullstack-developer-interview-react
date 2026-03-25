export interface Threat {
  id: string;
  indicator: string;
  type: "domain" | "ip";
  severity: "High" | "Medium" | "Low";
  score: number;
  status: string;
  lastSeen: string;
  source: string;
  notes: string;
  tags: string[];
  timeline: string[];
  relatedHosts: string[];
  firstSeen: string;
}

export const THREATS: Threat[] = [
  {
    id: "t1",
    indicator: "malicious-domain.example",
    type: "domain",
    severity: "High",
    score: 92,
    status: "Queued for investigation",
    lastSeen: "Mar 10, 2026, 11:30 AM",
    source: "Latest telemetry",
    notes:
      "Observed beaconing behavior with repeated requests to an untrusted domain. Correlated with suspicious user agent patterns.",
    tags: ["DNS", "Beaconing", "High Confidence"],
    timeline: [
      "Indicator ingested by telemetry pipeline",
      "Reputation score attached",
      "Queued for analyst review",
    ],
    relatedHosts: ["wkstn-044", "srv-auth-12", "laptop-22"],
    firstSeen: "Mar 08, 2026, 9:17 AM",
  },
  {
    id: "t2",
    indicator: "185.199.110.153",
    type: "ip",
    severity: "Medium",
    score: 67,
    status: "Queued for investigation",
    lastSeen: "Mar 12, 2026, 6:10 PM",
    source: "Latest telemetry",
    notes:
      "Inbound and outbound connections detected from multiple hosts. Activity is unusual but not yet confirmed malicious.",
    tags: ["Network", "IP Reputation", "Watchlist"],
    timeline: [
      "IP flagged by threat intel feed",
      "Correlated with internal traffic logs",
      "Escalated for analyst review",
    ],
    relatedHosts: ["srv-proxy-01", "wkstn-109"],
    firstSeen: "Mar 11, 2026, 3:44 PM",
  },
  {
    id: "t3",
    indicator: "invoice-secure-login.example",
    type: "domain",
    severity: "High",
    score: 88,
    status: "Queued for investigation",
    lastSeen: "Mar 15, 2026, 1:00 PM",
    source: "Latest telemetry",
    notes:
      "Likely phishing infrastructure. Similar naming convention and TLS fingerprint seen in prior credential harvesting campaigns.",
    tags: ["Phishing", "Credential Theft", "Domain Abuse"],
    timeline: [
      "Domain registered within 48h of detection",
      "TLS cert matched known phishing cluster",
      "Blocked at DNS layer",
    ],
    relatedHosts: ["laptop-55", "wkstn-031"],
    firstSeen: "Mar 14, 2026, 11:22 AM",
  },
  {
    id: "t4",
    indicator: "s3-backup-sync-check.example",
    type: "domain",
    severity: "Low",
    score: 31,
    status: "Needs triage",
    lastSeen: "Mar 16, 2026, 8:45 AM",
    source: "Sensor aggregation",
    notes:
      "Low-confidence indicator generated from anomaly detection. No confirmed malicious correlation yet.",
    tags: ["Anomaly", "Low Confidence"],
    timeline: [
      "Flagged by anomaly detection model",
      "Awaiting manual triage",
    ],
    relatedHosts: ["wkstn-007"],
    firstSeen: "Mar 16, 2026, 8:45 AM",
  },
];

/** Simulates GET /api/threats/:id */
export function fetchThreatById(id: string): Promise<Threat> {
  return new Promise((resolve, reject) => {
    const latency = 500 + Math.random() * 900;
    setTimeout(() => {
      const found = THREATS.find((t) => t.id === id);
      if (!found) {
        reject(new Error("Threat not found"));
        return;
      }
      if (Math.random() < 0.08) {
        reject(new Error("Failed to load threat details. Please try again."));
        return;
      }
      resolve({ ...found });
    }, latency);
  });
}

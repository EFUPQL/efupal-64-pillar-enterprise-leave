// Copyright (c) 2026 Efupal LLC — Top 1% Institutional Quality & Trust Gate
export interface PortalAuditSnapshot {
  domain: "efupal.com" | "efupal.io" | "efupal.net" | "efupal.org" | "efupal.ai" | "efupal.co";
  httpStatus: number;
  latencyMs: number;
  renderedHtml: string;
}

export interface PremiumStandardReport {
  domain: string;
  passed: boolean;
  scoreOutOf100: number;
  violations: string[];
}

const BANNED_HYPE_PHRASES = [
  "#1 in the world",
  "guaranteed compliance",
  "100% hack-proof",
  "certified by regulators"
];

export function auditPortalPremiumStandard(snapshot: PortalAuditSnapshot): PremiumStandardReport {
  const violations: string[] = [];
  const htmlLower = snapshot.renderedHtml.toLowerCase();

  if (snapshot.httpStatus !== 200) {
    violations.push(`HTTP status ${snapshot.httpStatus} (expected 200 OK).`);
  }
  if (snapshot.latencyMs > 1500) {
    violations.push(`Response latency ${snapshot.latencyMs}ms exceeds 1500ms institutional SLA.`);
  }
  if (htmlLower.includes(`http://${snapshot.domain}`)) {
    violations.push(`Insecure http://${snapshot.domain} asset URL detected; convert to relative /assets/... path.`);
  }
  if (!htmlLower.includes("$15,000") && !htmlLower.includes("15,000")) {
    violations.push("Missing $15,000/mo card checkout ceiling & wire/PO procurement disclosure.");
  }

  for (const phrase of BANNED_HYPE_PHRASES) {
    if (htmlLower.includes(phrase)) {
      violations.push(`Banned unverified superlative detected: "${phrase}".`);
    }
  }

  const scoreOutOf100 = Math.max(0, 100 - violations.length * 15);
  return {
    domain: snapshot.domain,
    passed: violations.length === 0,
    scoreOutOf100,
    violations
  };
}

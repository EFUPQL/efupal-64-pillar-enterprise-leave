// Copyright (c) 2026 Efupal LLC — Bounded Autonomous Evolution Gatekeeper
export interface EvolutionProposalInput {
  targetPortal: "efupal.com" | "efupal.io" | "efupal.net" | "efupal.org" | "efupal.ai" | "efupal.co" | "n8n_ops";
  optimizationDomain: "CONVERSION_UX" | "SEO_CONTENT" | "LATENCY_COST" | "WORKFLOW_RELIABILITY";
  hypothesis: string;
  evidenceMetricBaseline: string;
  expectedKpiLiftPct: number;
  proposedDiffJson: Record<string, unknown>;
  rollbackPlan: string;
  activePendingCountThisWeek: number;
}

const FORBIDDEN_MUTATION_KEYS = new Set([
  "ad_daily_cap_usd",
  "outbound_mercury_card_cap_monthly_usd",
  "inbound_stripe_checkout_ceiling_monthly_usd",
  "tier_1_countries",
  "regulatory_disclaimer",
  "non_custodial_clause"
]);

export function evaluateEvolutionProposal(input: EvolutionProposalInput): { accepted: boolean; reason: string } {
  if (input.activePendingCountThisWeek >= 3) {
    return { accepted: false, reason: "Rate limit: maximum 3 active proposals per week to prevent noise." };
  }
  if (input.expectedKpiLiftPct < 10) {
    return { accepted: false, reason: "Rejected: expected KPI lift must be at least +10% backed by telemetry." };
  }
  if (!input.evidenceMetricBaseline.trim() || !input.rollbackPlan.trim()) {
    return { accepted: false, reason: "Rejected: missing empirical baseline evidence or rollback plan." };
  }

  const serializedDiff = JSON.stringify(input.proposedDiffJson).toLowerCase();
  for (const forbiddenKey of FORBIDDEN_MUTATION_KEYS) {
    if (serializedDiff.includes(forbiddenKey)) {
      return { accepted: false, reason: `Blocked invariant violation: AI cannot alter ${forbiddenKey}.` };
    }
  }

  return {
    accepted: true,
    reason: "Queued as PENDING_HUMAN_APPROVAL — awaiting founder sign-off before production deployment."
  };
}

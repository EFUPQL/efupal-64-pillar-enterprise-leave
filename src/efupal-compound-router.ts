// Copyright (c) 2026 Efupal LLC — Exclusive Proprietary Rights.
export type PortalDomain = "efupal.com" | "efupal.io" | "efupal.net" | "efupal.org" | "efupal.ai" | "efupal.co";
export type ExecutionEngine = "DETERMINISTIC_ONLY" | "PYDANTIC_AI_DIRECT" | "LANGGRAPH_CYCLIC_PYDANTIC";
export type N8nGroupRoute = "GROUP_A_CONTROL_PLANE" | "GROUP_B_REVENUE_OPS";

export interface CompoundTaskRequest {
  taskId: string;
  portal: PortalDomain;
  countryCode: string;
  contractAmountUsd: number;
  requiresCyclicVerification: boolean;
  containsSensitiveClientData: boolean;
}

export interface CompoundRoutingDecision {
  allowed: boolean;
  reason?: string;
  n8nGroup: N8nGroupRoute;
  engine: ExecutionEngine;
  modelPolicy: "PINNED_OPEN_WEIGHT_SAFETENSORS" | "TRUE_OPEN_SOURCE_OSI" | "DETERMINISTIC_CODE";
  settlementRail: "STRIPE_CARD_CHECKOUT" | "BANK_WIRE_AND_PO_REQUIRED";
  dspyOfflineCompiledArtifact: string;
  failClosed: true;
}

const TIER_1_COUNTRIES = new Set(["US", "CA", "GB", "DE", "NL", "FR", "BE", "IE", "LU", "AE", "SA", "SG"]);
const STRIPE_CEILING_USD = 15000;

export function routeCompoundAiTask(req: CompoundTaskRequest): CompoundRoutingDecision {
  const iso = req.countryCode.trim().toUpperCase();
  const isTier1 = TIER_1_COUNTRIES.has(iso);

  const settlementRail =
    req.contractAmountUsd <= STRIPE_CEILING_USD ? "STRIPE_CARD_CHECKOUT" : "BANK_WIRE_AND_PO_REQUIRED";

  const n8nGroup: N8nGroupRoute =
    req.portal === "efupal.ai" || req.portal === "efupal.org" ? "GROUP_A_CONTROL_PLANE" : "GROUP_B_REVENUE_OPS";

  const engine: ExecutionEngine = req.requiresCyclicVerification
    ? "LANGGRAPH_CYCLIC_PYDANTIC"
    : req.containsSensitiveClientData
      ? "PYDANTIC_AI_DIRECT"
      : "DETERMINISTIC_ONLY";

  const modelPolicy =
    req.portal === "efupal.io"
      ? "TRUE_OPEN_SOURCE_OSI"
      : req.containsSensitiveClientData
        ? "PINNED_OPEN_WEIGHT_SAFETENSORS"
        : "DETERMINISTIC_CODE";

  return {
    allowed: isTier1,
    reason: isTier1 ? undefined : `Country ${iso} outside 12 Tier-1 high-GDP outbound markets`,
    n8nGroup,
    engine,
    modelPolicy,
    settlementRail,
    dspyOfflineCompiledArtifact: `dspy-compiled-${req.portal.replace(".", "-")}-v1.json`,
    failClosed: true
  };
}

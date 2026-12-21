// Copyright (c) 2026 Efupal LLC — Asymmetric ARR Compounding & Expansion Engine
export type EntryWedgeSku = "CBAM_49" | "DORA_79" | "MCP_99" | "PROOF_49";

export interface ExpansionOffer {
  targetPortal: "efupal.com" | "efupal.io" | "efupal.net" | "efupal.org" | "efupal.co";
  recommendedRecurringPlan: string;
  monthlyPriceUsd: number;
  annualPrepaidCashUsd: number; // 11 months billed upfront (1 month free) — preserves 100% ARR valuation multiple
  settlementRail: "STRIPE_CARD_CHECKOUT" | "BANK_WIRE_AND_PO_REQUIRED";
  estimatedGrossMarginPct: number;
}

const EXPANSION_PATHWAYS: Record<EntryWedgeSku, ExpansionOffer> = {
  CBAM_49: {
    targetPortal: "efupal.co",
    recommendedRecurringPlan: "AI-Powered SME Manufacturing ERP + Automated EU CBAM",
    monthlyPriceUsd: 299,
    annualPrepaidCashUsd: 3289,
    settlementRail: "STRIPE_CARD_CHECKOUT",
    estimatedGrossMarginPct: 89
  },
  DORA_79: {
    targetPortal: "efupal.io",
    recommendedRecurringPlan: "Multi-Jurisdictional Continuous Compliance Vault",
    monthlyPriceUsd: 4900,
    annualPrepaidCashUsd: 53900,
    settlementRail: "BANK_WIRE_AND_PO_REQUIRED",
    estimatedGrossMarginPct: 92
  },
  MCP_99: {
    targetPortal: "efupal.net",
    recommendedRecurringPlan: "Autonomous Fleet KYA Command Center & Prompt Firewall",
    monthlyPriceUsd: 4900,
    annualPrepaidCashUsd: 53900,
    settlementRail: "BANK_WIRE_AND_PO_REQUIRED",
    estimatedGrossMarginPct: 92
  },
  PROOF_49: {
    targetPortal: "efupal.com",
    recommendedRecurringPlan: "Sovereign Air-Gap AI OS Starter (BYOC Compute)",
    monthlyPriceUsd: 4900,
    annualPrepaidCashUsd: 53900,
    settlementRail: "BANK_WIRE_AND_PO_REQUIRED",
    estimatedGrossMarginPct: 93
  }
};

export function generateHighVelocityExpansionOffer(entrySku: EntryWedgeSku): ExpansionOffer {
  return EXPANSION_PATHWAYS[entrySku];
}

export function calculateCompoundedValuation(activeMrrUsd: number, multiple: 10 | 12 | 15 = 12): {
  arrUsd: number;
  enterpriseValuationUsd: number;
} {
  const arrUsd = activeMrrUsd * 12;
  return {
    arrUsd,
    enterpriseValuationUsd: arrUsd * multiple
  };
}

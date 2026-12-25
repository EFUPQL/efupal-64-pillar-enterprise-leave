export type PortalHost = 'efupal.com' | 'efupal.io' | 'efupal.net' | 'efupal.org' | 'efupal.ai' | 'efupal.co';
export type PipelineGroup = 'GROUP_A_ACQUISITION' | 'GROUP_B_REVENUE_FULFILLMENT';

export interface PipelineEventInput {
  group: PipelineGroup;
  portal: PortalHost;
  sku?: string;
  amountUsd: number;
  livemode: boolean;
}

const TIER1_COUNTRIES = new Set(['US','CA','GB','DE','NL','FR','BE','IE','LU','AE','SA','SG']);

export function isEligibleTier1Geo(countryCode: string): boolean {
  return TIER1_COUNTRIES.has(countryCode.toUpperCase());
}

export function authorizePipelineEvent(evt: PipelineEventInput): {
  allowed: boolean;
  rail: 'stripe_card' | 'wire_po' | 'telemetry_only';
  reason?: string;
} {
  if (evt.group === 'GROUP_A_ACQUISITION') {
    return { allowed: true, rail: 'telemetry_only' };
  }
  if (!evt.livemode) {
    return { allowed: false, rail: 'stripe_card', reason: 'Test-mode Stripe events cannot unlock entitlements' };
  }
  if (evt.amountUsd > 15000) {
    return { allowed: true, rail: 'wire_po' };
  }
  return { allowed: true, rail: 'stripe_card' };
}

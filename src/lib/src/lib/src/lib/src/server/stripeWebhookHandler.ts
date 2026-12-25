import { authorizePipelineEvent, type PortalHost } from '../lib/pipelineRouter';

export interface StripeCheckoutPayload {
  id: string;
  livemode: boolean;
  amount_total: number;
  metadata?: { portal?: PortalHost; sku?: string; payload_hash?: string };
}

export async function processLiveStripeEvent(
  event: StripeCheckoutPayload,
  rpcCall: (args: Record<string, unknown>) => Promise<unknown>
) {
  const portal: PortalHost = event.metadata?.portal ?? 'efupal.com';
  const amountUsd = Math.round(event.amount_total) / 100;
  const auth = authorizePipelineEvent({
    group: 'GROUP_B_REVENUE_FULFILLMENT',
    portal,
    sku: event.metadata?.sku,
    amountUsd,
    livemode: event.livemode,
  });

  if (!auth.allowed) {
    return { status: 403, reason: auth.reason ?? 'Unauthorized event' };
  }

  const receipt = await rpcCall({
    p_pipeline_group: 'GROUP_B_REVENUE_FULFILLMENT',
    p_portal: portal,
    p_sku: event.metadata?.sku ?? null,
    p_amount_usd: amountUsd,
    p_settlement_rail: auth.rail,
    p_livemode: event.livemode,
    p_payload_hash: event.metadata?.payload_hash ?? event.id,
  });

  return { status: 200, rail: auth.rail, receipt };
}

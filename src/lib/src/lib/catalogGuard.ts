export type PortalHost = 'efupal.com' | 'efupal.io' | 'efupal.net' | 'efupal.org' | 'efupal.ai' | 'efupal.co';
export type ExecutionMode = 'byoc' | 'saas' | 'non_custodial';
export type SettlementRail = 'stripe_card' | 'wire_po';

export interface CatalogItem {
  sku: string;
  portal: PortalHost;
  monthlyUsd: number;
  executionMode: ExecutionMode;
}

export function resolveSettlementRail(item: CatalogItem): SettlementRail {
  if (item.monthlyUsd <= 0) throw new Error('Invalid monthlyUsd');
  if (item.portal === 'efupal.org' && item.executionMode !== 'non_custodial') {
    throw new Error('efupal.org strictly enforces non_custodial execution');
  }
  return item.monthlyUsd <= 15000 ? 'stripe_card' : 'wire_po';
}

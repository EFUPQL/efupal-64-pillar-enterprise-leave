export interface DivisionProduct {
  sku: string;
  portal: 'efupal.com' | 'efupal.io' | 'efupal.net' | 'efupal.org' | 'efupal.ai' | 'efupal.co';
  monthlyUsd: number;
  executionMode: 'byoc' | 'saas' | 'non_custodial';
}

export function validateDivisionCheckout(item: DivisionProduct): 'stripe_card' | 'wire_po' {
  if (item.portal === 'efupal.org' && item.executionMode !== 'non_custodial') throw new Error('Custodial blocked');
  return item.monthlyUsd <= 15000 ? 'stripe_card' : 'wire_po';
}

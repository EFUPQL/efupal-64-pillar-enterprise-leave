import assert from 'node:assert/strict';
import { resolveSettlementRail } from '../lib/catalogGuard';
import { authorizePipelineEvent } from '../lib/pipelineRouter';

// 1. Card ceiling enforcement ($15,000 max card; >$15,000 routes to wire_po)
assert.equal(resolveSettlementRail({ sku: 'T1', portal: 'efupal.com', monthlyUsd: 15000, executionMode: 'byoc' }), 'stripe_card');
assert.equal(resolveSettlementRail({ sku: 'T2', portal: 'efupal.com', monthlyUsd: 50000, executionMode: 'byoc' }), 'wire_po');

// 2. Non-custodial enforcement on efupal.org
assert.throws(() => resolveSettlementRail({ sku: 'T3', portal: 'efupal.org', monthlyUsd: 1490, executionMode: 'saas' }));

// 3. Test-mode Stripe events blocked from live fulfillment
const testEvt = authorizePipelineEvent({ group: 'GROUP_B_REVENUE_FULFILLMENT', portal: 'efupal.io', amountUsd: 79, livemode: false });
assert.equal(testEvt.allowed, false);

console.log('ALL EFUPAL PREFLIGHT GUARDRAIL CHECKS: PASS');

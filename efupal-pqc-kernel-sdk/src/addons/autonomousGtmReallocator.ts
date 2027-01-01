import crypto from 'crypto';

export interface PortalCampaignPerformance {
  campaignId: string;
  targetPortal: string;
  currentDailyBudgetUsd: number;
  views24h: number;
  conversions24h: number;
  revenue24hUsd: number;
}

export function computeAutonomousBudgetReallocation(
  campaigns: PortalCampaignPerformance[],
  totalDailyCapUsd = 50.0
) {
  if (campaigns.length === 0) return { allocations: [], contractorTasksToSpawn: [] };

  // Score each portal by realized revenue + conversion momentum (minimum floor $2/day)
  const floorPerCampaign = 2.0;
  const distributablePool = Math.max(0, totalDailyCapUsd - campaigns.length * floorPerCampaign);

  const scored = campaigns.map((c) => {
    const convRate = c.views24h > 0 ? c.conversions24h / c.views24h : 0;
    const weight = c.revenue24hUsd * 2 + c.conversions24h * 25 + convRate * 100 + 1;
    return { ...c, convRate, weight };
  });

  const totalWeight = scored.reduce((sum, s) => sum + s.weight, 0);

  const allocations = scored.map((s) => {
    const rawShare = floorPerCampaign + (s.weight / totalWeight) * distributablePool;
    return {
      campaignId: s.campaignId,
      targetPortal: s.targetPortal,
      previousBudgetUsd: s.currentDailyBudgetUsd,
      newDailyBudgetUsd: Number(rawShare.toFixed(2)),
    };
  });

  // Self-Healing GTM: If a portal has >= 50 views and < 1.2% conversion, spawn an anonymized $25 copy-refresh task
  const contractorTasksToSpawn = scored
    .filter((s) => s.views24h >= 50 && s.convRate < 0.012)
    .map((s) => ({
      targetPortal: s.targetPortal,
      anonymizedCode: `GTM-OPT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      scrubbedBrief: `Optimize B2B technical headline & CTA clarity for ${s.targetPortal} diagnostic landing page (strictly readiness language, zero certification claims).`,
      bountyUsd: 25.0,
    }));

  return { allocations, contractorTasksToSpawn };
}

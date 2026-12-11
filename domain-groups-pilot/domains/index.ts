import type { DomainConfig, DomainGroup, DomainName } from "./types.ts";
import {
  ALL_DOMAINS,
  GROUP_A_DOMAINS,
  GROUP_B_DOMAINS,
  PILOT_DOMAIN,
} from "./types.ts";

import efupalAi from "./efupal.ai.ts";
import efupalOrg from "./efupal.org.ts";
import efupalCo from "./efupal.co.ts";
import efupalCom from "./efupal.com.ts";
import efupalNet from "./efupal.net.ts";
import efupalIo from "./efupal.io.ts";

export * from "./types.ts";

const byDomain: Record<DomainName, DomainConfig> = {
  "efupal.ai": efupalAi,
  "efupal.org": efupalOrg,
  "efupal.co": efupalCo,
  "efupal.com": efupalCom,
  "efupal.net": efupalNet,
  "efupal.io": efupalIo,
};

export const domains: DomainConfig[] = ALL_DOMAINS.map((d) => byDomain[d]);

export function getDomain(name: DomainName): DomainConfig {
  return byDomain[name];
}

export function getPilot(): DomainConfig {
  return byDomain[PILOT_DOMAIN];
}

export function getGroup(group: DomainGroup): DomainConfig[] {
  const list = group === "A" ? GROUP_A_DOMAINS : GROUP_B_DOMAINS;
  return list.map((d) => byDomain[d]);
}

export function assertComplete(): void {
  for (const name of ALL_DOMAINS) {
    const cfg = byDomain[name];
    if (!cfg) throw new Error(`Missing domain config: ${name}`);
    if (cfg.domain !== name) {
      throw new Error(`Domain mismatch: expected ${name}, got ${cfg.domain}`);
    }
    if (cfg.stacks.length !== 4) {
      throw new Error(`${name} must target supabase, n8n, github, lovable only`);
    }
  }
  const pilot = getPilot();
  if (!pilot.isPilot || pilot.domain !== PILOT_DOMAIN) {
    throw new Error(`Pilot must be ${PILOT_DOMAIN}`);
  }
}

export default domains;

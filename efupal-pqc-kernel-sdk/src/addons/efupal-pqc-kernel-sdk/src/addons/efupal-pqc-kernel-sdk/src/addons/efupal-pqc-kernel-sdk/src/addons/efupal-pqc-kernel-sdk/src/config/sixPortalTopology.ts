export type EfupalPortalDomain =
  | 'efupal.com'
  | 'efupal.io'
  | 'efupal.net'
  | 'efupal.org'
  | 'efupal.ai'
  | 'efupal.co';

export interface PortalDefinition {
  domain: EfupalPortalDomain;
  plane: 'GROUP_A_SOVEREIGN_CORE' | 'GROUP_B_EXECUTION_FLEET';
  title: string;
  primaryEntrySku: string;
  entryPriceUsd: number;
  baseUrl: `https://${EfupalPortalDomain}`;
}

export const SIX_EFUPAL_PORTALS: Record<EfupalPortalDomain, PortalDefinition> = {
  'efupal.com': {
    domain: 'efupal.com',
    plane: 'GROUP_A_SOVEREIGN_CORE',
    title: 'EFUPAL Sovereign AI OS & 360° Architecture',
    primaryEntrySku: '60-Second EU CBAM Report & Executive Command',
    entryPriceUsd: 49,
    baseUrl: 'https://efupal.com',
  },
  'efupal.io': {
    domain: 'efupal.io',
    plane: 'GROUP_A_SOVEREIGN_CORE',
    title: 'EFUPAL Compliance Grid & 2026–2100 Security Horizons',
    primaryEntrySku: 'Continuous DORA / NIS2 / EU AI Act Readiness Scan',
    entryPriceUsd: 79,
    baseUrl: 'https://efupal.io',
  },
  'efupal.net': {
    domain: 'efupal.net',
    plane: 'GROUP_A_SOVEREIGN_CORE',
    title: 'EFUPAL Agent Authority, KYA Passports & Passkeys',
    primaryEntrySku: 'KYA Agent Passport Audit Pack & Zero-Trust Guard',
    entryPriceUsd: 99,
    baseUrl: 'https://efupal.net',
  },
  'efupal.org': {
    domain: 'efupal.org',
    plane: 'GROUP_B_EXECUTION_FLEET',
    title: 'EFUPAL Non-Custodial Clearing & Supply-Chain Rail',
    primaryEntrySku: 'ISO 20022 Policy Controls & AIS Cargo Telemetry',
    entryPriceUsd: 199,
    baseUrl: 'https://efupal.org',
  },
  'efupal.ai': {
    domain: 'efupal.ai',
    plane: 'GROUP_B_EXECUTION_FLEET',
    title: 'EFUPAL Compute, OAS-2027.1 Proof Verifier & SBOM Firewall',
    primaryEntrySku: 'Offline SHA-512 Proof Verifier ($0) & SBOM Firewall',
    entryPriceUsd: 0,
    baseUrl: 'https://efupal.ai',
  },
  'efupal.co': {
    domain: 'efupal.co',
    plane: 'GROUP_B_EXECUTION_FLEET',
    title: 'EFUPAL Enterprise AI-ERP & Sovereign WORM Lakehouse',
    primaryEntrySku: 'AI-Powered ERP & Immutable Audit Lakehouse',
    entryPriceUsd: 299,
    baseUrl: 'https://efupal.co',
  },
};

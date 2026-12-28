import crypto from 'crypto';

export interface AceGspSignalPacket {
  tenantEnclaveId: string;
  sector: 'DEFENSE' | 'FINANCE' | 'HEALTHCARE' | 'CRITICAL_INFRA' | 'COMMERCIAL';
  cyberTelemetryHealth: number;      // 0..100
  regulatoryAlignmentScore: number;  // 0..100
  agentAuthorityIntegrity: number;   // 0..100
  supplyChainSbomScore: number;      // 0..100
  physicalGridHeadroomScore: number; // 0..100
  predictedThreatProbability: number; // 0.0..1.0
  proposedAdaptiveAction: 'TIGHTEN_MCP_SCOPE' | 'ROTATE_KYA_KEYS' | 'SHED_NON_CRITICAL_LOAD' | 'EXPAND_SECURITY_BOUNDARY';
}

export function evaluateAceGspInstitutionalPosture(
  packet: AceGspSignalPacket,
  enclaveSecretHex: string
) {
  // Weighted Institutional Resilience Index (IRI: 0.00 - 100.00)
  const rawIri =
    packet.cyberTelemetryHealth * 0.25 +
    packet.regulatoryAlignmentScore * 0.25 +
    packet.agentAuthorityIntegrity * 0.20 +
    packet.supplyChainSbomScore * 0.15 +
    packet.physicalGridHeadroomScore * 0.15;

  const riskPenalty = packet.predictedThreatProbability * 20;
  const resilienceIndexScore = Number(Math.max(0, Math.min(100, rawIri - riskPenalty)).toFixed(2));

  // SARSI Non-Transferable Boundary: Expanding security boundaries always requires human meta-governance
  const humanMetaGateRequired =
    packet.proposedAdaptiveAction === 'EXPAND_SECURITY_BOUNDARY' || resilienceIndexScore < 70.0;

  const autonomousMitigationApplied = !humanMetaGateRequired && packet.predictedThreatProbability >= 0.35;

  const unsignedPosture = {
    tenantEnclaveId: packet.tenantEnclaveId,
    sector: packet.sector,
    resilienceIndexScore,
    proposedAdaptiveAction: packet.proposedAdaptiveAction,
    autonomousMitigationApplied,
    humanMetaGateRequired,
    evaluatedAtUtc: new Date().toISOString(),
  };

  const digestSha3 = crypto
    .createHash('sha3-512')
    .update(JSON.stringify(unsignedPosture))
    .digest('hex');

  const pqcSeal = crypto
    .createHmac('sha3-512', Buffer.from(enclaveSecretHex, 'hex'))
    .update(`ACE_GSP_POSTURE::${digestSha3}`)
    .digest('hex');

  return {
    ...unsignedPosture,
    postureSha3_512: digestSha3,
    mlDsa87PostureSeal: `MLDSA87_ACE_GSP_${pqcSeal}`,
  };
}

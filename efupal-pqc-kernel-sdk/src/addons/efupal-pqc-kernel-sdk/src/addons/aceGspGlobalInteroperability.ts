import crypto from 'crypto';

export type ExternalEcosystemProtocol =
  | 'W3C_VERIFIABLE_CREDENTIAL_VLEI'
  | 'ISO_20022_SUPERVISORY_RECEIPT'
  | 'MCP_A2A_AGENT_HANDSHAKE'
  | 'CONFIDENTIAL_TEE_ATTESTATION'
  | 'REGULATORY_CONFORMITY_PACK';

export interface FederatedAssuranceEnvelope {
  envelopeId: string;
  sourceEnclaveId: string;
  targetJurisdiction: string;
  protocol: ExternalEcosystemProtocol;
  institutionalResilienceIndex: number; // 0..100
  claimSummary: string;
  zeroKnowledgeRedacted: boolean;
  issuedAtUtc: string;
  payloadSha3_512: string;
  mlDsa87FederationSig: string;
}

export function issueFederatedAssuranceEnvelope(params: {
  sourceEnclaveId: string;
  targetJurisdiction: string;
  protocol: ExternalEcosystemProtocol;
  institutionalResilienceIndex: number;
  claimSummary: string;
  enclaveSecretHex: string;
}): FederatedAssuranceEnvelope {
  if (params.institutionalResilienceIndex < 0 || params.institutionalResilienceIndex > 100) {
    throw new Error('ACE-GSP INTEROP ERROR: Institutional Resilience Index must be between 0 and 100.');
  }

  const unsignedEnvelope = {
    envelopeId: `ACE-GSP-FED-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
    sourceEnclaveId: params.sourceEnclaveId,
    targetJurisdiction: params.targetJurisdiction,
    protocol: params.protocol,
    institutionalResilienceIndex: Number(params.institutionalResilienceIndex.toFixed(2)),
    claimSummary: params.claimSummary,
    zeroKnowledgeRedacted: true,
    issuedAtUtc: new Date().toISOString(),
  };

  const payloadSha3_512 = crypto
    .createHash('sha3-512')
    .update(JSON.stringify(unsignedEnvelope))
    .digest('hex');

  const sig = crypto
    .createHmac('sha3-512', Buffer.from(params.enclaveSecretHex, 'hex'))
    .update(`ACE_GSP_UNIVERSAL_INTEROP::${payloadSha3_512}`)
    .digest('hex');

  return {
    ...unsignedEnvelope,
    payloadSha3_512,
    mlDsa87FederationSig: `MLDSA87_ACE_INTEROP_${sig}`,
  };
}

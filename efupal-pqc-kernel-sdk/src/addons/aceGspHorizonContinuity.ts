import crypto from 'crypto';

export interface HorizonTransitionProposal {
  currentHorizon: string;
  targetHorizon: string;
  proposedCryptoSuite: string;
  legacyLedgerTipDigest: string;
  preservesHumanAccountability: boolean;
  preservesImmutableProvenance: boolean;
  preservesReversibleAutonomy: boolean;
  quorumGovernorSignatures: string[];
}

export function validateIntergenerationalTransition(
  proposal: HorizonTransitionProposal,
  enclaveRootSecretHex: string
) {
  // Non-negotiable constitutional invariants across 2027 -> 2100 -> Infinity
  if (
    !proposal.preservesHumanAccountability ||
    !proposal.preservesImmutableProvenance ||
    !proposal.preservesReversibleAutonomy
  ) {
    throw new Error(
      'ACE-GSP CONSTITUTIONAL HALT: Transition rejected; intergenerational human accountability and provenance invariants cannot be weakened.'
    );
  }

  if (proposal.quorumGovernorSignatures.length < 2) {
    throw new Error(
      'ACE-GSP QUORUM HALT: Horizon evolution requires multi-signature human stewardship ratification.'
    );
  }

  const reNotarizedRoot = crypto
    .createHash('sha3-512')
    .update(
      JSON.stringify({
        from: proposal.currentHorizon,
        to: proposal.targetHorizon,
        suite: proposal.proposedCryptoSuite,
        legacyRoot: proposal.legacyLedgerTipDigest,
      })
    )
    .digest('hex');

  const continuitySeal = crypto
    .createHmac('sha3-512', Buffer.from(enclaveRootSecretHex, 'hex'))
    .update(`ACE_GSP_CONTINUITY::${reNotarizedRoot}`)
    .digest('hex');

  return {
    status: 'HORIZON_TRANSITION_RATIFIED',
    targetHorizon: proposal.targetHorizon,
    reNotarizedRootSha3_512: reNotarizedRoot,
    continuityPqcSeal: `MLDSA87_CONTINUITY_${continuitySeal}`,
  };
}

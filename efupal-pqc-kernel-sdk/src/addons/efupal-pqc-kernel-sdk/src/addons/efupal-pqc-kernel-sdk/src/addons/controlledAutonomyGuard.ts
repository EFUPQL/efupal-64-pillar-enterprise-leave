import crypto from 'crypto';

export interface ScalingRequest {
  sourceEnclaveId: string;
  requestedAction: 'SCALE_WORKER_CONTAINER' | 'SPAWN_AUTONOMOUS_SUB_ENCLAVE' | 'UNRESTRICTED_REPLICATION';
  currentActiveInstances: number;
  maxAuthorizedInstances: number;
  groupASignedQuotaToken?: string;
}

export function enforceControlledAutonomyBoundary(req: ScalingRequest) {
  // Hard Constitutional Block: Unrestricted self-replication is never permitted
  if (req.requestedAction === 'UNRESTRICTED_REPLICATION') {
    return {
      permitted: false,
      reason: 'CONSTITUTIONAL_SAFETY_HALT: Unrestricted self-replication is strictly prohibited.',
    };
  }

  // Enforce hard instance quota ceiling
  if (req.currentActiveInstances >= req.maxAuthorizedInstances) {
    return {
      permitted: false,
      reason: `QUOTA_CEILING_REACHED: Active instances (${req.currentActiveInstances}) at authorized limit (${req.maxAuthorizedInstances}).`,
    };
  }

  // Spawning new autonomous sub-enclaves requires a valid Group A signed quota token
  if (req.requestedAction === 'SPAWN_AUTONOMOUS_SUB_ENCLAVE' && !req.groupASignedQuotaToken) {
    return {
      permitted: false,
      reason: 'AUTHORIZATION_REQUIRED: Spawning sub-enclaves requires a signed Group A quota manifest.',
    };
  }

  const allocationReceipt = crypto
    .createHash('sha3-512')
    .update(JSON.stringify({ enclave: req.sourceEnclaveId, action: req.requestedAction, ts: Date.now() }))
    .digest('hex');

  return {
    permitted: true,
    reason: 'CONTROLLED_SCALING_AUTHORIZED',
    allocationReceiptSha3_512: allocationReceipt,
  };
}

// Copyright (c) 2026 Efupal LLC — Exclusive Proprietary Rights.
export const VERIFIED_SSO_WORKSPACES = {
  workspaceA: ["efupal.ai", "efupal.co", "efupal.org"],
  workspaceB: ["efupal.com", "efupal.io", "efupal.net"]
} as const;

export function assertVerifiedEfupalEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return [...VERIFIED_SSO_WORKSPACES.workspaceA, ...VERIFIED_SSO_WORKSPACES.workspaceB].includes(domain as never);
}

export async function sealMandate(payload: Record<string, unknown>, capUsd = 15000) {
  if (Number(payload.amountUsd ?? 0) > capUsd) throw new Error("Exceeds mandate ceiling");
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
}

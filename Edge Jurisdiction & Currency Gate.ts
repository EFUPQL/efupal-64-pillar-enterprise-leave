const TIER1_COUNTRIES = new Set(["US", "CA", "GB", "DE", "NL", "FR", "BE", "IE", "LU", "AE", "SA", "SG"]);

export function getRegionalCheckoutConfig(countryCode: string) {
  const code = (countryCode || "US").toUpperCase();
  const isTier1 = TIER1_COUNTRIES.has(code);
  const isEurozone = ["DE", "NL", "FR", "BE", "IE", "LU"].includes(code);
  return {
    country: code,
    tier1Priority: isTier1,
    currency: isEurozone ? "EUR" : "USD",
    dailyAdCapUsd: 50
  };
}

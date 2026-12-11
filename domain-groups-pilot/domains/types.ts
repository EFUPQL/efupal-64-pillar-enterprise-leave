/** Shared domain contract for EFUPAL multi-domain delivery. */

export type DomainGroup = "A" | "B";

export type StackTarget = "supabase" | "n8n" | "github" | "lovable";

export type DomainRole =
  | "pilot"
  | "primary"
  | "enterprise"
  | "foundation"
  | "defensive"
  | "devtools"
  | "commercial";

export interface DomainProduct {
  id: string;
  name: string;
  summary: string;
  url: string;
}

export interface DomainConfig {
  /** Fully-qualified domain, e.g. efupal.com */
  domain: string;
  /** Host with https */
  origin: string;
  group: DomainGroup;
  role: DomainRole;
  /** Pilot domain for fast end-to-end delivery */
  isPilot: boolean;
  /** Primary public brand */
  isPrimary: boolean;
  title: string;
  tagline: string;
  products: DomainProduct[];
  redirectsTo?: string;
  emailFrom: string;
  stacks: StackTarget[];
  supabase: {
    projectRefEnv: string;
    schema: string;
    waitlistTable: string;
  };
  n8n: {
    workflowId: string;
    webhookPath: string;
  };
  lovable: {
    projectSlug: string;
    entry: string;
  };
  github: {
    pagesCname: string;
    branch: string;
  };
}

export const STACKS_ONLY: StackTarget[] = [
  "supabase",
  "n8n",
  "github",
  "lovable",
];

export const GROUP_A_DOMAINS = [
  "efupal.ai",
  "efupal.org",
  "efupal.co",
] as const;

export const GROUP_B_DOMAINS = [
  "efupal.com",
  "efupal.net",
  "efupal.io",
] as const;

export const ALL_DOMAINS = [
  ...GROUP_A_DOMAINS,
  ...GROUP_B_DOMAINS,
] as const;

export type DomainName = (typeof ALL_DOMAINS)[number];

export const PILOT_DOMAIN: DomainName = "efupal.com";

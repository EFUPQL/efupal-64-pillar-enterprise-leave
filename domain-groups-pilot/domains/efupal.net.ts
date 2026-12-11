import type { DomainConfig } from "./types.ts";
import { STACKS_ONLY } from "./types.ts";

/** Defensive network mirror — Group B */
const config: DomainConfig = {
  domain: "efupal.net",
  origin: "https://efupal.net",
  group: "B",
  role: "defensive",
  isPilot: false,
  isPrimary: false,
  title: "EFUPAL — Network Mirror",
  tagline: "Defensive capture; canonical traffic routes to the primary brand.",
  products: [
    {
      id: "network-mirror",
      name: "Network Mirror",
      summary: "Defensive TLD with 301 to primary.",
      url: "https://efupal.net",
    },
  ],
  redirectsTo: "efupal.com",
  emailFrom: "hello@efupal.net",
  stacks: [...STACKS_ONLY],
  supabase: {
    projectRefEnv: "SUPABASE_PROJECT_REF_GROUP_B",
    schema: "group_b",
    waitlistTable: "waitlist_efupal_net",
  },
  n8n: {
    workflowId: "efupal-net-redirect",
    webhookPath: "/webhook/efupal-net/join",
  },
  lovable: {
    projectSlug: "efupal-net",
    entry: "src/pages/Index.tsx",
  },
  github: {
    pagesCname: "efupal.net",
    branch: "main",
  },
};

export default config;

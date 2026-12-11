import type { DomainConfig } from "./types.ts";
import { STACKS_ONLY } from "./types.ts";

/** Compact commercial alias — Group A */
const config: DomainConfig = {
  domain: "efupal.co",
  origin: "https://efupal.co",
  group: "A",
  role: "commercial",
  isPilot: false,
  isPrimary: false,
  title: "EFUPAL — Commercial Short Link",
  tagline: "Compact commercial alias that mirrors the primary AI brand.",
  products: [
    {
      id: "commercial-mirror",
      name: "Commercial Mirror",
      summary: "Short-link surface for decks and outreach.",
      url: "https://efupal.co",
    },
  ],
  redirectsTo: "efupal.ai",
  emailFrom: "hello@efupal.co",
  stacks: [...STACKS_ONLY],
  supabase: {
    projectRefEnv: "SUPABASE_PROJECT_REF_GROUP_A",
    schema: "group_a",
    waitlistTable: "waitlist_efupal_co",
  },
  n8n: {
    workflowId: "efupal-co-redirect",
    webhookPath: "/webhook/efupal-co/join",
  },
  lovable: {
    projectSlug: "efupal-co",
    entry: "src/pages/Index.tsx",
  },
  github: {
    pagesCname: "efupal.co",
    branch: "main",
  },
};

export default config;

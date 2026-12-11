import type { DomainConfig } from "./types.ts";
import { STACKS_ONLY } from "./types.ts";

/** Devtools / API surface — Group B */
const config: DomainConfig = {
  domain: "efupal.io",
  origin: "https://efupal.io",
  group: "B",
  role: "devtools",
  isPilot: false,
  isPrimary: false,
  title: "EFUPAL — API & Devtools",
  tagline: "Developer-facing surface for APIs, webhooks, and agent tooling.",
  products: [
    {
      id: "api-surface",
      name: "API Surface",
      summary: "Webhooks, agent tooling, and developer docs.",
      url: "https://efupal.io",
    },
  ],
  emailFrom: "api@efupal.io",
  stacks: [...STACKS_ONLY],
  supabase: {
    projectRefEnv: "SUPABASE_PROJECT_REF_GROUP_B",
    schema: "group_b",
    waitlistTable: "waitlist_efupal_io",
  },
  n8n: {
    workflowId: "efupal-io-api",
    webhookPath: "/webhook/efupal-io/join",
  },
  lovable: {
    projectSlug: "efupal-io",
    entry: "src/pages/Index.tsx",
  },
  github: {
    pagesCname: "efupal.io",
    branch: "main",
  },
};

export default config;

import type { DomainConfig } from "./types.ts";
import { STACKS_ONLY } from "./types.ts";

/** Pilot domain — Group B — enterprise / Sovereign AI OS */
const config: DomainConfig = {
  domain: "efupal.com",
  origin: "https://efupal.com",
  group: "B",
  role: "pilot",
  isPilot: true,
  isPrimary: false,
  title: "EFUPAL — AI Governance Evidence",
  tagline:
    "Help regulated mid-market teams inventory AI systems, assign owners, track controls, and assemble reviewable evidence.",
  products: [
    {
      id: "ai-governance-evidence",
      name: "AI Governance Evidence Workspace",
      summary: "Organize AI system inventories, accountable owners, risk reviews, controls, and evidence. Supports internal governance; does not certify compliance or replace legal advice.",
      url: "https://efupal.com",
    },
  ],
  emailFrom: "hello@efupal.com",
  stacks: [...STACKS_ONLY],
  supabase: {
    projectRefEnv: "SUPABASE_PROJECT_REF_GROUP_B",
    schema: "group_b",
    waitlistTable: "waitlist_efupal_com",
  },
  n8n: {
    workflowId: "efupal-com-pilot-intake",
    webhookPath: "/webhook/efupal-com/pilot",
  },
  lovable: {
    projectSlug: "efupal-com",
    entry: "src/pages/Index.tsx",
  },
  github: {
    pagesCname: "efupal.com",
    branch: "main",
  },
};

export default config;

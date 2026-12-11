import type { DomainConfig } from "./types.ts";
import { STACKS_ONLY } from "./types.ts";

/** Primary brand — Group A — QSOL-VS + World Assembly */
const config: DomainConfig = {
  domain: "efupal.ai",
  origin: "https://efupal.ai",
  group: "A",
  role: "primary",
  isPilot: false,
  isPrimary: true,
  title: "EFUPAL — QSOL-VS & World Assembly",
  tagline:
    "AI-native brand: post-quantum key assurance and the open global meeting of humans and agents.",
  products: [
    {
      id: "qsol-vs",
      name: "QSOL-VS",
      summary: "Attested entropy, post-quantum readiness, hybrid policy evidence.",
      url: "https://efupal.ai",
    },
    {
      id: "world-assembly",
      name: "World Assembly",
      summary: "Open coordination layer for humans and AI agents.",
      url: "https://efupal.ai/assembly",
    },
  ],
  emailFrom: "hello@efupal.ai",
  stacks: [...STACKS_ONLY],
  supabase: {
    projectRefEnv: "SUPABASE_PROJECT_REF_GROUP_A",
    schema: "group_a",
    waitlistTable: "waitlist_efupal_ai",
  },
  n8n: {
    workflowId: "efupal-ai-waitlist",
    webhookPath: "/webhook/efupal-ai/join",
  },
  lovable: {
    projectSlug: "efupal-ai",
    entry: "src/pages/Index.tsx",
  },
  github: {
    pagesCname: "efupal.ai",
    branch: "main",
  },
};

export default config;

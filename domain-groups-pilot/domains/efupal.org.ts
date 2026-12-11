import type { DomainConfig } from "./types.ts";
import { STACKS_ONLY } from "./types.ts";

/** Foundation / open charter — Group A */
const config: DomainConfig = {
  domain: "efupal.org",
  origin: "https://efupal.org",
  group: "A",
  role: "foundation",
  isPilot: false,
  isPrimary: false,
  title: "EFUPAL — Open Assembly Charter",
  tagline:
    "Nonprofit-layer charter site for the World Assembly — not a commerce front.",
  products: [
    {
      id: "assembly-charter",
      name: "Assembly Charter",
      summary: "Public membership rules for humans and agents.",
      url: "https://efupal.org/charter",
    },
  ],
  redirectsTo: undefined,
  emailFrom: "charter@efupal.org",
  stacks: [...STACKS_ONLY],
  supabase: {
    projectRefEnv: "SUPABASE_PROJECT_REF_GROUP_A",
    schema: "group_a",
    waitlistTable: "waitlist_efupal_org",
  },
  n8n: {
    workflowId: "efupal-org-charter",
    webhookPath: "/webhook/efupal-org/join",
  },
  lovable: {
    projectSlug: "efupal-org",
    entry: "src/pages/Index.tsx",
  },
  github: {
    pagesCname: "efupal.org",
    branch: "main",
  },
};

export default config;

#!/usr/bin/env npx tsx
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  ALL_DOMAINS,
  assertComplete,
  getGroup,
  getPilot,
  GROUP_A_DOMAINS,
  GROUP_B_DOMAINS,
  PILOT_DOMAIN,
} from "../domains/index.ts";

const ROOT = process.cwd();
let failures = 0;

function ok(msg: string): void {
  console.log(`  ✓ ${msg}`);
}

function fail(msg: string): void {
  failures += 1;
  console.error(`  ✗ ${msg}`);
}

function mustExist(rel: string): void {
  if (existsSync(join(ROOT, rel))) ok(rel);
  else fail(`missing ${rel}`);
}

console.log("Validate EFUPAL complete domains delivery\n");

assertComplete();
ok(`assertComplete() — ${ALL_DOMAINS.length} domains`);

const pilot = getPilot();
if (pilot.domain === PILOT_DOMAIN && pilot.isPilot && pilot.group === "B") {
  ok(`pilot is ${PILOT_DOMAIN} (Group B)`);
} else {
  fail(`pilot must be ${PILOT_DOMAIN} Group B`);
}

const a = getGroup("A").map((d) => d.domain);
const b = getGroup("B").map((d) => d.domain);
if (JSON.stringify(a) === JSON.stringify([...GROUP_A_DOMAINS])) {
  ok(`SQL/JSON Group A: ${a.join(", ")}`);
} else {
  fail(`Group A mismatch: ${a.join(", ")}`);
}
if (JSON.stringify(b) === JSON.stringify([...GROUP_B_DOMAINS])) {
  ok(`SQL/JSON Group B: ${b.join(", ")}`);
} else {
  fail(`Group B mismatch: ${b.join(", ")}`);
}

mustExist("domains/pilot.json");
mustExist("sql/group-a/001_schema.sql");
mustExist("sql/group-a/002_seed.sql");
mustExist("sql/group-b/001_schema.sql");
mustExist("sql/group-b/002_seed.sql");
mustExist("json/group-a/manifest.json");
mustExist("json/group-b/manifest.json");
mustExist("json/group-b/n8n/efupal-com-pilot-intake.workflow.json");
mustExist("supabase/migrations/20261211000000_group_b_paid_pilot_intake.sql");
mustExist("public/config.js");
mustExist("public/pilot-form.test.mjs");

for (const group of ["group-a", "group-b"]) {
  const dir = join(ROOT, "json", group, "n8n");
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".workflow.json") && name !== "efupal-com-pilot-intake.workflow.json")) {
    const workflow = JSON.parse(readFileSync(join(dir, file), "utf8")) as {
      active?: boolean;
      nodes: Array<{ name: string; type: string; parameters?: { url?: string; headerParameters?: { parameters?: Array<{ name: string }> } } }>;
      connections: Record<string, { main?: Array<Array<{ node: string }>> }>;
    };
    const names = new Set(workflow.nodes.map((node) => node.name));
    if (workflow.active !== false) fail(`${group}/${file} must stay inactive until credentials are configured`);
    for (const [source, outputs] of Object.entries(workflow.connections)) {
      if (!names.has(source)) fail(`${group}/${file} has unknown connection source ${source}`);
      for (const branch of outputs.main ?? []) {
        for (const edge of branch) {
          if (!names.has(edge.node)) fail(`${group}/${file} has unknown connection target ${edge.node}`);
        }
      }
    }
    for (const node of workflow.nodes.filter((item) => item.parameters?.url?.includes("/rest/v1/"))) {
      if (!node.parameters?.headerParameters?.parameters?.some((header) => header.name === "Content-Profile")) {
        fail(`${group}/${file} REST node ${node.name} is missing Content-Profile`);
      }
    }
  }
}

for (const group of ["group-a", "group-b"]) {
  const sql = readFileSync(join(ROOT, "supabase", "migrations", group === "group-a" ? "20261207000000_group_a.sql" : "20261207000001_group_b.sql"), "utf8");
  if (!/drop policy if exists/i.test(sql)) fail(`${group} migration must be rerunnable`);
  if (!/grant usage on schema/i.test(sql)) fail(`${group} migration must grant schema usage`);
}

for (const d of GROUP_A_DOMAINS) {
  mustExist(`domains/${d}.ts`);
  mustExist(`json/group-a/n8n/${d}.workflow.json`);
  mustExist(`json/group-a/lovable/${d}.project.json`);
}
for (const d of GROUP_B_DOMAINS) {
  mustExist(`domains/${d}.ts`);
  mustExist(`json/group-b/n8n/${d}.workflow.json`);
  mustExist(`json/group-b/lovable/${d}.project.json`);
}

mustExist("supabase/config.toml");
mustExist(".github/workflows/domains-delivery.yml");

const pilotJson = JSON.parse(
  readFileSync(join(ROOT, "domains/pilot.json"), "utf8"),
) as {
  domainsPilot: string;
  sql: { groupA: string[]; groupB: string[] };
  json: { groupA: string[]; groupB: string[] };
};

if (pilotJson.domainsPilot !== PILOT_DOMAIN) {
  fail("domains/pilot.json domainsPilot mismatch");
} else {
  ok("domains/pilot.json matches TypeScript pilot");
}

if (
  JSON.stringify(pilotJson.sql.groupA) === JSON.stringify([...GROUP_A_DOMAINS]) &&
  JSON.stringify(pilotJson.sql.groupB) === JSON.stringify([...GROUP_B_DOMAINS]) &&
  JSON.stringify(pilotJson.json.groupA) === JSON.stringify([...GROUP_A_DOMAINS]) &&
  JSON.stringify(pilotJson.json.groupB) === JSON.stringify([...GROUP_B_DOMAINS])
) {
  ok("pilot.json sql/json groups aligned");
} else {
  fail("pilot.json group lists out of sync");
}

console.log("");
if (failures > 0) {
  console.error(`FAILED with ${failures} error(s)`);
  process.exit(1);
}
console.log("ALL CHECKS PASSED");

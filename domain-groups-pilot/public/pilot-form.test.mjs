import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("./app.js", import.meta.url), "utf8");
const workflow = JSON.parse(
  readFileSync(
    new URL("../json/group-b/n8n/efupal-com-pilot-intake.workflow.json", import.meta.url),
    "utf8",
  ),
);
const sql = readFileSync(
  new URL("../supabase/migrations/20261211000000_group_b_paid_pilot_intake.sql", import.meta.url),
  "utf8",
);

 test("pilot request form collects consent and submits to configurable webhook", () => {
  assert.match(html, /id="pilot-form"/);
  assert.match(html, /name="privacy_consent" required/);
  assert.match(html, /name="ai_use_case" required/);
  assert.match(app, /window\.EFUPAL_PILOT_WEBHOOK/);
  assert.match(app, /credentials: "omit"/);
  assert.match(app, /result\.ok !== true/);
  assert.doesNotMatch(app, /localStorage/);
});

test("pilot workflow validates request, persists to Group B, and is not prematurely active", () => {
  assert.equal(workflow.active, false);
  const nodeNames = new Set(workflow.nodes.map((node) => node.name));
  for (const [source, groups] of Object.entries(workflow.connections)) {
    assert.ok(nodeNames.has(source), `missing source node ${source}`);
    for (const edges of Object.values(groups)) {
      for (const branch of edges) {
        for (const edge of branch) assert.ok(nodeNames.has(edge.node), `missing target ${edge.node}`);
      }
    }
  }
  const dbNode = workflow.nodes.find((node) => node.id === "pilot-supabase");
  assert.match(dbNode.parameters.url, /paid_pilot_requests/);
  assert.ok(dbNode.parameters.headerParameters.parameters.some((header) => header.name === "Content-Profile" && header.value === "group_b"));
});

test("Group B migration requires consent and bounds public input", () => {
  assert.match(sql, /privacy_consent boolean not null check \(privacy_consent = true\)/);
  assert.match(sql, /create policy "group_b_paid_pilot_request_insert"/);
  assert.match(sql, /grant insert on group_b\.paid_pilot_requests to anon/);
  assert.doesNotMatch(sql, /grant select on group_b\.paid_pilot_requests/);
});

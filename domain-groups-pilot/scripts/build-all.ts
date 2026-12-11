#!/usr/bin/env npx tsx
/**
 * Compress all complete EFUPAL domain projects into one pilot delivery package.
 * Stacks only: Supabase, n8n cloud, GitHub, Lovable.dev
 */
import { createHash } from "node:crypto";
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative } from "node:path";
import { spawnSync } from "node:child_process";
import {
  assertComplete,
  domains,
  getGroup,
  getPilot,
  PILOT_DOMAIN,
} from "../domains/index.ts";

const ROOT = process.cwd();
const OUT = join(ROOT, "delivery");
const PACK_DIR = join(OUT, "efupal-domains-complete");
const PACK_TGZ = join(OUT, "efupal-domains-complete.tgz");

const args = new Set(process.argv.slice(2));
const pack = args.has("--pack") || !args.has("--domains-only");

function ensureDir(path: string): void {
  mkdirSync(path, { recursive: true });
}

function sha256(path: string): string {
  const hash = createHash("sha256");
  hash.update(readFileSync(path));
  return hash.digest("hex");
}

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function emitDomainRegistry(): void {
  assertComplete();
  const pilot = getPilot();
  const registry = {
    domainsPilot: PILOT_DOMAIN,
    generatedAt: new Date().toISOString(),
    stacksOnly: ["supabase", "n8n", "github", "lovable"],
    pilot,
    groupA: getGroup("A"),
    groupB: getGroup("B"),
    all: domains,
  };

  ensureDir(join(OUT, "registry"));
  writeFileSync(
    join(OUT, "registry", "domains.json"),
    JSON.stringify(registry, null, 2) + "\n",
  );

  for (const cfg of domains) {
    const dir = join(OUT, "ts", cfg.domain);
    ensureDir(dir);
    writeFileSync(join(dir, "config.json"), JSON.stringify(cfg, null, 2) + "\n");
    writeFileSync(
      join(dir, "CNAME"),
      cfg.github.pagesCname + "\n",
    );
  }

  console.log(`✓ Domain registry: ${domains.length} domains (pilot=${pilot.domain})`);
}

function stageCompleteTree(): void {
  if (existsSync(PACK_DIR)) rmSync(PACK_DIR, { recursive: true, force: true });
  ensureDir(PACK_DIR);

  const copies: Array<[string, string]> = [
    ["domains", "domains"],
    ["sql", "sql"],
    ["json", "json"],
    ["supabase", "supabase"],
    ["scripts", "scripts"],
    ["public", "public"],
    ["docs", "docs"],
    ["package.json", "package.json"],
    ["tsconfig.json", "tsconfig.json"],
    ["README.md", "README.md"],
    ["START_HERE.md", "START_HERE.md"],
  ];

  for (const [src, dest] of copies) {
    const from = join(ROOT, src);
    if (!existsSync(from)) continue;
    const to = join(PACK_DIR, dest);
    const st = statSync(from);
    if (st.isDirectory()) cpSync(from, to, { recursive: true });
    else {
      ensureDir(join(to, ".."));
      copyFileSync(from, to);
    }
  }

  // GitHub Pages CNAMEs per domain under delivery pack
  for (const cfg of domains) {
    const cnameDir = join(PACK_DIR, "github", "cnames");
    ensureDir(cnameDir);
    writeFileSync(join(cnameDir, cfg.domain + ".CNAME"), cfg.github.pagesCname + "\n");
  }

  const manifest = {
    name: "efupal-domains-complete",
    domainsPilot: PILOT_DOMAIN,
    stacksOnly: ["supabase", "n8n", "github", "lovable"],
    sql: {
      groupA: getGroup("A").map((d) => d.domain),
      groupB: getGroup("B").map((d) => d.domain),
    },
    json: {
      groupA: getGroup("A").map((d) => d.domain),
      groupB: getGroup("B").map((d) => d.domain),
    },
    tsMainGithub: domains.map((d) => d.domain),
    builtAt: new Date().toISOString(),
  };
  writeFileSync(
    join(PACK_DIR, "DELIVERY.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );

  console.log(`✓ Staged complete tree → ${relative(ROOT, PACK_DIR)}`);
}

function compressPack(): void {
  ensureDir(OUT);
  if (existsSync(PACK_TGZ)) rmSync(PACK_TGZ);

  const result = spawnSync(
    "tar",
    ["-czf", PACK_TGZ, "-C", OUT, "efupal-domains-complete"],
    { stdio: "inherit" },
  );
  if (result.status !== 0) {
    throw new Error("tar compress failed");
  }

  const files = walkFiles(PACK_DIR);
  const checksums = Object.fromEntries(
    files.map((f) => [relative(PACK_DIR, f), sha256(f)]),
  );
  writeFileSync(
    join(OUT, "CHECKSUMS.sha256.json"),
    JSON.stringify(
      {
        archive: relative(ROOT, PACK_TGZ),
        archiveSha256: sha256(PACK_TGZ),
        bytes: statSync(PACK_TGZ).size,
        fileCount: files.length,
        files: checksums,
      },
      null,
      2,
    ) + "\n",
  );

  console.log(
    `✓ Compressed → ${relative(ROOT, PACK_TGZ)} (${statSync(PACK_TGZ).size} bytes, ${files.length} files)`,
  );
}

function main(): void {
  console.log("EFUPAL build-all — stacks: Supabase · n8n · GitHub · Lovable.dev");
  emitDomainRegistry();
  if (pack) {
    stageCompleteTree();
    compressPack();
  }
  console.log("Done.");
}

main();

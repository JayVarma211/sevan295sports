#!/usr/bin/env node
/**
 * Cloudflare zone migration helper.
 *
 * Moves a zone from one Cloudflare account to another without downtime:
 *   export  -> read everything from the old account (read-only)
 *   plan    -> show what import will create (no writes)
 *   import  -> create zone + DNS + settings + rules in the new account
 *   verify  -> check zone status and nameservers
 *   delete-old -> remove the zone from the old account (last step only)
 *
 * Credentials come from .cfmigrate.json (gitignored) or environment variables.
 */

import fs from "node:fs/promises";
import path from "node:path";

const API = "https://api.cloudflare.com/client/v4";
const CONFIG_FILE = path.join(process.cwd(), ".cfmigrate.json");

const DEFAULTS = {
  domain: "acticossportsandevents.com",
  oldToken: "",
  newToken: "",
  newAccountId: "",
};

/* ------------------------------------------------------------------ setup */

async function loadConfig() {
  let file = {};
  try {
    file = JSON.parse(await fs.readFile(CONFIG_FILE, "utf8"));
  } catch {
    /* config file is optional */
  }
  const cfg = {
    domain: process.env.CF_DOMAIN || file.domain || DEFAULTS.domain,
    oldToken: process.env.OLD_CF_TOKEN || file.oldToken || "",
    newToken: process.env.NEW_CF_TOKEN || file.newToken || "",
    newAccountId: process.env.NEW_CF_ACCOUNT_ID || file.newAccountId || "",
  };
  return cfg;
}

function outDir(domain) {
  return path.join(process.cwd(), "cf-export", domain);
}

/* -------------------------------------------------------------- api client */

function makeClient(token, label) {
  if (!token) {
    throw new Error(
      `${label} token missing. Add "${label === "old" ? "oldToken" : "newToken"}" to .cfmigrate.json`,
    );
  }
  return async function cf(method, urlPath, body) {
    const res = await fetch(API + urlPath, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = { success: false, errors: [{ code: res.status, message: text.slice(0, 300) }] };
    }
    if (!json.success) {
      const msg =
        (json.errors || []).map((e) => `${e.code}: ${e.message}`).join("; ") ||
        `HTTP ${res.status}`;
      throw new Error(`[${label}] ${method} ${urlPath} -> ${msg}`);
    }
    return json.result;
  };
}

async function paginate(cf, urlPath, key) {
  const all = [];
  for (let page = 1; page <= 100; page++) {
    const sep = urlPath.includes("?") ? "&" : "?";
    const batch = await cf("GET", `${urlPath}${sep}per_page=100&page=${page}`);
    const rows = Array.isArray(batch) ? batch : batch[key] || [];
    all.push(...rows);
    if (!Array.isArray(batch) && batch.result_info) {
      if (page >= batch.result_info.total_pages) break;
    } else if (rows.length < 100) {
      break;
    }
  }
  return all;
}

/* ------------------------------------------------------------------ export */

async function findZone(cf, domain, label) {
  const zones = await cf("GET", `/zones?name=${encodeURIComponent(domain)}`);
  if (!zones.length) {
    throw new Error(`[${label}] zone ${domain} not visible to this token`);
  }
  return zones[0];
}

async function cmdExport(cfg) {
  const oldCf = makeClient(cfg.oldToken, "old");
  const zone = await findZone(oldCf, cfg.domain, "old");
  const zid = zone.id;

  console.log(`\nExporting ${zone.name} (${zid}) from ${zone.account?.name ?? "old account"}\n`);

  const [dns, settings, pagerules, rulesetsList] = await Promise.all([
    paginate(oldCf, `/zones/${zid}/dns_records`, "result"),
    oldCf("GET", `/zones/${zid}/settings`),
    oldCf("GET", `/zones/${zid}/pagerules`).catch(() => []),
    oldCf("GET", `/zones/${zid}/rulesets`).catch(() => []),
  ]);

  const rulesets = [];
  for (const rs of rulesetsList || []) {
    if (rs.kind !== "zone" || rs.phase === "http_request_sanitize") continue;
    try {
      const full = await oldCf("GET", `/zones/${zid}/rulesets/${rs.id}`);
      if ((full.rules || []).length) {
        rulesets.push({ phase: full.phase, name: full.name, rules: full.rules });
      }
    } catch (err) {
      console.warn(`  ! ruleset ${rs.name} (${rs.phase}) not readable: ${err.message}`);
    }
  }

  const payload = {
    exportedAt: new Date().toISOString(),
    sourceAccount: { id: zone.account?.id, name: zone.account?.name },
    zone: {
      id: zone.id,
      name: zone.name,
      status: zone.status,
      type: zone.type,
      plan: zone.plan?.name,
      nameservers: zone.name_servers,
      originalNameservers: zone.original_name_servers,
      createdOn: zone.created_on,
      activatedOn: zone.activated_on,
    },
    dns,
    settings,
    pagerules: pagerules || [],
    rulesets,
  };

  const dir = outDir(cfg.domain);
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, "export.json");
  await fs.writeFile(file, JSON.stringify(payload, null, 2));

  console.log(`  DNS records : ${dns.length}`);
  console.log(`  Settings    : ${settings.length}`);
  console.log(`  Page rules  : ${payload.pagerules.length}`);
  console.log(`  Rulesets    : ${rulesets.length} (${rulesets.map((r) => r.phase).join(", ") || "-"})`);
  console.log(`\nSaved -> ${path.relative(process.cwd(), file)}\n`);

  const proxied = dns.filter((r) => r.proxied).length;
  console.log(`  proxied: ${proxied}   dns-only: ${dns.length - proxied}`);
  const byType = {};
  for (const r of dns) byType[r.type] = (byType[r.type] || 0) + 1;
  console.log(`  types: ${Object.entries(byType).map(([k, v]) => `${k}=${v}`).join(" ")}\n`);

  return payload;
}

/* -------------------------------------------------------------------- load */

async function loadExport(cfg) {
  const file = path.join(outDir(cfg.domain), "export.json");
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch {
    throw new Error(`No export found at ${file}. Run "export" first.`);
  }
}

/* ------------------------------------------------------------------- plan */

function isManaged(rec) {
  return Boolean(rec.meta?.managed) || rec.locked === true;
}

/**
 * `100::` is Cloudflare's placeholder origin. It shows up when a hostname is
 * bound to a Cloudflare Pages project or a Worker instead of a real server.
 * Pages creates/owns these records when a custom domain is attached, so the
 * migration must not create them by hand.
 */
function isPlaceholder(rec) {
  return rec.content === "100::";
}

function importableRecords(data) {
  return data.dns.filter((r) => !isManaged(r) && !isPlaceholder(r));
}

async function cmdPlan(cfg) {
  const data = await loadExport(cfg);
  const newCf = makeClient(cfg.newToken, "new");

  const existing = await newCf("GET", `/zones?name=${encodeURIComponent(cfg.domain)}`);
  const target = existing[0];

  console.log(`\nMigration plan for ${cfg.domain}\n`);
  if (target) {
    console.log(`  zone already exists in new account: ${target.id} (${target.status})`);
  } else {
    console.log("  zone will be CREATED in the new account");
  }

  const importable = importableRecords(data);
  console.log(`\n  DNS records to create : ${importable.length}`);
  console.log(`  DNS records skipped   : ${data.dns.length - importable.length} (managed / 100:: placeholder)`);
  console.log(`  Settings to apply     : ${data.settings.length}`);
  console.log(`  Page rules to create  : ${data.pagerules.length}`);
  console.log(`  Rulesets to apply     : ${data.rulesets.length}`);

  console.log("\n  Records:");
  for (const r of importable) {
    const name = r.name === cfg.domain ? "@" : r.name.replace(`.${cfg.domain}`, "");
    console.log(`    ${r.type.padEnd(6)} ${name.padEnd(28)} ${r.proxied ? "[proxied]" : "[dns]"} ${r.content}`);
  }
  console.log("");
}

/* ----------------------------------------------------------------- import */

function cleanRecord(rec) {
  const body = {
    type: rec.type,
    name: rec.name,
    ttl: rec.ttl ?? 1,
  };
  if (rec.content !== undefined) body.content = rec.content;
  if (rec.data !== undefined) body.data = rec.data;
  if (rec.priority !== undefined) body.priority = rec.priority;
  if (rec.proxied !== undefined) body.proxied = rec.proxied;
  if (rec.comment) body.comment = rec.comment;
  if (rec.tags?.length) body.tags = rec.tags;
  if (rec.settings && Object.keys(rec.settings).length) body.settings = rec.settings;
  return body;
}

const READ_ONLY_SETTINGS = new Set([
  "advanced_ddos",
  "ciphers",
  "cname_flattening",
  "h2_prioritization",
  "http3",
  "image_resizing",
  "max_upload",
  "mirage",
  "orange_to_orange",
  "origin_max_http_version",
  "proxy_read_timeout",
  "ssl_recommender",
  "visitor_ip",
  "prefetch_preload",
]);

async function cmdImport(cfg, apply) {
  const data = await loadExport(cfg);
  const newCf = makeClient(cfg.newToken, "new");
  if (!cfg.newAccountId) throw new Error("newAccountId missing in .cfmigrate.json");

  console.log(`\nImporting ${cfg.domain} -> account ${cfg.newAccountId}${apply ? "" : "  (DRY RUN)"}\n`);

  let zone = (await newCf("GET", `/zones?name=${encodeURIComponent(cfg.domain)}`))[0];

  if (!zone) {
    if (!apply) {
      console.log("  [dry] would create zone (with jump_start DNS scan)");
      console.log("\nDry run complete. Re-run with --apply to write.\n");
      return;
    }
    const created = await newCf("POST", "/zones", {
      name: cfg.domain,
      account: { id: cfg.newAccountId },
      type: "full",
      jump_start: Boolean(cfg.jumpStart),
    });
    zone = created;
    console.log(`  created zone ${zone.id}`);
    console.log(`  assigned nameservers: ${(zone.name_servers || []).join(", ")}`);
    await new Promise((r) => setTimeout(r, 2000));
  } else {
    console.log(`  zone already present: ${zone.id} (${zone.status})`);
  }

  const zid = zone.id;

  /* ---------------------------------------------------------- dns records */
  const current = await paginate(newCf, `/zones/${zid}/dns_records`, "result");
  const fingerprint = (r) =>
    `${r.type}|${r.name}|${r.content ?? JSON.stringify(r.data ?? {})}|${r.priority ?? ""}`;
  const have = new Set(current.map(fingerprint));

  let created = 0;
  const failures = [];
  for (const rec of importableRecords(data)) {
    if (have.has(fingerprint(rec))) continue;
    const body = cleanRecord(rec);
    if (!apply) {
      console.log(`  [dry] DNS ${body.type} ${body.name}`);
      created++;
      continue;
    }
    try {
      await newCf("POST", `/zones/${zid}/dns_records`, body);
      created++;
    } catch (err) {
      failures.push(`DNS ${body.type} ${body.name} -> ${err.message}`);
    }
  }
  if (apply) console.log(`  DNS records created: ${created}`);

  /* ------------------------------------------------------------- settings */
  const skip = new Set(READ_ONLY_SETTINGS);
  let applied = 0;
  for (const s of data.settings) {
    if (skip.has(s.id)) continue;
    if (!apply) continue;
    try {
      await newCf("PATCH", `/zones/${zid}/settings/${s.id}`, { value: s.value });
      applied++;
    } catch (err) {
      failures.push(`setting ${s.id} -> ${err.message}`);
    }
  }
  if (apply) console.log(`  settings applied: ${applied}`);

  /* ------------------------------------------------------------ page rules */
  if (apply && data.pagerules?.length) {
    const existingRules = await newCf("GET", `/zones/${zid}/pagerules`).catch(() => []);
    const haveUrl = new Set(existingRules.map((r) => r.targets?.[0]?.constraint?.value));
    let n = 0;
    for (const pr of data.pagerules) {
      if (haveUrl.has(pr.targets?.[0]?.constraint?.value)) continue;
      try {
        await newCf("POST", `/zones/${zid}/pagerules`, {
          targets: pr.targets,
          actions: pr.actions,
          priority: pr.priority,
          status: pr.status || "active",
        });
        n++;
      } catch (err) {
        failures.push(`pagerule ${pr.targets?.[0]?.constraint?.value} -> ${err.message}`);
      }
    }
    console.log(`  page rules created: ${n}`);
  }

  /* -------------------------------------------------------------- rulesets */
  if (apply && data.rulesets?.length) {
    for (const rs of data.rulesets) {
      try {
        await newCf("PUT", `/zones/${zid}/rulesets/phases/${rs.phase}/entrypoint`, {
          rules: rs.rules.map((r) => ({
            action: r.action,
            description: r.description,
            expression: r.expression,
            enabled: r.enabled,
            action_parameters: r.action_parameters,
          })),
        });
        console.log(`  ruleset applied: ${rs.phase} (${rs.rules.length} rules)`);
      } catch (err) {
        failures.push(`ruleset ${rs.phase} -> ${err.message}`);
      }
    }
  }

  if (failures.length) {
    console.log("\n  WARNINGS:");
    for (const f of failures) console.log(`   - ${f}`);
  }

  const finalZone = await newCf("GET", `/zones/${zid}`);
  console.log(`\n  Zone status : ${finalZone.status}`);
  console.log(`  Nameservers : ${(finalZone.name_servers || []).join(", ")}`);
  console.log(`\n  Next: update nameservers at the registrar (Hostinger) to the values above.`);
  if (!apply) console.log("  (dry run - nothing was written)\n");
  else console.log("");
}

/* ----------------------------------------------------------------- verify */

async function cmdVerify(cfg) {
  const newCf = makeClient(cfg.newToken, "new");
  const zone = (await newCf("GET", `/zones?name=${encodeURIComponent(cfg.domain)}`))[0];
  if (!zone) {
    console.log(`\n  ${cfg.domain} is NOT in the new account yet.\n`);
    return;
  }
  const ns = await newCf("GET", `/zones/${zone.id}/dns_records?type=NS`).catch(() => null);
  console.log(`\n  Zone     : ${zone.name} (${zone.id})`);
  console.log(`  Status   : ${zone.status}`);
  console.log(`  Account  : ${zone.account?.name}`);
  console.log(`  NS       : ${(zone.name_servers || []).join(", ")}`);

  const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${cfg.domain}&type=NS`, {
    headers: { accept: "application/dns-json" },
  }).then((r) => r.json());
  const live = (res.Answer || []).map((a) => a.data.replace(/\.$/, "")).sort();
  console.log(`  Live NS  : ${live.join(", ")}`);
  const match =
    live.length === (zone.name_servers || []).length &&
    live.every((n) => (zone.name_servers || []).includes(n));
  console.log(`  ${match ? "OK - nameservers match" : "PENDING - registrar still points elsewhere"}\n`);
  if (ns) console.log(`  apex NS records in zone: ${ns.length}`);
}

/* ------------------------------------------------------------- delete old */

async function cmdDeleteOld(cfg, confirmed) {
  const oldCf = makeClient(cfg.oldToken, "old");
  const newCf = makeClient(cfg.newToken, "new");

  const oldZone = (await oldCf("GET", `/zones?name=${encodeURIComponent(cfg.domain)}`))[0];
  if (!oldZone) {
    console.log(`\n  ${cfg.domain} not in the old account. Nothing to delete.\n`);
    return;
  }

  const newZone = (await newCf("GET", `/zones?name=${encodeURIComponent(cfg.domain)}`))[0];
  const ready = newZone && newZone.status === "active";
  const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${cfg.domain}&type=NS`, {
    headers: { accept: "application/dns-json" },
  }).then((r) => r.json());
  const live = (res.Answer || []).map((a) => a.data.replace(/\.$/, "")).sort();
  const nsSwitched =
    newZone && live.length > 0 && live.every((n) => newZone.name_servers.includes(n));

  console.log(`\n  Deleting ${cfg.domain} from old account ${oldZone.account?.id}`);
  console.log(`  new zone active : ${ready ? "yes" : "NO"}`);
  console.log(`  nameservers     : ${nsSwitched ? "switched" : "NOT switched"}`);

  if (!ready || !nsSwitched) {
    console.log("\n  ABORT: new zone is not fully live. Deleting now would cause downtime.\n");
    process.exitCode = 1;
    return;
  }
  if (!confirmed) {
    console.log("\n  Guard passed. Re-run with --yes to actually delete.\n");
    return;
  }

  await oldCf("DELETE", `/zones/${oldZone.id}`);
  console.log("  deleted.\n");
}

/* ------------------------------------------------------------------- main */

async function main() {
  const [cmd, ...flags] = process.argv.slice(2);
  const cfg = await loadConfig();
  const usage = `
Usage: node scripts/cf-zone-migrate.mjs <command> [flags]

Commands:
  export       read DNS, settings, page rules, rulesets from the old account
  plan         show what import would create (no writes)
  import       create zone + records in the new account  [--apply]
  verify       check zone status and nameserver match
  delete-old   remove zone from the old account          [--yes]

Config: .cfmigrate.json  { domain, oldToken, newToken, newAccountId }
`;

  switch (cmd) {
    case "export":
      await cmdExport(cfg);
      break;
    case "plan":
      await cmdPlan(cfg);
      break;
    case "import":
      await cmdImport(cfg, flags.includes("--apply"));
      break;
    case "verify":
      await cmdVerify(cfg);
      break;
    case "delete-old":
      await cmdDeleteOld(cfg, flags.includes("--yes"));
      break;
    default:
      console.log(usage);
      if (cmd) process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(`\n  ERROR: ${err.message}\n`);
  process.exitCode = 1;
});

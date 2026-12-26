#!/usr/bin/env node
import { placeCrudTemplates } from "../src/index.js";

const rawArgs = process.argv.slice(2);
const force = rawArgs.includes("--force");
const asJson = rawArgs.includes("--json");
const args = rawArgs.filter((arg) => arg !== "--force" && arg !== "--json");

if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage:");
    console.log("  json-api-builder-templates-app-crud                # place all CRUD templates");
    console.log("  json-api-builder-templates-app-crud <item>         # e.g. create, read, update, delete");
    console.log("  json-api-builder-templates-app-crud <fw> <item>    # e.g. hono create");
    console.log("  Flags: --force  --json");
    process.exit(0);
}

const target = args.length >= 2 ? `${args[0]}/${args[1]}` : (args[0] || "all");
const result = placeCrudTemplates({ cwd: process.cwd(), target, force });

if (asJson) {
    console.log(JSON.stringify(result, null, 2));
} else if (!result.ok) {
    console.error(result.error);
    console.error("Available:", result.available.join(", "));
} else {
    for (const f of result.created) console.log(`created  ${f}`);
    for (const f of result.skipped) console.log(`skipped  ${f}`);
    console.log(`Done! Created ${result.created.length}, skipped ${result.skipped.length}.`);
}

process.exit(result.ok ? 0 : 1);

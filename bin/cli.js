#!/usr/bin/env node
import { placeCrudTemplates, getAvailableLevels, discoverLevels, discoverCrud } from "../src/index.js";

const rawArgs = process.argv.slice(2);
const force = rawArgs.includes("--force");
const asJson = rawArgs.includes("--json");
const runtimeIdx = rawArgs.indexOf("--runtime");
const runtime = runtimeIdx !== -1
    ? rawArgs[runtimeIdx + 1]
    : rawArgs.includes("--node")
        ? "node"
        : "hono";

const skipIndices = new Set();
if (runtimeIdx !== -1) {
    skipIndices.add(runtimeIdx);
    skipIndices.add(runtimeIdx + 1);
}

const args = rawArgs.filter((arg, i) =>
    arg !== "--force" &&
    arg !== "--json" &&
    arg !== "--node" &&
    !skipIndices.has(i)
);

const HELP_ARGS = new Set(["help", "-help", "--help", "h", "-h", "--h"]);
const isHelp = args.some((arg) => HELP_ARGS.has(arg.toLowerCase()));

if (isHelp) {
    const levels = getAvailableLevels();
    const width = levels.reduce((max, entry) => Math.max(max, entry.level.length), 0);
    const files = discoverCrud(runtime).items.map((item) => item.targetPath);

    console.log("json-api-builder-templates-app-crud");
    console.log("Place all CRUD template files from json-api-builder-input into the current folder");
    console.log("after checking that the expected host file for <level> exists.");
    console.log("");
    console.log("Usage:");
    console.log("  json-api-builder-templates-app-crud [--runtime hono|node] [--node]");
    console.log("  json-api-builder-templates-app-crud <level> [--runtime hono|node] [--node]");
    console.log("  json-api-builder-templates-app-crud discover");
    console.log("");
    console.log("Valid levels (from json-api-builder-input):");
    for (const { level, hostFile } of levels) {
        console.log(`  ${level.padEnd(width)}  (checks ${hostFile})`);
    }
    console.log("");
    console.log(`Templates placed (${runtime}):`);
    console.log(`  ${files.join(", ") || "(none)"}`);
    console.log("");
    console.log("Flags:");
    console.log("  --runtime <hono|node>            pick template runtime (default: hono)");
    console.log("  --node                           shorthand for --runtime node");
    console.log("  --force                          overwrite existing files");
    console.log("  --json                           print JSON output");
    console.log("  help, -help, --help, h, -h, --h  show this help");
    process.exit(0);
}

if (args.length > 1) {
    console.error("Expected at most one argument: <level> (default: app) or discover.");
    process.exit(1);
}

if (args[0]?.toLowerCase() === "discover") {
    const report = discoverLevels(process.cwd());
    if (asJson) {
        console.log(JSON.stringify(report, null, 2));
    } else {
        const width = report.levels.reduce((max, entry) => Math.max(max, entry.level.length), 0);
        console.log(`Folder: ${report.cwd}`);
        if (report.detected.length > 0) {
            const labels = report.detected.map((d) => `${d.level} (${d.hostFile})`).join(", ");
            console.log(`Detected level: ${labels}`);
            console.log("");
            console.log("Run:");
            for (const cmd of report.suggestedCommands) {
                console.log(`  ${cmd}`);
            }
        } else {
            const expected = report.levels.map((l) => l.hostFile).join(", ");
            console.log(`Detected level: none (no ${expected} found)`);
            console.log("");
            console.log("Valid levels:");
            for (const { level, hostFile } of report.levels) {
                console.log(`  ${level.padEnd(width)}  (requires ${hostFile})`);
            }
        }
    }
    process.exit(0);
}

const level = args[0] || "app";
const result = placeCrudTemplates({ cwd: process.cwd(), level, runtime, force });

if (asJson) {
    console.log(JSON.stringify(result, null, 2));
} else if (!result.ok) {
    console.error(result.error);
    if (result.available.length > 0) {
        console.error("Available:", result.available.join(", "));
    }
} else {
    for (const f of result.created) console.log(`created  ${f}`);
    for (const f of result.skipped) console.log(`skipped  ${f}`);
    for (const f of result.dataCreated ?? []) console.log(`data     ${f}`);
    for (const f of result.dataSkipped ?? []) console.log(`exists   ${f}`);
    const tableInfo = result.tables?.length ? ` Tables: ${result.tables.join(", ")}.` : "";
    console.log(`Done! Created ${result.created.length}, skipped ${result.skipped.length}.${tableInfo}`);
}

process.exit(result.ok ? 0 : 1);

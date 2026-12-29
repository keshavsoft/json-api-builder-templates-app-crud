import fs from "node:fs";
import path from "node:path";
import { checkLevel, getAvailableLevels, discoverLevels } from "./checkLevel/index.js";
import { discoverCrud } from "./discoverCrud/index.js";
import { discoverSchemas } from "./discoverSchemas/index.js";
import { renderCrud } from "./renderCrud/index.js";
import { writeCrud } from "./writeCrud/index.js";

export { getAvailableLevels, discoverLevels, discoverCrud, discoverSchemas };

function ensureTableDataFiles(cwd, schemas, { force = false } = {}) {
    const created = [];
    const skipped = [];

    for (const schema of schemas) {
        const relPath = `data/${schema.name}.json`;
        const absPath = path.join(cwd, relPath);
        if (fs.existsSync(absPath) && !force) {
            skipped.push(relPath);
            continue;
        }
        fs.mkdirSync(path.dirname(absPath), { recursive: true });
        fs.writeFileSync(absPath, "[]\n", "utf8");
        created.push(relPath);
    }

    return { created, skipped };
}

/**
 * Schema-aware 5-stage orchestrator (v5):
 * 1. checkLevel      -> verify cwd has the host file for `level` (default: "app" -> app.js)
 * 2. discoverSchemas -> read <cwd>/schemas/*.json (if present)
 * 3. discoverCrud    -> read templates from input.templates.crud[runtime]
 * 4. renderCrud      -> expand per-table AST clones (or single default set when no schemas/)
 * 5. writeCrud       -> write <table>/<op>.js (and seed data/<table>.json when schemas/ is used)
 */
export function placeCrudTemplates({ cwd = process.cwd(), level = "app", runtime = "hono", force = false } = {}) {
    const levelCheck = checkLevel(cwd, level);
    if (!levelCheck.ok) {
        return {
            ok: false,
            cwd,
            level: levelCheck.level,
            runtime,
            hostFile: levelCheck.hostFile,
            inputVersion: levelCheck.inputVersion,
            error: levelCheck.error,
            available: [],
            tables: [],
            created: [],
            skipped: [],
            dataCreated: [],
            dataSkipped: []
        };
    }

    const plan = discoverCrud(runtime);
    if (plan.items.length === 0) {
        const known = plan.runtimes.length ? ` Known runtimes: ${plan.runtimes.join(", ")}.` : "";
        return {
            ok: false,
            cwd,
            level: levelCheck.level,
            runtime,
            hostFile: levelCheck.hostFile,
            inputVersion: plan.inputVersion,
            error: `No CRUD templates found for runtime "${runtime}" in json-api-builder-input.${known}`,
            available: plan.runtimes,
            tables: [],
            created: [],
            skipped: [],
            dataCreated: [],
            dataSkipped: []
        };
    }

    let schemaReport;
    try {
        schemaReport = discoverSchemas(cwd);
    } catch (error) {
        return {
            ok: false,
            cwd,
            level: levelCheck.level,
            runtime,
            hostFile: levelCheck.hostFile,
            inputVersion: plan.inputVersion,
            error: error.message,
            available: [],
            tables: [],
            created: [],
            skipped: [],
            dataCreated: [],
            dataSkipped: []
        };
    }

    const expandedPlan = schemaReport.found
        ? {
            ...plan,
            items: schemaReport.schemas.flatMap((schema) =>
                plan.items.map((item) => ({
                    ...item,
                    table: schema.name,
                    targetPath: `${schema.name}/${item.targetPath}`
                }))
            )
        }
        : plan;

    const rendered = renderCrud(expandedPlan);
    const saved = writeCrud(cwd, rendered, { force });
    const dataSaved = schemaReport.found
        ? ensureTableDataFiles(cwd, schemaReport.schemas, { force })
        : { created: [], skipped: [] };

    return {
        ok: true,
        cwd,
        level: levelCheck.level,
        runtime,
        hostFile: levelCheck.hostFile,
        inputVersion: plan.inputVersion,
        tables: schemaReport.schemas.map((s) => s.name),
        created: saved.created,
        skipped: saved.skipped,
        dataCreated: dataSaved.created,
        dataSkipped: dataSaved.skipped
    };
}

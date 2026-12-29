import { checkLevel, getAvailableLevels, discoverLevels } from "./checkLevel/index.js";
import { discoverCrud } from "./discoverCrud/index.js";
import { renderCrud } from "./renderCrud/index.js";
import { writeCrud } from "./writeCrud/index.js";

export { getAvailableLevels, discoverLevels, discoverCrud };

/**
 * Clean 4-stage orchestrator (v4, supports runtime: "hono" | "node"):
 * 1. checkLevel   -> verify cwd has the host file for `level` (default: "app" -> app.js)
 * 2. discoverCrud -> read all templates from input.templates.crud[runtime]
 * 3. renderCrud   -> print ESTree ASTs in memory via estree-printer
 * 4. writeCrud    -> write <name>.js files to cwd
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
            created: [],
            skipped: []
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
            created: [],
            skipped: []
        };
    }

    const rendered = renderCrud(plan);
    const saved = writeCrud(cwd, rendered, { force });

    return {
        ok: true,
        cwd,
        level: levelCheck.level,
        runtime,
        hostFile: levelCheck.hostFile,
        inputVersion: plan.inputVersion,
        created: saved.created,
        skipped: saved.skipped
    };
}

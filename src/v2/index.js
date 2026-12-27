import { checkAppLevel } from "./checkAppLevel/index.js";
import { discoverCrud } from "./discoverCrud/index.js";
import { renderCrud } from "./renderCrud/index.js";
import { writeCrud } from "./writeCrud/index.js";

/**
 * Clean 4-stage orchestrator (v2, app-level CRUD only):
 * 1. checkAppLevel → verify cwd has input.mappings.app (app.js)
 * 2. discoverCrud  → read & filter input.templates.crud
 * 3. renderCrud    → print ESTree ASTs in memory via estree-printer
 * 4. writeCrud     → write <name>.js files to cwd
 */
export function placeCrudTemplates({ cwd = process.cwd(), target = "all", force = false } = {}) {
    const appCheck = checkAppLevel(cwd);
    if (!appCheck.ok) {
        return {
            ok: false,
            cwd,
            target: String(target || "all").trim() || "all",
            inputVersion: appCheck.inputVersion,
            appFile: appCheck.appFile,
            error: appCheck.error,
            available: [],
            created: [],
            skipped: []
        };
    }

    const plan = discoverCrud(target);
    if (plan.items.length === 0) {
        return {
            ok: false,
            cwd,
            target: plan.target,
            inputVersion: plan.inputVersion,
            appFile: appCheck.appFile,
            error: `No CRUD template matched "${plan.target}".`,
            available: plan.available,
            created: [],
            skipped: []
        };
    }

    const rendered = renderCrud(plan);
    const saved = writeCrud(cwd, rendered, { force });

    return {
        ok: true,
        cwd,
        target: plan.target,
        inputVersion: plan.inputVersion,
        appFile: appCheck.appFile,
        created: saved.created,
        skipped: saved.skipped
    };
}

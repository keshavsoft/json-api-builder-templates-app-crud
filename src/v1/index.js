import { discoverCrud } from "./discoverCrud/index.js";
import { renderCrud } from "./renderCrud/index.js";
import { writeCrud } from "./writeCrud/index.js";

/**
 * Clean 3-stage orchestrator (CRUD only):
 * 1. discoverCrud → read & filter input.templates.crud
 * 2. renderCrud   → print ESTree ASTs in memory via estree-printer
 * 3. writeCrud    → write <name>.js files to cwd
 */
export function placeCrudTemplates({ cwd = process.cwd(), target = "all", force = false } = {}) {
    const plan = discoverCrud(target);
    if (plan.items.length === 0) {
        return {
            ok: false,
            cwd,
            target: plan.target,
            inputVersion: plan.inputVersion,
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
        created: saved.created,
        skipped: saved.skipped
    };
}

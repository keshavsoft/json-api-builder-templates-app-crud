import printEstree from "estree-printer";

/**
 * Stage 2: Print every matched CRUD ESTree Program AST to JS in memory.
 */
export function renderCrud(plan) {
    return plan.items.map((item) => ({
        key: item.key,
        name: item.name,
        targetPath: item.targetPath,
        content: printEstree(item.ast)
    }));
}

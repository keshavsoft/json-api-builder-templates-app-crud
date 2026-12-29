import printEstree from "estree-printer";

function replaceStringLiterals(node, replacements) {
    if (Array.isArray(node)) {
        for (const item of node) replaceStringLiterals(item, replacements);
        return node;
    }

    if (!node || typeof node !== "object") return node;

    if (node.type === "Literal" && typeof node.value === "string" && Object.hasOwn(replacements, node.value)) {
        const nextValue = replacements[node.value];
        node.value = nextValue;
        node.raw = JSON.stringify(nextValue);
    }

    for (const value of Object.values(node)) {
        replaceStringLiterals(value, replacements);
    }

    return node;
}

/**
 * Stage 3: Print every matched CRUD ESTree Program AST to JS in memory.
 * When item.table is set, rewrites data filename & 404 message literals on a cloned AST.
 */
export function renderCrud(plan) {
    return plan.items.map((item) => {
        const ast = item.table
            ? replaceStringLiterals(structuredClone(item.ast), {
                "customers": item.table,
                "customers.json": `${item.table}.json`,
                "Customer not found": `${item.table} record not found`
            })
            : item.ast;

        return {
            key: item.key,
            name: item.name,
            table: item.table || null,
            targetPath: item.targetPath,
            content: printEstree(ast)
        };
    });
}

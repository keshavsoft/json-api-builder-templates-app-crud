import input from "json-api-builder-input";

const isProgramAst = (node) =>
    Boolean(node && typeof node === "object" && node.type === "Program" && Array.isArray(node.body));

function collectCrud(node, prefix = [], out = []) {
    if (!node || typeof node !== "object") return out;

    if (isProgramAst(node)) {
        const name = prefix[prefix.length - 1] || "index";
        const fileName = name.endsWith(".js") ? name : `${name}.js`;
        out.push({ key: prefix.join("/"), name, targetPath: fileName, ast: node });
        return out;
    }

    for (const [key, value] of Object.entries(node)) {
        collectCrud(value, [...prefix, key], out);
    }

    return out;
}

/**
 * Stage 2: Discover every CRUD template directly from input.templates.crud.
 */
export function discoverCrud() {
    const all = collectCrud(input?.templates?.crud || {});
    return {
        inputVersion: input?.version || "unknown",
        items: all,
        available: all.map((item) => item.key)
    };
}

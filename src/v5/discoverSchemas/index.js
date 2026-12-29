import fs from "node:fs";
import path from "node:path";

function validateColumns(columns, fileName) {
    if (!Array.isArray(columns)) {
        throw new Error(`Invalid schema ${fileName}: expected a JSON array of column objects.`);
    }

    for (const col of columns) {
        if (!col || typeof col !== "object" || typeof col.columnName !== "string" || !col.columnName.trim()) {
            throw new Error(`Invalid schema ${fileName}: every entry must have a non-empty string "columnName".`);
        }
    }
}

/**
 * Discovers table schemas in <cwd>/schemas/*.json.
 * Returns { found: boolean, schemas: Array<{ name, file, columns }> }.
 */
export function discoverSchemas(cwd = process.cwd()) {
    const schemasDir = path.join(cwd, "schemas");
    if (!fs.existsSync(schemasDir) || !fs.statSync(schemasDir).isDirectory()) {
        return { found: false, schemasDir, schemas: [] };
    }

    const files = fs
        .readdirSync(schemasDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
        .map((entry) => entry.name)
        .sort((a, b) => a.localeCompare(b));

    if (files.length === 0) {
        return { found: false, schemasDir, schemas: [] };
    }

    const schemas = files.map((fileName) => {
        const absPath = path.join(schemasDir, fileName);
        const columns = JSON.parse(fs.readFileSync(absPath, "utf8"));
        validateColumns(columns, `schemas/${fileName}`);
        return {
            name: path.basename(fileName, ".json"),
            file: `schemas/${fileName}`,
            columns
        };
    });

    return { found: true, schemasDir, schemas };
}

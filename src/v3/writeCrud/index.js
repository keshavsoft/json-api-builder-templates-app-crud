import fs from "node:fs";
import path from "node:path";

/**
 * Stage 4: Write rendered CRUD files to cwd (skips existing unless force=true).
 */
export function writeCrud(cwd, rendered, { force = false } = {}) {
    const created = [];
    const skipped = [];

    for (const item of rendered) {
        const absPath = path.join(cwd, item.targetPath);
        if (fs.existsSync(absPath) && !force) {
            skipped.push(item.targetPath);
            continue;
        }
        fs.mkdirSync(path.dirname(absPath), { recursive: true });
        fs.writeFileSync(absPath, item.content, "utf8");
        created.push(item.targetPath);
    }

    return { created, skipped };
}

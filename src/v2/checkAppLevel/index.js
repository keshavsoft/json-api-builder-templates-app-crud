import fs from "node:fs";
import path from "node:path";
import input from "json-api-builder-input";

/**
 * Stage 1: Verify cwd is at the app level by checking for input.mappings.app (app.js).
 */
export function checkAppLevel(cwd = process.cwd()) {
    const appFile = input?.mappings?.app || "app.js";
    const appPath = path.join(cwd, appFile);
    const inputVersion = input?.version || "unknown";

    let isAppFolder = false;
    try {
        isAppFolder = fs.statSync(appPath).isFile();
    } catch {
        isAppFolder = false;
    }

    if (!isAppFolder) {
        return {
            ok: false,
            cwd,
            appFile,
            appPath,
            inputVersion,
            error: `Boss, this is not an app folder (${appFile} not found in ${cwd}).`
        };
    }

    return {
        ok: true,
        cwd,
        appFile,
        appPath,
        inputVersion,
        error: null
    };
}

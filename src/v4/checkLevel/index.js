import fs from "node:fs";
import path from "node:path";
import input from "json-api-builder-input";

const articleFor = (word) => (/^[aeiou]/i.test(word) ? "an" : "a");

const isFile = (filePath) => {
    try {
        return fs.statSync(filePath).isFile();
    } catch {
        return false;
    }
};

export function getAvailableLevels() {
    const rules = input?.rules || {};
    const mappings = input?.mappings || {};
    return Object.keys(rules)
        .filter((key) => Boolean(mappings[key]))
        .map((level) => ({ level, hostFile: mappings[level] }));
}

export function discoverLevels(cwd = process.cwd()) {
    const inputVersion = input?.version || "unknown";
    const levels = getAvailableLevels();
    const detected = levels.filter(({ hostFile }) => isFile(path.join(cwd, hostFile)));
    const suggestedCommands = detected.map(
        ({ level }) => `npx json-api-builder-templates-app-crud ${level}`
    );

    return {
        ok: true,
        cwd,
        inputVersion,
        levels,
        detected,
        suggestedCommands
    };
}

/**
 * Stage 1: Verify `level` exists in input.rules/mappings and its host file exists in cwd.
 * Defaults to "app" (app.js).
 */
export function checkLevel(cwd = process.cwd(), level = "app") {
    const mappings = input?.mappings || {};
    const inputVersion = input?.version || "unknown";
    const availableLevels = getAvailableLevels().map((entry) => entry.level);
    const normalized = String(level ?? "app").trim() || "app";

    if (!availableLevels.includes(normalized)) {
        return {
            ok: false,
            cwd,
            level: normalized,
            hostFile: null,
            hostPath: null,
            inputVersion,
            error: `Unknown level "${normalized}". Available levels: ${availableLevels.join(", ")}.`
        };
    }

    const hostFile = mappings[normalized];
    const hostPath = path.join(cwd, hostFile);

    if (!isFile(hostPath)) {
        return {
            ok: false,
            cwd,
            level: normalized,
            hostFile,
            hostPath,
            inputVersion,
            error: `Boss, this is not ${articleFor(normalized)} ${normalized} folder (${hostFile} not found in ${cwd}).`
        };
    }

    return {
        ok: true,
        cwd,
        level: normalized,
        hostFile,
        hostPath,
        inputVersion,
        error: null
    };
}

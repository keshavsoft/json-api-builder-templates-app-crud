# json-api-builder-templates-app-crud

[![npm version](https://img.shields.io/npm/v/json-api-builder-templates-app-crud.svg)](https://www.npmjs.com/package/json-api-builder-templates-app-crud)
[![GitHub Pages](https://img.shields.io/badge/docs-GitHub%20Pages-0f52ba)](https://keshavsoft.github.io/json-api-builder-templates-app-crud/)
[![GitHub](https://img.shields.io/badge/repo-GitHub-181717)](https://github.com/keshavsoft/json-api-builder-templates-app-crud)

Place CRUD handler files from [`json-api-builder-input`](https://www.npmjs.com/package/json-api-builder-input) (`templates.crud[runtime]`) into `process.cwd()` — supporting both **`hono`** and **`node:http`**, and automatically expanding per table when **`schemas/*.json`** exist.

## Quick Start (`npx`)

```bash
# Default Hono CRUD templates
npx json-api-builder-templates-app-crud

# Zero-dependency node:http CRUD templates
npx json-api-builder-templates-app-crud --runtime node
# (or: npx json-api-builder-templates-app-crud --node)

# Flags
npx json-api-builder-templates-app-crud --force
npx json-api-builder-templates-app-crud --json
```

## Schema-Driven Mode (`src/v5/` · `1.5.1`)

When `./schemas/<table>.json` files exist (JSON arrays of objects with non-empty `"columnName"`):
1. Creates `<table>/{create,read,update,delete}.js` (plus `createAndRedirect.js` for `hono`).
2. Rewrites `"customers"`, `"customers.json"`, and `"Customer not found"` directly on cloned ESTree ASTs before printing via [`estree-printer`](https://www.npmjs.com/package/estree-printer).
3. Seeds `data/<table>.json` as `[]` (skipping existing data files unless `--force`).

When no `./schemas/` folder exists, it falls back cleanly to placing root CRUD handlers.

## Programmatic API

```js
import { placeCrudTemplates } from "json-api-builder-templates-app-crud";

const result = placeCrudTemplates({
  cwd: process.cwd(),
  level: "app",
  runtime: "node", // "hono" | "node"
  force: false
});
```

## Links

- **npm:** [https://www.npmjs.com/package/json-api-builder-templates-app-crud](https://www.npmjs.com/package/json-api-builder-templates-app-crud)
- **Docs (GitHub Pages):** [https://keshavsoft.github.io/json-api-builder-templates-app-crud/](https://keshavsoft.github.io/json-api-builder-templates-app-crud/)
- **GitHub:** [https://github.com/keshavsoft/json-api-builder-templates-app-crud](https://github.com/keshavsoft/json-api-builder-templates-app-crud)

## License

MIT © [KeshavSoft](https://github.com/keshavsoft)

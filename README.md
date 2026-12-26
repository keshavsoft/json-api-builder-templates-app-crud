# json-api-builder-templates-app-crud

Place CRUD template files directly from `json-api-builder-input` (`input.templates.crud`) into the current directory.

One job, one source of truth: every ESTree `Program` node under `input.templates.crud` becomes `<name>.js` in `process.cwd()`.

## How It Works

1. **`src/v1/discoverCrud/index.js`** — Walks `input.templates.crud` and selects all items (or a requested `<item>` / `<framework>/<item>`).
2. **`src/v1/renderCrud/index.js`** — Prints each ESTree AST to JS in memory using `estree-printer`.
3. **`src/v1/writeCrud/index.js`** — Writes `<name>.js` to `cwd`, skipping existing files unless `--force` is passed.

No hardcoded CRUD names, no `app` skipping, no special-case folder rules.

## Usage

```bash
# Place all CRUD templates
npx json-api-builder-templates-app-crud

# Place a single template
npx json-api-builder-templates-app-crud create
npx json-api-builder-templates-app-crud hono create

# Flags
npx json-api-builder-templates-app-crud --force
npx json-api-builder-templates-app-crud --json
```

## Programmatic API

```js
import { placeCrudTemplates } from "json-api-builder-templates-app-crud";

const result = placeCrudTemplates({
  cwd: process.cwd(),
  target: "all", // or "create" or "hono/create"
  force: false
});
```

## License

MIT © [KeshavSoft](https://github.com/keshavsoft)
# json-api-builder-templates-app-crud

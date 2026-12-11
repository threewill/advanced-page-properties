# SPFx 1.24.2 upgrade plan

**Status:** **Implemented** (2026-12-11) — toolchain, React 18 roots, v1.2.0.0, CI minutes budget, and `release.yml` shipped in the SPFx 1.24.2 implementation PR.  
**Authoring date:** 2026-12-11 (UTC)  
**Implementation:** `@pnp/sp` left at **4.20.0** (plan allowed optional bump). `@pnp/spfx-property-controls` **3.23.0** retained with `legacy-peer-deps=true`; tenant icon-picker smoke test still required. `eslint.config.js` switched to SPFx 1.24 **flat** React profile with `docs/**` ignored; lint errors (`no-var`, `no-floating-promises`) fixed in `src/`.  
**Upgrade path:** SPFx **1.23.2** → **1.24.2** (GA; maintenance release 2026-11-20)  
**Primary references:** [SPFx 1.24.2 release notes](https://learn.microsoft.com/sharepoint/dev/spfx/release-1.24.2), [Upgrade to React 18 in SPFx 1.24](https://learn.microsoft.com/sharepoint/dev/spfx/react-18-upgrade), [SPFx compatibility reference](https://learn.microsoft.com/sharepoint/dev/spfx/compatibility)

---

## Goals and non-goals

| Goals | Non-goals (this implementation phase) |
| --- | --- |
| Move the solution to SPFx **1.24.2** and React **18.3.1** on the existing Heft rig | Fluent UI v8 → v9 migration |
| Preserve **solution**, **feature**, and **web part** GUIDs for in-place App Catalog upgrades | New web parts, field types, or property-pane behavior changes |
| Bump shipped package version (recommend **1.2.0.0**) and refresh agent/docs stack tables | Automated React unit tests (still none; [TD-02](../decisions/DECISION-LOG.md)) |
| CI minutes-budget compliance and **tag-only** GitHub Release workflow publishing `.sppkg` | Fluent UI v8 → v9 migration |

---

## Current state (baseline on `main`)

Captured from the repository at plan time.

### Platform and toolchain

| Area | Version / setting |
| --- | --- |
| SPFx (generator) | **1.23.2** — `.yo-rc.json` `@microsoft/generator-sharepoint.version` |
| Shipped solution version | **1.1.0.0** — `package.json`, `config/package-solution.json` |
| Node | `.nvmrc` → `22`; `engines.node` → `>=18.17.1 <19.0.0 \|\| >=22.14.0 <23.0.0` |
| Build | Heft — `@rushstack/heft` **1.2.17**, `@microsoft/spfx-web-build-rig` **1.23.2**, `@microsoft/spfx-heft-plugins` **1.23.2** |
| TypeScript | `~5.8.0` — `tsconfig.json` extends rig `profiles/default/tsconfig-base.json` only |
| ESLint | `eslint` **9.37.0**, `@microsoft/eslint-config-spfx` **1.23.2** — `eslint.config.js` requires SPFx React profile |
| npm | `.npmrc` → `legacy-peer-deps=true` ([D15](../decisions/DECISION-LOG.md)) |

### Runtime dependencies

| Package | Version |
| --- | --- |
| `react` / `react-dom` | **17.0.1** |
| `@types/react` / `@types/react-dom` | **17.0.45** / **17.0.17** |
| `@fluentui/react` | **8.106.4** |
| `@microsoft/sp-*` (component-base, core-library, lodash-subset, office-ui-fabric-core, property-pane, webpart-base) | **1.23.2** |
| `@pnp/sp` | **4.20.0** |
| `@pnp/spfx-property-controls` | **3.23.0** (icon picker in URL web part) |
| `lodash` | `^4.17.21` |
| `tslib` | **2.3.1** |

### Scripts (`package.json`)

| Script | Command |
| --- | --- |
| `start` | `heft start --clean` |
| `build` | `heft test --clean --production` && `heft package-solution --production` |
| `test` | `heft test` (compile-only; no tracked unit tests) |

### CI (`.github/workflows/ci.yml`)

| Setting | Today | Minutes-budget standard gap ([TD-01](../decisions/DECISION-LOG.md)) |
| --- | --- | --- |
| Triggers | `push` to `main`, `feature/**` **and** `pull_request` → `main` | Should avoid duplicate push + PR builds |
| Path filters | None (docs-only PRs still run full SPFx build) | Should ignore `docs/**`, `**/*.md`, `roadmap/**` |
| Concurrency / timeout / draft skip | Not configured | Required per vendored standard |
| Node | **22.x** matrix | Align with post-upgrade `engines` (see below) |
| Steps | `npm ci` → `npm run build` | ~2 billed minutes per run historically |

### Identifiers (must not change)

| Resource | GUID |
| --- | --- |
| Solution | `daae06a2-8599-445c-93c0-3bd739305f56` |
| Advanced Page Properties web part / Web feature | `bdbcb04e-9c90-4adb-b0f0-d025e4eb6cb5` |
| URL Page Properties web part / Web feature | `a7f3c8d2-4e5b-4a9f-8c1d-3e6b9a2f4d7c` |

Manifests use `"version": "*"` (resolved from `package.json` at build time).

### Source footprint

- **25** files under `src/` — two client-side web parts, shared `src/common/` helpers, no custom field customizers or application customizers.
- **No** tracked Jest/React Testing Library tests.

---

## Target state (after implementation PR)

| Area | Target |
| --- | --- |
| SPFx packages | **1.24.2** (all `@microsoft/sp-*`, `@microsoft/spfx-*`, ESLint SPFx packages) |
| React | **18.3.1** (exact; per compatibility reference) |
| `@types/react` / `@types/react-dom` | **18.2.79** / **18.2.25** (per CLI report) |
| `@rushstack/heft` | **1.3.2** (direct + `overrides`) |
| Node `engines` | `>=22.14.0 <23.0.0 \|\| >=24.0.0 <25.0.0 \|\| >=26.0.0 <27.0.0` (drops **18.17.x**) |
| `.yo-rc.json` | `version`: **1.24.2** |
| Shipped `solution.version` | **1.2.0.0** (recommended; see versioning) |
| Git tag / GitHub Release | e.g. `v1.2.0.0` with `.sppkg` asset |

Platform capabilities (Fluent UI v8, PnPjs v4, Heft) stay the same; this is a framework and React runtime upgrade.

---

## CLI for Microsoft 365 upgrade report

**Command used** (2026-12-11, from repository root; does not modify files):

```bash
npx -p @pnp/cli-microsoft365@12.1.0 m365 spfx project upgrade --toVersion 1.24.2 --output md
```

**Note:** Microsoft Learn initially noted CLI 12.0.0 lacked 1.24.2; **CLI 12.1.0** supports `--toVersion 1.24.2` and produced a full report. Use `npx -p @pnp/cli-microsoft365@latest m365 …` on implementation day to pick up any newer rules.

### Direct 1.23.2 → 1.24.2 vs 1.24.1 → 1.24.2

This project can upgrade **directly to 1.24.2** in one implementation PR. The [1.24.2 maintenance release](https://learn.microsoft.com/sharepoint/dev/spfx/release-1.24.2) only adjusts React 18 dependency alignment in `@microsoft/sp-dialog`, `@microsoft/sp-loader`, `@microsoft/sp-property-pane`, `@microsoft/sp-webpart-base`, and `@microsoft/sp-image-helper` peer declarations. There is no separate manual step beyond pinning all SPFx packages to **1.24.2** (not 1.24.1).

### Summarized package and config changes (from CLI summary)

**Install / upgrade (production dependencies):**

- `@microsoft/sp-core-library`, `sp-lodash-subset`, `sp-office-ui-fabric-core`, `sp-webpart-base`, `sp-property-pane`, `sp-component-base` → **1.24.2**
- `react`, `react-dom` → **18.3.1**

**Install / upgrade (devDependencies):**

- `@microsoft/sp-module-interfaces`, `@microsoft/eslint-plugin-spfx`, `@microsoft/eslint-config-spfx`, `@microsoft/spfx-web-build-rig`, `@microsoft/spfx-heft-plugins` → **1.24.2**
- `@types/react` → **18.2.79**, `@types/react-dom` → **18.2.25**
- `@rushstack/heft` → **1.3.2**

**`package.json` overrides** (npm; required by SPFx 1.24 template):

```json
"overrides": {
  "serialize-javascript": "^7.1.3",
  "@rushstack/heft": "1.3.2",
  "qs": ">=6.15.2",
  "uuid": ">=11.1.1"
}
```

**Pin `@types/react` for npm:** The CLI also emits a Yarn-style `resolutions` block. For **npm**, use an **`overrides`** entry (or ensure a single `@types/react@18.2.79` tree after `npm install`):

```json
"overrides": {
  "@types/react": "18.2.79"
}
```

Merge with the overrides above in one object.

**`engines.node`:** Replace 18.17.x support with 22 / 24 / 26 ranges (see target table). Update `.nvmrc` commentary in README/AGENTS in the implementation PR; keep `.nvmrc` at `22` unless the team standardizes on 26 LTS.

**`.yo-rc.json`:** Set `"version": "1.24.2"`.

**`tsconfig.json`:** Add rig-aligned `watchOptions`:

```json
{
  "extends": "./node_modules/@microsoft/spfx-web-build-rig/profiles/default/tsconfig-base.json",
  "watchOptions": {
    "excludeDirectories": ["**/teams", "**/temp/copilot"]
  }
}
```

**Post-install hygiene:** Run `npm dedupe` if TypeScript reports duplicate `SPHttpClientConfiguration` types (CLI optional step FN017001).

**Unchanged by CLI report:** `@fluentui/react`, `@pnp/sp`, `lodash`, `typescript`, `@rushstack/eslint-config`, `@typescript-eslint/parser` — still compare against a fresh `yo @microsoft/sharepoint` 1.24.2 scaffold before locking versions.

---

## Third-party dependencies (manual review)

| Package | Plan |
| --- | --- |
| `@fluentui/react@8.106.4` | Keep on v8; [Microsoft guidance](https://learn.microsoft.com/sharepoint/dev/spfx/react-18-upgrade) does not require v9 for React 18. Re-verify theme/token usage after upgrade. |
| `@pnp/sp@4.20.0` | Likely unchanged; latest on npm is **4.23.0**. Optional bump in implementation PR after `npm run build` and tenant smoke test — not required for SPFx alignment. |
| `@pnp/spfx-property-controls@3.23.0` | **Risk:** latest **3.25.0** still declares `react@17.0.1` and `@microsoft/sp-*@1.23.2` in its own dependency tree. Keep **3.23.0** initially; run `npm ls react react-dom` after upgrade. Retain `.npmrc` `legacy-peer-deps=true` until peer ranges catch up or the control is replaced. Watch icon picker (`PropertyFieldIconPicker`) in property pane and build output for duplicate React copies. |
| `legacy-peer-deps` | Expect to keep [D15](../decisions/DECISION-LOG.md) behavior; re-validate whether Heft 1.3.2 still needs it after lockfile refresh. |

---

## React 17 → 18.3.1 code audit (`src/`)

Microsoft requires adopting **`createRoot`** / **`root.unmount()`** for React 18 rendering; leaving `ReactDom.render` builds but keeps legacy behavior and warnings.

### Required code changes

| File | Current pattern | Required change |
| --- | --- | --- |
| `src/webparts/advancedPageProperties/AdvancedPagePropertiesWebPart.ts` | `ReactDom.render(element, this.domElement)` in `render()`; `ReactDom.unmountComponentAtNode(this.domElement)` in `onDispose()` | Add a private `ReactDOM.Root` (or `createRoot` handle) created **once** per web part instance; `root.render(element)` on updates; `root.unmount()` in `onDispose()`. Import from `react-dom/client`. |
| `src/webparts/urlPageProperties/UrlPagePropertiesWebPart.ts` | Same as above | Same pattern |

**Lifecycle rule:** Do **not** call `createRoot` on every `render()` — reuse the root so React state in child components is preserved across property-pane-driven re-renders and theme changes.

### Components — type and behavior review

| File | Findings | Action |
| --- | --- | --- |
| `src/webparts/advancedPageProperties/components/AdvancedPageProperties.tsx` | `React.FunctionComponent<IAdvancedPagePropertiesProps>`; uses `useState`, `useEffect`, `useRef`; no `children` in props | No `children` prop change expected. Smoke-test data load: React 18 **Strict Mode** (if enabled later) double-invokes effects in dev — watch for duplicate REST calls during local `heft start`. |
| `src/webparts/urlPageProperties/components/UrlPageProperties.tsx` | Same hook pattern as Advanced | Same verification as above. |
| `src/common/*.ts` | No React | No change |
| `IAdvancedPagePropertiesProps.ts`, `IUrlPagePropertiesProps.ts` | No implicit `children` | No change |

### Not found in `src/` (no work)

- `ReactDOM.render` / `hydrate` outside the two web part classes (property controls are consumed via `@pnp/spfx-property-controls`, not local `react-dom` mounts).
- `React.FC` shorthand (only `FunctionComponent` with explicit props interfaces).
- `forwardRef`, custom `children` on FC props, or test helpers using `react-dom/test-utils`.

### Unit tests

No test projects exist. If tests are added later, follow Microsoft’s Jest guidance (`IS_REACT_ACT_ENVIRONMENT`, `act` from `react`) in a separate effort — not a blocker for this upgrade.

---

## Versioning and backward compatibility

| Decision | Recommendation |
| --- | --- |
| Solution / feature / web part IDs | **No changes** ([D12](../decisions/DECISION-LOG.md)) |
| `propertyConfigurations` / `selectedProperties` / `urlProperties` | No schema migration |
| Next package version | **1.2.0.0** — minor bump: significant platform upgrade (SPFx + React) but no intentional breaking change to web part property schemas or public behavior. Reserve **2.0.0.0** for a future release that removes legacy `selectedProperties` or changes GUIDs. |
| Files to bump together | `package.json` `version`, `config/package-solution.json` `solution.version`, Git tag `v1.2.0.0`, GitHub Release title/body |
| Docs | Update `AGENTS.md`, `README.md`, `docs/DEPLOYMENT_VALIDATION.md` catalog version examples, and `docs/agent/context-harvest.md` in the **implementation** PR |

---

## CI and GitHub Release (implementation or follow-up PR)

### CI (`ci.yml`)

Plan a **dedicated CI PR** (per [D18](../decisions/DECISION-LOG.md)) unless Mike wants it combined with the upgrade:

1. `pull_request` only (types include `ready_for_review`); remove redundant `push` to `main` for the same commit graph.
2. `paths-ignore`: `docs/**`, `**/*.md`, `roadmap/**`.
3. `concurrency` with cancel-in-progress.
4. `timeout-minutes` (e.g. 15).
5. `if: github.event.pull_request.draft == false` on the build job.
6. Node **22.x** (or 26.x when the team adopts it); match `engines`.

Upgrade PR itself will touch `package.json` and will trigger a full build under current workflow (~2 minutes).

### New `release.yml` (proposed)

Trigger **only**:

```yaml
on:
  push:
    tags:
      - 'v*'
  workflow_dispatch:
```

Job outline:

1. Checkout tag; verify tag name matches `config/package-solution.json` → `solution.version` (e.g. strip `v` prefix).
2. `npm ci` with existing `.npmrc`.
3. `npm run build`.
4. Upload `sharepoint/solution/advanced-page-properties.sppkg` as a workflow artifact (retention per org policy).
5. Create/update GitHub Release for the tag; attach `.sppkg` (completes [D13](../decisions/DECISION-LOG.md) follow-up for published binaries).

No `push` or `pull_request` triggers on this workflow (minutes-budget standard).

---

## Verification and rollback

### Local / CI commands (implementation PR)

```bash
node -v    # 22.14+ (or supported 24/26 per engines)
npm ci
npm ls react react-dom @types/react @types/react-dom   # investigate duplicates
npm run build
npm test     # heft test — compile-only today
npm start    # optional workbench smoke
```

On duplicate-type errors after install: `npm dedupe` and rebuild.

### SharePoint Online manual checklist

Use [`docs/DEPLOYMENT_VALIDATION.md`](../DEPLOYMENT_VALIDATION.md) and regression cases **TC-05**, **TC-06**, plus:

| Area | Check |
| --- | --- |
| App Catalog | Upload new `.sppkg`; version **1.2.0.0**; Deploy |
| In-place upgrade | Existing page instances load without re-adding web parts |
| Advanced Page Properties | Field types, capsules, taxonomy, Boolean/Note text-only, theme variants |
| URL Page Properties | Tiles, embed height/chrome, icon picker property pane |
| Property pane | Migrations from `selectedProperties`; URL feature visible or documented reinstall path |
| Rollback | Redeploy previous catalog package **1.1.0.0**; site collection caches may require hard refresh |

### Rollback strategy

1. Keep tag `v1.1.0.0` and its `.sppkg` available on GitHub Releases after first automated release.
2. Revert implementation merge commit if needed; catalog rollback does not require new solution IDs.

---

## Implementation phases (after plan approval)

```mermaid
flowchart LR
  A[Branch from main] --> B[CLI-guided package.json lockfile]
  B --> C[React createRoot in 2 web parts]
  C --> D[Version 1.2.0.0 + docs]
  D --> E[npm run build + CI]
  E --> F[Tenant validation TC-05/06]
  F --> G[Tag v1.2.0.0 + release.yml optional]
```

| Phase | Deliverables |
| --- | --- |
| 1. Toolchain | Apply CLI summary; refresh `package-lock.json`; update `.yo-rc.json`, `tsconfig.json`, `engines`; run build until clean |
| 2. React roots | Patch both `*WebPart.ts` files; manual workbench check |
| 3. Version + docs | `1.2.0.0`; update AGENTS/README/DEPLOYMENT_VALIDATION/context-harvest |
| 4. CI / Release | Optional separate PRs for `ci.yml` and `release.yml` |
| 5. Ship | Tenant sign-off; tag; publish Release with `.sppkg` |

**Branch naming (implementation):** `cursor/spfx-124-upgrade-b81f` or similar per cloud agent rules.

---

## Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| `@pnp/spfx-property-controls` pins React 17 / SPFx 1.23 in its subtree | Keep version; `legacy-peer-deps`; verify icon picker; consider upstream issue or fork if install fails |
| Node 18 removed from `engines` | Document in README; CI already uses 22 |
| Duplicate `@types/react` versions | `overrides` + `npm explain @types/react` |
| Effect double-fetch in dev | Accept or gate effects; validate production build behavior |
| CI minutes on upgrade PR | Expected ~2 min; avoid extra pushes |
| pnpm users | Repo is npm-first; 1.24.2 specifically fixes pnpm/React 18 issues in SPFx packages — less relevant here but note in release notes |

---

## Approval

- [x] Mike Homol — plan reviewed and approved  
- [x] Implementation PR opened (separate from this docs PR)  
- [ ] Tenant validation recorded (regression run or TC references) — pending SharePoint Online smoke after merge
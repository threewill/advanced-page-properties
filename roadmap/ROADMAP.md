# Roadmap

Publishable Now / Next / Later view. Full IDs, drivers, and parked items: [`BACKLOG.md`](BACKLOG.md). Horizons set 2026-11-17 (ET).

## Now

- Finish **cloud-prep docs** (this work): agent context, decision log, vendored standards, Shelf-Details, features, backlog, PR and regression stubs.
- **TD-01** addressed in v1.2.0.0 (PR-only CI, path filters, concurrency, draft skip). Tag **`v1.2.0.0`** after merge to publish `.sppkg` via `release.yml`.
- Remaining **PUBLIC_RELEASE leftovers** that are GitHub settings/artifacts: repository description and topics. Older releases may lack `.sppkg` assets until tagged.

## Next

- Regression playbook follow-through and **automated tests** (none today; CI compile is not a suite).
- **User field** support (`FEAT-01`).
- **Custom tile images** (`FEAT-02`).
- **Shelf record refresh** from `Shelf-Details.md` after the docs PR merges.

## Later

- Clean up merged remote feature branches (`TD-05`).
- Decide the future of the **client-specific branch** `cfpb-specific` (`TD-06`). Do not merge it into `main`.
- Add this repository to the **Monday standards sync** (`TD-07`).

## Parked (not scheduled)

- Third embed-only web part.
- Boolean or Note capsules.

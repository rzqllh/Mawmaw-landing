# Aisyah’s portfolio drafts

The supplied portfolio documents six design concepts. The importer adds only missing `Project` rows with `DRAFT` status. It never publishes projects or reads or changes services. Existing slugs and all other records are preserved. Years are blank. Only Rumah Jagakarsa has a documented location, Jakarta Selatan.

Each draft includes one credited Unsplash illustration. The source links are in `src/shared/content/media-url.ts`. Keep the illustration label and credit until the studio approves a replacement. The photos do not document client work. The portfolio’s personal contact details are excluded.

## Review a plan

A dry run is read-only. Review the existing slugs, the proposed insertions and the printed fingerprint. A fresh target should show six draft insertions. A second run on the same data should show six preserved records.

```sh
node --experimental-strip-types scripts/import-portfolio-reference.ts
```

The apply path requires separate authorization, `MAWMAW_PORTFOLIO_IMPORT_APPROVED=insert-only` and the matching `--plan` fingerprint. It rechecks the plan in a serializable transaction. The draft import and any later publication are separate decisions. Neither is part of deploying the interface.

For automated checks, `--fixture` accepts only a loopback database named `mawmaw_fixture` with `MAWMAW_FIXTURE_ACK=disposable-only`. CI runs the importer twice against that disposable database, checks that no services changed and verifies that anonymous visitors cannot read the drafts.

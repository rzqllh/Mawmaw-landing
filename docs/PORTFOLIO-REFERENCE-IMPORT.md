# Aisyah portfolio reference

Six design concepts and three design offerings, derived from the owner-supplied portfolio PDF. These are **concepts**, not claims of built commissions. Unknown dates and locations are omitted; only Jagakarsa has a location. Personal contact details, grades and private details are not imported. Business contacts and other CMS entries remain untouched.

Photos are temporary illustrations, not documentation of these concepts. Each local WebP contains a matching public photographer credit linking to the original Unsplash photo; the license is https://unsplash.com/license. Replace them with approved original project photos later.

## Non-destructive import

The script plans exact insert-only changes, then exits with a read-only transaction. Existing matching slugs are preserved verbatim, and unrelated content is not touched.

```sh
node --experimental-strip-types scripts/import-portfolio-reference.ts
```

Review the printed insert/preserve list and fingerprint. An explicitly approved production apply requires the same fingerprint plus `MAWMAW_PORTFOLIO_IMPORT_APPROVED=insert-only`; do not apply before deployment of the image and attribution-compatible UI. It rejects a changed plan and commits in one serializable transaction.

```sh
MAWMAW_PORTFOLIO_IMPORT_APPROVED=insert-only node --experimental-strip-types scripts/import-portfolio-reference.ts --apply --plan <reviewed-fingerprint>
```

The disposable fixture mode requires a loopback database named `mawmaw_fixture` and `MAWMAW_FIXTURE_ACK=disposable-only`. It exercises the same insert logic without production credentials.

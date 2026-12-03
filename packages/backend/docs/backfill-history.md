# Backfilling or dropping a type's history

Loading past data for a rate or a market, for example a new indicator that should open with its
history, or removing a retired type, goes through `packages/backend/scripts/backfill-history.js`,
run from the repo root. The processor only appends the day it sees.

```
node packages/backend/scripts/backfill-history.js --rows <type>=<grid.json> [--drop <type>] [--apply]
node packages/backend/scripts/backfill-history.js --drop <type> [--apply]
```

- Without `--apply` it is a dry run: it builds the new files, runs every check and uploads nothing.
- The grid is `[[YYYY-MM-DD, value], ...]` oldest first, a number or `[buy, sell]` per row. Only the
  days before the first stored row are added, a rerun adds nothing.
- Every type not named stays byte identical, a failed check aborts before the first upload. The
  history goes up first, a failure or a no on the second prompt leaves it written.
- Deploy before running it, the seed of a dropped market follows the deployed processor.
- Never call the repair routes by hand for this, the script builds both bodies and checks them.

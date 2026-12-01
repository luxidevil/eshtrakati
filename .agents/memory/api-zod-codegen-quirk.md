---
name: api-zod codegen barrel collision
description: After running orval codegen, lib/api-zod/src/index.ts must be restored or typecheck breaks.
---

# api-zod: restore index.ts after every codegen

Running `pnpm --filter @workspace/api-spec run codegen` rewrites
`lib/api-zod/src/index.ts` to re-add `export * from "./generated/types"`. That collides with the
zod schema consts of the same name in `./generated/api` (e.g. `RedeemCodeResponse`,
`CheckCodeResponse`, `ListCodesResponse` exist as BOTH a zod schema and a TS type), producing
`TS2308: has already exported a member named ...` and failing `pnpm run typecheck`.

**Fix:** after codegen, run `git checkout lib/api-zod/src/index.ts` so it only contains
`export * from "./generated/api";` (the committed, intended state). Consumers import the zod schemas
from `@workspace/api-zod`; the TS interfaces live in `@workspace/api-client-react`.

**Why:** the committed index.ts intentionally exports only the schemas to avoid the name clash; the
codegen step doesn't know that and regenerates the broader barrel. Always re-verify this file before
typecheck/build after any OpenAPI change.

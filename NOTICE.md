# NOTICE

cursor-sdk2api is an independent, MIT-licensed project maintained by Sunnyender-org and contributors.

This project is not affiliated with, endorsed by, or sponsored by Anysphere, Inc. or Cursor.

## Third-party dependency

- `@cursor/sdk` is an npm runtime dependency. It remains the property of its copyright holders and is licensed under the terms shipped in that package (`SEE LICENSE IN LICENSE.md`). This repository does not vendor, patch, or redistribute `@cursor/sdk` source or platform binaries.
- Users must supply their own legally obtained Cursor User API Key or Service Account API Key and must comply with Cursor Terms of Service and applicable law.

## Runtime dependencies

| Package | License | Why it exists | Removal condition |
|---|---|---|---|
| `@cursor/sdk` (exact pin) | Cursor package license | Only Cursor execution engine | Project would have no official runtime |
| `proxy-agent` (exact pin) | MIT | Routes the SDK Agent HTTP/1.1 data plane through an operator-configured HTTP(S) proxy | Official SDK gains equivalent proxy support |
| `undici` (exact pin) | MIT | Routes SDK catalog/account fetches through the same proxy policy | Official SDK fetch surfaces gain equivalent proxy support |

Dev-only packages (TypeScript, Vitest, tsx, `@types/node`) are not shipped in the runtime image except as needed to compile.

## BF Labs UI source components

The optional Operator Console includes selected source components and design tokens from
BF Labs UI, Copyright (c) 2026 BF Labs, used under the MIT License. The copied surface is
maintained in this repository so the standalone gateway does not require a private package
registry at runtime or build time.

## Known production audit findings (2026-11-22)

`npm audit --omit=dev` after the exact `@cursor/sdk@1.4.2` pin:

The previous 1.0.30 findings against `@connectrpc/connect-node` and a transitive `undici` 5.x no longer appear in the production tree. `@cursor/sdk@1.4.2` itself is not reported.

Remaining production findings are from this project's own exact pins, not from the SDK:

| Package | Severity | Notes |
|---|---|---|
| `proxy-agent` 8.0.2 | high | Advisories in `basic-ftp` / `get-uri` / `pac-proxy-agent`. npm reports a non-major fix at `proxy-agent` 8.0.3. |
| `undici` 8.10.0 | high | Direct pin. npm reports a non-major fix at `undici` 8.13.1. |
| `zod` 3.25.76 | high | Peer of `@cursor/sdk` (`^3.25.0 || ^4.0.0`). The available npm fix is `zod` 4.6.7 (major). Kept on 3.25.76 to stay on the 3.x line already in the lock. |

These are accepted risks for this pin. Do not run `npm audit fix --force`. Re-check on the next exact pin.
